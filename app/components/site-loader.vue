<script setup lang="ts">
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const MINIMUM_SHOW_TIME_IN_MILLISECONDS = 800
const FONT_TIMEOUT_IN_MILLISECONDS = 3000
const PAUSE_AT_FULL_PROGRESS_IN_MILLISECONDS = 250
const SCROLL_KEYS = [' ', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End']

const nuxtApp = useNuxtApp()

const isFinished = ref(false)
const progress = ref(0)

const panelElement = ref<HTMLElement | null>(null)
const nameElement = ref<HTMLElement | null>(null)
const progressElement = ref<HTMLElement | null>(null)

const statusText = computed(() => {
  if (isFinished.value) {
    return ''
  }
  return `Loading ${progress.value}%`
})

const imageModules = import.meta.glob('../assets/**/*.{png,jpg,jpeg,gif,webp,avif,svg}', {
  eager: true,
  query: '?url',
  import: 'default',
})
const assetImageUrls = Object.values(imageModules) as string[]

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

function scrollToTop() {
  if (nuxtApp.$lenis !== null) {
    nuxtApp.$lenis.scrollTo(0, { immediate: true, force: true })
  }
  window.scrollTo(0, 0)
}

function lockScroll() {
  scrollToTop()
  if (nuxtApp.$lenis !== null) {
    nuxtApp.$lenis.stop()
  }
  window.addEventListener('wheel', preventScroll, { passive: false })
  window.addEventListener('touchmove', preventScroll, { passive: false })
  window.addEventListener('keydown', preventScrollKeys)
}

function unlockScroll() {
  if (nuxtApp.$lenis !== null) {
    nuxtApp.$lenis.start()
  }
  window.removeEventListener('wheel', preventScroll)
  window.removeEventListener('touchmove', preventScroll)
  window.removeEventListener('keydown', preventScrollKeys)
}

async function collectImageUrls(): Promise<string[]> {
  const urls = new Set<string>(assetImageUrls)

  for (const image of document.images) {
    let source = image.currentSrc
    if (source === '') {
      source = image.src
    }
    if (source !== '') {
      urls.add(source)
    }
  }

  try {
    const projects = await queryCollection('projects').all()
    for (const project of projects) {
      if (project.cover) {
        urls.add(project.cover)
      }
    }
  }
  catch (error) {
    console.warn('The loader could not read the project covers.', error)
  }

  return Array.from(urls)
}

async function preloadImages(urls: string[]): Promise<void> {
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

function finishLoading(heroTitle: HTMLElement | null) {
  if (heroTitle !== null) {
    heroTitle.classList.remove('invisible')
  }
  unlockScroll()
  isFinished.value = true
  ScrollTrigger.refresh()
}

function playExitAnimation(heroTitle: HTMLElement, panel: HTMLElement, name: HTMLElement, progressLine: HTMLElement) {
  const flight = getFlightToHeroTitle(name, heroTitle)

  const timeline = gsap.timeline({
    onComplete: () => {
      finishLoading(heroTitle)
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

onMounted(async () => {
  const heroTitle = document.querySelector<HTMLElement>('[data-hero-title]')
  if (heroTitle !== null) {
    heroTitle.classList.add('invisible')
  }

  lockScroll()

  const minimumShowTime = wait(MINIMUM_SHOW_TIME_IN_MILLISECONDS)
  const fontLoading = document.fonts.load('128px minute')
  await Promise.race([fontLoading, wait(FONT_TIMEOUT_IN_MILLISECONDS)])

  const imageUrls = await collectImageUrls()
  await preloadImages(imageUrls)
  progress.value = 100

  await minimumShowTime
  await wait(PAUSE_AT_FULL_PROGRESS_IN_MILLISECONDS)
  scrollToTop()

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const panel = panelElement.value
  const name = nameElement.value
  const progressLine = progressElement.value

  if (prefersReducedMotion || heroTitle === null || panel === null || name === null || progressLine === null) {
    finishLoading(heroTitle)
    return
  }

  playExitAnimation(heroTitle, panel, name, progressLine)
})
</script>

<template>
  <div v-if="!isFinished" class="fixed inset-0 z-100" aria-hidden="true">
    <div ref="panelElement" class="absolute inset-0 bg-accent [clip-path:inset(0%_0%_0%_0%)]" />
    <div class="pointer-events-none absolute inset-0 flex items-center justify-center">
      <div class="w-max text-text">
        <p ref="nameElement" class="text-[clamp(3rem,9vw,7rem)] leading-[0.79]">Adris Han</p>
        <p ref="progressElement" class="mt-3 flex justify-between text-[clamp(1rem,1.6vw,1.5rem)] leading-none tabular-nums">
          <span>Loading</span>
          <span>{{ progress }}%</span>
        </p>
      </div>
    </div>
  </div>
  <span class="sr-only" role="status">{{ statusText }}</span>
</template>
