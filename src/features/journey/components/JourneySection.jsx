import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { experienceData } from '../data/experienceData'

gsap.registerPlugin(ScrollTrigger)

export default function JourneySection() {
  const rootRef = useRef(null)

  // Each stop lights up as the end of the strand reaches it
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.journey-stop').forEach((stop) => {
        ScrollTrigger.create({ trigger: stop, start: 'top 58%', toggleClass: 'is-reached', end: 'max' })
      })
    }, rootRef)
    return () => ctx.revert()
  }, [])

  return (
    <section id="journey" ref={rootRef} className="wrap journey">
      <h2>Where I’ve worked</h2>
      <div className="journey-line">
        <span className="journey-rail" data-strand="rail" aria-hidden="true" />
        <ol>
          {experienceData.map((stop) => (
            <li key={stop.role} className="journey-stop">
              <p className="journey-date">{stop.date}</p>
              <div>
                <h3>{stop.role}</h3>
                <p className="journey-place">{stop.place}</p>
                {stop.tasks && (
                  <ul>
                    {stop.tasks.map((task) => (
                      <li key={task}>{task}</li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
