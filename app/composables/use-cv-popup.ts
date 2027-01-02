export function useCvPopup() {
  const isOpen = useState('cv-popup-open', () => {
    return false
  })

  function openCvPopup() {
    isOpen.value = true
  }

  function closeCvPopup() {
    isOpen.value = false
  }

  return {
    isOpen,
    openCvPopup,
    closeCvPopup,
  }
}
