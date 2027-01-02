import { startSmoothScroll, stopSmoothScroll } from '~/utils/smooth-scroll'

const STORAGE_KEY = 'motion-preference'
const REDUCED_VALUE = 'reduced'
const FULL_VALUE = 'full'
const WIPE_DURATION_IN_MILLISECONDS = 700
const WIPE_EASING = 'cubic-bezier(0.65, 0, 0.35, 1)'

function readStoredPreference(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY)
  }
  catch {
    return null
  }
}

export function isMotionReduced(): boolean {
  const storedPreference = readStoredPreference()

  if (storedPreference === REDUCED_VALUE) {
    return true
  }
  if (storedPreference === FULL_VALUE) {
    return false
  }

  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function storeMotionPreference(reduced: boolean) {
  let valueToStore = FULL_VALUE
  if (reduced) {
    valueToStore = REDUCED_VALUE
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, valueToStore)
  }
  catch (error) {
    console.warn('The motion preference could not be saved.', error)
  }
}

export function applyMotionMode(reduced: boolean) {
  if (reduced) {
    document.documentElement.classList.add('motion-off')
    stopSmoothScroll()
    return
  }

  document.documentElement.classList.remove('motion-off')
  startSmoothScroll()
}

function animateClipPath(element: HTMLElement, from: string, to: string): Promise<void> {
  const animation = element.animate([
    { clipPath: from },
    { clipPath: to },
  ], {
    duration: WIPE_DURATION_IN_MILLISECONDS,
    easing: WIPE_EASING,
    fill: 'forwards',
  })

  return animation.finished.then(() => {
    return undefined
  })
}

export async function coverScreenUpward(): Promise<HTMLElement> {
  const cover = document.createElement('div')
  cover.setAttribute('aria-hidden', 'true')
  cover.style.position = 'fixed'
  cover.style.inset = '0'
  cover.style.zIndex = '100'
  cover.style.background = 'var(--color-accent)'
  cover.style.clipPath = 'inset(100% 0% 0% 0%)'
  document.body.appendChild(cover)

  await animateClipPath(cover, 'inset(100% 0% 0% 0%)', 'inset(0% 0% 0% 0%)')
  return cover
}

export async function uncoverScreenUpward(cover: HTMLElement) {
  await animateClipPath(cover, 'inset(0% 0% 0% 0%)', 'inset(0% 0% 100% 0%)')
  cover.remove()
}
