import type { Directive } from 'vue'
import { loadAnimationLibrary } from '~/utils/animation-library'
import { isMotionReduced } from '~/utils/motion-preference'

const PIXELS_PER_PARALLAX_STEP = 15
const AFTER_PINNED_SECTIONS = -1

interface ParallaxElement extends HTMLElement {
  stopParallax?: () => void
}

let revealObserver: IntersectionObserver | null = null

function handleRevealEntries(entries: IntersectionObserverEntry[]) {
  for (const entry of entries) {
    if (!entry.isIntersecting) {
      continue
    }

    const element = entry.target as HTMLElement
    element.dataset.reveal = 'shown'
    if (revealObserver !== null) {
      revealObserver.unobserve(element)
    }
  }
}

function getRevealObserver(): IntersectionObserver {
  if (revealObserver === null) {
    revealObserver = new IntersectionObserver(handleRevealEntries, {
      rootMargin: '0px 0px -10% 0px',
    })
  }
  return revealObserver
}

const parallaxDirective: Directive<ParallaxElement, number> = {
  getSSRProps() {
    return {}
  },

  mounted(element, binding) {
    if (isMotionReduced()) {
      return
    }

    const distance = binding.value * PIXELS_PER_PARALLAX_STEP
    let isStopped = false

    element.stopParallax = () => {
      isStopped = true
    }

    loadAnimationLibrary().then((library) => {
      if (isStopped) {
        return
      }

      const tween = library.gsap.fromTo(element, {
        y: distance,
      }, {
        y: -distance,
        ease: 'none',
        scrollTrigger: {
          trigger: element,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
          refreshPriority: AFTER_PINNED_SECTIONS,
        },
      })

      element.stopParallax = () => {
        if (tween.scrollTrigger !== undefined) {
          tween.scrollTrigger.kill()
        }
        tween.kill()
        library.gsap.set(element, { clearProps: 'transform' })
      }
    })
  },

  unmounted(element) {
    if (element.stopParallax !== undefined) {
      element.stopParallax()
    }
  },
}

const revealDirective: Directive<HTMLElement> = {
  getSSRProps() {
    return {}
  },

  mounted(element) {
    const box = element.getBoundingClientRect()
    const startsBelowScreen = box.top > window.innerHeight
    if (!startsBelowScreen) {
      return
    }

    element.dataset.reveal = 'hidden'
    getRevealObserver().observe(element)
  },

  unmounted(element) {
    if (revealObserver !== null) {
      revealObserver.unobserve(element)
    }
  },
}

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.directive('parallax', parallaxDirective)
  nuxtApp.vueApp.directive('reveal', revealDirective)
})
