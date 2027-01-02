<script setup lang="ts">
import type { gsap as GsapInstance } from 'gsap'
import { loadAnimationLibrary } from '~/utils/animation-library'

const STRAIGHT_SHAPE = 'M1454 0C1489.35 0 1518 28.6538 1518 64V347.204C1518 367.619 1508.26 386.809 1491.78 398.861L1462.22 420.485C1445.74 432.537 1436 451.727 1436 472.142L1436 2120C1436 2155.35 1407.35 2184 1372 2184H0C0 2184 0 2184 0 2184L0 0C0 0 0 0 0 0L1436 0L1454 0Z'
const SLANTED_SHAPE = 'M1454 0C1489.35 0 1518 28.6538 1518 64V347.204C1518 367.619 1508.26 386.809 1491.78 398.861L1458.21 423.415C1444.03 433.786 1434.74 449.53 1432.51 466.957L400.14 2128.12C396.06 2160.06 368.87 2184 336.66 2184H0C0 2184 0 2184 0 2184L0 0C0 0 0 0 0 0L1436 0L1454 0Z'
const SHAPE_WIDTH = 1518
const SHAPE_HEIGHT = 2184


const { isOpen, closeAboutCard } = useAboutCard()
const { messages } = useLanguage()
const clipPathId = `about-card-shape-${useId()}`
const cardClipStyle = {
  clipPath: `url(#${clipPathId})`,
}

const isMounted = ref(false)
const backdropElement = ref<HTMLElement | null>(null)
const cardElement = ref<HTMLElement | null>(null)
const shapeElement = ref<SVGPathElement | null>(null)

let timeline: gsap.core.Timeline | null = null

function getShapeTransform(horizontalProgress: number): string {
  const horizontalScale = horizontalProgress / SHAPE_WIDTH
  const verticalScale = 1 / SHAPE_HEIGHT
  return `scale(${horizontalScale}, ${verticalScale})`
}

function getHobbyClasses(hobbyIndex: number) {
  if (hobbyIndex === 0) {
    return ''
  }
  return 'border-t-[max(1px,calc(3*var(--card-unit)))] border-subtle/50 pt-[calc(24*var(--card-unit))]'
}

function buildTimeline(gsap: typeof GsapInstance, backdrop: HTMLElement, card: HTMLElement, shape: SVGPathElement) {
  const wipe = { progress: 0 }
  const rows = card.querySelectorAll('[data-reveal-row]')

  shape.setAttribute('transform', getShapeTransform(0))

  const newTimeline = gsap.timeline({
    paused: true,
    onReverseComplete: () => {
      isMounted.value = false
    },
  })

  newTimeline.fromTo(backdrop, {
    opacity: 0,
  }, {
    opacity: 1,
    duration: 0.3,
  })

  newTimeline.fromTo(wipe, {
    progress: 0,
  }, {
    progress: 1,
    duration: 0.65,
    ease: 'power3.inOut',
    onUpdate: () => {
      shape.setAttribute('transform', getShapeTransform(wipe.progress))
    },
  }, '<')

  newTimeline.fromTo(shape, {
    attr: { d: SLANTED_SHAPE },
  }, {
    attr: { d: STRAIGHT_SHAPE },
    duration: 0.65,
    ease: 'power3.inOut',
  }, '<')

  newTimeline.fromTo(rows, {
    opacity: 0,
    y: 12,
  }, {
    opacity: 1,
    y: 0,
    duration: 0.35,
    stagger: 0.03,
    ease: 'power2.out',
  }, '<0.15')

  return newTimeline
}

const SLIDE_DURATION_IN_MILLISECONDS = 350
const SLIDE_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)'

function slideCard(backdrop: HTMLElement, card: HTMLElement, slideIn: boolean): Promise<void> {
  let cardFrames: Keyframe[] = [{ transform: 'translateX(-100%)' }, { transform: 'translateX(0)' }]
  let backdropFrames: Keyframe[] = [{ opacity: 0 }, { opacity: 1 }]

  if (!slideIn) {
    cardFrames = [{ transform: 'translateX(0)' }, { transform: 'translateX(-100%)' }]
    backdropFrames = [{ opacity: 1 }, { opacity: 0 }]
  }

  const options: KeyframeAnimationOptions = {
    duration: SLIDE_DURATION_IN_MILLISECONDS,
    easing: SLIDE_EASING,
    fill: 'forwards',
  }

  backdrop.animate(backdropFrames, options)
  const cardAnimation = card.animate(cardFrames, options)

  return cardAnimation.finished.then(() => {
    return undefined
  })
}

async function showCard() {
  isMounted.value = true
  await nextTick()

  const backdrop = backdropElement.value
  const card = cardElement.value
  const shape = shapeElement.value

  if (backdrop === null || card === null || shape === null) {
    return
  }

  card.focus()

  if (isMotionReduced()) {
    await slideCard(backdrop, card, true)
    return
  }

  if (timeline === null) {
    const { gsap } = await loadAnimationLibrary()
    timeline = buildTimeline(gsap, backdrop, card, shape)
  }
  timeline.play()
}

