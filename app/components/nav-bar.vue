<script setup lang="ts">
import type { Messages } from '~/utils/translations'

//const logo = 'adris.dev'

type LinkAction = 'about' | 'cv' | 'scroll'

interface NavigationLink {
  labelKey: keyof Messages['nav']
  action: LinkAction
  to: string
}

const links: NavigationLink[] = [
  { labelKey: 'aboutMe', action: 'about', to: '' },
  { labelKey: 'selectedWork', action: 'scroll', to: '/#work' },
  { labelKey: 'contact', action: 'scroll', to: '/#contact' },
  //{ labelKey: 'cv', action: 'cv', to: '' },
]

const MENU_ITEM_DELAY_IN_MILLISECONDS = 150
const NOTE_OFFSET_X_IN_PIXELS = 64
const NOTE_OFFSET_Y_IN_PIXELS = 32

const route = useRoute()
const { messages } = useLanguage()
const { closeAboutCard, toggleAboutCard } = useAboutCard()
const { openCvPopup, closeCvPopup } = useCvPopup()

const isMenuOpen = ref(false)
const isNoteVisible = ref(false)
const pragueTime = ref('')
const mousePosition = reactive({ x: 0, y: 0 })

const topLineClass = computed(() => {
  if (isMenuOpen.value) {
    return '-translate-y-1/2 rotate-45'
  }
  return '-translate-y-2'
})

const bottomLineClass = computed(() => {
  if (isMenuOpen.value) {
    return '-translate-y-1/2 -rotate-45'
  }
  return 'translate-y-1'
})

const noteVisibilityClass = computed(() => {
  if (isNoteVisible.value) {
    return 'scale-100 opacity-100'
  }
  return 'scale-80 opacity-0'
})

const notePositionStyle = computed(() => {
  return {
    top: `${mousePosition.y + NOTE_OFFSET_Y_IN_PIXELS}px`,
    left: `${mousePosition.x + NOTE_OFFSET_X_IN_PIXELS}px`,
  }
})

function getLabel(link: NavigationLink): string {
  return messages.value.nav[link.labelKey]
}

function toggleMenu() {
  isMenuOpen.value = !isMenuOpen.value
}

function closeMenu() {
  isMenuOpen.value = false
}

function scrollToSectionAgain(linkTarget: string) {
  const hashIndex = linkTarget.indexOf('#')
  if (hashIndex === -1) {
    return
  }

  const hash = linkTarget.slice(hashIndex)
  if (route.hash !== hash) {
    return
  }

  const target = getScrollTarget(hash)
  if (target !== null) {
    scrollToTarget(target)
  }
}

function handleLinkClick(linkTarget: string) {
  closeMenu()
  closeAboutCard()
  closeCvPopup()
  scrollToSectionAgain(linkTarget)
}

function handleAboutClick() {
  closeMenu()
  closeCvPopup()
  toggleAboutCard()
}

function handleCvClick() {
  closeMenu()
  closeAboutCard()
  openCvPopup()
}

function handleMenuButtonClick(link: NavigationLink) {
  if (link.action === 'cv') {
    handleCvClick()
    return
  }
  handleAboutClick()
}

function showNote() {
  isNoteVisible.value = true
}

function hideNote() {
  isNoteVisible.value = false
}

function followMouse(event: MouseEvent) {
  mousePosition.x = event.clientX
  mousePosition.y = event.clientY
}

function getMenuItemStyle(linkIndex: number) {
  const lastIndex = links.length - 1
  let delayOrder = linkIndex
  if (!isMenuOpen.value) {
    delayOrder = lastIndex - linkIndex
  }

  let hiddenOffsetInPercent = 0
  if (!isMenuOpen.value) {
    hiddenOffsetInPercent = (linkIndex + 1) * -100
  }

  return {
    zIndex: links.length - linkIndex,
    transform: `translateY(${hiddenOffsetInPercent}%)`,
    transitionDelay: `${delayOrder * MENU_ITEM_DELAY_IN_MILLISECONDS}ms`,
  }
}

function getMenuItemBackgroundClass(link: NavigationLink, linkIndex: number) {
  if (link.action === 'cv') {
    return 'bg-accent text-text'
  }
  const isEven = linkIndex % 2 === 0
  if (isEven) {
    return 'bg-text-muted'
  }
  return 'bg-text'
}

onMounted(() => {
  const now = new Date()
  pragueTime.value = now.toLocaleTimeString('en-US', { timeZone: 'Europe/Prague' })
})
</script>

