import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

export default defineNuxtPlugin(() => {
  gsap.registerPlugin(ScrollTrigger)

  let lenis: Lenis | null = null
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (!prefersReducedMotion) {
    lenis = new Lenis({
      lerp: 0.15,
      smoothWheel: true,
    })

    lenis.on('scroll', () => {
      ScrollTrigger.update()
    })

    gsap.ticker.add((time) => {
      if (lenis !== null) {
        lenis.raf(time * 1000)
      }
    })
    gsap.ticker.lagSmoothing(0)
  }

  return {
    provide: {
      lenis,
    },
  }
})
