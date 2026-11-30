<script setup lang="ts">
interface Meeting {
  id: number
  title: string
  date: string
  time: string
}
const props = defineProps<{ days: string[]; meetings: Meeting[] }>()
defineEmits<{ edit: [meeting: Meeting] }>()
const scroller = useTemplateRef<HTMLElement>('scroller')
const hours = Array.from({ length: 24 }, (_, hour) => String(hour).padStart(2, '0'))
const entries = computed(() => {
  const result = new Map<string, Meeting[]>()
  for (const meeting of props.meetings) {
    const key = meeting.date + '/' + meeting.time.slice(0, 2)
    const cell = result.get(key) ?? []
    cell.push(meeting)
    result.set(key, cell)
  }
  return result
})
const label = (day: string) =>
  new Intl.DateTimeFormat('ru-RU', { weekday: 'short', day: 'numeric', timeZone: 'UTC' }).format(
    new Date(day + 'T12:00:00Z')
  )
onMounted(() => {
  const first = props.meetings.find((item) => props.days.includes(item.date))
  const hour = first ? Math.max(0, Number(first.time.slice(0, 2)) - 1) : 8
  const row = scroller.value?.querySelector<HTMLElement>('[data-hour="' + hours[hour] + '"]')
  if (scroller.value && row) scroller.value.scrollTop = row.offsetTop - (row.offsetHeight || 0)
})
</script>
<template>
  <div
    ref="scroller"
    class="schedule-grid"
    :style="{ '--days': days.length }"
    role="region"
    tabindex="0"
    aria-label="Расписание по часам"
  >
    <div class="schedule-row schedule-heading">
      <span /><strong v-for="day in days" :key="day">{{ label(day) }}</strong>
    </div>
    <div v-for="hour in hours" :key="hour" :data-hour="hour" class="schedule-row">
      <span>{{ hour }}:00</span>
      <div v-for="day in days" :key="day">
        <B24Button
          v-for="meeting in entries.get(day + '/' + hour)"
          :key="meeting.id"
          :label="meeting.time + ' · ' + meeting.title"
          :title="meeting.title"
          color="air-secondary-accent"
          size="xs"
          class="w-full"
          @click="$emit('edit', meeting)"
        />
      </div>
    </div>
  </div>
</template>
<style scoped>
.schedule-grid {
  position: relative;
  max-height: 65dvh;
  overflow: auto;
  border: 1px solid var(--line);
  border-radius: 0.5rem;
}
.schedule-row {
  display: grid;
  grid-template-columns: 3rem repeat(var(--days), minmax(0, 1fr));
  min-height: 2.75rem;
}
.schedule-row > * {
  min-width: 0;
  padding: 0.25rem;
  border-inline-end: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
}
.schedule-row > span {
  font-size: 0.75rem;
  color: var(--quiet);
}
.schedule-heading {
  position: sticky;
  top: 0;
  z-index: 1;
  background: var(--panel);
}
.schedule-heading strong {
  text-align: center;
}
</style>