<template>
  <nav class="fixed top-0 left-0 z-50 w-full text-background">
    <div class="relative z-10 flex h-16 items-center gap-10 bg-text px-navx">
      <!--
      <NuxtLink to="/" class="group text-xl">
        <HoverLetters :text="logo" />
      </NuxtLink>-->

      <ul class="hidden items-center gap-8 md:flex">
        <li v-for="link in links" :key="link.labelKey">
          <button v-if="link.action === 'about'" type="button" class="group block cursor-pointer py-navy" @click="handleAboutClick">
            <HoverLetters :text="getLabel(link)" />
          </button>
          <button
              v-else-if="link.action === 'cv'"
              type="button"
              class="grid cursor-pointer overflow-hidden rounded-md duration-750 ease-[cubic-bezier(.19,1,.22,1)] [--clip-l:100%] [transition-property:--clip-l,scale] hover:scale-[1.05] hover:[--clip-l:0%] focus-visible:[--clip-l:0%]"
              @click="handleCvClick"
          >
            <span class="col-start-1 row-start-1 bg-accent px-3 py-1 text-text [clip-path:inset(0_calc(100%-var(--clip-l))_0_0)]">{{ getLabel(link) }}</span>
            <span class="col-start-1 row-start-1 bg-background px-3 py-1 text-text [clip-path:inset(0_0_0_var(--clip-l))]" aria-hidden="true">{{ getLabel(link) }}</span>
          </button>
          <NuxtLink v-else :to="link.to" class="group block py-navy" @click="handleLinkClick(link.to)">
            <HoverLetters :text="getLabel(link)" />
          </NuxtLink>
        </li>
      </ul>

      <div class="ml-auto flex items-center gap-6 md:gap-8">
        <LanguageSwitch />

        <div
            class="hidden cursor-pointer items-center gap-4 md:flex"
            @mouseenter="showNote"
            @mouseleave="hideNote"
            @mousemove="followMouse"
        >
          <span class="text-muted">{{ messages.nav.myTime }}</span>
          <span>{{ pragueTime }}</span>
          <span class="relative flex size-3 items-center justify-center" aria-hidden="true">
            <span class="absolute inset-0 animate-ping rounded-full bg-accent-soft motion-reduce:animate-none" />
            <span class="relative size-2 animate-blink rounded-full bg-accent motion-reduce:animate-none" />
          </span>
        </div>

        <button
            class="relative aspect-square w-8 cursor-pointer animate-hamburger md:hidden"
            :aria-expanded="isMenuOpen"
            :aria-label="messages.nav.menu"
            @click="toggleMenu"
        >
          <span class="absolute top-1/2 left-0 h-1 w-full rounded-xl bg-background duration-300" :class="topLineClass" />
          <span class="absolute top-1/2 left-0 h-1 w-full rounded-xl bg-background duration-300" :class="bottomLineClass" />
        </button>
      </div>
    </div>

    <ul class="absolute top-full left-0 w-full text-2xl md:hidden" :inert="!isMenuOpen">
      <li
          v-for="(link, linkIndex) in links"
          :key="link.labelKey"
          class="relative transition-transform duration-700 ease-[cubic-bezier(.87,0,.13,1)]"
          :style="getMenuItemStyle(linkIndex)"
      >
        <button
            v-if="link.action === 'about' || link.action === 'cv'"
            type="button"
            class="group block w-full cursor-pointer px-navx pt-4 pb-6 text-left"
            :class="getMenuItemBackgroundClass(link, linkIndex)"
            @click="handleMenuButtonClick(link)"
        >
          <HoverLetters :text="getLabel(link)" />
        </button>
        <NuxtLink
            v-else
            :to="link.to"
            class="group block px-navx pt-4 pb-6"
            :class="getMenuItemBackgroundClass(link, linkIndex)"
            @click="handleLinkClick(link.to)"
        >
          <HoverLetters :text="getLabel(link)" />
        </NuxtLink>
      </li>
    </ul>

    <div class="pointer-events-none fixed z-20 flex -translate-x-full flex-col gap-0.5" :style="notePositionStyle">
      <span
          class="w-fit -rotate-1 rounded-sm bg-accent px-2 whitespace-nowrap transition duration-300 ease-[cubic-bezier(.34,1.56,.64,1)]"
          :class="noteVisibilityClass"
      >
        {{ messages.nav.replyNote }}
      </span>
      <span
          class="w-fit -rotate-1 rounded-sm bg-text-muted px-2 whitespace-nowrap transition delay-100 duration-300 ease-[cubic-bezier(.34,1.56,.64,1)]"
          :class="noteVisibilityClass"
      >
        {{ messages.nav.onlineNote }}
      </span>
    </div>
  </nav>
</template>
