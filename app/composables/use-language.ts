import type { Language } from '~/utils/translations'
import { translations } from '~/utils/translations'

const STORAGE_KEY = 'language'

export function useLanguage() {
  const language = useState<Language>('language', () => {
    return 'en'
  })

  const messages = computed(() => {
    return translations[language.value]
  })

  function setLanguage(nextLanguage: Language) {
    language.value = nextLanguage
    try {
      window.localStorage.setItem(STORAGE_KEY, nextLanguage)
    }
    catch (error) {
      console.warn('The language could not be saved.', error)
    }
  }

  function toggleLanguage() {
    if (language.value === 'en') {
      setLanguage('cs')
      return
    }
    setLanguage('en')
  }

  function restoreSavedLanguage() {
    let savedLanguage: string | null = null
    try {
      savedLanguage = window.localStorage.getItem(STORAGE_KEY)
    }
    catch {
      savedLanguage = null
    }

    if (savedLanguage === 'en' || savedLanguage === 'cs') {
      language.value = savedLanguage
    }
  }

  return {
    language,
    messages,
    setLanguage,
    toggleLanguage,
    restoreSavedLanguage,
  }
}
