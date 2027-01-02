import type { gsap as GsapInstance } from 'gsap'
import type { ScrollTrigger as ScrollTriggerClass } from 'gsap/ScrollTrigger'

export interface AnimationLibrary {
  gsap: typeof GsapInstance
  ScrollTrigger: typeof ScrollTriggerClass
}

let libraryPromise: Promise<AnimationLibrary> | null = null

export function loadAnimationLibrary(): Promise<AnimationLibrary> {
  if (libraryPromise === null) {
    libraryPromise = Promise.all([
      import('gsap'),
      import('gsap/ScrollTrigger'),
    ]).then(([gsapModule, scrollTriggerModule]) => {
      gsapModule.gsap.registerPlugin(scrollTriggerModule.ScrollTrigger)
      return {
        gsap: gsapModule.gsap,
        ScrollTrigger: scrollTriggerModule.ScrollTrigger,
      }
    })
  }

  return libraryPromise
}

export async function refreshScrollTriggers() {
  if (libraryPromise === null) {
    return
  }

  const library = await libraryPromise
  library.ScrollTrigger.refresh()
}
