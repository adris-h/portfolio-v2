<script setup lang="ts">
import { joinURL } from 'ufo'
import { loadAnimationLibrary, refreshScrollTriggers } from '~/utils/animation-library'
import { startSmoothScroll } from '~/utils/smooth-scroll'

const MINIMUM_SHOW_TIME_IN_MILLISECONDS = 800
const FONT_TIMEOUT_IN_MILLISECONDS = 2500
const LIGHT_FONT_TIMEOUT_IN_MILLISECONDS = 1000
const PAUSE_AT_FULL_PROGRESS_IN_MILLISECONDS = 250
const LIGHT_EXIT_DURATION_IN_MILLISECONDS = 600
const LIGHT_EXIT_EASING = 'cubic-bezier(0.65, 0, 0.35, 1)'
const SCROLL_KEYS = [' ', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End']

const isFinished = ref(false)
const progress = ref(0)

const panelElement = ref<HTMLElement | null>(null)
const nameElement = ref<HTMLElement | null>(null)
const progressElement = ref<HTMLElement | null>(null)

const runtimeConfig = useRuntimeConfig()
const { messages } = useLanguage()
const { data: projectData } = useNuxtData('projects')

const statusText = computed(() => {
  if (isFinished.value) {
    return ''
  }
  return `${messages.value.loader.loading} ${progress.value}%`
})

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds)
  })
}

function preventScroll(event: Event) {
  event.preventDefault()
}

function preventScrollKeys(event: KeyboardEvent) {
  if (SCROLL_KEYS.includes(event.key)) {
    event.preventDefault()
  }
}

function lockScroll() {
  window.scrollTo(0, 0)
  window.addEventListener('wheel', preventScroll, { passive: false })
  window.addEventListener('touchmove', preventScroll, { passive: false })
  window.addEventListener('keydown', preventScrollKeys)
}

function unlockScroll() {
  window.removeEventListener('wheel', preventScroll)
  window.removeEventListener('touchmove', preventScroll)
  window.removeEventListener('keydown', preventScrollKeys)
}

function waitForFont(timeoutInMilliseconds: number): Promise<unknown> {
  const fontLoading = document.fonts.load('128px minute')
  return Promise.race([fontLoading, wait(timeoutInMilliseconds)])
}

function collectImageUrls(): string[] {
  const urls = new Set<string>()

  for (const image of document.images) {
    let source = image.currentSrc
    if (source === '') {
      source = image.src
    }
    if (source !== '') {
      urls.add(source)
    }
  }

  const projects = projectData.value
  if (Array.isArray(projects)) {
    for (const project of projects) {
      if (typeof project.cover === 'string' && project.cover !== '') {
        urls.add(joinURL(runtimeConfig.app.baseURL, project.cover))
      }
    }
  }

  return Array.from(urls)
}

async function preloadImages(urls: string[]): Promise<void> {
  if (urls.length === 0) {
    progress.value = 100
    return
  }

  let finishedCount = 0

  const imagePromises = urls.map((url) => {
    return new Promise<void>((resolve) => {
      const image = new Image()

      function handleImageFinished() {
        finishedCount = finishedCount + 1
        progress.value = Math.round((finishedCount / urls.length) * 100)
        resolve()
      }

      image.addEventListener('load', handleImageFinished)
      image.addEventListener('error', handleImageFinished)
      image.src = url
    })
  })

  await Promise.all(imagePromises)
}

function getFlightToHeroTitle(name: HTMLElement, heroTitle: HTMLElement) {
  const nameBox = name.getBoundingClientRect()
  const heroTitleBox = heroTitle.getBoundingClientRect()

  const nameCenterX = nameBox.left + nameBox.width / 2
  const nameCenterY = nameBox.top + nameBox.height / 2
  const heroTitleCenterX = heroTitleBox.left + heroTitleBox.width / 2
  const heroTitleCenterY = heroTitleBox.top + heroTitleBox.height / 2

  return {
    x: heroTitleCenterX - nameCenterX,
    y: heroTitleCenterY - nameCenterY,
    scale: heroTitleBox.width / nameBox.width,
  }
}

