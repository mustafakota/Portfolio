/**
 * Closed outlines for the strand to follow. Everything is in CSS pixels from the
 * top left of the window. Each function fills `out` with n points (x, y, z).
 */

const CORNER = 16 // points spent on each rounded corner, so small corners stay smooth

/** A rounded rectangle around a box, clockwise from the left end of the top edge. */
export function framePath(n, { left, top, width, height }, radius, out) {
  const r = Math.max(1, Math.min(radius, width / 2, height / 2))
  const right = left + width
  const bottom = top + height
  const edges = [
    [left + r, top, right - r, top],
    [right, top + r, right, bottom - r],
    [right - r, bottom, left + r, bottom],
    [left, bottom - r, left, top + r]
  ]
  const corners = [
    [right - r, top + r, -0.5],
    [right - r, bottom - r, 0],
    [left + r, bottom - r, 0.5],
    [left + r, top + r, 1]
  ]
  const straight = n - CORNER * 4
  const total = 2 * (width - 2 * r) + 2 * (height - 2 * r) || 1
  let used = 0
  let k = 0
  const push = (x, y) => {
    out[k++] = x
    out[k++] = y
    out[k++] = 0
  }
  edges.forEach(([x0, y0, x1, y1], e) => {
    const length = Math.abs(x1 - x0) + Math.abs(y1 - y0)
    const count = e === 3 ? straight - used : Math.min(straight - used, Math.round((straight * length) / total))
    used += count
    for (let i = 0; i < count; i++) push(x0 + ((x1 - x0) * i) / count, y0 + ((y1 - y0) * i) / count)
    const [cx, cy, from] = corners[e]
    for (let i = 0; i < CORNER; i++) {
      const a = (from + (i / CORNER) * 0.5) * Math.PI
      push(cx + Math.cos(a) * r, cy + Math.sin(a) * r)
    }
  })
}

/** A single straight line. The loop runs there in front and comes back right behind itself. */
export function linePath(n, x0, y0, x1, y1, thickness, out) {
  const cap = 10
  const side = (n - cap * 2) / 2
  const length = Math.hypot(x1 - x0, y1 - y0) || 1
  const ux = (x1 - x0) / length
  const uy = (y1 - y0) / length
  let k = 0
  const push = (along, z) => {
    out[k++] = x0 + ux * along
    out[k++] = y0 + uy * along
    out[k++] = z
  }
  for (let i = 0; i < side; i++) push((length * i) / side, thickness)
  for (let i = 0; i < cap; i++) {
    const a = (i / cap) * Math.PI
    push(length + Math.sin(a) * thickness, Math.cos(a) * thickness)
  }
  for (let i = 0; i < side; i++) push(length - (length * i) / side, -thickness)
  for (let i = 0; i < cap; i++) {
    const a = (i / cap) * Math.PI
    push(-Math.sin(a) * thickness, -Math.cos(a) * thickness)
  }
}

