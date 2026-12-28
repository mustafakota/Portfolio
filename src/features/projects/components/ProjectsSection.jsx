import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { AnimatePresence } from 'framer-motion'
import { archiveProjects, featuredProjects } from '../data/projectsData'
import ProjectArchive from './ProjectArchive'
import ProjectComposition from './ProjectComposition'

gsap.registerPlugin(ScrollTrigger)

const loadModal = () => import('./ProjectModal')
const ProjectModal = lazy(loadModal)

// Everything that opens as a case study on this page
const caseStudies = [...featuredProjects, ...archiveProjects.filter((p) => p.id === 'unroll')]

const fromPath = () => {
  const match = window.location.pathname.match(/^\/work\/([^/]+)/)
  return (match && caseStudies.find((p) => p.id === match[1])) || null
}

/** The screenshot a case study grows out of, and shrinks back into. */
const findShot = (id) => document.querySelector(`[data-shot="${id}"]`)

/** Opens the case study on the screen the visitor is looking at. */
const inMood = (project, mood) => {
  if (!mood || mood === project.moods[0]) return project
  const { primary } = project.composition
  return { ...project, image2: primary.image, composition: { ...project.composition, primary: { ...primary, ...mood.primary } } }
}

function ProjectSlide({ project, onOpen }) {
  const [mood, setMood] = useState(project.moods?.[0])
  const shown = inMood(project, mood)
  return (
    <article className="work-slide">
      <div>
        <ProjectComposition project={project} mood={mood} onOpen={() => onOpen(shown)} />
        {mood && (
          <div className="mood">
            <p id="mood-label">Dayora changes its tone with your day.</p>
            <div className={`compare-switch is-${mood.id}`} role="group" aria-labelledby="mood-label">
              {project.moods.map((option) => (
                <button key={option.id} type="button" aria-pressed={option === mood} onClick={() => setMood(option)}>
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      <div className="work-text">
        <h3>{project.title}</h3>
        <p className="work-role">{project.role}</p>
        <p>{project.short}</p>
        <a
          className="pill"
          href={`/work/${project.id}/`}
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey) return
            event.preventDefault()
            onOpen(shown)
          }}
        >
          View case study<span className="sr-only">: {project.title}</span>
        </a>
      </div>
    </article>
  )
}

export default function ProjectsSection() {
  const sectionRef = useRef(null)
  const trackRef = useRef(null)
  const progressRef = useRef(null)
  const returnFocus = useRef(null)
  const [active, setActive] = useState(null)

  useEffect(() => {
    const onPopState = () => setActive(fromPath())
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const open = useCallback((project) => {
    returnFocus.current ??= document.activeElement
    setActive(project)
    window.history.pushState({ projectId: project.id }, '', `/work/${project.id}/`)
  }, [])

  const close = useCallback(() => {
    setActive(null)
    if (window.location.pathname.startsWith('/work/')) window.history.pushState(null, '', '/')
    returnFocus.current?.focus?.({ preventScroll: true })
    returnFocus.current = null
  }, [])

  const openFromLink = (event, project) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return
    event.preventDefault()
    open(project)
  }

  // Desktop: scrolling down moves the projects sideways
  useEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(min-width: 901px)', () => {
      const distance = () => trackRef.current.scrollWidth - window.innerWidth
      gsap
        .timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: sectionRef.current,
            pin: true,
            scrub: 0.6,
            start: 'top top',
            end: () => `+=${distance()}`,
            invalidateOnRefresh: true
          }
        })
        .to(trackRef.current, { x: () => -distance() }, 0)
        .fromTo(progressRef.current, { scaleX: 0 }, { scaleX: 1 }, 0)
    })
    return () => mm.revert()
  }, [])

  const next = active && caseStudies[(caseStudies.findIndex((p) => p.id === active.id) + 1) % caseStudies.length]

  return (
    <section id="projects" ref={sectionRef} className="work" onPointerEnter={loadModal}>
      <div ref={trackRef} className="work-track">
        <header className="work-intro">
          <h2>Selected work</h2>
          <p>A mattress maker’s website, software for window factories, and a to-do app that talks back.</p>
        </header>

        {featuredProjects.map((project) => (
          <ProjectSlide key={project.id} project={project} onOpen={open} />
        ))}

        <ProjectArchive onOpen={openFromLink} />
      </div>

      <div className="work-progress" aria-hidden="true">
        <span ref={progressRef} />
      </div>

      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {active && (
            <Suspense key="case" fallback={null}>
              <ProjectModal project={active} next={next} findShot={findShot} onClose={close} onOpen={open} />
            </Suspense>
          )}
        </AnimatePresence>,
        document.body
      )}
    </section>
  )
}
