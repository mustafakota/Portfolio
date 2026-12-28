import { between, drawStrand, drawTab, fitCanvas, playScene, smooth, startTours } from './kit'

/* A receipt that keeps unrolling ------------------------------------------ */

playScene(document.querySelector('.scene'), {
  cuts: [0.36, 0.74],
  setup(scene, stage) {
    const receipt = scene.querySelector('.receipt')
    const roll = scene.querySelector('.receipt-roll')
    const canvas = scene.querySelector('canvas')
    let ctx
    let size = [0, 0]
    let paper = { x: 0, y: 0, w: 0, h: 0 }

    function measure() {
      const box = stage.getBoundingClientRect()
      const r = receipt.getBoundingClientRect()
      size = [box.width, box.height]
      ctx = fitCanvas(canvas, ...size)
      paper = { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height }
    }

    function render(p) {
      const k = 0.12 + 0.88 * smooth(between(p, 0.04, 0.84))
      const y = paper.y + paper.h * k
      const thick = 20 + (1 - k) * 64
      receipt.style.clipPath = `inset(0 -40px ${(1 - k) * 100}% -40px)`
      roll.style.height = `${thick}px`
      roll.style.transform = `translate(${paper.x - 5}px, ${y - thick / 2}px)`
      roll.style.width = `${paper.w + 10}px`
      // The strand is the rod the paper hangs on
      const end = [paper.x + paper.w + 46, y]
      ctx.clearRect(0, 0, ...size)
      drawStrand(ctx, [[-20, y], end])
      drawTab(ctx, ...end)
    }

    return { measure, render }
  }
})

/* What would you cut? ----------------------------------------------------- */

const rupees = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`

const cut = document.querySelector('.is-cut')
if (cut) {
  const boxes = [...cut.querySelectorAll('input')]
  const year = cut.querySelector('.cut-year')
  const month = cut.querySelector('.cut-month')
  const bar = cut.querySelector('.talk-bar span')
  const total = boxes.reduce((sum, box) => sum + Number(box.value), 0)

  const update = () => {
    const saved = boxes.filter((box) => box.checked).reduce((sum, box) => sum + Number(box.value), 0)
    year.textContent = rupees(saved)
    month.textContent = rupees(saved / 12)
    bar.style.transform = `scaleX(${saved / total})`
  }
  cut.hidden = false
  boxes.forEach((box) => box.addEventListener('change', update))
  update()
}

startTours()
