<script setup lang="ts">
import type { ProjectsCollectionItem } from '@nuxt/content'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { joinURL } from 'ufo'

gsap.registerPlugin(ScrollTrigger)

const DESIGN_WIDTH = 1920
const DESIGN_HEIGHT = 1080
const ACTIVE_CARD_WIDTH = 1054
const SIDE_CARD_WIDTH = 492
const CARD_GAP = 48
const DESKTOP_PROJECT_COUNT = 3
const MOBILE_PROJECTS_PER_PAGE = 3

const MOBILE_PILL_CLASSES = 'bg-text text-background rounded-[4px] px-[0.3rem] py-[0.1rem] text-[0.8rem] leading-[1.2] whitespace-nowrap'
const DESKTOP_PILL_CLASSES = 'md:flex md:h-full md:items-center md:rounded-[calc(4*var(--design-pixel))] md:px-[calc(6*var(--design-pixel))] md:py-[calc(4*var(--design-pixel))] md:text-[length:calc(32*var(--design-pixel))] md:leading-none'
const PILL_CLASSES = `${MOBILE_PILL_CLASSES} ${DESKTOP_PILL_CLASSES}`

const { data: projectData } = await useAsyncData('projects', () => {
  return queryCollection('projects').order('order', 'ASC').all()
})

const projects = computed(() => {
  if (projectData.value === null || projectData.value === undefined) {
    return []
  }
  return projectData.value
})

const runtimeConfig = useRuntimeConfig()
const baseURL = runtimeConfig.app.baseURL

const sectionElement = ref<HTMLElement | null>(null)
const trackElement = ref<HTMLElement | null>(null)
const cardElements = ref<HTMLElement[]>([])
const activeIndex = ref(0)
const mobileVisibleCount = ref(MOBILE_PROJECTS_PER_PAGE)

const activeProject = computed(() => {
  return projects.value[activeIndex.value]
})

const hiddenMobileCount = computed(() => {
  const hiddenCount = projects.value.length - mobileVisibleCount.value
  return Math.max(hiddenCount, 0)
})

const nextMobileBatchCount = computed(() => {
  return Math.min(hiddenMobileCount.value, MOBILE_PROJECTS_PER_PAGE)
})

let scrollTrigger: ScrollTrigger | null = null
let mediaQueries: gsap.MatchMedia | null = null

function getAssetUrl(path: string | undefined): string | undefined {
  if (path === undefined || path === '') {
    return path
  }
  if (path.startsWith('http')) {
    return path
  }
  return joinURL(baseURL, path)
}

function getHostname(url: string): string {
  try {
    const parsedUrl = new URL(url)
    return parsedUrl.hostname.replace(/^www\./, '')
  }
  catch {
    return url
  }
}

function getSiteLabel(project: ProjectsCollectionItem): string {
  if (project.site !== undefined) {
    return project.site
  }
  if (project.url !== undefined) {
    return getHostname(project.url)
  }
  return ''
}

function getCardClasses(projectIndex: number) {
  return {
    'max-md:hidden': projectIndex >= mobileVisibleCount.value,
    'md:hidden': projectIndex >= DESKTOP_PROJECT_COUNT,
  }
}

function getCardHeaderClasses(projectIndex: number) {
  return {
    'md:pointer-events-none': projectIndex !== activeIndex.value,
  }
}

function getShadeClass(project: ProjectsCollectionItem): string {
  if (project.cover) {
    return 'opacity-[calc((1-var(--card-focus))*0.7)]'
  }
  return 'opacity-[calc(1-var(--card-focus))]'
}

function getDesignPixel(): number {
  const horizontalScale = window.innerWidth / DESIGN_WIDTH
  const verticalScale = window.innerHeight / DESIGN_HEIGHT
  return Math.min(horizontalScale, verticalScale)
}

