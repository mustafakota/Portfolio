/** What every story page shares: scenes driven by scrolling, and tours of real screens. */

export const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
export const clamp = (v) => Math.min(1, Math.max(0, v))
export const between = (v, from, to) => clamp((v - from) / (to - from))
export const smooth = (k) => k * k * (3 - 2 * k)
export const isLight = () => document.documentElement.dataset.theme === 'light'

/** A canvas sized to its box, drawn in CSS pixels. */
export function fitCanvas(canvas, width, height) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const ctx = canvas.getContext('2d')
  canvas.width = width * dpr
  canvas.height = height * dpr
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  return ctx
}

/**
 * Pins a scene and plays it from 0 to 1 as the page scrolls. It only draws while something moves.
 * `cuts` are the points where the headline changes. With reduced motion the plain layout stays.
 */
export function playScene(scene, { cuts, setup }) {
  if (!scene || reduced) return
  scene.classList.add('is-live')
  const stage = scene.querySelector('.scene-stage')
  const lines = [...scene.querySelectorAll('.scene-line')]
  const { measure, render } = setup(scene, stage)

  const draw = (p) => {
    render(p)
    const now = cuts.filter((cut) => p >= cut).length
    lines.forEach((line, i) => line.classList.toggle('is-now', i === now))
  }
  const target = () => clamp(-scene.getBoundingClientRect().top / (scene.offsetHeight - stage.offsetHeight))
  let shown = target()
  let frame = 0
  const tick = () => {
    const goal = target()
    shown += (goal - shown) * 0.16
    if (Math.abs(goal - shown) < 0.0005) shown = goal
    draw(shown)
    frame = shown === goal ? 0 : requestAnimationFrame(tick)
  }
  const refresh = () => {
    measure()
    draw(shown)
  }
  refresh()
  window.addEventListener('scroll', () => (frame ||= requestAnimationFrame(tick)), { passive: true })
  new ResizeObserver(refresh).observe(stage)
  document.fonts?.ready.then(refresh)
}

/** Buttons that move a real screenshot to the part they talk about. */
export function startTours() {
  document.querySelectorAll('.tour').forEach((tour) => {
    const view = tour.querySelector('.tour-view')
    const image = view.querySelector('img')
    const frame = view.querySelector('.tour-frame')
    const buttons = [...tour.querySelectorAll('button')]
    const full = [Number(image.getAttribute('width')), Number(image.getAttribute('height'))]
    let current = buttons[0]

    function show(button) {
      current = button
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)))
      const [x, y, w, h] = button.dataset.area.split(' ').map(Number)
      const W = view.clientWidth
      const H = view.clientHeight
      const fit = W / full[0]
      // Close enough to read, but never cutting off the part it's about
      const most = tour.classList.contains('is-phone') ? 1 : W < 600 ? 3.2 : 1.7
      // Fill the frame's height too, when the part still fits across
      const cover = H / (full[1] * fit)
      const least = w * fit * cover < W * 0.98 ? Math.max(1, cover) : 1
      const zoom = Math.max(least, Math.min(most,(W * 0.86) / (w * fit), (H * 0.86) / (h * fit)))
      const s = fit * zoom
      const pan = (centre, size, room) => Math.min(0, Math.max(room - size * s, room / 2 - centre * s))
      const left = pan(x + w / 2, full[0], W)
      const top = pan(y + h / 2, full[1], H)
      image.style.transform = `translate(${left}px, ${top}px) scale(${zoom})`
      const gap = 7
      frame.style.transform = `translate(${left + x * s - gap}px, ${top + y * s - gap}px)`
      frame.style.width = `${w * s + gap * 2}px`
      frame.style.height = `${h * s + gap * 2}px`
    }

    tour.classList.add('is-live')
    buttons.forEach((button) => button.addEventListener('click', () => show(button)))
    new ResizeObserver(() => show(current)).observe(view)
  })
}

/** The strand along a list of points. */
export function drawStrand(ctx, points, width = 5) {
  const [base, shine] = isLight() ? ['#1b1c20', '#8b8e97'] : ['#5f616a', '#eef0f4']
  const line = (colour, thick, shift) => {
    ctx.strokeStyle = colour
    ctx.lineWidth = thick
    ctx.beginPath()
    points.forEach(([x, y]) => ctx.lineTo(x + shift, y + shift))
    ctx.stroke()
  }
  line('rgb(0 0 0 / 0.35)', width + 1, 2)
  line(base, width, 0)
  line(shine, width * 0.42, -width * 0.12)
}

/** The orange tab at the end of it. */
export function drawTab(ctx, x, y, side = 14) {
  ctx.fillStyle = '#ff6a35'
  ctx.beginPath()
  ctx.roundRect(x - side / 2, y - side / 2, side, side, side * 0.2)
  ctx.fill()
}

/** Real screens you can tap through, like the prototype. */
export function startPrototype() {
  document.querySelectorAll('.proto').forEach((proto) => {
    const screens = [...proto.querySelectorAll('.proto-screen')]
    const says = proto.querySelector('.proto-says')

    function show(index, move) {
      screens.forEach((screen, i) => {
        screen.inert = i !== index
        screen.dataset.at = i < index ? 'before' : i > index ? 'after' : 'now'
      })
      says.textContent = screens[index].dataset.says
      if (move) screens[index].querySelector('button')?.focus({ preventScroll: true })
    }

    proto.classList.add('is-live')
    proto.querySelectorAll('.proto-screen button').forEach((button) =>
      button.addEventListener('click', () => {
        if (button.dataset.go) show(Number(button.dataset.go), true)
        else says.textContent = button.dataset.says
      })
    )
    show(0)
  })
}

/** A row of buttons where one is chosen. Calls back with the chosen button. */
export function startChoice(group, onChoose) {
  const buttons = [...group.querySelectorAll('button')]
  buttons.forEach((button) =>
    button.addEventListener('click', () => {
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)))
      onChoose(button)
    })
  )
}