/** A line that arrives from the left and opens up into a pill around a button. */
export function lineIntoPillPath(n, startX, box, thickness, out) {
  const lead = Math.round(n * 0.2)
  const around = n - lead * 2
  const { left, top, width, height } = box
  const r = height / 2
  const cy = top + r
  const flat = Math.max(0, width - height)
  const half = Math.PI * r
  const total = 2 * flat + 2 * half
  let k = 0
  const push = (x, y, z) => {
    out[k++] = x
    out[k++] = y
    out[k++] = z
  }
  for (let i = 0; i < lead; i++) push(startX + ((left - startX) * i) / lead, cy, thickness)
  for (let i = 0; i < around; i++) {
    const z = thickness * (1 - (2 * i) / around)
    let s = (i / around) * total
    if (s < half / 2) {
      const a = Math.PI + s / r
      push(left + r + Math.cos(a) * r, cy + Math.sin(a) * r, z)
      continue
    }
    s -= half / 2
    if (s < flat) {
      push(left + r + s, top, z)
      continue
    }
    s -= flat
    if (s < half) {
      const a = -Math.PI / 2 + s / r
      push(left + width - r + Math.cos(a) * r, cy + Math.sin(a) * r, z)
      continue
    }
    s -= half
    if (s < flat) {
      push(left + width - r - s, top + height, z)
      continue
    }
    s -= flat
    const a = Math.PI / 2 + s / r
    push(left + r + Math.cos(a) * r, cy + Math.sin(a) * r, z)
  }
  for (let i = 0; i < lead; i++) push(left + ((startX - left) * i) / lead, cy, -thickness)

  // Soften the two sharp turns where the line meets the pill
  for (let pass = 0; pass < 3; pass++) {
    for (const joint of [lead, lead + around]) {
      for (let i = joint - 3; i <= joint + 3; i++) {
        for (let c = 0; c < 3; c++) {
          out[i * 3 + c] = (out[(i - 1) * 3 + c] + out[i * 3 + c] * 2 + out[(i + 1) * 3 + c]) / 4
        }
      }
    }
  }
}

/**
 * The rounded rectangle, pushed in and out as it goes. `offset(u, lap)` gets how
 * far round it is (0 to 1) and which lap, and returns [pixels outwards, depth].
 */
function displacedFrame(n, laps, box, radius, offset, out) {
  const count = n / laps
  const base = new Float32Array(count * 3)
  framePath(count, box, radius, base)
  const length = new Float32Array(count + 1)
  for (let i = 0; i < count; i++) {
    const a = i * 3
    const b = ((i + 1) % count) * 3
    length[i + 1] = length[i] + Math.hypot(base[b] - base[a], base[b + 1] - base[a + 1])
  }
  for (let lap = 0; lap < laps; lap++) {
    for (let i = 0; i < count; i++) {
      const a = ((i + count - 1) % count) * 3
      const b = ((i + 1) % count) * 3
      const tx = base[b] - base[a]
      const ty = base[b + 1] - base[a + 1]
      const size = Math.hypot(tx, ty) || 1
      const [push, depth] = offset(length[i] / length[count], lap)
      const k = (lap * count + i) * 3
      out[k] = base[i * 3] + (ty / size) * push
      out[k + 1] = base[i * 3 + 1] - (tx / size) * push
      out[k + 2] = depth
    }
  }
}

/**
 * Quilting: the strand goes round twice, weaving over and under itself into a
 * border of diamonds. `progress` opens them one after the other.
 */
export function quiltPath(n, box, radius, size, amplitude, thickness, progress, out) {
  const around = 2 * (box.width + box.height)
  // An odd number, so the second lap mirrors the first and the ends meet
  const diamonds = Math.round(around / size / 2) * 2 + 1
  const soft = 0.965 // keeps the points of the diamonds from being needle sharp
  displacedFrame(
    n,
    2,
    box,
    radius,
    (u, lap) => {
      const phase = (u + lap) * diamonds * Math.PI
      const open = Math.min(1, Math.max(0, (progress * 1.12 - u) / 0.12))
      const zigzag = Math.asin(soft * Math.sin(phase)) / Math.asin(soft)
      return [zigzag * amplitude * open, Math.cos(phase) * thickness * 1.3]
    },
    out
  )
}

const bump = (x, centre, width) => Math.exp(-(((x - centre) / width) ** 2))

/** A frame with a pulse. Calm: slow, low swells. Panic: heartbeats racing round it. */
export function pulsePath(n, box, radius, panic, amplitude, time, progress, out) {
  const beats = Math.max(3, Math.round((2 * (box.width + box.height)) / 420))
  displacedFrame(
    n,
    1,
    box,
    radius,
    (u) => {
      const turn = u * Math.PI * 2
      if (!panic) {
        return [(Math.sin(turn * 6 - time * 1.1) * 0.7 + Math.sin(turn * 4 + time * 0.7) * 0.3) * amplitude * progress, 0]
      }
      const x = (((u * beats - time * 0.42) % 1) + 1) % 1
      const beat = bump(x, 0.5, 0.017) - bump(x, 0.545, 0.016) * 0.38 + bump(x, 0.4, 0.03) * 0.14 + bump(x, 0.66, 0.04) * 0.2
      const nerves = Math.sin(turn * 31 + time * 26) * Math.sin(turn * 7 - time * 11) * 0.05
      return [(beat + nerves) * amplitude * progress, 0]
    },
    out
  )
}