function layoutCards(position: number) {
  const track = trackElement.value
  const section = sectionElement.value
  const desktopCards = cardElements.value.slice(0, DESKTOP_PROJECT_COUNT)

  if (track === null || section === null || desktopCards.length === 0) {
    return
  }

  const designPixel = getDesignPixel()
  const cardCenters: number[] = []
  let nextCardLeft = 0

  desktopCards.forEach((card, cardIndex) => {
    const distanceFromActive = Math.min(Math.abs(cardIndex - position), 1)
    const designWidth = ACTIVE_CARD_WIDTH + (SIDE_CARD_WIDTH - ACTIVE_CARD_WIDTH) * distanceFromActive
    const cardWidth = designWidth * designPixel

    cardCenters.push(nextCardLeft + cardWidth / 2)
    nextCardLeft = nextCardLeft + cardWidth + CARD_GAP * designPixel

    card.style.width = `${cardWidth}px`
    card.style.setProperty('--card-focus', String(1 - distanceFromActive))
  })

  const previousIndex = Math.floor(position)
  const nextIndex = Math.min(previousIndex + 1, desktopCards.length - 1)
  const previousCenter = cardCenters[previousIndex]
  const nextCenter = cardCenters[nextIndex]

  if (previousCenter === undefined || nextCenter === undefined) {
    return
  }

  const progressBetweenCards = position - previousIndex
  const currentCenter = previousCenter + (nextCenter - previousCenter) * progressBetweenCards
  const trackOffset = section.clientWidth / 2 - currentCenter

  track.style.transform = `translate3d(${trackOffset}px, 0, 0)`
}

function resetCards() {
  if (trackElement.value !== null) {
    trackElement.value.style.removeProperty('transform')
  }
  for (const card of cardElements.value) {
    card.style.removeProperty('width')
    card.style.removeProperty('--card-focus')
  }
}

function scrollToProject(projectIndex: number) {
  const desktopCount = Math.min(projects.value.length, DESKTOP_PROJECT_COUNT)
  if (scrollTrigger === null || desktopCount < 2) {
    return
  }

  const scrollDistance = scrollTrigger.end - scrollTrigger.start
  const progress = projectIndex / (desktopCount - 1)

  scrollToTarget(scrollTrigger.start + scrollDistance * progress)
}

function handleCardClick(event: MouseEvent, projectIndex: number) {
  const isSideCard = projectIndex !== activeIndex.value
  if (scrollTrigger !== null && isSideCard) {
    event.preventDefault()
    scrollToProject(projectIndex)
  }
}

function showMoreProjects() {
  mobileVisibleCount.value = mobileVisibleCount.value + MOBILE_PROJECTS_PER_PAGE
}

function setUpDesktopScroller() {
  const desktopCount = Math.min(cardElements.value.length, DESKTOP_PROJECT_COUNT)
  const scrollState = { position: 0 }

  layoutCards(0)

  if (desktopCount > 1) {
    const tween = gsap.to(scrollState, {
      position: desktopCount - 1,
      ease: 'none',
      onUpdate: () => {
        layoutCards(scrollState.position)
        activeIndex.value = Math.round(scrollState.position)
      },
      scrollTrigger: {
        trigger: sectionElement.value,
        start: 'top top',
        end: () => {
          const scrollLength = (desktopCount - 1) * window.innerHeight * 0.9
          return `+=${scrollLength}`
        },
        pin: true,
        scrub: 0.5,
        snap: {
          snapTo: 1 / (desktopCount - 1),
          duration: { min: 0.2, max: 0.6 },
          ease: 'power1.inOut',
        },
        invalidateOnRefresh: true,
        onRefresh: () => {
          layoutCards(scrollState.position)
        },
      },
    })

    if (tween.scrollTrigger !== undefined) {
      scrollTrigger = tween.scrollTrigger
    }

    ScrollTrigger.refresh()
  }

  function handleResize() {
    layoutCards(scrollState.position)
  }

  window.addEventListener('resize', handleResize)

  return () => {
    window.removeEventListener('resize', handleResize)
    scrollTrigger = null
    resetCards()
  }
}

onMounted(() => {
  mediaQueries = gsap.matchMedia()
  mediaQueries.add('(min-width: 768px)', setUpDesktopScroller)
})

onUnmounted(() => {
  if (mediaQueries !== null) {
    mediaQueries.revert()
  }
})
</script>

