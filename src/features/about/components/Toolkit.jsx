import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { opening } from '../../hero/openingStore'
import { coffeeSteps, comments } from '../data/aboutData'

/* ------------------------------------------------------------------- tiles */

const channel = (v) => {
  const c = v / 255
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}
const luminance = ([r, g, b]) => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)

const BUTTON = [233, 231, 225]
const FAINT = [208, 205, 197]
const STRONG = [24, 24, 28]

/** Real contrast maths (WCAG 2), so the number on the tile is the true one. */
function ContrastTile({ onDone }) {
  const [amount, setAmount] = useState(0)
  const ink = FAINT.map((v, i) => Math.round(v + ((STRONG[i] - v) * amount) / 100))
  const ratio = (luminance(BUTTON) + 0.05) / (luminance(ink) + 0.05)
  const passes = ratio >= 4.5

  return (
    <div className="tile-play is-contrast">
      <div
        className="contrast-button"
        style={{ background: `rgb(${BUTTON})`, color: `rgb(${ink})`, fontSize: `${0.75 + amount * 0.0055}rem` }}
      >
        Book a table
      </div>
      <label className="tile-range">
        <span>
          Contrast {ratio.toFixed(1)} to 1 <b className={passes ? 'is-good' : ''}>{passes ? 'Readable' : 'Too faint'}</b>
        </span>
        <input
          type="range"
          min="0"
          max="100"
          value={amount}
          aria-valuetext={`${ratio.toFixed(1)} to 1`}
          onChange={(e) => {
            const next = Number(e.target.value)
            setAmount(next)
            if (next > 62) onDone()
          }}
        />
      </label>
    </div>
  )
}

function StepsTile({ onDone }) {
  const [removed, setRemoved] = useState([])
  const [wrong, setWrong] = useState(null)
  const left = coffeeSteps.filter((s) => !removed.includes(s.id))
  return (
    <div className="tile-play is-steps">
      <ul>
        <AnimatePresence initial={false} mode="popLayout">
          {left.map((step) => (
            <motion.li key={step.id} layout exit={{ opacity: 0, scale: 0.8 }} transition={{ duration: 0.3 }}>
              <button
                type="button"
                className={wrong === step.id ? 'is-wrong' : ''}
                aria-label={`Remove: ${step.label}`}
                onAnimationEnd={() => setWrong(null)}
                onClick={() => {
                  if (step.needed) return setWrong(step.id)
                  const next = [...removed, step.id]
                  setRemoved(next)
                  if (coffeeSteps.every((s) => s.needed || next.includes(s.id))) onDone()
                }}
              >
                {step.label}
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <p className="tile-readout">
        {left.length} steps{left.length === 3 ? ', and a coffee.' : ' to a coffee'}
      </p>
    </div>
  )
}

function FeedbackTile({ onDone }) {
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const { said, meant } = comments[index]
  return (
    <div className="tile-play is-feedback">
      <p className="feedback-said">“{said}”</p>
      <AnimatePresence mode="wait">
        <motion.p
          key={`${index}-${open}`}
          className="feedback-meant"
          role="status"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {open ? meant : ''}
        </motion.p>
      </AnimatePresence>
      <button
        type="button"
        className="tile-action"
        onClick={() => {
          if (open) {
            setIndex((index + 1) % comments.length)
            setOpen(false)
          } else {
            setOpen(true)
            onDone()
          }
        }}
      >
        {open ? 'Next comment' : 'What do they mean?'}
      </button>
    </div>
  )
}

/* ----------------------------------------------------------------- section */

const TILES = [
  { id: 'ui', skill: 'UI design', task: 'Nobody can read this button. Slide until they can.', Play: ContrastTile },
  { id: 'product', skill: 'Product thinking', task: 'Too many steps. Remove the ones nobody needs.', Play: StepsTile },
  { id: 'feedback', skill: 'User feedback', task: 'What people say is rarely the whole problem.', Play: FeedbackTile }
]

export default function Toolkit() {
  const [done, setDone] = useState([])
  const [active, setActive] = useState(null)
  const still = useReducedMotion()

  const finish = (id) => {
    if (done.includes(id)) return
    setDone([...done, id])
    if (!still) opening.ripple?.()
  }

  return (
    <div className="toolkit" id="toolkit">
      <header className="toolkit-head">
        <h2>Three small things to fix.</h2>
        <p role="status">
          {done.length === TILES.length ? (
            <>
              All three fixed. <a href="#contact">Now bring me yours.</a>
            </>
          ) : (
            `${done.length} of ${TILES.length} fixed`
          )}
        </p>
      </header>

      <div className="toolkit-grid">
        {TILES.map(({ id, skill, task, Play }) => (
          <article
            key={id}
            className={`tile is-${id}${done.includes(id) ? ' is-done' : ''}`}
            data-strand="frame"
            data-strand-group="toolkit"
            data-strand-gap="1"
            data-strand-radius="20"
            data-strand-active={active === id ? '' : undefined}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(id)}
            onFocus={() => setActive(id)}
            onBlur={() => setActive(null)}
          >
            <h3>{skill}</h3>
            <p>{task}</p>
            <Play done={done.includes(id)} onDone={() => finish(id)} />
          </article>
        ))}
      </div>
      <p className="toolkit-more">Also in the kit: Figma, prototyping, HTML and CSS, and AI-assisted development.</p>
    </div>
  )
}
