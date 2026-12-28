import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { prefersReducedMotion } from '../../hero/openingStore'

gsap.registerPlugin(ScrollTrigger)

/** The same page as the screenshot, drawn as a wireframe on the same coordinates. */
function Wireframe() {
  const bar = (x, y, w, h = 12) => <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} rx={h / 2} className="wf-bar" />
  const note = (x, y, text, w) => (
    <g key={text}>
      <rect x={x} y={y} width={w} height="34" rx="6" className="wf-note" />
      <text x={x + 13} y={y + 23} className="wf-note-text">
        {text}
      </text>
    </g>
  )
  return (
    <svg className="compare-wire" viewBox="0 0 1422 804" aria-hidden="true">
      <rect width="1422" height="804" className="wf-page" />
      <line x1="0" y1="88" x2="1422" y2="88" className="wf-line" />
      <rect x="131" y="25" width="135" height="37" rx="4" className="wf-box" />
      <text x="198" y="50" textAnchor="middle" className="wf-label">
        Logo
      </text>
      {[
        [412, 40],
        [492, 78],
        [612, 147],
        [799, 64],
        [903, 53]
      ].map(([x, w]) => bar(x, 38, w))}
      <line x1="412" y1="57" x2="452" y2="57" className="wf-accent" />
      <rect x="1070" y="27" width="117" height="34" rx="8" className="wf-box" />
      <rect x="1199" y="25" width="115" height="38" rx="8" className="wf-box" />

      <text x="97" y="210" className="wf-head">
        Mattresses,
      </text>
      <text x="97" y="288" className="wf-head">
        Razais and More.
      </text>
      <text x="97" y="368" className="wf-head is-light">
        Manufactured
      </text>
      <text x="97" y="446" className="wf-head is-light">
        in Ratlam.
      </text>
      {bar(98, 500, 574)}
      {bar(98, 533, 572)}
      {bar(98, 565, 244)}
      <rect x="98" y="624" width="212" height="50" rx="25" className="wf-box is-main" />
      {bar(126, 643, 154)}
      <rect x="324" y="624" width="225" height="50" rx="12" className="wf-box" />
      {bar(350, 643, 174)}
      <line x1="98" y1="702" x2="784" y2="702" className="wf-line" />
      {bar(98, 722, 134, 9)}
      {bar(271, 722, 155, 9)}

      <rect x="841" y="278" width="472" height="324" rx="24" className="wf-box" />
      <path d="M848 285 1306 595M1306 285 848 595" className="wf-line" />
      <rect x="817" y="449" width="186" height="185" rx="16" className="wf-box is-card" />
      <rect x="827" y="459" width="166" height="124" rx="10" className="wf-box" />
      <path d="M830 462 990 580M990 462 830 580" className="wf-line" />
      {bar(831, 594, 84, 8)}
      {bar(831, 609, 156, 8)}

      {note(560, 170, 'One clear promise', 176)}
      {note(570, 632, 'Two ways to enquire', 194)}
      {note(1090, 232, 'The product, up close', 208)}
    </svg>
  )
}

export default function WireframeCompare() {
  const rootRef = useRef(null)
  const tween = useRef(null)
  // How much of the finished design is showing, 0 to 100
  const [shown, setShown] = useState(() => (prefersReducedMotion() ? 50 : 0))

  const slideTo = (value, duration = 0.9) => {
    tween.current?.kill()
    if (prefersReducedMotion()) return setShown(value)
    const state = { value: shown }
    tween.current = gsap.to(state, {
      value,
      duration,
      ease: 'power3.inOut',
      onUpdate: () => setShown(state.value)
    })
  }

  // First view: the finished design wipes in half way, which shows it can be moved
  useEffect(() => {
    if (prefersReducedMotion()) return
    const state = { value: 0 }
    const trigger = ScrollTrigger.create({
      trigger: rootRef.current,
      start: 'top 55%',
      once: true,
      onEnter: () => {
        tween.current = gsap.to(state, {
          value: 58,
          duration: 1.8,
          delay: 0.5,
          ease: 'power3.inOut',
          onUpdate: () => setShown(state.value)
        })
      }
    })
    return () => {
      trigger.kill()
      tween.current?.kill()
    }
  }, [])

  return (
    <div ref={rootRef} className="compare">
      <div
        className="compare-screen"
        data-strand="frame"
        data-strand-gap="8"
        data-strand-radius="14"
        data-strand-bead={(shown / 100).toFixed(3)}
      >
        <img
          src="/shots/diamond-fibre-home.webp"
          alt="Finished homepage of Diamond Fibre, a mattress and quilt maker in Ratlam"
          width="1422"
          height="804"
          loading="lazy"
          draggable="false"
        />
        <div className="compare-layer" style={{ clipPath: `inset(0 0 0 ${shown}%)` }}>
          <Wireframe />
        </div>
        <span className="compare-line" style={{ left: `${shown}%` }} aria-hidden="true" />
        <input
          type="range"
          min="0"
          max="100"
          step="1"
          value={Math.round(shown)}
          aria-label="Compare the wireframe with the finished design"
          aria-valuetext={`${Math.round(shown)}% finished design`}
          onPointerDown={() => tween.current?.kill()}
          onChange={(e) => {
            tween.current?.kill()
            setShown(Number(e.target.value))
          }}
        />
      </div>

      <div className="compare-switch" role="group" aria-label="Show">
        <button type="button" aria-pressed={shown < 50} onClick={() => slideTo(0)}>
          Wireframe
        </button>
        <button type="button" aria-pressed={shown >= 50} onClick={() => slideTo(100)}>
          Finished
        </button>
      </div>
    </div>
  )
}
