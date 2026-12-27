<script setup lang="ts">
import { isSameDay, isToday, isWeekend } from 'date-fns'

// Placeholder blocks shown while a range loads, as [start hour, hours]
const SKELETONS = [[9, 1.5], [13, 1], [16, 2]] as const

const props = defineProps<{
  day: Date
  events: PositionedEvent[]
  // The leftmost column on screen, which is where a block arriving from a day
  // the grid does not show has to take its form
  first?: boolean
  loading?: boolean
}>()

const { editingId, openEvent } = useEventEditor()

// A selected member gets the normal event form, including its actual duration.
const blocks = computed(() => props.events.map((block) => {
  const selected = block.group?.find(event => event.id === editingId.value)
  return selected ? layoutDay([selected], props.day)[0]! : block
}))

// The form replaces its menu trigger. Restore keyboard focus to the new
// trigger on close, without overriding a click elsewhere in the calendar.
const triggers = useTemplateRef<HTMLButtonElement[]>('groupButtons')
let selectedId: string | undefined
watch(editingId, (current, previous) => {
  if (previous !== selectedId) return
  selectedId = undefined
  if (current || document.activeElement !== document.body) return
  const group = props.events.find(block => block.group?.some(event => event.id === previous))
  triggers.value?.find(button => button.dataset.eventGroup === group?.event.id)?.focus({ preventScroll: true })
}, { flush: 'post' })

function groupItems(events: CalendarEvent[]) {
  return events.map(event => ({
    label: event.title,
    description: `${formatTime(new Date(event.start))} – ${formatTime(new Date(event.end))}`,
    onSelect: () => {
      selectedId = event.id
      openEvent(event.id)
    }
  }))
}

const { onGridPointerdown, onGridDblclick } = useEventDraft()

// A block running past midnight is drawn in both days, and the form goes to
// the one holding its start so it does not open twice
function anchored(event: CalendarEvent): boolean {
  const start = new Date(event.start)

  return isSameDay(start, props.day) || (!!props.first && start < props.day)
}
</script>

<template>
  <!-- The column start is the scroller's snap point for midnight, the hour
    lines cover the rest of the day. Its top is midnight for the gestures too,
    which read a time straight off the pointer -->
  <div
    data-day-column
    :data-date="isoDate(day)"
    class="relative border-s border-calendar-day snap-start"
    :class="isWeekend(day) && 'bg-(--weekend-bg)'"
    :style="{ height: `${24 * HOUR_HEIGHT}px` }"
    @pointerdown="onGridPointerdown($event, { kind: 'timed', day })"
    @dblclick="onGridDblclick($event, { kind: 'timed', day })"
  >
    <div
      v-for="hour in 23"
      :key="hour"
      class="absolute inset-x-0 border-t border-calendar-hour pointer-events-none snap-start"
      :style="{ top: `${hour * HOUR_HEIGHT}px` }"
    />

    <B24Skeleton
      v-for="[hour, hours] in loading ? SKELETONS : []"
      :key="hour"
      class="absolute inset-x-1 rounded-xs"
      :style="{ top: `${hour * HOUR_HEIGHT}px`, height: `${hours * HOUR_HEIGHT}px` }"
    />

    <template
      v-for="positioned in blocks"
      :key="positioned.event.id"
    >
      <!-- The draft rode through the same layout, so it takes its slot and
        the day has already made room for it -->
      <CalendarEventDraft
        v-if="positioned.event.id === DRAFT_EVENT_ID"
        variant="block"
        anchored
        :style="eventBlockStyle(positioned)"
      />
      <B24DropdownMenu
        v-else-if="positioned.group"
        :items="groupItems(positioned.group)"
        :content="{ side: 'bottom', collisionPadding: 8 }"
        :b24ui="{ content: 'w-72 max-w-[calc(100vw-1rem)]', itemLabel: 'whitespace-normal wrap-anywhere' }"
      >
        <button
          ref="groupButtons"
          type="button"
          :data-event-group="positioned.event.id"
          class="absolute z-5 rounded-sm bg-(--ui-color-design-selection-bg) text-highlighted text-start px-1.5 py-1 overflow-hidden text-xs focus-visible:outline-2"
          :style="eventBlockStyle(positioned)"
          :aria-label="`Показать события: ${positioned.group.length}, с ${formatTime(new Date(positioned.event.start))}`"
          @click.stop
        >
          <span v-if="positioned.height >= 48" class="block truncate font-medium">{{ positioned.event.title }}</span>
          <span class="flex items-center gap-1">
            <span class="min-w-0 truncate tabular-nums">{{ formatTime(new Date(positioned.event.start)) }}</span>
            <strong class="ms-auto shrink-0">+{{ positioned.group.length - 1 }}</strong>
          </span>
        </button>
      </B24DropdownMenu>
      <CalendarEventBlock
        v-else
        :positioned="positioned"
        :anchored="anchored(positioned.event)"
      />
    </template>

    <ClientOnly>
      <CalendarNowIndicator v-if="isToday(day)" />
    </ClientOnly>
  </div>
</template>
