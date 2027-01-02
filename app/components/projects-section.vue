<script setup lang="ts">
import type { ProjectsCollectionItem } from '@nuxt/content'
import type { gsap as GsapInstance } from 'gsap'
import type { ScrollTrigger as ScrollTriggerInstance } from 'gsap/ScrollTrigger'
import { joinURL } from 'ufo'
import type { AnimationLibrary } from '~/utils/animation-library'
import { loadAnimationLibrary } from '~/utils/animation-library'

const DESIGN_WIDTH = 1920
const DESIGN_HEIGHT = 1080
const ACTIVE_CARD_WIDTH = 1054
const SIDE_CARD_WIDTH = 492
const CARD_GAP = 48
const DESKTOP_PROJECT_COUNT = 3
const MOBILE_PROJECTS_PER_PAGE = 3
const SCATTER_SEED = 20260112
const GRID_COLUMNS = 12

interface ScatterPlacement {
  columnStart: number
  columnEnd: number
  row: number
  shiftInRem: number
  listWidthInPercent: number
  listAlignsRight: boolean
}

const MOBILE_PILL_CLASSES = 'bg-text text-background rounded-[4px] px-[0.3rem] py-[0.1rem] text-[0.8rem] leading-[1.2] whitespace-nowrap'
const DESKTOP_PILL_CLASSES = 'desk:flex desk:h-full desk:items-center desk:rounded-[calc(4*var(--design-pixel))] desk:px-[calc(6*var(--design-pixel))] desk:py-[calc(4*var(--design-pixel))] desk:text-[length:calc(32*var(--design-pixel))] desk:leading-none'
const PILL_CLASSES = `${MOBILE_PILL_CLASSES} ${DESKTOP_PILL_CLASSES}`

const { data: projectData } = await useAsyncData('projects', () => {
  if (import.meta.server || import.meta.dev) {
    return queryCollection('projects').order('order', 'ASC').all()
  }
  return Promise.resolve([])
})

const savedProjects = useState<ProjectsCollectionItem[]>('saved-projects', () => {
  return []
})

if (Array.isArray(projectData.value) && projectData.value.length > 0) {
  savedProjects.value = projectData.value
}

const projects = computed(() => {
  return savedProjects.value
})

const runtimeConfig = useRuntimeConfig()
const { messages } = useLanguage()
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

let scrollTrigger: ScrollTriggerInstance | null = null
let mediaQueries: gsap.MatchMedia | null = null
let isUnmounted = false

