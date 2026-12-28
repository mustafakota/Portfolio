import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { prefersReducedMotion } from '../../hero/openingStore'
import { aboutStatement } from '../data/aboutData'
import Toolkit from './Toolkit'
import WireframeCompare from './WireframeCompare'

export default function AboutSection() {
  const rootRef = useRef(null)
  const statementRef = useRef(null)

  useEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.about-word',
        { opacity: 0.16 },
        {
          opacity: 1,
          stagger: 0.05,
          ease: 'none',
          scrollTrigger: { trigger: statementRef.current, start: 'top 82%', end: 'bottom 48%', scrub: true }
        }
      )
    }, rootRef)
    return () => ctx.revert()
  }, [])

  return (
    <section id="about" ref={rootRef} className="wrap about">
      <h2 ref={statementRef} className="about-statement" aria-label={aboutStatement}>
        {aboutStatement.split(' ').map((word, i) => (
          <span key={i} aria-hidden="true">
            <span className="about-word">{word}</span>{' '}
          </span>
        ))}
      </h2>

      <div className="about-grid">
        <div className="about-text">
          <h3>Structure first, polish second.</h3>
          <p>Drag across the Diamond Fibre homepage to see the wireframe under the finished design.</p>
        </div>
        <WireframeCompare />
      </div>

      <Toolkit />
    </section>
  )
}
