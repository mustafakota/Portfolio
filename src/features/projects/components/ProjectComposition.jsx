import { useRef } from 'react'
import gsap from 'gsap'
import { hasFinePointer, prefersReducedMotion } from '../../hero/openingStore'
import BrowserWindow from './BrowserWindow'

export default function ProjectComposition({ project, mood, onOpen }) {
  const rootRef = useRef(null)
  const front = useRef(null)
  const { primary, secondary } = project.composition
  const [first, second] = project.moods ?? []
  const changed = !!second && mood === second
  const over = (part) => second && { ...second[part], shown: changed }

  // The front window drifts with the mouse, so the two read as separate layers
  const drift = (x, y) => {
    if (!hasFinePointer() || prefersReducedMotion()) return
    if (!front.current) {
      const el = rootRef.current.querySelector('.mac-window-secondary')
      if (!el) return
      const move = { duration: 0.7, ease: 'power3.out' }
      front.current = { x: gsap.quickTo(el, 'x', move), y: gsap.quickTo(el, 'y', move) }
    }
    front.current.x(x)
    front.current.y(y)
  }

  return (
    <div
      ref={rootRef}
      className={`project-composition-wrap${changed ? ' is-changed' : ''}`}
      onClick={onOpen}
      role="button"
      tabIndex={0}
      aria-label={`Open the ${project.title} case study`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onOpen()
        }
      }}
      onPointerMove={(e) => {
        const r = rootRef.current.getBoundingClientRect()
        drift(((e.clientX - r.left) / r.width - 0.5) * 26, ((e.clientY - r.top) / r.height - 0.5) * 20)
      }}
      onPointerLeave={() => drift(0, 0)}
    >
      <BrowserWindow
        windowData={first ? { ...primary, ...first.primary } : primary}
        isPrimary
        shotId={project.id}
        strand={mood?.strand ?? project.strand}
        over={over('primary')}
      />
      {secondary && (
        <BrowserWindow
          windowData={first ? { ...secondary, ...first.secondary } : secondary}
          isPrimary={false}
          over={over('secondary')}
        />
      )}
    </div>
  )
}
