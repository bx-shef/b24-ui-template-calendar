<script setup lang="ts">
const route = useRoute()
const canonical = computed(() => new URL(route.path, 'https://calendar.templates.bx-shef.by').href)
useHead(() => ({ link: [{ rel: 'canonical', href: canonical.value }] }))
useSeoMeta({ ogUrl: () => canonical.value })
useColorMode()
</script>

<template>
  <B24App>
    <header class="brandbar">
      <a href="/" class="brandname">Бригада</a>
      <a href="https://www.bitrix24.ru/features/company/calendar/">Календарь в Битрикс24 ↗</a>
    </header>
    <NuxtPage />
    <footer class="sitefoot">
      <span>Монтажная бригада · Демонстрационный пример</span
      ><a href="https://editor.templates.bx-shef.by/">Другой пример: Практика →</a>
    </footer>
  </B24App>
</template>
