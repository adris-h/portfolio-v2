import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  modules: ['@nuxt/content', '@nuxt/eslint', '@nuxt/image', 'v-gsap-nuxt'],
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  devServer: { host: 'localhost' },
  css: ['~/assets/style/main.css'],
  vite: {
    plugins: [tailwindcss()],
  },
  app: {
    baseURL: '/portfolio-v2/',
    head: {
      link: [{ rel: 'stylesheet', href: 'https://use.typekit.net/vso6msv.css' }],
    },
  },
  components: [{ path: '~/components/', pathPrefix: true }],
})
