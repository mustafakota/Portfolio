import { useEffect, useRef } from 'react'
import KnotStage from './KnotStage'
import { hasFinePointer, opening, prefersReducedMotion } from '../../features/hero/openingStore'

/**
 * Sits above the hero's name and portrait (so the strand can wrap around them)
 * and below all readable copy.
 */
export default function Background3D() {
  const containerRef = useRef(null)

  useEffect(() => {
    let stage
    const goFlat = () => opening.set({ available: false, stageReady: true, solved: true })
    try {
      stage = new KnotStage(containerRef.current, {
        reduced: prefersReducedMotion(),
        finePointer: hasFinePointer(),
        // The graphics chip can drop a page's 3D at any time. A dead canvas covers the
        // page in white, so take it away and carry on without it.
        onLost: () => {
          stage?.dispose()
          stage = null
          goFlat()
        }
      })
      if (import.meta.env.DEV) window.__knot = stage
      opening.set({ available: true })
    } catch (error) {
      console.warn('3D opening unavailable, showing the plain version.', error)
      goFlat()
    }
    return () => stage?.dispose()
  }, [])

  return <div ref={containerRef} className="knot-stage" aria-hidden="true" />
}