/** Goes through a closed list of corners, rounding each one a little. */
function cornersPath(n, corners, radius, out) {
  const bend = 5 // points per corner
  const m = corners.length
  const lengthTo = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])
  const trims = corners.map((c, i) => Math.min(radius, lengthTo(c, corners[(i + 1) % m]) / 2, lengthTo(c, corners[(i + m - 1) % m]) / 2))
  const towards = (from, to, distance) => {
    const t = distance / (lengthTo(from, to) || 1)
    return [0, 1, 2].map((c) => from[c] + (to[c] - from[c]) * t)
  }
  const straights = corners.map((c, i) => Math.max(0, lengthTo(c, corners[(i + 1) % m]) - trims[i] - trims[(i + 1) % m]))
  const total = straights.reduce((sum, s) => sum + s, 0) || 1
  const available = n - m * bend
  let k = 0
  let travelled = 0
  let used = 0
  corners.forEach((corner, i) => {
    const enter = towards(corner, corners[(i + m - 1) % m], trims[i])
    const leave = towards(corner, corners[(i + 1) % m], trims[i])
    for (let j = 0; j < bend; j++) {
      const t = j / bend
      for (let c = 0; c < 3; c++) out[k++] = enter[c] * (1 - t) ** 2 + 2 * corner[c] * t * (1 - t) + leave[c] * t * t
    }
    travelled += straights[i]
    const upTo = i === m - 1 ? available : Math.round((available * travelled) / total)
    const count = upTo - used
    used = upTo
    const next = corners[(i + 1) % m]
    const end = towards(next, corner, trims[(i + 1) % m])
    for (let j = 0; j < count; j++) {
      for (let c = 0; c < 3; c++) out[k++] = leave[c] + ((end[c] - leave[c]) * j) / count
    }
  })
}

/**
 * A window frame: the box is the big pane, with a row of three smaller panes
 * above it. One continuous strand, so each bar is run down and straight back up.
 */
export function windowPath(n, box, light, thickness, out) {
  const { left, top, width, height } = box
  const right = left + width
  const bottom = top + height
  const head = top - Math.max(2, light)
  const d = thickness * 0.3
  const bar = (x) => [
    [x, head, d],
    [x, top, d],
    [x, top, -d],
    [x, head, -d]
  ]
  cornersPath(
    n,
    [
      [left, bottom, 0],
      [left, head, 0],
      ...bar(left + width / 3),
      ...bar(left + (width * 2) / 3),
      [right, head, 0],
      [right, top, d],
      [left, top, d],
      [left, top, -d],
      [right, top, -d],
      [right, bottom, 0]
    ],
    5,
    out
  )
}

/** Position along the outline (in points, fractional) closest to x, y. */
export function nearestOnPath(n, path, x, y) {
  let best = Infinity
  let at = 0
  for (let i = 0; i < n; i++) {
    const a = i * 3
    const b = ((i + 1) % n) * 3
    const dx = path[b] - path[a]
    const dy = path[b + 1] - path[a + 1]
    const length = dx * dx + dy * dy || 1
    const t = Math.min(1, Math.max(0, ((x - path[a]) * dx + (y - path[a + 1]) * dy) / length))
    const d = (path[a] + dx * t - x) ** 2 + (path[a + 1] + dy * t - y) ** 2
    if (d < best) {
      best = d
      at = i + t
    }
  }
  return at
}
