export function getScrollTarget(hash: string): HTMLElement | null {
  const section = document.querySelector<HTMLElement>(hash)
  if (section === null) {
    return null
  }

  const parent = section.parentElement
  if (parent !== null && parent.classList.contains('pin-spacer')) {
    return parent
  }

  return section
}
