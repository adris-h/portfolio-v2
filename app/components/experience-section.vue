<script setup lang="ts">
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const AFTER_PINNED_SECTIONS = -1
const PARALLAX_BASE_DISTANCE_IN_PIXELS = 40
const PARALLAX_EXTRA_DISTANCE_PER_ITEM_IN_PIXELS = 40

const experience = [
  { year: '2026', title: 'Studio 9', link: { label: 'webManager', url: '#' } },
  { year: '2026', title: 'AT&T Hackathon Brno', link: { label: 'hearBy', url: '#' } },
]

const sectionElement = ref<HTMLElement | null>(null)
const revealElement = ref<HTMLElement | null>(null)
let animationContext: gsap.Context | null = null

function createItemParallax(section: HTMLElement, item: HTMLElement, itemIndex: number) {
  const distance = PARALLAX_BASE_DISTANCE_IN_PIXELS + itemIndex * PARALLAX_EXTRA_DISTANCE_PER_ITEM_IN_PIXELS

  gsap.fromTo(item, {
    y: distance,
  }, {
    y: -distance,
    ease: 'none',
    scrollTrigger: {
      trigger: section,
      start: 'top bottom',
      end: 'bottom top',
      scrub: true,
      refreshPriority: AFTER_PINNED_SECTIONS,
    },
  })
}

function createRevealFromBeneath(section: HTMLElement, content: HTMLElement) {
  gsap.fromTo(content, {
    yPercent: -100,
  }, {
    yPercent: 0,
    ease: 'none',
    scrollTrigger: {
      trigger: section,
      start: 'top bottom',
      end: 'bottom bottom',
      scrub: true,
      invalidateOnRefresh: true,
      refreshPriority: AFTER_PINNED_SECTIONS,
    },
  })
}

function createBadgeReveal(badge: HTMLElement) {
  gsap.fromTo(badge, {
    clipPath: 'inset(0% 100% 0% 0%)',
  }, {
    clipPath: 'inset(0% 0% 0% 0%)',
    ease: 'none',
    scrollTrigger: {
      trigger: badge,
      start: 'top 85%',
      end: 'top 55%',
      scrub: true,
      refreshPriority: AFTER_PINNED_SECTIONS,
    },
  })
}

onMounted(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const section = sectionElement.value
  const content = revealElement.value
  if (prefersReducedMotion || section === null || content === null) {
    return
  }

  animationContext = gsap.context(() => {
    createRevealFromBeneath(section, content)

    const badges = gsap.utils.toArray<HTMLElement>('[data-reveal]')
    for (const badge of badges) {
      createBadgeReveal(badge)
    }

    const items = gsap.utils.toArray<HTMLElement>('[data-parallax-item]')
    items.forEach((item, itemIndex) => {
      createItemParallax(section, item, itemIndex)
    })
  }, section)
})

onUnmounted(() => {
  if (animationContext !== null) {
    animationContext.revert()
  }
})
</script>

<template>
  <section
      id="experience"
      ref="sectionElement"
      class="relative z-10 w-full overflow-hidden bg-[#1f1f1f] text-background"
  >
    <div ref="revealElement" class="relative will-change-transform">
      <div class="grid-lines pointer-events-none absolute inset-0 bg-size-[6.9rem_6.9rem] text-white/6" />

      <div class="relative mx-auto flex max-w-[60rem] flex-col items-center px-6 py-24 md:py-32">
        <h2 v-gsap.parallax.slower-2 class="text-center text-[clamp(3rem,7vw,6rem)] leading-normal">
          My <span class="text-[0.9em]">experience</span>
        </h2>

        <ol class="mt-16 flex w-full flex-col gap-10 md:mt-20 md:w-[80%] md:gap-12">
          <li v-for="item in experience" :key="item.title" data-parallax-item class="relative">
            <a
                v-if="item.link"
                v-gsap.whenVisible.from="{ opacity: 0, y: 20 }"
                v-gsap.whenVisible.to="{ opacity: 1, y: 0 }"
                data-reveal
                :href="item.link.url"
                class="absolute -top-7 right-0 grid overflow-hidden rounded-md text-sm duration-750 ease-[cubic-bezier(.19,1,.22,1)] [--clip-l:100%] [transition-property:--clip-l,scale] hover:[--clip-l:0%] hover:scale-[1.05] focus-visible:[--clip-l:0%] motion-reduce:transition-none"
            >
              <span class="col-start-1 row-start-1 flex items-center gap-1 bg-[#E2472B] px-2 py-0.5 [clip-path:inset(0_calc(100%-var(--clip-l))_0_0)]">
                {{ item.link.label }}
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                  <path d="M2 10L10 2M10 2H4M10 2V8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </span>
              <span class="col-start-1 row-start-1 flex items-center gap-1 bg-background px-2 py-0.5 text-[#E2472B] [clip-path:inset(0_0_0_var(--clip-l))]" aria-hidden="true">
                {{ item.link.label }}
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                  <path d="M2 10L10 2M10 2H4M10 2V8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </span>
            </a>

            <div
                v-gsap.whenVisible.from="{ opacity: 0, y: 20 }"
                v-gsap.whenVisible.to="{ opacity: 1, y: 0 }"
                class="flex items-stretch"
            >
              <span class="flex shrink-0 items-center justify-center rounded-xl bg-accent px-5 py-2 text-[clamp(1.25rem,2.2vw,2rem)] leading-none">
                {{ item.year }}
              </span>
              <span class="flex flex-1 items-center rounded-xl bg-accent px-6 py-2 text-[clamp(1.25rem,2.4vw,2.25rem)] leading-none">
                {{ item.title }}
              </span>
            </div>
          </li>
        </ol>
      </div>
    </div>
  </section>
</template>
