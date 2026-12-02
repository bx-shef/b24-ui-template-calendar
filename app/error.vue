<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{
  error: NuxtError
}>()

// error.vue replaces app.vue entirely, so it owns the shared events state
// here for the same reason: the sidebar (calendar list, mini calendar) and
// command palette read from it
useCalendarEvents()

const notFound = computed(() => props.error.statusCode === 404)

useSeoMeta({
  title: () => notFound.value ? 'Страница не найдена' : 'Ошибка приложения',
  description: () => notFound.value
    ? 'Проверьте адрес или откройте календарь.'
    : 'Не удалось загрузить календарь.'
})

useHead({
  htmlAttrs: {
    lang: 'ru'
  }
})
</script>

<template>
  <B24App>
    <div class="isolate relative flex h-svh overflow-hidden">
      <AppSidebar />

      <B24Error
        :error="error"
        class="flex-1"
      />

      <AppSearch />
    </div>
  </B24App>
</template>