function createRandom(seed: number): () => number {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

function randomInteger(random: () => number, minimum: number, maximum: number): number {
  return minimum + Math.floor(random() * (maximum - minimum + 1))
}

function createListPlacement(random: () => number) {
  return {
    listWidthInPercent: randomInteger(random, 78, 100),
    listAlignsRight: random() < 0.5,
  }
}

function buildScatterLayout(projectCount: number): ScatterPlacement[] {
  const random = createRandom(SCATTER_SEED)
  const placements: ScatterPlacement[] = []
  let row = 1

  while (placements.length < projectCount) {
    const remainingCount = projectCount - placements.length
    const placesPair = remainingCount > 1 && random() < 0.55

    if (placesPair) {
      const wideSpan = randomInteger(random, 6, 7)
      const narrowSpan = randomInteger(random, 4, GRID_COLUMNS - 1 - wideSpan)

      let leftSpan = narrowSpan
      let rightSpan = wideSpan
      if (random() < 0.5) {
        leftSpan = wideSpan
        rightSpan = narrowSpan
      }

      const freeColumns = GRID_COLUMNS - leftSpan - rightSpan
      const leftStart = randomInteger(random, 1, freeColumns)
      const rightStart = GRID_COLUMNS + 1 - rightSpan

      placements.push({
        columnStart: leftStart,
        columnEnd: leftStart + leftSpan,
        row: row,
        shiftInRem: 0,
        ...createListPlacement(random),
      })
      placements.push({
        columnStart: rightStart,
        columnEnd: rightStart + rightSpan,
        row: row,
        shiftInRem: randomInteger(random, 3, 9),
        ...createListPlacement(random),
      })
    }
    else {
      const span = randomInteger(random, 6, 8)
      const start = randomInteger(random, 1, GRID_COLUMNS + 1 - span)

      placements.push({
        columnStart: start,
        columnEnd: start + span,
        row: row,
        shiftInRem: 0,
        ...createListPlacement(random),
      })
    }

    row = row + 1
  }

  return placements
}

const scatterLayout = computed(() => {
  return buildScatterLayout(projects.value.length)
})

function getScatterStyle(projectIndex: number) {
  const placement = scatterLayout.value[projectIndex]
  if (placement === undefined) {
    return {}
  }

  let listMarginLeft = '0'
  if (placement.listAlignsRight) {
    listMarginLeft = 'auto'
  }

  return {
    '--column-start': String(placement.columnStart),
    '--column-end': String(placement.columnEnd),
    '--grid-row': String(placement.row),
    '--shift': `${placement.shiftInRem}rem`,
    '--list-width': `${placement.listWidthInPercent}%`,
    '--list-margin-left': listMarginLeft,
  }
}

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

function getCardClasses(projectIndex: number): string {
  const isHiddenInList = projectIndex >= mobileVisibleCount.value
  const isHiddenInScroller = projectIndex >= DESKTOP_PROJECT_COUNT

  if (isHiddenInList && isHiddenInScroller) {
    return 'hidden'
  }
  if (isHiddenInList) {
    return 'hidden desk:flex'
  }
  if (isHiddenInScroller) {
    return 'desk:hidden'
  }
  return ''
}

function getCardHeaderClasses(projectIndex: number) {
  return {
    'desk:pointer-events-none': projectIndex !== activeIndex.value,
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
  if (!isSideCard) {
    return
  }

  if (scrollTrigger !== null) {
    event.preventDefault()
    scrollToProject(projectIndex)
  }
}

function showMoreProjects() {
  mobileVisibleCount.value = mobileVisibleCount.value + MOBILE_PROJECTS_PER_PAGE
}

function setUpDesktopScroller(library: AnimationLibrary) {
  const gsap = library.gsap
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

    library.ScrollTrigger.refresh()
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

onMounted(async () => {
  if (isMotionReduced()) {
    return
  }

  const library = await loadAnimationLibrary()
  if (isUnmounted) {
    return
  }

  mediaQueries = library.gsap.matchMedia()
  mediaQueries.add('(min-width: 768px)', () => {
    return setUpDesktopScroller(library)
  })
})

onUnmounted(() => {
  isUnmounted = true
  if (mediaQueries !== null) {
    mediaQueries.revert()
  }
})
</script>

<template>
  <section
      id="work"
      ref="sectionElement"
      class="relative z-10 w-full pt-20 pb-12 desk:flex desk:h-screen desk:flex-col desk:justify-center desk:overflow-hidden desk:p-0 desk:pt-16 desk:[--design-pixel:min(calc(100vw/1920),calc(100vh/1080))]"
  >
    <header class="hidden desk:flex desk:flex-none desk:items-center desk:justify-center desk:pb-[calc(40*var(--design-pixel))]">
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

    <div class="desk:relative desk:h-[calc(703*var(--design-pixel))] desk:flex-none">
      <div
          ref="trackElement"
          class="mx-auto flex max-w-[40rem] flex-col gap-10 px-4 lite-desk:grid lite-desk:max-w-none lite-desk:grid-cols-12 lite-desk:gap-x-8 lite-desk:gap-y-16 lite-desk:px-navx desk:absolute desk:max-w-none desk:bottom-[calc(10*var(--design-pixel))] desk:left-0 desk:w-max desk:flex-row desk:items-end desk:gap-[calc(48*var(--design-pixel))] desk:p-0 desk:will-change-transform"
      >
        <article
            v-for="(project, projectIndex) in projects"
            :key="project.path"
            ref="cardElements"
            v-reveal
            class="relative flex w-(--list-width) flex-col gap-2 ml-(--list-margin-left) [--card-focus:1] lite-desk:col-start-(--column-start) lite-desk:col-end-(--column-end) lite-desk:row-start-(--grid-row) lite-desk:mt-(--shift) lite-desk:ml-0 lite-desk:w-auto desk:ml-0 desk:w-[calc(492*var(--design-pixel))] desk:flex-none desk:gap-[calc(16*var(--design-pixel))]"
            :class="getCardClasses(projectIndex)"
            :style="getScatterStyle(projectIndex)"
        >
          <div
              class="flex items-center justify-between gap-2 desk:h-[calc(36*var(--design-pixel))] desk:opacity-(--card-focus)"
              :class="getCardHeaderClasses(projectIndex)"
          >
            <ul class="flex flex-wrap gap-2 desk:h-full desk:flex-nowrap desk:gap-[calc(10*var(--design-pixel))]">
              <li v-for="tag in project.tags" :key="tag" :class="PILL_CLASSES">{{ tag }}</li>
            </ul>
            <a v-if="project.url" :href="project.url" target="_blank" rel="noopener" :class="PILL_CLASSES">
              {{ getSiteLabel(project) }}
            </a>
          </div>
          <span class="dotted-line hidden text-accent-soft opacity-[calc(1-var(--card-focus))] desk:absolute desk:top-[calc(16*var(--design-pixel))] desk:right-[4.7%] desk:left-[4.7%] desk:block desk:h-[calc(26*var(--design-pixel))]" />

          <NuxtLink
              :to="project.path"
              class="relative block aspect-[1054/641] overflow-hidden bg-text"
              @click.capture="handleCardClick($event, projectIndex)"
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
                class="absolute inset-0 flex items-center justify-center text-[1.4rem] tracking-[-0.04em] text-[rgb(calc(255*var(--card-focus))_calc(255*var(--card-focus))_calc(255*var(--card-focus))/0.34)] desk:text-[length:calc(48*var(--design-pixel))]"
            >
              {{ project.title }}
            </span>
          </NuxtLink>

          <h3 class="text-[1.4rem] text-text desk:hidden">
            {{ project.title }} <span class="text-muted">[{{ project.year }}]</span>
          </h3>
        </article>
      </div>
    </div>

    <button
        v-if="hiddenMobileCount > 0"
        type="button"
        class="mx-auto mt-10 block cursor-pointer rounded-[0.4rem] bg-text px-[1.2rem] pt-[0.4rem] pb-[0.6rem] text-[1.2rem] text-background transition duration-300 hover:-rotate-2 hover:bg-accent active:-rotate-2 active:bg-accent desk:hidden"
        @click="showMoreProjects"
    >
      {{ messages.projects.showMore }} <span class="text-muted">(+{{ nextMobileBatchCount }})</span>
    </button>
  </section>
</template>
