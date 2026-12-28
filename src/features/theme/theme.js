import { useSyncExternalStore } from 'react'

const PAGE = { dark: '#0d0d0e', light: '#f0f0f2' }
const listeners = new Set()

export const getTheme = () => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')

function apply(theme) {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', PAGE[theme])
  try {
    localStorage.setItem('theme', theme)
  } catch {
    // Storage is blocked: the choice lasts for this visit
  }
  listeners.forEach((listener) => listener())
}

/** Switches theme. The new one opens out in a circle from `button`. */
export function toggleTheme(button) {
  const next = getTheme() === 'light' ? 'dark' : 'light'
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!document.startViewTransition || still) return apply(next)

  const r = button.getBoundingClientRect()
  const x = r.left + r.width / 2
  const y = r.top + r.height / 2
  const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
  document
    .startViewTransition(() => apply(next))
    .ready.then(() =>
      document.documentElement.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
        { duration: 700, easing: 'cubic-bezier(0.7, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' }
      )
    )
    .catch(() => {}) // skipped, for example by a second quick click: the theme is already set
}

const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const useTheme = () => useSyncExternalStore(subscribe, getTheme, () => 'dark')
