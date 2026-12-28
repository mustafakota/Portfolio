/**
 * The tangled shape: a trefoil knot with uneven loops, so it reads as a mess
 * and not a logo. One loop points left, passing behind at the top and in front
 * at the bottom, which is what lets it go around the portrait.
 * t runs from 0 to 4 PI.
 */
export function knotPoint(t, out) {
  const wob = 1 + 0.15 * Math.sin(t + 0.6) + 0.05 * Math.sin(t * 2 + 1.1)
  const r = (2 + Math.cos(1.5 * t)) * 0.5 * wob
  out[0] = -r * Math.cos(t)
  out[1] = r * Math.sin(t) * 1.06
  out[2] = -Math.sin(1.5 * t) * 0.62
  return out
}

/** The same knot as a flat SVG path in a 100 x 100 box, for the loader and the button icon. */
export const KNOT_PATH = (() => {
  const steps = 90
  const p = [0, 0, 0]
  let d = ''
  for (let i = 0; i < steps; i++) {
    knotPoint((i / steps) * Math.PI * 4, p)
    d += `${i ? 'L' : 'M'}${(54 + p[0] * 29).toFixed(1)} ${(50 - p[1] * 29).toFixed(1)}`
  }
  return `${d}Z`
})()