async function hideCard() {
  const backdrop = backdropElement.value
  const card = cardElement.value

  if (isMotionReduced()) {
    if (backdrop !== null && card !== null) {
      await slideCard(backdrop, card, false)
    }
    if (!isOpen.value) {
      isMounted.value = false
    }
    return
  }

  if (timeline === null) {
    isMounted.value = false
    return
  }
  timeline.reverse()
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && isOpen.value) {
    closeAboutCard()
  }
}

watch(isOpen, (shouldBeOpen) => {
  if (shouldBeOpen) {
    showCard()
  }
  else {
    hideCard()
  }
})

watch(isMounted, (mounted) => {
  if (!mounted && timeline !== null) {
    timeline.kill()
    timeline = null
  }
})

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
  if (timeline !== null) {
    timeline.kill()
  }
})
</script>

<template>
  <div
      v-if="isMounted"
      class="fixed inset-x-0 top-16 bottom-0 z-40 overflow-hidden"
      data-lenis-prevent
      @wheel.prevent
      @touchmove.prevent
  >
    <div ref="backdropElement" class="absolute inset-0 cursor-pointer bg-text/40" @click="closeAboutCard" />

    <div
        ref="cardElement"
        role="dialog"
        aria-modal="true"
        :aria-label="messages.nav.aboutMe"
        tabindex="-1"
        :style="cardClipStyle"
        class="relative mt-1 h-[calc(2184*var(--card-unit))] w-[calc(1518*var(--card-unit))] bg-text outline-none [--card-unit:min(calc((100vh-4.25rem)/2184),calc(100vw/1518))] [--design-pixel:var(--card-unit)]"
    >
      <svg class="absolute size-0" aria-hidden="true">
        <defs>
          <clipPath :id="clipPathId" clipPathUnits="objectBoundingBox">
            <path ref="shapeElement" :d="STRAIGHT_SHAPE" :transform="getShapeTransform(1)" />
          </clipPath>
        </defs>
      </svg>

      <span class="absolute top-0 right-0 flex h-[calc(350*var(--card-unit))] w-[calc(93*var(--card-unit))] items-center justify-center text-[length:calc(48*var(--card-unit))] text-white [writing-mode:vertical-rl]" aria-hidden="true">
        {{ messages.about.tab }}
      </span>

      <div
          class="relative flex h-full flex-col gap-[calc(118*var(--card-unit))] pt-[calc(90*var(--card-unit))] pr-[calc(170*var(--card-unit))] pb-[calc(90*var(--card-unit))] pl-[calc(90*var(--card-unit))] text-[length:calc(48*var(--card-unit))] leading-[1.125] text-background"
      >
        <section class="flex flex-col gap-[calc(29*var(--card-unit))]">
          <h2 data-reveal-row class="text-[length:calc(128*var(--card-unit))] leading-[0.72]">{{ messages.about.title }}</h2>
          <span data-reveal-row class="dotted-line block h-[calc(26*var(--card-unit))] w-full text-accent" aria-hidden="true" />
          <p data-reveal-row>{{ messages.about.description }}</p>
        </section>

        <div class="flex flex-col gap-[calc(64*var(--card-unit))]">
          <section class="flex flex-col gap-[calc(16*var(--card-unit))]">
            <h3 data-reveal-row class="text-accent uppercase">{{ messages.about.education }}</h3>
            <p data-reveal-row class="flex items-center gap-[calc(10*var(--card-unit))]">
              <span>{{ messages.about.educationYears }}</span>
              <span class="text-muted">|</span>
              <span class="size-[calc(54*var(--card-unit))] shrink-0 rounded-[calc(16*var(--card-unit))] bg-background" aria-hidden="true" />
              <span>Creative Hill College</span>
            </p>
          </section>

          <span data-reveal-row class="dotted-line block h-[calc(26*var(--card-unit))] w-full text-accent" aria-hidden="true" />

          <section class="flex flex-col gap-[calc(16*var(--card-unit))]">
            <h3 data-reveal-row class="text-accent uppercase">{{ messages.about.hobbies }}</h3>
            <ul class="flex flex-col gap-[calc(24*var(--card-unit))]">
              <li
                  v-for="(hobby, hobbyIndex) in messages.about.hobbyList"
                  :key="hobby"
                  data-reveal-row
                  class="flex items-center gap-[calc(24*var(--card-unit))]"
                  :class="getHobbyClasses(hobbyIndex)"
              >
                <span class="size-[calc(54*var(--card-unit))] shrink-0 rounded-[calc(16*var(--card-unit))] bg-background" aria-hidden="true" />
                <span>{{ hobby }}</span>
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  </div>
</template>
