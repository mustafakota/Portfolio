// Full-size screenshots that also have a 960 px copy next to them
const FULL_WIDTH = {
  '/shots/dayora-tasks.webp': 1901,
  '/shots/dayora-detail.webp': 1896,
  '/shots/aluxsystem-dashboard.webp': 1920,
  '/shots/aluxsystem-analytics.webp': 1920,
  '/shots/diamond-fibre-home.webp': 1422,
  '/shots/diamond-fibre-craft.webp': 1422,
  '/shots/unroll-1.webp': 1920
}

/** The 960 px copy of a screenshot, if there is one. */
export const smallShot = (src) => (FULL_WIDTH[src] ? src.replace('.webp', '-960.webp') : undefined)

/**
 * Lets the browser pick. Small windows on the page don't need the full-size
 * screenshot, and decoding seven of those at once made scrolling stutter.
 */
export const shotSet = (src) => (FULL_WIDTH[src] ? `${smallShot(src)} 960w, ${src} ${FULL_WIDTH[src]}w` : undefined)
