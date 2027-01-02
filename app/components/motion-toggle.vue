<script setup lang="ts">
import { refreshScrollTriggers } from '~/utils/animation-library'
import {
  applyMotionMode,
  coverScreenUpward,
  storeMotionPreference,
  uncoverScreenUpward,
} from '~/utils/motion-preference'
import { scrollToTopSmoothly } from '~/utils/scroll-to-target'

const { isReduced, pageKey } = useMotionState()
const { messages } = useLanguage()

const isReady = ref(false)
const isSwitching = ref(false)
const isOn = ref(true)

const trackClass = computed(() => {
  if (isOn.value) {
    return 'bg-accent'
  }
  return 'bg-subtle'
})

const knobClass = computed(() => {
  if (isOn.value) {
    return 'translate-x-3'
  }
  return 'translate-x-0'
})

function waitForNextFrame(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      resolve()
    })
  })
}

async function toggleMotion() {
  if (isSwitching.value) {
    return
  }
  isSwitching.value = true

  const shouldReduce = !isReduced.value
  isOn.value = !shouldReduce

  await scrollToTopSmoothly()
  const cover = await coverScreenUpward()

  storeMotionPreference(shouldReduce)
  applyMotionMode(shouldReduce)
  isReduced.value = shouldReduce
  pageKey.value = pageKey.value + 1

  await nextTick()
  await waitForNextFrame()
  await waitForNextFrame()
  window.scrollTo({ top: 0, behavior: 'instant' })
  refreshScrollTriggers()

  await uncoverScreenUpward(cover)
  isSwitching.value = false
}

onMounted(() => {
  isOn.value = !isReduced.value
  isReady.value = true
})
</script>

<template>
  <button
      v-if="isReady"
      type="button"
      role="switch"
      class="fixed top-16 right-0 z-30 flex cursor-pointer items-center gap-2 rounded-bl-md bg-text px-3 py-1.5 text-xs text-background md:text-sm"
      :aria-checked="isOn"
      :disabled="isSwitching"
      @click="toggleMotion"
  >
    {{ messages.effects.label }}
    <span class="relative flex h-4 w-7 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200" :class="trackClass" aria-hidden="true">
      <span class="size-3 rounded-full bg-background transition-transform duration-200" :class="knobClass" />
    </span>
  </button>
</template>
