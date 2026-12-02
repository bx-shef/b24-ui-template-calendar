<script setup lang="ts">
const { calendars, hiddenCalendars, toggleCalendar } = useCalendarEvents()

const items = computed(() => [
  { label: 'Календари', type: 'label' as const },
  ...calendars.value.map(calendar => ({
    label: calendar.name,
    color: calendarComponentColor(calendar.color),
    value: calendar.id,
    slot: 'calendar' as const,
    // Rendered as a `div` since the link defaults to a `button`, which cannot
    // contain the checkbox
    as: 'div'
  }))
])
</script>

<template>
  <B24NavigationMenu
    :items="items"
    orientation="vertical"
  >
    <template #calendar="{ item }">
      <B24Checkbox
        :label="item.label"
        :color="item.color"
        :model-value="!hiddenCalendars.includes(item.value!)"
        class="w-full"
        @update:model-value="toggleCalendar(item.value!)"
      />
    </template>
  </B24NavigationMenu>
</template>
