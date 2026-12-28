import { between, drawStrand, drawTab, fitCanvas, isLight, playScene, smooth, startPrototype, startTours } from './kit'

/* One route through the whole trip ---------------------------------------- */

playScene(document.querySelector('.scene'), {
  cuts: [0.3, 0.72],
  setup(scene, stage) {
    const stops = [...scene.querySelectorAll('.trip img')]
    const canvas = scene.querySelector('canvas')
    let ctx
    let size = [0, 0]
    let apart = 0

    function measure() {
      size = [stage.clientWidth, stage.clientHeight]
      ctx = fitCanvas(canvas, ...size)
      apart = Math.max(size[0] * 0.46, stops[0].offsetWidth * 1.5)
    }

    function render(p) {
      // It rests at every stop
      const at = smooth(between(p, 0.1, 0.42)) + smooth(between(p, 0.55, 0.88))
      stops.forEach((stop, i) => {
        const away = i - at
        const near = Math.max(0, 1 - Math.abs(away))
        stop.style.transform = `translateX(calc(-50% + ${away * apart}px)) scale(${0.84 + near * 0.16})`
        stop.style.opacity = 0.35 + near * 0.65
      })

      const middle = size[0] / 2
      const road = (x) => {
        const along = (x - middle) / apart + at
        return size[1] * (0.57 - Math.sin(along * Math.PI * 2) * 0.17 - Math.sin(along * 3.1) * 0.03)
      }
      const path = (from, to) => {
        const points = []
        for (let x = from; x <= to; x += 6) points.push([x, road(x)])
        return points
      }
      ctx.clearRect(0, 0, ...size)
      // Still to come: only a dotted line on the map
      ctx.setLineDash([1, 15])
      ctx.strokeStyle = isLight() ? 'rgb(20 22 28 / 0.5)' : 'rgb(255 255 255 / 0.5)'
      ctx.lineWidth = 4
      ctx.beginPath()
      path(middle, middle + (2 - at) * apart).forEach((point) => ctx.lineTo(...point))
      ctx.stroke()
      ctx.setLineDash([])
      drawStrand(ctx, path(-12, middle))
      drawTab(ctx, middle, road(middle))
    }

    return { measure, render }
  }
})

startPrototype()
startTours()
