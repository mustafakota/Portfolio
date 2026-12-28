import { useEffect, useRef, useState } from 'react'
import LoaderMarkup from './LoaderMarkup'
import { opening, prefersReducedMotion } from '../../features/hero/openingStore'

// Counts from when the loader was first seen
const MAX_TIME = 3500
const CURTAIN = 'cubic-bezier(0.87, 0, 0.13, 1)'

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const stageReady = () =>
  new Promise((resolve) => {
    if (opening.get().stageReady) return resolve()
    const stop = opening.subscribe(() => {
      if (!opening.get().stageReady) return
      stop()
      resolve()
    })
  })

/** The font stylesheets load without holding up the page, so the loader waits for them. */
const fontsReady = async () => {
  const links = [...document.querySelectorAll('link[data-font]')].filter((link) => link.media !== 'all')
  await Promise.all(
    links.map(
      (link) =>
        new Promise((resolve) => {
          link.addEventListener('load', resolve, { once: true })
          link.addEventListener('error', resolve, { once: true })
        })
    )
  )
  await Promise.allSettled(['700 1em "Clash Display"', '500 1em "Clash Display"', '400 1em Inter'].map((font) => document.fonts.load(font)))
}

/** Resolves once the thread has finished drawing itself. */
const threadDrawn = (root) =>
  Promise.allSettled([...root.querySelectorAll('.loader-rows, .loader-sheet')].flatMap((el) => el.getAnimations()).map((a) => a.finished))

/** The curtain opens. These also run off the main thread, so the page starting up can't hold them back. */
const openCurtain = (root) => {
  const play = (selector, frames, options) => root.querySelector(selector).animate(frames, { fill: 'forwards', ...options })
  if (prefersReducedMotion()) return [root.animate({ opacity: [1, 0] }, { duration: 200, fill: 'forwards' })]
  const slide = { duration: 900, delay: 100, easing: CURTAIN }
  return [
    play('.loader-knot', { opacity: [1, 0], transform: ['scale(1)', 'scale(1.25)'] }, { duration: 350, easing: 'ease-in' }),
    play('.is-top', { transform: ['translateY(0)', 'translateY(-100%)'] }, slide),
    play('.is-bottom', { transform: ['translateY(0)', 'translateY(100%)'] }, slide)
  ]
}

/** Covers the page only until the fonts and the 3D strand are really ready. */
export default function Preloader() {
  const rootRef = useRef(null)
  // The built page already has one, and it's moving: keep it, rather than swapping in a copy
  const [built] = useState(() => document.getElementById('loader'))

  useEffect(() => {
    const root = built ?? rootRef.current
    const started = (built && performance.getEntriesByName('first-contentful-paint')[0]?.startTime) || performance.now()
    let cancelled = false
    let exit = []

    document.body.style.overflow = 'hidden'

    const ready = Promise.all([fontsReady(), stageReady(), threadDrawn(root)])
    Promise.race([ready, wait(MAX_TIME - (performance.now() - started))]).then(() => {
      if (cancelled) return
      document.body.style.overflow = ''
      exit = openCurtain(root)
      opening.set({ revealed: true })
      Promise.all(exit.map((a) => a.finished)).then(
        () => (root.style.display = 'none'),
        () => {} // stopped halfway, because the page went away
      )
    })

    return () => {
      cancelled = true
      document.body.style.overflow = ''
      exit.forEach((a) => a.cancel())
    }
  }, [built])

  if (built) return null
  return (
    <div ref={rootRef} className="loader" role="status" aria-label="Loading">
      <LoaderMarkup />
    </div>
  )
}