<template>
  <section
      id="work"
      ref="sectionElement"
      class="relative z-10 w-full pt-20 pb-12 md:flex md:h-screen md:flex-col md:justify-center md:overflow-hidden md:p-0 md:pt-16 md:[--design-pixel:min(calc(100vw/1920),calc(100vh/1080))]"
  >
    <header class="hidden md:flex md:flex-none md:items-center md:justify-center md:pb-[calc(40*var(--design-pixel))]">
      <Transition
          mode="out-in"
          enter-active-class="transition duration-200"
          leave-active-class="transition duration-200"
          enter-from-class="opacity-0 translate-y-[20%]"
          leave-to-class="opacity-0 -translate-y-[20%]"
      >
        <div v-if="activeProject" :key="activeProject.path" class="flex items-start gap-[calc(10*var(--design-pixel))] whitespace-nowrap">
          <h2 class="relative text-[length:calc(128*var(--design-pixel))] leading-normal text-text">
            {{ activeProject.title }}
            <span class="dotted-line absolute top-[calc(100%-22*var(--design-pixel))] right-[calc(-15*var(--design-pixel))] h-[calc(26*var(--design-pixel))] w-[73%] text-accent" />
          </h2>
          <span class="text-[length:calc(32*var(--design-pixel))] leading-normal text-muted">[{{ activeProject.year }}]</span>
        </div>
      </Transition>
    </header>

    <div class="md:relative md:h-[calc(703*var(--design-pixel))] md:flex-none">
      <div
          ref="trackElement"
          class="flex flex-col gap-10 px-4 md:absolute md:bottom-[calc(10*var(--design-pixel))] md:left-0 md:w-max md:flex-row md:items-end md:gap-[calc(48*var(--design-pixel))] md:p-0 md:will-change-transform"
      >
        <article
            v-for="(project, projectIndex) in projects"
            :key="project.path"
            ref="cardElements"
            class="relative flex w-full flex-col gap-2 [--card-focus:1] md:w-[calc(492*var(--design-pixel))] md:flex-none md:gap-[calc(16*var(--design-pixel))]"
            :class="getCardClasses(projectIndex)"
        >
          <div
              class="flex items-center justify-between gap-2 md:h-[calc(36*var(--design-pixel))] md:opacity-(--card-focus)"
              :class="getCardHeaderClasses(projectIndex)"
          >
            <ul class="flex flex-wrap gap-2 md:h-full md:flex-nowrap md:gap-[calc(10*var(--design-pixel))]">
              <li v-for="tag in project.tags" :key="tag" :class="PILL_CLASSES">{{ tag }}</li>
            </ul>
            <a v-if="project.url" :href="project.url" target="_blank" rel="noopener" :class="PILL_CLASSES">
              {{ getSiteLabel(project) }}
            </a>
          </div>
          <span class="dotted-line hidden text-accent-soft opacity-[calc(1-var(--card-focus))] md:absolute md:top-[calc(16*var(--design-pixel))] md:right-[4.7%] md:left-[4.7%] md:block md:h-[calc(26*var(--design-pixel))]" />

          <NuxtLink
              :to="project.path"
              class="relative block aspect-[1054/641] overflow-hidden bg-text"
              @click="handleCardClick($event, projectIndex)"
          >
            <img
                v-if="project.cover"
                :src="getAssetUrl(project.cover)"
                :alt="project.title"
                loading="lazy"
                class="h-full w-full object-cover grayscale-[calc(1-var(--card-focus))]"
            >
            <span class="pointer-events-none absolute inset-0 bg-[#AEADA8]" :class="getShadeClass(project)" />
            <span
                v-if="!project.cover"
                class="absolute inset-0 flex items-center justify-center text-[1.4rem] tracking-[-0.04em] text-[rgb(calc(255*var(--card-focus))_calc(255*var(--card-focus))_calc(255*var(--card-focus))/0.34)] md:text-[length:calc(48*var(--design-pixel))]"
            >
              {{ project.title }}
            </span>
          </NuxtLink>

          <h3 class="text-[1.4rem] text-text md:hidden">
            {{ project.title }} <span class="text-muted">[{{ project.year }}]</span>
          </h3>
        </article>
      </div>
    </div>

    <button
        v-if="hiddenMobileCount > 0"
        type="button"
        class="mx-auto mt-10 block cursor-pointer rounded-[0.4rem] bg-text px-[1.2rem] pt-[0.4rem] pb-[0.6rem] text-[1.2rem] text-background transition duration-300 hover:-rotate-2 hover:bg-accent active:-rotate-2 active:bg-accent md:hidden"
        @click="showMoreProjects"
    >
      show more <span class="text-muted">(+{{ nextMobileBatchCount }})</span>
    </button>
  </section>
</template>
