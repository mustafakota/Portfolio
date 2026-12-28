import { useEffect, lazy, Suspense } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

const Background3D = lazy(() => import('../components/background/Background3D'))
import Preloader from '../components/ui/Preloader'
import CustomCursor from '../components/ui/CustomCursor'
import HomePage from '../pages/HomePage'

gsap.registerPlugin(ScrollTrigger)

export default function App() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      direction: 'vertical',
      gestureDirection: 'vertical',
      smooth: true,
      mouseMultiplier: 1,
      smoothTouch: false,
      touchMultiplier: 2,
      infinite: false
    })

    window.lenis = lenis

    lenis.on('scroll', ScrollTrigger.update)

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000)
    })

    gsap.ticker.lagSmoothing(0)

    return () => {
      window.lenis = null
      lenis.destroy()
    }
  }, [])

  return (
    <>
      <CustomCursor />
      <Preloader />

      {/* 3D Interactive Ambient Canvas */}
      <Suspense fallback={null}>
        <Background3D />
      </Suspense>

      {/* Page Layout Hierarchy */}
      <HomePage />
    </>
  )
}
