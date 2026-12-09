<script setup lang="ts">
import type { CommandPaletteGroup, CommandPaletteItem } from '@bxshefby/b24ui-nuxt'

const { view, date, pathFor, isSearchOpen } = useCalendar()
const { createAtAnchor } = useEventDraft()
const { events, calendars, hiddenCalendars, toggleCalendar } = useCalendarEvents()

const views = [
  { label: 'День', value: 'day', icon: 'i-bx24-outline-calendar', kbd: 'd' },
  { label: 'Неделя', value: 'week', icon: 'i-bx24-outline-calendar-with-slots', kbd: 'w' },
  { label: 'Месяц', value: 'month', icon: 'i-bx24-outline-calendar-empty', kbd: 'm' },
  { label: 'Год', value: 'year', icon: 'i-bx24-outline-calendar-year', kbd: 'y' }
] as const

const groups = computed<CommandPaletteGroup<CommandPaletteItem>[]>(() => [{
  id: 'actions',
  items: [{
    label: 'Новое событие',
    icon: 'i-bx24-outline-plus-l',
    kbds: [{ value: 'n', variant: 'soft' }],
    onSelect: () => createAtAnchor()
  }, {
    label: 'Перейти к сегодняшней дате',
    icon: 'i-bx24-outline-calendar-with-checks',
    kbds: [{ value: 't', variant: 'soft' }],
    to: pathFor(todayDate())
  }]
}, {
  id: 'views',
  label: 'Виды календаря',
  items: views.map(item => ({
    label: item.label,
    icon: item.icon,
    kbds: [{ value: item.kbd, variant: 'soft' }],
    active: view.value === item.value,
    to: pathFor(date.value, item.value)
  }))
}, {
  id: 'calendars',
  label: 'Календари',
  // The palette ticks whatever its listbox holds, and that selection is one
  // model shared by every group: `multiple` would tick the actions, the views
  // and the events along with these. They keep it open with `preventDefault`
  // and never reach the model anyway, so the group draws its own mark
  slot: 'calendar',
  items: calendars.value.map(calendar => ({
    label: calendar.name,
    chip: { color: calendarComponentColor(calendar.color) },
    checked: !hiddenCalendars.value.includes(calendar.id),
    onSelect: (event: Event) => {
      event.preventDefault()
      toggleCalendar(calendar.id)
    }
  }))
}, {
  // Only the ranges already fetched, the views load more as you navigate
  id: 'events',
  label: 'События',
  items: events.value.map(event => ({
    label: event.title,
    suffix: formatFullDate(new Date(event.start)),
    chip: { color: calendarComponentColor(calendars.value.find(calendar => calendar.id === event.calendarId)?.color) },
    // The year view draws no events, so one picked from there opens on its day
    onSelect: () => navigateTo(pathFor(toCalendarDate(new Date(event.start)), view.value === 'year' ? 'day' : view.value))
  }))
}])
</script>

<template>
  <B24Modal
    v-model:open="isSearchOpen"
    :transition="false"
    :unmount-on-close="false"
    :b24ui="{ content: 'sm:max-w-2xl' }"
  >
    <template #content>
      <B24CommandPalette
        :groups="groups"
        placeholder="Найти событие или вид…"
        close
        class="h-full sm:h-96"
        @update:model-value="isSearchOpen = false"
        @update:open="isSearchOpen = false"
      >
        <!-- Where the palette puts its own selected mark, so a shown calendar
          reads the same as anything it ticks itself -->
        <template #calendar-trailing="{ item, b24ui }">
          <B24Icon
            v-if="item.checked"
            name="i-bx24-outline-check-l"
            :class="b24ui.itemTrailingIcon()"
          />
        </template>
      </B24CommandPalette>
    </template>
  </B24Modal>
</template>
