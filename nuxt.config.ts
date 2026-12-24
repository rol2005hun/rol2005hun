export default defineNuxtConfig({
  app: {
    head: {
      title: 'ranzakOS v3',
      link: [{ rel: 'icon', type: 'image/jpeg', href: '/logo.JPG' }],
      script: [{ src: 'https://ranzak.dev/merry-xmas.js', defer: true }]
    }
  },
  typescript: {
    strict: true
  },
  runtimeConfig: {
    adminPassword: process.env.VITE_ADMIN_PASSWORD,
    public: {
      privacyVersion: process.env.NUXT_PUBLIC_PRIVACY_VERSION || '1.0'
    }
  },
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  srcDir: 'app/',
  serverDir: 'server/',
  modules: ['@pinia/nuxt', '@nuxt/eslint', '@nuxt/icon'],
  icon: {
    clientBundle: {
      scan: true,
      sizeLimitKb: 512
    }
  },
  css: ['@/assets/scss/main.scss'],
  nitro: {
    experimental: {
      websocket: true
    }
  },
  vite: {
    optimizeDeps: {
      include: ['vue-i18n']
    }
  }
});
