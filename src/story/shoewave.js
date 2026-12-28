import { between, drawStrand, drawTab, fitCanvas, playScene, smooth, startPrototype, startTours } from './kit'

/* A boot that comes undone ------------------------------------------------ */

const ROWS = 6

playScene(document.querySelector('.scene'), {
  cuts: [0.3, 0.68],
  setup(scene, stage) {
    const boot = scene.querySelector('.boot')
    const sides = [...scene.querySelectorAll('.leather')]
    const phone = scene.querySelector('.boot img')
    const canvas = scene.querySelector('canvas')
    let ctx
    let size = [0, 0]
    let top = 0
    let height = 0

    function measure() {
      size = [stage.clientWidth, stage.clientHeight]
      ctx = fitCanvas(canvas, ...size)
      top = boot.offsetTop
      height = size[1] - top
    }

    function render(p) {
      const undone = between(p, 0.08, 0.56)
      const open = smooth(between(p, 0.5, 0.86))
      const middle = size[0] / 2
      // Half the gap between the two sides: it loosens first, then opens past the phone
      const gap = 16 + smooth(undone) * 22 + open * (phone.offsetWidth / 2 + 30)
      sides[0].style.transform = `translateX(${middle - gap - size[0]}px)`
      sides[1].style.transform = `translateX(${middle + gap}px)`
      phone.style.transform = `translateX(-50%) scale(${0.92 + open * 0.08})`

      const inset = 34
      const hole = (side, row) => [middle + side * (gap + inset), top + height * (0.93 - (row / (ROWS - 1)) * 0.84)]
      ctx.clearRect(0, 0, ...size)
      for (let row = 0; row < ROWS; row++) {
        for (const side of [-1, 1]) {
          const [x, y] = hole(side, row)
          ctx.beginPath()
          ctx.arc(x, y, 9, 0, Math.PI * 2)
          ctx.fillStyle = '#c79a5b'
          ctx.fill()
          ctx.beginPath()
          ctx.arc(x, y, 5, 0, Math.PI * 2)
          ctx.fillStyle = '#1b0e08'
          ctx.fill()
        }
      }

      // The lace comes out from the top, one crossing at a time
      const left = (1 - undone) * ROWS
      if (left <= 0.02) return
      if (left > 0) {
        const k = Math.min(1, left)
        const [a, b] = [hole(-1, 0), hole(1, 0)]
        drawStrand(ctx, [a, [a[0] + (b[0] - a[0]) * k, b[1]]], 6)
      }
      const tails = []
      for (let row = 0; row < ROWS - 1; row++) {
        const k = Math.min(1, left - 1 - row)
        if (k <= 0) break
        const order = row % 2 ? [-1, 1] : [1, -1]
        for (const side of order) {
          const [x, y] = hole(side, row)
          const [tx, ty] = hole(-side, row + 1)
          const end = [x + (tx - x) * k, y + (ty - y) * k]
          drawStrand(ctx, [[x, y], end], 6)
          if (k < 1 || row === ROWS - 2) tails.push([end, -side])
        }
      }
      // The two loose ends, with the orange tips
      for (const [[x, y], side] of tails) {
        const curve = []
        for (let i = 0; i <= 14; i++) {
          const k = i / 14
          curve.push([x + side * k * 62, y - Math.sin(k * Math.PI) * 20 + k * k * 46])
        }
        drawStrand(ctx, curve, 6)
        drawTab(ctx, ...curve[14], 11)
      }
    }

    return { measure, render }
  }
})

startPrototype()
startTours()
