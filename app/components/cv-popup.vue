<script setup lang="ts">
import { joinURL } from 'ufo'

const CV_FILE_NAME = 'cv.pdf'
const CV_IMAGE_NAME = 'cv.png'
const POPUP_DURATION_IN_MILLISECONDS = 300
const POPUP_STAGGER_IN_MILLISECONDS = 100
const POPUP_EASING = 'cubic-bezier(0.34, 1.56, 0.64, 1)'

const { isOpen, closeCvPopup } = useCvPopup()
const { messages } = useLanguage()
const runtimeConfig = useRuntimeConfig()

const cvUrl = joinURL(runtimeConfig.app.baseURL, CV_FILE_NAME)
const cvImageUrl = joinURL(runtimeConfig.app.baseURL, CV_IMAGE_NAME)

const isMounted = ref(false)
const backdropElement = ref<HTMLElement | null>(null)
const cardElement = ref<HTMLElement | null>(null)
const imageElement = ref<HTMLElement | null>(null)
const downloadElement = ref<HTMLElement | null>(null)

function animatePopup(showing: boolean): Promise<void> {
  const backdrop = backdropElement.value
  const image = imageElement.value
  const downloadLink = downloadElement.value
  if (backdrop === null || image === null || downloadLink === null) {
    return Promise.resolve()
  }

  const hiddenState: Keyframe = { opacity: 0, transform: 'scale(0.8)' }
  const shownState: Keyframe = { opacity: 1, transform: 'scale(1)' }

  let backdropFrames: Keyframe[] = [{ opacity: 0 }, { opacity: 1 }]
  let popFrames: Keyframe[] = [hiddenState, shownState]

  if (!showing) {
    backdropFrames = [{ opacity: 1 }, { opacity: 0 }]
    popFrames = [shownState, hiddenState]
  }

  const backdropOptions: KeyframeAnimationOptions = {
    duration: POPUP_DURATION_IN_MILLISECONDS,
    easing: 'ease-out',
    fill: 'forwards',
  }
  const imageOptions: KeyframeAnimationOptions = {
    duration: POPUP_DURATION_IN_MILLISECONDS,
    easing: POPUP_EASING,
    fill: 'forwards',
  }
  const downloadOptions: KeyframeAnimationOptions = {
    duration: POPUP_DURATION_IN_MILLISECONDS,
    delay: POPUP_STAGGER_IN_MILLISECONDS,
    easing: POPUP_EASING,
    fill: 'both',
  }

  backdrop.animate(backdropFrames, backdropOptions)
  image.animate(popFrames, imageOptions)
  const downloadAnimation = downloadLink.animate(popFrames, downloadOptions)

  return downloadAnimation.finished.then(() => {
    return undefined
  })
}

async function showPopup() {
  isMounted.value = true
  await nextTick()

  if (cardElement.value !== null) {
    cardElement.value.focus()
  }
  await animatePopup(true)
}

async function hidePopup() {
  await animatePopup(false)
  if (!isOpen.value) {
    isMounted.value = false
  }
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && isOpen.value) {
    closeCvPopup()
  }
}

watch(isOpen, (shouldBeOpen) => {
  if (shouldBeOpen) {
    showPopup()
  }
  else {
    hidePopup()
  }
})

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <div
      v-if="isMounted"
      class="fixed inset-x-0 top-16 bottom-0 z-40 flex items-center justify-center p-4"
      data-lenis-prevent
      @wheel.prevent
      @touchmove.prevent
  >
    <div ref="backdropElement" class="absolute inset-0 cursor-pointer bg-text/40" @click="closeCvPopup" />

    <div
        ref="cardElement"
        role="dialog"
        aria-modal="true"
        :aria-label="messages.cv.title"
        tabindex="-1"
        class="relative flex flex-col items-center gap-3 outline-none"
    >
      <div ref="imageElement" class="relative aspect-[210/297] w-[min(calc(100vw-2rem),calc((100vh-10rem)*210/297))] overflow-hidden rounded-xl bg-background">
        <img :src="cvImageUrl" :alt="messages.cv.imageAlt" class="h-full w-full object-contain">

        <button
            type="button"
            class="absolute top-3 right-3 flex size-9 cursor-pointer items-center justify-center rounded-full bg-text text-xl text-background transition-colors duration-300 hover:bg-accent hover:text-text"
            :aria-label="messages.cv.close"
            @click="closeCvPopup"
        >
          ×
        </button>
      </div>

      <a
          ref="downloadElement"
          :href="cvUrl"
          download
          class="grid overflow-hidden rounded-md whitespace-nowrap duration-750 ease-[cubic-bezier(.19,1,.22,1)] [--clip-l:100%] [transition-property:--clip-l,scale] hover:scale-[1.05] hover:[--clip-l:0%] focus-visible:[--clip-l:0%]"
      >
        <span class="col-start-1 row-start-1 bg-accent px-4 py-2 text-text [clip-path:inset(0_calc(100%-var(--clip-l))_0_0)]">{{ messages.cv.download }}</span>
        <span class="col-start-1 row-start-1 bg-background px-4 py-2 text-text [clip-path:inset(0_0_0_var(--clip-l))]" aria-hidden="true">{{ messages.cv.download }}</span>
      </a>
    </div>
  </div>
</template>
