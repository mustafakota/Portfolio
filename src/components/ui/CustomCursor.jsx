import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion'
import { hasFinePointer, useOpening } from '../../features/hero/openingStore'

export default function CustomCursor() {
  const [enabled] = useState(hasFinePointer)
  const [isHovering, setIsHovering] = useState(false)
  const { cursor } = useOpening()

  // Motion values move the cursor without re-rendering React on every mouse move
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const ringX = useSpring(x, { stiffness: 320, damping: 28, mass: 0.5 })
  const ringY = useSpring(y, { stiffness: 320, damping: 28, mass: 0.5 })

  useEffect(() => {
    if (!enabled) return
    const move = (e) => {
      x.set(e.clientX)
      y.set(e.clientY)
    }
    const over = (e) => {
      setIsHovering(!!e.target.closest?.('a, button, input, select, textarea, [data-cursor="hover"]'))
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerover', over)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerover', over)
    }
  }, [enabled, x, y])

  if (!enabled) return null

  const ringScale = cursor === 'pulling' ? 0.7 : cursor === 'pull' ? 1.7 : isHovering ? 2.5 : 1

  return (
    <>
      <motion.div
        className="cursor-ring"
        style={{ x: ringX, y: ringY }}
        animate={{
          scale: ringScale,
          backgroundColor: isHovering && !cursor ? 'rgba(255, 255, 255, 1)' : 'rgba(255, 255, 255, 0)'
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 22, mass: 0.5 }}
      />
      <motion.div
        className="cursor-dot"
        style={{ x, y }}
        animate={{ opacity: isHovering && !cursor ? 0 : 1, scale: isHovering && !cursor ? 0 : 1 }}
        transition={{ duration: 0.15 }}
      />
      <AnimatePresence>
        {cursor === 'pull' && (
          <motion.div
            className="cursor-label"
            style={{ x: ringX, y: ringY }}
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={{ duration: 0.16 }}
          >
            Pull
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
