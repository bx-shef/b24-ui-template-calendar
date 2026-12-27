<script setup lang="ts">
import { ru } from '@bxshefby/b24ui-nuxt/locale'
// Own the shared events state at the root: its `useFetch` server prefetch
// then completes before the whole tree renders. A mid-tree owner (sidebar
// or page) only gates its own subtree, siblings would render with empty
// events during SSR and mismatch on hydration
useCalendarEvents()

const route = useRoute()
const site = 'https://calendar.templates.bx-shef.by'
const { date, view, pathFor } = useCalendar()
const anchor = computed(() => {
  if (view.value === 'year') return date.value.set({ month: 1, day: 1 })
  if (view.value === 'month') return date.value.set({ day: 1 })
  if (view.value === 'week') return toCalendarDate(weekRange(date.value).start)
  return date.value
})
const canonical = computed(() => site + (route.params.view ? pathFor(anchor.value) : route.path))
const colorMode = useColorMode()

const color = computed(() => colorMode.value === 'dark' ? '#1b1718' : 'white')

useHead({
  meta: [
    { charset: 'utf-8' },
    { name: 'viewport', content: 'width=device-width, initial-scale=1' },
    { key: 'theme-color', name: 'theme-color', content: color }
  ],
  link: [
    { rel: 'icon', href: '/favicon.ico' },
    { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
    { rel: 'manifest', href: '/manifest.webmanifest' },
    { rel: 'canonical', href: canonical }
  ],
  htmlAttrs: {
    lang: 'ru'
  }
})

const labels: Record<string, string> = {
  day: 'День', week: 'Неделя', month: 'Месяц', year: 'Год'
}
const period = computed(() => {
  const label = labels[String(route.params.view)]
  if (!label) return 'Расписание'
  const [year, month, day] = anchor.value.toString().split('-')
  if (route.params.view === 'year') return `${label} ${year}`
  if (route.params.view === 'month') return `${label} ${month}.${year}`
  return `${label} · ${day}.${month}.${year}`
})
const title = computed(() => `${period.value} · Календарь монтажной бригады`)
const description = computed(() => `${period.value}. Планируйте замеры, монтажи и выезды бригады в календаре на Битрикс24 UI.`)

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogUrl: canonical,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogDescription: description,
  ogImage: 'https://calendar.templates.bx-shef.by/og.png',
  twitterCard: 'summary_large_image'
})
</script>

<template>
  <B24App :locale="ru">
    <NuxtLoadingIndicator />

    <div class="isolate relative flex h-svh overflow-hidden">
      <AppSidebar />

      <NuxtPage />

      <AppSearch />
    </div>
  </B24App>
</template>
