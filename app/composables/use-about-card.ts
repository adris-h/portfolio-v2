export function useAboutCard() {
  const isOpen = useState('about-card-open', () => {
    return false
  })

  function openAboutCard() {
    isOpen.value = true
  }

  function closeAboutCard() {
    isOpen.value = false
  }

  function toggleAboutCard() {
    isOpen.value = !isOpen.value
  }

  return {
    isOpen,
    openAboutCard,
    closeAboutCard,
    toggleAboutCard,
  }
}
