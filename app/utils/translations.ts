import czech from '~/locales/cs.json'
import english from '~/locales/en.json'

export type Language = 'en' | 'cs'

export type Messages = typeof english

const czechMessages: Messages = czech

export const translations: Record<Language, Messages> = {
  en: english,
  cs: czechMessages,
}
