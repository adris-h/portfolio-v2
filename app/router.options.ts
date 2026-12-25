import type { RouterConfig } from '@nuxt/schema'
import { getScrollTarget } from '~/utils/get-scroll-target'
import { scrollToTarget } from '~/utils/scroll-to-target'

export default {
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition !== null) {
      return savedPosition
    }

    if (to.hash !== '') {
      const target = getScrollTarget(to.hash)
      if (target !== null) {
        scrollToTarget(target)
        return false
      }

      return {
        el: to.hash,
        behavior: 'smooth',
      }
    }

    return { top: 0 }
  },
} satisfies RouterConfig