function finishLoading(heroTitle: HTMLElement | null, startsSmoothScroll: boolean) {
  if (heroTitle !== null) {
    heroTitle.classList.remove('invisible')
  }
  unlockScroll()
  isFinished.value = true

  if (startsSmoothScroll) {
    startSmoothScroll()
    refreshScrollTriggers()
  }
}

async function playFullExit(heroTitle: HTMLElement, panel: HTMLElement, name: HTMLElement, progressLine: HTMLElement) {
  const { gsap } = await loadAnimationLibrary()
  const flight = getFlightToHeroTitle(name, heroTitle)

  const timeline = gsap.timeline({
    onComplete: () => {
      finishLoading(heroTitle, true)
    },
  })

  timeline.to(progressLine, {
    opacity: 0,
    duration: 0.3,
  })

  timeline.to(panel, {
    clipPath: 'inset(0% 0% 100% 0%)',
    duration: 1,
    ease: 'power2.inOut',
  }, '<0.1')

  timeline.to(name, {
    x: flight.x,
    y: flight.y,
    scale: flight.scale,
    duration: 1,
    ease: 'power3.inOut',
  }, '<')
}

async function playLightExit(panel: HTMLElement, name: HTMLElement, progressLine: HTMLElement) {
  const options: KeyframeAnimationOptions = {
    duration: LIGHT_EXIT_DURATION_IN_MILLISECONDS,
    easing: LIGHT_EXIT_EASING,
    fill: 'forwards',
  }

  name.animate([{ opacity: 1 }, { opacity: 0 }], options)
  progressLine.animate([{ opacity: 1 }, { opacity: 0 }], options)
  const panelAnimation = panel.animate([
    { clipPath: 'inset(0% 0% 0% 0%)' },
    { clipPath: 'inset(0% 0% 100% 0%)' },
  ], options)

  await panelAnimation.finished
  finishLoading(null, false)
}

async function runLightLoader() {
  lockScroll()
  await waitForFont(LIGHT_FONT_TIMEOUT_IN_MILLISECONDS)
  progress.value = 100

  const panel = panelElement.value
  const name = nameElement.value
  const progressLine = progressElement.value

  if (panel === null || name === null || progressLine === null) {
    finishLoading(null, false)
    return
  }

  await playLightExit(panel, name, progressLine)
}

async function runFullLoader() {
  loadAnimationLibrary()

  const heroTitle = document.querySelector<HTMLElement>('[data-hero-title]')
  if (heroTitle !== null) {
    heroTitle.classList.add('invisible')
  }

  lockScroll()

  const minimumShowTime = wait(MINIMUM_SHOW_TIME_IN_MILLISECONDS)
  await waitForFont(FONT_TIMEOUT_IN_MILLISECONDS)
  await preloadImages(collectImageUrls())
  progress.value = 100

  await minimumShowTime
  await wait(PAUSE_AT_FULL_PROGRESS_IN_MILLISECONDS)
  window.scrollTo(0, 0)

  const panel = panelElement.value
  const name = nameElement.value
  const progressLine = progressElement.value

  if (heroTitle === null || panel === null || name === null || progressLine === null) {
    finishLoading(heroTitle, true)
    return
  }

  await playFullExit(heroTitle, panel, name, progressLine)
}

onMounted(() => {
  if (isMotionReduced()) {
    runLightLoader()
    return
  }
  runFullLoader()
})
</script>

<template>
  <div v-if="!isFinished" class="fixed inset-0 z-100" aria-hidden="true">
    <div ref="panelElement" class="absolute inset-0 bg-accent [clip-path:inset(0%_0%_0%_0%)]" />
    <div class="pointer-events-none absolute inset-0 flex items-center justify-center">
      <div class="w-max text-text">
        <p ref="nameElement" class="text-[clamp(3rem,9vw,7rem)] leading-[0.79]">Adris Han</p>
        <p ref="progressElement" class="mt-3 flex justify-between text-[clamp(1rem,1.6vw,1.5rem)] leading-none tabular-nums">
          <span>{{ messages.loader.loading }}</span>
          <span>{{ progress }}%</span>
        </p>
      </div>
    </div>
  </div>
  <span class="sr-only" role="status">{{ statusText }}</span>
</template>
