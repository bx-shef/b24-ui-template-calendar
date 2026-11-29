export default defineNuxtConfig({
  modules: ['@bxshefby/b24ui-nuxt'],
  app: {
    head: {
      title: 'Calendar · Nuxt · Bitrix24 UI',
      meta: [
        { name: 'description', content: 'Неделя, список и управление встречами по сделкам.' },
        { property: 'og:title', content: 'Calendar · Nuxt · Bitrix24 UI' },
        { property: 'og:description', content: 'Неделя, список и управление встречами по сделкам.' },
        { property: 'og:type', content: 'website' },
        { property: 'og:locale', content: 'ru_RU' }
      ],
      htmlAttrs: { lang: 'ru' }
    }
  },
  css: ['~/main.css']
})
