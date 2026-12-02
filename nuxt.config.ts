export default defineNuxtConfig({
  modules: ['@bxshefby/b24ui-nuxt','@vueuse/nuxt'],
  compatibilityDate: '2026-06-30',
  experimental: { viewTransition: true },
  app: {
    head: {
      htmlAttrs: { lang: 'ru' },
      title: 'Расписание замеров и монтажа · Бригада',
      meta: [
        {
          name: 'description',
          content:
            'Планировщик мебельной мастерской: проверьте неделю, назначьте замер, перенесите или отмените выезд.'
        },
        { property: 'og:title', content: 'Расписание замеров и монтажа · Бригада' },
        {
          property: 'og:description',
          content:
            'Планировщик мебельной мастерской: проверьте неделю, назначьте замер, перенесите или отмените выезд.'
        },
        { property: 'og:type', content: 'website' },
        { property: 'og:locale', content: 'ru_RU' },
        { property: 'og:site_name', content: 'Бригада' },
        { property: 'og:image', content: 'https://calendar.templates.bx-shef.by/og.png' },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { property: 'og:image:alt', content: 'Расписание замеров и монтажа — Монтажная бригада' },
        { name: 'twitter:card', content: 'summary_large_image' }
      ],
      script: [
        {
          type: 'application/ld+json',
          textContent:
            '{"@context": "https://schema.org", "@type": "WebSite", "name": "Расписание замеров и монтажа · Бригада", "url": "https://calendar.templates.bx-shef.by/", "description": "Планировщик мебельной мастерской: проверьте неделю, назначьте замер, перенесите или отмените выезд.", "inLanguage": "ru"}'
        }
      ]
    }
  },
  css: ['~/assets/css/main.css']
})
