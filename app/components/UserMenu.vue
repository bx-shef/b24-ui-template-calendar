<script setup lang="ts">
import type { DropdownMenuItem } from '@bxshefby/b24ui-nuxt'
const mode = useColorMode()
const items = computed<DropdownMenuItem[][]>(() => [[{
  label: 'Оформление',
  children: [
    { label: 'Системное', value: 'system' }, { label: 'Светлое', value: 'light' }, { label: 'Тёмное', value: 'dark' }
  ].map(option => ({
    label: option.label,
    type: 'checkbox',
    checked: mode.preference === option.value,
    onSelect: () => { mode.preference = option.value }
  }))
}, {
  label: 'Цвет календаря',
  children: accents.map(option => ({
    label: option.label,
    type: 'checkbox', checked: accent.value === option.value,
    onSelect: () => { accent.value = option.value }
  }))
}], [
  { label: 'Документация', to: 'https://b24-ui.bx-shef.by/' },
  { label: 'Исходники', to: 'https://github.com/bx-shef/b24-ui-template-calendar' }
]])
const accents = [{ label: 'Синий', value: '#1671cc' }, { label: 'Красный', value: '#cc263a' }, { label: 'Фиолетовый', value: '#8359ba' }]
const accent = useCookie('calendar-accent', { default: () => accents[0]!.value })
useHead(() => ({ htmlAttrs: { style: `--ui-primary:${accents.find(a => a.value === accent.value)?.value ?? accents[0]!.value}` } }))
</script>
<template>
  <B24DropdownMenu :items="items">
    <B24Button label="Мастерская" icon="i-bx24-main-person" color="air-tertiary-no-accent" use-dropdown />
  </B24DropdownMenu>
</template>
