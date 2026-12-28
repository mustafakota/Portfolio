import { between, playScene, reduced, smooth, startTours } from './kit'
import { createStrand } from './strand'

/* The mess that becomes one card ------------------------------------------ */

function setup(scene, stage) {
  const card = scene.querySelector('.scene-card')
  const pieces = [...scene.querySelectorAll('.piece')]
  const strand = createStrand(scene.querySelector('canvas'))

  // Each value on a piece of paper has a copy that travels to its place on the card
  const flights = [...scene.querySelectorAll('[data-from]')].map((source) => {
    const slot = card.querySelector(`[data-to="${source.dataset.from}"]`)
    const copy = document.createElement('span')
    copy.className = 'scene-fly'
    copy.textContent = slot.textContent
    copy.setAttribute('aria-hidden', 'true')
    stage.append(copy)
    return { source, slot, copy, piece: source.closest('.piece') }
  })

  const middle = (el, box) => {
    const r = el.getBoundingClientRect()
    return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top]
  }

  function measure() {
    pieces.forEach((piece) => (piece.style.transform = ''))
    card.style.transform = 'none'
    const box = stage.getBoundingClientRect()
    const r = card.getBoundingClientRect()
    flights.forEach((flight) => {
      flight.start = middle(flight.source, box)
      flight.end = middle(flight.slot, box)
    })
    const gap = 13
    strand.resize(box.width, box.height, {
      x: r.left - box.left - gap,
      y: r.top - box.top - gap,
      w: r.width + gap * 2,
      h: r.height + gap * 2,
      r: 30
    })
  }

  function render(p) {
    strand.draw(between(p, 0.3, 0.86))

    pieces.forEach((piece, i) => {
      const leave = smooth(between(p, 0.34 + i * 0.05, 0.54 + i * 0.05))
      piece.style.opacity = 1 - leave
      piece.style.transform = `translateY(${(0.5 - p) * (i % 2 ? 50 : 26)}px) scale(${1 - leave * 0.08})`
    })

    const arrive = smooth(between(p, 0.42, 0.62))
    card.style.opacity = arrive
    card.style.transform = `translateY(${(1 - arrive) * 24}px)`

    flights.forEach(({ slot, copy, start, end }, i) => {
      const k = smooth(between(p, 0.4 + i * 0.05, 0.66 + i * 0.05))
      const lift = Math.sin(k * Math.PI) * -36
      copy.style.opacity = k > 0.02 && k < 1 ? 1 : 0
      copy.style.transform = `translate(${start[0] + (end[0] - start[0]) * k}px, ${start[1] + (end[1] - start[1]) * k + lift}px) translate(-50%, -50%)`
      slot.style.opacity = k < 1 ? 0 : 1
    })
  }

  return { measure, render }
}

playScene(document.querySelector('.scene'), { cuts: [0.24, 0.66], setup })
startTours()

/* Clearing the late list -------------------------------------------------- */

const late = document.querySelector('.late')
if (late) {
  const cards = [...late.querySelectorAll('.late-card')]
  const count = late.querySelector('.late-count b')
  const box = late.querySelector('.late-count')
  const done = late.querySelector('.late-done')
  const again = late.querySelector('.late-again')
  const left = () => cards.filter((card) => !card.hidden)

  const update = () => {
    const n = left().length
    count.textContent = n
    box.classList.toggle('is-clear', n === 0)
    done.hidden = n > 0
  }

  late.hidden = false
  cards.forEach((card) => {
    const button = card.querySelector('button')
    button.addEventListener('click', () => {
      if (card.classList.contains('is-done')) return
      card.classList.add('is-done')
      card.querySelector('.late-badge').textContent = 'Next call: Monday'
      setTimeout(
        () => {
          card.hidden = true
          update()
          ;(left()[0]?.querySelector('button') ?? again).focus({ preventScroll: true })
        },
        reduced ? 500 : 900
      )
    })
  })
  again.addEventListener('click', () => {
    cards.forEach((card) => {
      card.hidden = false
      card.classList.remove('is-done')
      card.querySelector('.late-badge').textContent = card.dataset.late
    })
    update()
    cards[0].querySelector('button').focus({ preventScroll: true })
  })
}
