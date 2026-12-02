<script setup lang="ts">
import { sourceColor, visitLabel, visitOnDay, type Visit } from '~/utils/schedule'

const props = defineProps<{ days: string[]; meetings: Visit[] }>()
const emit = defineEmits<{
  edit: [visit: Visit]
  create: [day: string, time: string, end?: { date: string; time: string }]
  change: [visit: Visit, day: string, time: string, resize: boolean]
}>()
const scroller = useTemplateRef<HTMLElement>('scroller')
const hours = Array.from({ length: 24 }, (_, hour) => String(hour).padStart(2, '0'))
const entries = computed(() => {
  const result = new Map<string, Visit[]>()
  for (const day of props.days) {
    for (const visit of props.meetings.filter((visit) => !visit.allDay && visitOnDay(visit, day))) {
      const key = day + '/' + (visit.date === day ? visit.time.slice(0, 2) : '00')
      const cell = result.get(key) ?? []
      cell.push(visit)
      result.set(key, cell)
    }
  }
  return result
})
const label = (day: string) =>
  new Intl.DateTimeFormat('ru-RU', { weekday: 'short', day: 'numeric', timeZone: 'UTC' }).format(
    new Date(day + 'T12:00:00Z')
  )
let dragged: { visit: Visit; resize: boolean } | undefined
let rangeStart: { date: string; time: string; x: number; y: number } | undefined
function startDrag(event: DragEvent, visit: Visit, resize: boolean) {
  if (!event.dataTransfer) return
  dragged = { visit, resize }
  event.dataTransfer.effectAllowed = 'move'
  event.dataTransfer.setData('text/plain', visit.id)
}
function slotTime(event: MouseEvent, hour: string, element = event.currentTarget as HTMLElement) {
  const cell = element.getBoundingClientRect()
  const minute =
    Math.max(0, Math.min(3, Math.floor(((event.clientY - cell.top) * 4) / cell.height))) * 15
  return `${hour}:${String(minute).padStart(2, '0')}`
}
function beginRange(event: PointerEvent, date: string, hour: string) {
  if (event.pointerType !== 'mouse' || event.button !== 0) return
  rangeStart = { date, time: slotTime(event, hour), x: event.clientX, y: event.clientY }
}
function endRange(event: PointerEvent) {
  const start = rangeStart
  rangeStart = undefined
  if (!start || Math.hypot(event.clientX - start.x, event.clientY - start.y) < 8) return
  const cell = (event.target as HTMLElement).closest<HTMLElement>('[data-slot-day]')
  if (!cell?.dataset.slotDay || !cell.dataset.slotHour) return
  const end = { date: cell.dataset.slotDay, time: slotTime(event, cell.dataset.slotHour, cell) }
  if (end.date + end.time > start.date + start.time) emit('create', start.date, start.time, end)
  if (end.date + end.time < start.date + start.time) emit('create', end.date, end.time, start)
}
function dropVisit(event: DragEvent, day: string, hour: string) {
  if (!dragged) return
  const { visit, resize } = dragged
  dragged = undefined
  emit('change', visit, day, slotTime(event, hour), resize)
}
function revealStart() {
  const first = props.meetings.find((visit) => !visit.allDay && props.days.includes(visit.date))
  const hour = first ? Math.max(0, Number(first.time.slice(0, 2)) - 1) : 8
  const row = scroller.value?.querySelector<HTMLElement>(`[data-hour="${hours[hour]}"]`)
  if (scroller.value && row) scroller.value.scrollTop = row.offsetTop - row.offsetHeight
}
onMounted(revealStart)
watch(() => props.days.join(','), revealStart, { flush: 'post' })
</script>
<template>
  <div
    ref="scroller"
    class="schedule-grid"
    :style="{ '--days': days.length }"
    role="region"
    tabindex="0"
    aria-label="Расписание по часам"
    @dragend="dragged = undefined"
    @pointerup="endRange"
    @pointercancel="rangeStart = undefined"
    @pointerleave="rangeStart = undefined"
  >
    <div class="schedule-row schedule-heading">
      <span /><strong v-for="day in days" :key="day">{{ label(day) }}</strong>
    </div>
    <div class="schedule-row">
      <span>День</span>
      <div
        v-for="day in days"
        :key="day"
        @dragover.prevent
        @drop.prevent="dropVisit($event, day, '00')"
      >
        <B24Button
          v-for="visit in meetings.filter((visit) => visit.allDay && visitOnDay(visit, day))"
          :key="visit.id"
          :label="visit.title"
          :color="sourceColor(visit)"
          size="xs"
          class="w-full"
          draggable="true"
          @dragstart="startDrag($event, visit, false)"
          @click="emit('edit', visit)"
        />
      </div>
    </div>
    <div v-for="hour in hours" :key="hour" :data-hour="hour" class="schedule-row">
      <span>{{ hour }}:00</span>
      <div
        v-for="day in days"
        :key="day"
        :data-slot-day="day"
        :data-slot-hour="hour"
        @pointerdown.self="beginRange($event, day, hour)"
        @dblclick.self="emit('create', day, slotTime($event, hour))"
        @dragover.prevent
        @drop.prevent="dropVisit($event, day, hour)"
      >
        <div v-for="visit in entries.get(day + '/' + hour)" :key="visit.id" class="relative mb-1">
          <B24Button
            :label="visitLabel(visit)"
            :title="visitLabel(visit)"
            :color="sourceColor(visit)"
            size="xs"
            class="w-full"
            draggable="true"
            @dragstart="startDrag($event, visit, false)"
            @click="emit('edit', visit)"
          />
          <button
            type="button"
            class="resize-handle"
            :aria-label="'Изменить окончание · ' + visit.title"
            title="Перетащите для изменения окончания"
            draggable="true"
            @dragstart="startDrag($event, visit, true)"
            @click="emit('edit', visit)"
          >
            ⋮
          </button>
        </div>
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
  user-select: none;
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
.resize-handle {
  display: block;
  width: 100%;
  line-height: 0.65rem;
  cursor: ns-resize;
  color: var(--ui-color-base-1);
}
@media (pointer: coarse) {
  .resize-handle {
    display: none;
  }
}
</style>
