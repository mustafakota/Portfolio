import { KNOT_PATH } from '../../features/hero/knotShape'

// The flipbook is a sheet of 8 by 6 pictures
const COLUMNS = 8
const ROWS = 6
const PICTURES = COLUMNS * ROWS

// Slow start, slow finish
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t))

const points = KNOT_PATH.match(/[\d.]+ [\d.]+/g).map((point) => point.split(' ').map(Number))
points.push(points[0])

/** The knot up to a point along it. Plain lines: dashes cost the graphics chip far more to draw. */
const threadUpTo = (part) => {
  const at = part * (points.length - 1)
  const whole = Math.floor(at)
  const drawn = points.slice(0, whole + 1)
  if (whole < at) drawn.push(points[whole].map((v, c) => +(v + (points[whole + 1][c] - v) * (at - whole)).toFixed(1)))
  return `M${drawn.map((point) => point.join(' ')).join('L')}`
}

/**
 * The thread drawing itself, as a flipbook. Drawing a line live needs the page's
 * main thread, which is busy starting React and the 3D at that very moment. Sliding
 * a finished sheet of pictures doesn't, so it stays smooth however busy the page is.
 */
export default function LoaderMarkup() {
  return (
    <>
      <div className="loader-panel is-top" />
      <div className="loader-panel is-bottom" />
      <span className="loader-warmup" aria-hidden="true" />
      <div className="loader-knot" aria-hidden="true">
        <div className="loader-rows">
          <svg className="loader-sheet" viewBox={`0 0 ${COLUMNS * 100} ${ROWS * 100}`}>
            {Array.from({ length: PICTURES }, (_, i) => (
              <path
                key={i}
                transform={`translate(${(i % COLUMNS) * 100} ${Math.floor(i / COLUMNS) * 100})`}
                d={threadUpTo(ease((i + 2) / (PICTURES + 1)))}
              />
            ))}
          </svg>
        </div>
      </div>
    </>
  )
}
