import { useEffect, useLayoutEffect, useRef } from 'react'
import { usePresence } from 'framer-motion'
import gsap from 'gsap'
import { X } from 'lucide-react'
import { prefersReducedMotion } from '../../hero/openingStore'
import { smallShot } from '../data/shotSizes'

/** Values that place `el` exactly over `from`. */
const matchRect = (el, from) => {
  const a = from.getBoundingClientRect()
  const b = el.getBoundingClientRect()
  if (!a.width || a.right < 0 || a.left > window.innerWidth || a.bottom < 0 || a.top > window.innerHeight) return null
  return { x: a.left - b.left, y: a.top - b.top, scale: a.width / b.width }
}

export default function ProjectModal({ project, next, findShot, onClose, onOpen }) {
  const rootRef = useRef(null)
  const shotRef = useRef(null)
  const closeRef = useRef(null)
  const first = useRef(true)
  const [isPresent, safeToRemove] = usePresence()

  useEffect(() => {
    window.lenis?.stop()
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus({ preventScroll: true })
    return () => {
      window.lenis?.start()
      document.body.style.overflow = ''
    }
  }, [])

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') return onClose()
      if (e.key !== 'Tab') return
      // Keep the keyboard inside the case study while it's open
      const items = [...rootRef.current.querySelectorAll('a[href], button')]
      const edge = e.shiftKey ? items[0] : items[items.length - 1]
      if (document.activeElement === edge || !rootRef.current.contains(document.activeElement)) {
        e.preventDefault()
        ;(e.shiftKey ? items[items.length - 1] : items[0]).focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  // Opening: the project's screenshot grows into the page
  useLayoutEffect(() => {
    const root = rootRef.current
    const opening = first.current
    root.scrollTop = 0
    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) return
      const source = opening && findShot(project.id)
      const from = source && matchRect(shotRef.current, source)
      const tl = gsap.timeline({ onComplete: () => (first.current = false) })
      if (opening) tl.fromTo('.case-back', { opacity: 0 }, { opacity: 1, duration: 0.45, ease: 'power2.out' }, 0)
      if (from) {
        tl.fromTo(
          shotRef.current,
          { ...from, transformOrigin: '0 0' },
          { x: 0, y: 0, scale: 1, duration: 0.95, ease: 'expo.inOut', clearProps: 'transform' },
          0
        )
      } else {
        tl.fromTo(shotRef.current, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, 0.05)
      }
      tl.fromTo(
        '.case-rise',
        { opacity: 0, y: 36 },
        { opacity: 1, y: 0, duration: 0.8, stagger: 0.07, ease: 'expo.out' },
        from ? 0.6 : 0.2
      )
    }, root)
    return () => ctx.revert()
  }, [project.id, findShot])

  // Closing: it shrinks back into its place in the row
  useEffect(() => {
    if (isPresent) return
    const root = rootRef.current
    if (prefersReducedMotion()) return safeToRemove()
    const source = findShot(project.id)
    const to = root.scrollTop < window.innerHeight * 0.6 && source && matchRect(shotRef.current, source)
    const tl = gsap.timeline({ onComplete: safeToRemove })
    if (to) {
      tl.to('.case-rise, .case-close', { opacity: 0, duration: 0.2 }, 0)
        .to(shotRef.current, { ...to, transformOrigin: '0 0', duration: 0.7, ease: 'expo.inOut' }, 0)
        .to('.case-back', { opacity: 0, duration: 0.4, ease: 'power2.in' }, 0.25)
    } else {
      tl.to(root, { opacity: 0, y: 40, duration: 0.35, ease: 'power2.in' })
    }
    return () => tl.kill()
  }, [isPresent, safeToRemove, findShot, project.id])

  const main = project.composition?.primary ?? { image: project.image, alt: `${project.title} main screen` }
  // The page's smaller copy stands in until the full-size screenshot has loaded
  const small = smallShot(main.image)
  const linkLabel =
    { aluxsystem: 'Open the app ↗', 'diamond-fibre': 'Visit the website ↗', unroll: 'Open the Figma prototype ↗' }[project.id] ??
    'View the file ↗'

  const parts = [
    { title: 'Introduction', text: project.intro, image: project.image1 },
    { title: 'The goal', text: project.goal, image: project.image2 },
    { title: 'Conclusion', text: project.conclusion }
  ]

  return (
    <div
      ref={rootRef}
      className="case no-scrollbar"
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-title"
      data-lenis-prevent="true"
    >
      <div className="case-back" />
      <button ref={closeRef} type="button" className="case-close" onClick={onClose} aria-label="Close the case study">
        <X size={22} />
      </button>

      <div className="case-body">
        <header className="case-title case-rise">
          <h2 id="case-title">{project.title}</h2>
          <p>{project.role}</p>
        </header>
        <img
          key={main.image}
          ref={shotRef}
          className="case-shot"
          src={main.image}
          alt={main.alt}
          width="1920"
          height="1080"
          style={small && { background: `url(${small}) center / 100% 100%` }}
        />

        <div className="case-head">
          <p className="case-tags case-rise">{project.tags.join(', ')}</p>
          <div className="case-rise">
            <p className="case-lead">{project.desc}</p>
            <div className="case-links">
              <a className="pill is-solid" href={project.link} target="_blank" rel="noopener noreferrer">
                {linkLabel}
              </a>
              <a className="pill" href={`/work/${project.id}/`}>
                Read the full story
              </a>
            </div>
          </div>
        </div>

        {parts.map(({ title, text, image }) => (
          <section key={title} className="case-part case-rise">
            <h3>{title}</h3>
            <p>{text}</p>
            {image && <img src={image} alt={`${project.title}, ${title.toLowerCase()}`} loading="lazy" />}
          </section>
        ))}

        {next && (
          <button type="button" className="case-next case-rise" onClick={() => onOpen(next)}>
            <span>Next project</span>
            {next.title}
          </button>
        )}
      </div>
    </div>
  )
}
