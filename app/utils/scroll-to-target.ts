import { isMotionReduced } from '~/utils/motion-preference'
import { getLenis } from '~/utils/smooth-scroll'

const SCROLL_DURATION_IN_SECONDS = 1.6
const TOP_SCROLL_DURATION_IN_MILLISECONDS = 900

function easeInOutCubic(progress: number): number {
  if (progress < 0.5) {
    return 4 * progress * progress * progress
  }
  const remaining = -2 * progress + 2
  return 1 - (remaining * remaining * remaining) / 2
}

export function scrollToTarget(target: HTMLElement | number) {
  const lenis = getLenis()

  if (lenis !== null) {
    lenis.scrollTo(target, {
      duration: SCROLL_DURATION_IN_SECONDS,
      easing: easeInOutCubic,
    })
    return
  }

  let behavior: ScrollBehavior = 'smooth'
  if (isMotionReduced()) {
    behavior = 'auto'
  }

  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: behavior })
    return
  }

  target.scrollIntoView({ behavior: behavior })
}

export function scrollToTopSmoothly(): Promise<void> {
  const startPosition = window.scrollY

  if (startPosition <= 0) {
    return Promise.resolve()
  }

  const lenis = getLenis()
  if (lenis !== null) {
    return new Promise((resolve) => {
      lenis.scrollTo(0, {
        duration: TOP_SCROLL_DURATION_IN_MILLISECONDS / 1000,
        easing: easeInOutCubic,
        onComplete: () => {
          resolve()
        },
      })
    })
  }

  return new Promise((resolve) => {
    const startTime = performance.now()

    function step(now: number) {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / TOP_SCROLL_DURATION_IN_MILLISECONDS, 1)
      const position = startPosition * (1 - easeInOutCubic(progress))

      window.scrollTo({ top: position, behavior: 'instant' })

      if (progress < 1) {
        requestAnimationFrame(step)
      }
      else {
        resolve()
      }
    }

    requestAnimationFrame(step)
  })
}
