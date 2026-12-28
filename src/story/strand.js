import { knotPoint } from '../features/hero/knotShape'

const COUNT = 260
const RUNS = 65
const BEAD = Math.round(COUNT * 0.62)

const COLOURS = {
  dark: { edge: '#050506', low: [70, 72, 80], high: [236, 237, 242] },
  light: { edge: '#f0f0f2', low: [22, 23, 27], high: [128, 131, 141] }
}

/** Points around a rounded rectangle, clockwise from the middle of its left side. */
function framePoints({ x, y, w, h, r }) {
  const quarter = (Math.PI / 2) * r
  const sides = [h / 2 - r, quarter, w - 2 * r, quarter, h - 2 * r, quarter, w - 2 * r, quarter, h / 2 - r]
  const total = sides.reduce((sum, side) => sum + side, 0)
  const corner = (cx, cy, from, k) => {
    const a = from + (k * Math.PI) / 2
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]
  }
  return Array.from({ length: COUNT }, (_, i) => {
    let d = (i / COUNT) * total
    let side = 0
    while (side < 8 && d > sides[side]) d -= sides[side++]
    const k = d / sides[side]
    switch (side) {
      case 0:
        return [x, y + h / 2 - d]
      case 1:
        return corner(x + r, y + r, Math.PI, k)
      case 2:
        return [x + r + d, y]
      case 3:
        return corner(x + w - r, y + r, -Math.PI / 2, k)
      case 4:
        return [x + w, y + r + d]
      case 5:
        return corner(x + w - r, y + h - r, 0, k)
      case 6:
        return [x + w - r - d, y + h]
      case 7:
        return corner(x + r, y + h - r, Math.PI / 2, k)
      default:
        return [x, y + h - r - d]
    }
  })
}

/**
 * The homepage's strand, drawn flat for story pages: a knot that opens up into a frame.
 * Nothing is loaded for it and it only draws when asked.
 */
export function createStrand(canvas) {
  const ctx = canvas.getContext('2d')
  const from = []
  let to = []
  let size = [0, 0]
  let last = 0

  function resize(width, height, frame) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    size = [width, height]
    canvas.width = width * dpr
    canvas.height = height * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.lineJoin = 'round'
    const scale = Math.min(width * 0.27, height * 0.19) // stays below the headline
    const p = [0, 0, 0]
    for (let i = 0; i < COUNT; i++) {
      knotPoint((i / COUNT) * Math.PI * 4, p)
      from[i] = [width / 2 + p[0] * scale * (width > height ? 1.6 : 1), frame.y + frame.h / 2 - p[1] * scale, p[2]]
    }
    to = framePoints(frame)
    draw(last)
  }

  function draw(progress) {
    last = progress
    if (!to.length) return
    const { edge, low, high } = COLOURS[document.documentElement.dataset.theme === 'light' ? 'light' : 'dark']
    const width = Math.min(8, 5 + size[0] / 480)

    const points = from.map(([x, y, z], i) => {
      // The far end lets go first, so it uncoils instead of cross-fading
      const apart = Math.abs(i - BEAD)
      const late = (Math.min(apart, COUNT - apart) / COUNT) * 0.7
      const k = Math.min(1, Math.max(0, (progress - late) / 0.65))
      const e = k * k * (3 - 2 * k)
      return [x + (to[i][0] - x) * e, y + (to[i][1] - y) * e, z * (1 - e)]
    })
    const at = (i) => points[(i + COUNT) % COUNT]
    const trace = (a, b, shift) => {
      ctx.beginPath()
      for (let i = a; i <= b; i++) ctx.lineTo(at(i)[0] + shift, at(i)[1] + shift)
      ctx.stroke()
    }

    ctx.clearRect(0, 0, ...size)
    const step = COUNT / RUNS
    const runs = Array.from({ length: RUNS }, (_, n) => n * step).sort((a, b) => at(a)[2] - at(b)[2])
    for (const a of runs) {
      const b = a + step
      const angle = Math.atan2(at(b)[1] - at(a)[1], at(b)[0] - at(a)[0])
      const shine = 0.5 + 0.5 * Math.sin(angle * 2 + 0.9)
      // A gap in the page's colour keeps the strand on top apart from the one below
      ctx.lineCap = 'butt'
      ctx.strokeStyle = edge
      ctx.lineWidth = width + 5
      if (progress < 0.98) trace(a, b, 0)
      ctx.lineCap = 'round'
      ctx.strokeStyle = `rgb(${low.join()})`
      ctx.lineWidth = width
      trace(a, b, 0)
      ctx.strokeStyle = `rgb(${low.map((v, i) => Math.round(v + (high[i] - v) * (0.35 + shine * 0.65))).join()})`
      ctx.lineWidth = width * 0.42
      // Runs past both ends, so the joins between pieces don't show
      trace(a - 1, b + 1, -width * 0.12)
    }

    const [x, y] = at(BEAD)
    const [nx, ny] = at(BEAD + 1)
    const s = width * 2.1
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(Math.atan2(ny - y, nx - x))
    ctx.fillStyle = '#ff6a35'
    ctx.beginPath()
    ctx.roundRect(-s / 2, -s / 2, s, s, s * 0.2)
    ctx.fill()
    ctx.restore()
  }

  return { resize, draw }
}
