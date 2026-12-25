export function scrollToTarget(target: HTMLElement | number) {
  const nuxtApp = useNuxtApp()
  const lenis = nuxtApp.$lenis

  if (lenis !== null && lenis !== undefined) {
    lenis.scrollTo(target)
    return
  }

  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: 'smooth' })
    return
  }

  target.scrollIntoView({ behavior: 'smooth' })
}
