import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { KNOT_PATH } from '../knotShape'
import { hasFinePointer, opening, prefersReducedMotion, useOpening } from '../openingStore'

const NAME = 'MUSTAFA'

// How far each letter sits from where it should be while the knot is tangled.
// y is a share of the letter height, r is degrees.
const MISPLACED = [
  { y: 0.05, r: -3 },
  { y: -0.07, r: 2 },
  { y: 0.09, r: 4 },
  { y: -0.04, r: -5 },
  { y: 0.08, r: 3 },
  { y: -0.09, r: -2 },
  { y: 0.04, r: 5 }
]

const scrollToSection = (event, target) => {
  event.preventDefault()
  if (window.lenis) window.lenis.scrollTo(target, { duration: 1.5 })
  else document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' })
}

export default function HeroSection() {
  const rootRef = useRef(null)
  const offRef = useRef(null)
  const { revealed, solved, available } = useOpening()

  // Entrance, once the loader opens
  useEffect(() => {
    if (!revealed) return
    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) {
        gsap.set('.opening-letter, .opening-rise', { opacity: 1, y: 0 })
        return
      }
      const size = parseFloat(getComputedStyle(rootRef.current.querySelector('.opening-name')).fontSize)
      const tangled = !opening.get().solved
      gsap
        .timeline({ defaults: { ease: 'expo.out' } })
        .fromTo('.opening-portrait', { opacity: 0 }, { opacity: 1, duration: 0.9, ease: 'power2.out' }, 0)
        .fromTo(
          '.opening-letter',
          { opacity: 0, y: size * 0.7, rotation: (i) => MISPLACED[i].r * 3 },
          {
            opacity: 1,
            y: (i) => (tangled ? MISPLACED[i].y * size : 0),
            rotation: (i) => (tangled ? MISPLACED[i].r : 0),
            duration: 1.3,
            stagger: 0.05
          },
          0.25
        )
        .fromTo('.opening-rise', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1.1, stagger: 0.07 }, 0.6)
    }, rootRef)
    return () => ctx.revert()
  }, [revealed])

  // The letters fall into line when the knot comes loose, and drift again when it's re-tangled
  const settled = useRef(false)
  useEffect(() => {
    if (!revealed || prefersReducedMotion()) return
    if (!settled.current && !solved) return
    settled.current = true

    const root = rootRef.current
    const size = parseFloat(getComputedStyle(root.querySelector('.opening-name')).fontSize)
    const letters = root.querySelectorAll('.opening-letter')
    const readout = offRef.current
    const updateReadout = () => {
      let off = 0
      letters.forEach((letter) => (off = Math.max(off, Math.abs(gsap.getProperty(letter, 'y')))))
      readout.textContent = `${Math.round(off)} px off`
    }

    const tl = gsap.timeline()
    if (solved) {
      tl.set('.opening-guide', { opacity: 1 })
        .fromTo('.opening-guide', { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: 'expo.inOut' }, 0.15)
        .to(readout, { opacity: 1, duration: 0.3 }, 0.5)
        .to(
          letters,
          {
            y: 0,
            rotation: 0,
            opacity: 1,
            duration: 1,
            stagger: { each: 0.07, from: 'end' },
            ease: 'back.out(1.6)',
            overwrite: true,
            onUpdate: updateReadout
          },
          0.6
        )
        .to(['.opening-guide', readout], { opacity: 0, duration: 0.6 }, 2.9)
    } else {
      tl.to(letters, {
        y: (i) => MISPLACED[i].y * size,
        rotation: (i) => MISPLACED[i].r,
        duration: 1.1,
        stagger: 0.04,
        ease: 'back.out(1.4)',
        overwrite: true
      })
      tl.to(['.opening-guide', readout], { opacity: 0, duration: 0.2 }, 0)
    }
    return () => tl.kill()
  }, [solved, revealed])

  const hint = hasFinePointer() ? 'Pull the orange tab.' : 'Tap the knot.'

  return (
    <section id="home" ref={rootRef} className={`opening${solved ? ' is-solved' : ''}${available ? '' : ' is-flat'}`}>
      <div className="opening-stage">
        <div className="opening-portrait" data-strand="portrait">
          <img
            src="/portrait-840.webp"
            srcSet="/portrait-480.webp 480w, /portrait-840.webp 840w"
            sizes="(max-width: 900px) 60vw, 380px"
            alt="Portrait of Mustafa Kota"
            loading="eager"
            fetchPriority="high"
            decoding="async"
            width="840"
            height="1120"
            draggable="false"
          />
        </div>

        <h1 className="opening-name">
          <span className="sr-only">Mustafa Kota, Product Designer</span>
          <span className="opening-role opening-rise" aria-hidden="true">
            Product Designer
          </span>
          <span className="opening-word" aria-hidden="true">
            {[...NAME].map((letter, i) => (
              <span key={i} className="opening-letter">
                {letter}
              </span>
            ))}
            <span className="opening-guide is-cap" />
            <span className="opening-guide is-base" />
            <span ref={offRef} className="opening-off" />
          </span>
        </h1>
      </div>

      <div className="opening-copy">
        <h2 className="opening-headline opening-rise">
          I design and build digital products <span>that solve real problems.</span>
        </h2>

        {available && (
          <div className="opening-toggle-wrap opening-rise">
            <p className="opening-caption" role="status">
              {solved ? 'This is the part I do.' : `Every project starts like this. ${hint}`}
            </p>
            <button type="button" className="opening-toggle" onClick={() => opening.toggle?.()}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
                <path className="is-knot" d={KNOT_PATH} transform="scale(0.24)" />
                <path className="is-arch" d="M6 20.500V10a6 6 0 0 1 12 0v10.500Z" />
              </svg>
              {solved ? 'Tangle it again' : 'Untangle it'}
            </button>
          </div>
        )}

        <div className="opening-side opening-rise">
          <p>Product design, UI/UX and front-end, from the first rough idea to the thing people use.</p>
          <div className="opening-actions">
            <a className="is-primary" href="#projects" onClick={(e) => scrollToSection(e, '#projects')}>
              View projects
            </a>
            <a href="#contact" onClick={(e) => scrollToSection(e, '#contact')}>
              Contact me
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
