<script setup lang="ts">
import type { DropdownMenuItem } from '@bxshefby/b24ui-nuxt'

const mode = useColorMode()
const templates = [
  ['starter','Старт'], ['starter-vue','Старт Vue'], ['landing','Лендинг'], ['docs','Документация'],
  ['saas','Сервис'], ['dashboard','Панель'], ['dashboard-vue','Панель Vue'], ['chat','Чат'],
  ['chat-vue','Чат Vue'], ['editor','Редактор'], ['calendar','Календарь']
].map(([slug, label]) => ({ label, to: 'https://' + slug + '.templates.bx-shef.by/' }))
const items = computed<DropdownMenuItem[][]>(() => [[{
  label: 'Оформление', icon: 'i-bx24-outline-contrast',
  children: [
    { label: 'Системное', value: 'system', icon: 'i-bx24-outline-contrast' }, { label: 'Светлое', value: 'light', icon: 'i-bx24-outline-sun' }, { label: 'Тёмное', value: 'dark', icon: 'i-bx24-outline-moon' }
  ].map(option => ({
    label: option.label, icon: option.icon, type: 'checkbox', checked: mode.preference === option.value,
    onSelect: () => { mode.preference = option.value }
  }))
}], [
  { label: 'Шаблоны', icon: 'i-bx24-outline-browser', children: templates },
  { label: 'Документация', icon: 'i-bx24-crm-book-open', to: 'https://b24-ui.bx-shef.by/' },
  { label: 'Исходники', icon: 'i-bx24-social-github', to: 'https://github.com/bx-shef/b24-ui-template-calendar' }
]])
</script>
<template>
  <B24DropdownMenu :items="items">
    <B24Button label="Мастерская" icon="i-bx24-outline-person" color="air-tertiary-no-accent">
      <template #trailing>
        <B24Icon name="i-bx24-actions-expand-1" class="size-4" aria-hidden="true" />
      </template>
    </B24Button>
  </B24DropdownMenu>
</template>
