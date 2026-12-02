<script setup lang="ts">
import { ru } from '@bxshefby/b24ui-nuxt/locale'
// Own the shared events state at the root: its `useFetch` server prefetch
// then completes before the whole tree renders. A mid-tree owner (sidebar
// or page) only gates its own subtree, siblings would render with empty
// events during SSR and mismatch on hydration
useCalendarEvents()

const colorMode = useColorMode()

const color = computed(() => colorMode.value === 'dark' ? '#1b1718' : 'white')

useHead({
  meta: [
    { charset: 'utf-8' },
    { name: 'viewport', content: 'width=device-width, initial-scale=1' },
    { key: 'theme-color', name: 'theme-color', content: color }
  ],
  link: [
    { rel: 'icon', href: '/favicon.ico' }
  ],
  htmlAttrs: {
    lang: 'ru'
  }
})

const title = 'Календарь монтажной бригады'
const description = 'Календарь на Битрикс24 UI. Назначайте замеры и монтажи, переносите встречи и переключайтесь между днём, неделей, месяцем и годом.'

useSeoMeta({
  title,
  description,
  ogTitle: title,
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
