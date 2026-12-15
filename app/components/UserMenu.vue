<script setup lang="ts">
import type { DropdownMenuItem } from '@bxshefby/b24ui-nuxt'
import palettes from 'tailwindcss/colors'

const mode = useColorMode()
const accents = {
  red: 'Красный', orange: 'Оранжевый', amber: 'Янтарный', yellow: 'Жёлтый', lime: 'Лаймовый',
  green: 'Зелёный', emerald: 'Изумрудный', teal: 'Бирюзовый', cyan: 'Циан', sky: 'Голубой',
  blue: 'Синий', indigo: 'Индиго', violet: 'Фиолетовый', purple: 'Пурпурный', fuchsia: 'Фуксия',
  pink: 'Розовый', rose: 'Малиновый'
}
const neutrals = { slate: 'Сланцевый', gray: 'Серый', zinc: 'Цинковый', neutral: 'Нейтральный', stone: 'Каменный' }
type Accent = keyof typeof accents
type Neutral = keyof typeof neutrals
const lightAccentsWithWhiteText = new Set<Accent>(['red', 'blue', 'indigo', 'violet', 'purple', 'fuchsia'])
const accent = useCookie<Accent>('calendar-palette-accent', { default: () => 'blue' })
const neutral = useCookie<Neutral>('calendar-palette-neutral', { default: () => 'neutral' })
const hasOwn = (obj: object, key: string) => Object.hasOwn(obj, key)
useHead(() => {
  const accentName = hasOwn(accents, accent.value) ? accent.value : 'blue'
  const primary = palettes[accentName]
  const shades = palettes[hasOwn(neutrals, neutral.value) ? neutral.value : 'neutral']
  return { htmlAttrs: { style: [
    '--calendar-primary-light:' + primary[600], '--calendar-primary-dark:' + primary[400],
    '--calendar-today-text-light:' + (lightAccentsWithWhiteText.has(accentName) ? 'white' : 'black'),
    '--calendar-bg-light:' + shades[50], '--calendar-bg-dark:' + shades[950],
    '--calendar-panel-light:' + shades[100], '--calendar-panel-dark:' + shades[900],
    '--calendar-text-light:' + shades[900], '--calendar-text-dark:' + shades[100]
  ].join(';') } }
})
function paletteItems<T extends Accent | Neutral>(labels: Record<T, string>, selected: Ref<T>): DropdownMenuItem[] {
  return (Object.keys(labels) as T[]).map(key => ({
    label: labels[key], slot: 'chip', chip: palettes[key][500],
    type: 'checkbox', checked: selected.value === key,
    onSelect: (e: Event) => { e.preventDefault(); selected.value = key }
  }))
}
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
}, {
  label: 'Цвет календаря', icon: 'i-bx24-outline-palette',
  children: paletteItems(accents, accent)
}, {
  label: 'Нейтральный оттенок', icon: 'i-bx24-outline-palette',
  children: paletteItems(neutrals, neutral)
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
    <template #chip-leading="{ item }">
      <span class="size-3 rounded-full" :style="{ backgroundColor: (item as { chip: string }).chip }" />
    </template>
  </B24DropdownMenu>
</template>
