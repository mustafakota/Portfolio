import { between, fitCanvas, playScene, smooth, startChoice, startTours } from './kit'

/* Four fabrics sewn into one website -------------------------------------- */

// Where each fabric starts, as a share of the screen, and its tilt
const SCATTER = [
  [-0.2, 0.02, -9],
  [0.21, -0.01, 7],
  [-0.23, 0.06, 6],
  [0.2, 0.05, -8]
]
const STITCH = 13
const GAP = 9

playScene(document.querySelector('.scene'), {
  cuts: [0.26, 0.8],
  setup(scene, stage) {
    const quilt = scene.querySelector('.quilt')
    const patches = [...scene.querySelectorAll('.patch')]
    const bar = scene.querySelector('.quilt-bar')
    const canvas = scene.querySelector('canvas')
    let ctx
    let size = [0, 0]
    let points = []
    let lengths = []

    function measure() {
      const box = stage.getBoundingClientRect()
      const r = quilt.getBoundingClientRect()
      size = [box.width, box.height]
      ctx = fitCanvas(canvas, ...size)
      const inset = 9
      const [x, y, w, h] = [r.left - box.left, r.top - box.top, r.width, r.height]
      const [left, right, top, bottom] = [x + inset, x + w - inset, y + inset, y + h - inset]
      const [cx, cy] = [x + w / 2, y + h / 2]
      // In from the left, along the middle seam, round the edge, then down the other seam
      // (null: the needle passes under the fabric to get there)
      points = [[-20, cy], [left, cy], [right, cy], [right, bottom], [left, bottom], [left, top], [right, top], [right, cy]]
      points.push(null, [cx, top], [cx, bottom])
      lengths = points.map((point, i) => {
        const before = points[i - 1]
        return point && before ? Math.hypot(point[0] - before[0], point[1] - before[1]) : 0
      })
    }

    function stroke(from, to, colour, width) {
      ctx.strokeStyle = colour
      ctx.lineWidth = width
      ctx.beginPath()
      ctx.moveTo(...from)
      ctx.lineTo(...to)
      ctx.stroke()
    }

    function thread(from, to, colour) {
      ctx.save()
      ctx.translate(1, 2)
      stroke(from, to, 'rgb(0 0 0 / 0.6)', 6.5)
      ctx.restore()
      stroke(from, to, colour, 5)
      stroke([from[0], from[1] - 0.8], [to[0], to[1] - 0.8], '#fff4e6', 2)
    }

    function sew(progress) {
      ctx.clearRect(0, 0, ...size)
      if (progress <= 0) return
      let left = progress * lengths.reduce((sum, l) => sum + l, 0)
      let needle = null
      for (let i = 1; i < points.length && left > 0; i++) {
        const length = lengths[i]
        if (!length) continue
        const [ax, ay] = points[i - 1]
        const [ux, uy] = [(points[i][0] - ax) / length, (points[i][1] - ay) / length]
        const at = (d) => [ax + ux * d, ay + uy * d]
        const end = Math.min(left, length)
        if (i === 1) thread(at(0), at(end), '#b9794f')
        else for (let d = GAP; d < end; d += STITCH + GAP) thread(at(d), at(Math.min(d + STITCH, end)), '#f0cfa8')
        needle = { tip: at(end + 26), eye: at(end - 8) }
        left -= length
      }
      if (progress < 1 && needle) {
        stroke(needle.eye, needle.tip, 'rgb(0 0 0 / 0.4)', 6)
        stroke(needle.eye, needle.tip, '#e8e9ee', 3.5)
      }
    }

    function render(p) {
      const together = smooth(between(p, 0.14, 0.44))
      patches.forEach((patch, i) => {
        const [x, y, tilt] = SCATTER[i]
        const away = 1 - together
        // On a narrow screen there's no room to the sides, so they spread up and down
        const across = x * size[0] * (size[0] < 760 ? 0.1 : 1)
        const down = size[0] < 760 ? (i < 2 ? -0.09 : 0.1) * size[1] + y * 300 : y * size[1]
        patch.style.transform = `translate(${across * away}px, ${down * away}px) rotate(${tilt * away}deg)`
      })
      sew(between(p, 0.4, 0.82))
      const open = smooth(between(p, 0.82, 0.92))
      bar.style.opacity = open
      bar.style.transform = `translateY(${(1 - open) * 14}px)`
    }

    return { measure, render }
  }
})

/* Sizes ------------------------------------------------------------------- */

const sizes = document.querySelector('.sizes')
if (sizes) {
  const bed = sizes.querySelector('.bed')
  const says = sizes.querySelector('.sizes-says')
  sizes.hidden = false
  startChoice(sizes, (button) => {
    bed.style.setProperty('--wide', button.dataset.wide)
    bed.classList.toggle('is-double', button.dataset.wide === '6')
    says.textContent = button.dataset.says
  })
}

startTours()
