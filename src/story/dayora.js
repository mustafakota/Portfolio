import { between, fitCanvas, playScene, smooth, startChoice, startTours } from './kit'

/* From a kind evening to a late night ------------------------------------- */

const CALM = [63, 168, 164]
const LATER = [226, 160, 62]
const PANIC = [226, 65, 58]

/** One heartbeat, for x from 0 to 1. */
const beat = (x) => {
  const bump = (centre, width, height) => height * Math.exp(-(((x - centre) / width) ** 2))
  return bump(0.3, 0.045, 0.18) + bump(0.44, 0.016, -0.24) + bump(0.49, 0.02, 1) + bump(0.545, 0.018, -0.42) + bump(0.7, 0.06, 0.24)
}

playScene(document.querySelector('.scene'), {
  cuts: [0.36, 0.64],
  setup(scene, stage) {
    const box = scene.querySelector('.night')
    const late = scene.querySelector('.night-late')
    const clock = scene.querySelector('.night-clock')
    const pulse = scene.querySelector('.night-pulse')
    const canvas = scene.querySelector('canvas')
    let ctx
    let size = [0, 0]
    let y = 0

    function measure() {
      const outer = stage.getBoundingClientRect()
      const gap = pulse.getBoundingClientRect()
      size = [outer.width, outer.height]
      ctx = fitCanvas(canvas, ...size)
      y = gap.top - outer.top + gap.height * 0.62
    }

    function render(p) {
      const k = smooth(between(p, 0.4, 0.7))
      const [from, to, part] = k < 0.5 ? [CALM, LATER, k * 2] : [LATER, PANIC, k * 2 - 1]
      const colour = from.map((v, i) => Math.round(v + (to[i] - v) * part))
      late.style.clipPath = `inset(0 0 0 ${(1 - k) * 100}%)`
      box.style.setProperty('--glow', colour.join(' '))

      // 7 pm to 1 am, in steps of five minutes
      const minutes = Math.round((between(p, 0.06, 0.86) * 360) / 5) * 5
      const hour = 7 + Math.floor(minutes / 60)
      clock.textContent = `${hour > 12 ? hour - 12 : hour}:${String(minutes % 60).padStart(2, '0')} ${hour >= 12 ? 'am' : 'pm'}`

      const height = Math.min(50, size[1] * 0.06)
      const every = 260 - k * 90
      const at = (x) => {
        const along = (x + p * 2400) / every
        const swell = Math.sin(along * Math.PI * 2) * 7 * (1 - k)
        return y - swell - beat(along - Math.floor(along)) * height * k
      }
      ctx.clearRect(0, 0, ...size)
      const line = (style, width, shift) => {
        ctx.strokeStyle = style
        ctx.lineWidth = width
        ctx.beginPath()
        for (let x = -10; x <= size[0] + 10; x += 2) ctx.lineTo(x, at(x) + shift)
        ctx.stroke()
      }
      line(`rgb(${colour.map((v) => Math.round(v * 0.62)).join()})`, 5, 0)
      line(`rgb(${colour.map((v) => Math.round(v + (255 - v) * 0.45)).join()})`, 2, -0.8)
      const x = size[0] / 2
      ctx.fillStyle = '#ff6a35'
      ctx.beginPath()
      ctx.roundRect(x - 7, at(x) - 7, 14, 14, 3)
      ctx.fill()
    }

    return { measure, render }
  }
})

/* Let it talk to you ------------------------------------------------------ */

// The app's own words, taken from its two screens
const WORDS = {
  evening: { title: 'Steady Progress', says: 'You’re doing well. Focus on the next item.', tasks: ['You got this.', 'You got this.', 'You got this.'] },
  late: {
    title: 'Reality Check',
    says: 'It’s late. You’re pretending to be productive. Go to sleep.',
    tasks: ['Stay ignorant, I guess.', 'This won’t do itself.', 'This won’t do itself.']
  }
}

const talk = document.querySelector('.talk')
if (talk) {
  const tasks = [...talk.querySelectorAll('.talk-task')]
  const boxes = tasks.map((task) => task.querySelector('input'))
  let mood = 'evening'

  const update = () => {
    const words = WORDS[mood]
    const done = boxes.filter((box) => box.checked).length
    talk.dataset.mood = mood
    talk.querySelector('.talk-title').textContent = words.title
    talk.querySelector('.talk-says').textContent = words.says
    talk.querySelector('.talk-score b').textContent = `${Math.round((done / boxes.length) * 100)}%`
    talk.querySelector('.talk-bar span').style.transform = `scaleX(${done / boxes.length})`
    tasks.forEach((task, i) => (task.querySelector('small').textContent = boxes[i].checked ? 'Done' : words.tasks[i]))
  }

  talk.hidden = false
  boxes.forEach((box) => box.addEventListener('change', update))
  startChoice(talk.querySelector('.story-choice'), (button) => {
    mood = button.dataset.mood
    update()
  })
  update()
}

startTours()
