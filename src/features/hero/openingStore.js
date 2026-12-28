import { useSyncExternalStore } from 'react'

/**
 * Shared state for the opening: the 3D strand (plain three.js), the hero copy,
 * the preloader and the custom cursor all read from here.
 */
let state = {
  stageReady: false, // the strand has drawn its first frame
  available: true, // false when the browser has no WebGL
  revealed: false, // the preloader has started to open
  solved: false, // the knot has been untangled into the portrait frame
  cursor: null // null | 'pull' | 'pulling'
}

const listeners = new Set()

export const opening = {
  get: () => state,
  set(patch) {
    const changed = Object.keys(patch).some((key) => state[key] !== patch[key])
    if (!changed) return
    state = { ...state, ...patch }
    listeners.forEach((listener) => listener())
  },
  subscribe(listener) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }
}

export const useOpening = () => useSyncExternalStore(opening.subscribe, opening.get, opening.get)

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** A real mouse or trackpad, including laptops that also have a touchscreen. */
export const hasFinePointer = () =>
  typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches
