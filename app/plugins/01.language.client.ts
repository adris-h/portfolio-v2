export default defineNuxtPlugin((nuxtApp) => {
  const { restoreSavedLanguage } = useLanguage()

  nuxtApp.hook('app:suspense:resolve', () => {
    restoreSavedLanguage()
  })
})
