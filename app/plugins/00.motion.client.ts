import { isMotionReduced } from '~/utils/motion-preference'

export default defineNuxtPlugin(() => {
  const reduced = isMotionReduced()
  const { isReduced } = useMotionState()
  isReduced.value = reduced

  if (reduced) {
    document.documentElement.classList.add('motion-off')
  }
})
