import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  modules: ['@nuxt/content', '@nuxt/eslint', '@nuxt/image'],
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
      link: [
        { rel: 'preconnect', href: 'https://use.typekit.net', crossorigin: '' },
        { rel: 'preconnect', href: 'https://p.typekit.net', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://use.typekit.net/vso6msv.css', media: 'print', onload: 'this.media=\'all\'' },
      ],
      script: [
        {
          tagPosition: 'head',
          innerHTML: [
            'try {',
            '  var storedPreference = localStorage.getItem("motion-preference");',
            '  var prefersLight = storedPreference === "reduced";',
            '  if (storedPreference === null) {',
            '    prefersLight = matchMedia("(prefers-reduced-motion: reduce)").matches;',
            '  }',
            '  if (prefersLight) {',
            '    document.documentElement.classList.add("motion-off");',
            '  }',
            '} catch (error) {}',
          ].join('\n'),
        },
      ],
      noscript: [
        { innerHTML: '<link rel="stylesheet" href="https://use.typekit.net/vso6msv.css">' },
      ],
    },
  },
  components: [{ path: '~/components/', pathPrefix: true }],
})
