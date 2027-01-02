import type Lenis from 'lenis'
import { loadAnimationLibrary } from '~/utils/animation-library'

let lenis: Lenis | null = null
let isStarting = false
let shouldRun = false
let isTickerConnected = false

function updateSmoothScroll(time: number) {
  if (lenis !== null) {
    lenis.raf(time * 1000)
  }
}

export function getLenis(): Lenis | null {
  return lenis
}

export async function startSmoothScroll() {
  shouldRun = true
  if (lenis !== null || isStarting) {
    return
  }
  isStarting = true

  const [lenisModule, library] = await Promise.all([
    import('lenis'),
    loadAnimationLibrary(),
  ])

  isStarting = false
  if (!shouldRun) {
    return
  }

  const LenisClass = lenisModule.default
  lenis = new LenisClass({
    lerp: 0.15,
    smoothWheel: true,
  })

  lenis.on('scroll', () => {
    library.ScrollTrigger.update()
  })

  if (!isTickerConnected) {
    library.gsap.ticker.add(updateSmoothScroll)
    library.gsap.ticker.lagSmoothing(0)
    isTickerConnected = true
  }
}

export function stopSmoothScroll() {
  shouldRun = false
  if (lenis === null) {
    return
  }

  lenis.destroy()
  lenis = null
}
