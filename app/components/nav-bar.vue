<script setup lang="ts">
//const logo = 'adris.dev'
const links = [
  { to: '', label: 'About me', opensAboutCard: true },
  { to: '/#work', label: 'Selected Work', opensAboutCard: false },
  { to: '/#contact', label: 'Contact', opensAboutCard: false },
]

const MENU_ITEM_DELAY_IN_MILLISECONDS = 150
const NOTE_OFFSET_X_IN_PIXELS = 64
const NOTE_OFFSET_Y_IN_PIXELS = 32

const route = useRoute()
const { closeAboutCard, toggleAboutCard } = useAboutCard()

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
  scrollToSectionAgain(linkTarget)
}

function handleAboutClick() {
  closeMenu()
  toggleAboutCard()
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

function getMenuItemBackgroundClass(linkIndex: number) {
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

      <ul class="hidden gap-8 md:flex">
        <li v-for="link in links" :key="link.label">
          <button v-if="link.opensAboutCard" type="button" class="group block cursor-pointer py-navy" @click="handleAboutClick">
            <HoverLetters :text="link.label" />
          </button>
          <NuxtLink v-else :to="link.to" class="group block py-navy" @click="handleLinkClick(link.to)">
            <HoverLetters :text="link.label" />
          </NuxtLink>
        </li>
      </ul>

      <div
          class="ml-auto hidden cursor-pointer items-center gap-4 md:flex"
          @mouseenter="showNote"
          @mouseleave="hideNote"
          @mousemove="followMouse"
      >
        <span class="text-muted">my time</span>
        <span>{{ pragueTime }}</span>
        <span class="relative flex size-3 items-center justify-center" aria-hidden="true">
          <span class="absolute inset-0 animate-ping rounded-full bg-accent-soft motion-reduce:animate-none" />
          <span class="relative size-2 animate-blink rounded-full bg-accent motion-reduce:animate-none" />
        </span>
      </div>

      <button
          class="relative ml-auto aspect-square w-8 cursor-pointer animate-hamburger md:hidden"
          :aria-expanded="isMenuOpen"
          aria-label="Menu"
          @click="toggleMenu"
      >
        <span class="absolute top-1/2 left-0 h-1 w-full rounded-xl bg-background duration-300" :class="topLineClass" />
        <span class="absolute top-1/2 left-0 h-1 w-full rounded-xl bg-background duration-300" :class="bottomLineClass" />
      </button>
    </div>

    <ul class="absolute top-full left-0 w-full text-2xl md:hidden" :inert="!isMenuOpen">
      <li
          v-for="(link, linkIndex) in links"
          :key="link.label"
          class="relative transition-transform duration-700 ease-[cubic-bezier(.87,0,.13,1)]"
          :style="getMenuItemStyle(linkIndex)"
      >
        <button
            v-if="link.opensAboutCard"
            type="button"
            class="group block w-full cursor-pointer px-navx pt-4 pb-6 text-left"
            :class="getMenuItemBackgroundClass(linkIndex)"
            @click="handleAboutClick"
        >
          <HoverLetters :text="link.label" />
        </button>
        <NuxtLink
            v-else
            :to="link.to"
            class="group block px-navx pt-4 pb-6"
            :class="getMenuItemBackgroundClass(linkIndex)"
            @click="handleLinkClick(link.to)"
        >
          <HoverLetters :text="link.label" />
        </NuxtLink>
      </li>
    </ul>

    <div class="pointer-events-none fixed z-20 flex -translate-x-full flex-col gap-0.5" :style="notePositionStyle">
      <span
          class="w-fit -rotate-1 rounded-sm bg-accent px-2 whitespace-nowrap transition duration-300 ease-[cubic-bezier(.34,1.56,.64,1)]"
          :class="noteVisibilityClass"
      >
        i reply within 24 hours (pinkie promise)
      </span>
      <span
          class="w-fit -rotate-1 rounded-sm bg-text-muted px-2 whitespace-nowrap transition delay-100 duration-300 ease-[cubic-bezier(.34,1.56,.64,1)]"
          :class="noteVisibilityClass"
      >
        usually online between 18:00 - 22:00
      </span>
    </div>
  </nav>
</template>
