<script setup lang="ts">
import type { ContextMenuItem } from '@bxshefby/b24ui-nuxt'

// An event running past midnight draws in every day it touches, and only the
// segment holding its start owns the form, the way a draft ghost spanning two
// month rows does. Defaulted rather than left off: Vue reads an absent boolean
// prop as `false`, which would leave every call site that does not draw an
// event twice unable to open one at all
const props = withDefaults(defineProps<{
  event: CalendarEvent
  disabled?: boolean
  anchored?: boolean
}>(), { anchored: true })

const { formSide } = useCalendar()
const { removeEvent, updateEvent } = useCalendarEvents()
const { editingId, openEvent, closeEvent } = useEventEditor()

// A popover and a context menu each are what an event costs to render, and the
// month view puts a few hundred of them on screen at once. Neither is worth
// anything until an event is actually pointed at, so they mount on the first
// interaction that could reach them, all of which come before it can open one.
// Starting out unarmed also keeps their generated ids off the server render,
// where they are not stable across the boundary
const armed = ref(false)

const root = useTemplateRef('root')

function arm(event: Event) {
  if (armed.value) {
    return
  }

  armed.value = true

  // Arming swaps the event out for the wrapped copy, so a keyboard user
  // tabbing onto it has to be handed the one taking its place
  if (event.type === 'focusin') {
    nextTick(() => root.value?.querySelector<HTMLElement>('[data-event]')?.focus())
  }
}

// Held app-wide, so editing a date walks the chip to another day without
// taking the form down with it. A chip that renders already holding it is
// armed from the start, there is nothing left to wait for
const open = computed(() => props.anchored && editingId.value === props.event.id)
const active = computed(() => armed.value || open.value)

function onUpdateOpen(value: boolean) {
  if (props.disabled) {
    return
  }

  if (value) {
    openEvent(props.event.id)
  } else {
    closeEvent(props.event.id)
  }
}

const confirming = ref(false)

function requestRemoval() {
  confirming.value = true
}

function onRemove() {
  confirming.value = false
  closeEvent(props.event.id)
  removeEvent(props.event.id)
}

const items = computed<ContextMenuItem[]>(() => [{
  label: 'Изменить',
  icon: 'i-bx24-outline-edit-l',
  onSelect: () => openEvent(props.event.id)
}, {
  label: 'Удалить',
  icon: 'i-bx24-outline-trashcan',
  color: 'air-primary-alert',
  onSelect: requestRemoval
}])
</script>

<template>
  <!-- Held across the swap so the focus has somewhere to go back to. `contents`
    keeps it out of the layout, on both this one and the one below -->
  <div
    ref="root"
    class="contents"
    @pointerover="arm"
    @focusin="arm"
    @contextmenu="arm"
  >
    <slot
      v-if="!active"
      :open="false"
    />

    <!-- `as-child` drops its handlers on a component that renders a fragment,
      so the two triggers need a real element between them, and the trigger
      stays the event itself -->
    <B24ContextMenu
      v-else
      :items="items"
      :disabled="disabled"
      size="sm"
    >
      <div class="contents">
        <!-- The event opens straight into the form the draft uses, so there is
          no read-only step between pointing at an event and changing it. The
          content only mounts while it is open, which re-seeds it every time -->
        <B24Popover
          :open="open"
          :b24ui="{ content: 'calendar-inspector p-2 w-74 max-sm:w-88 max-w-[calc(100vw-1rem)] max-h-[var(--reka-popover-content-available-height)] overflow-y-auto' }"
          :content="{ side: formSide }"
          @update:open="onUpdateOpen"
        >
          <slot :open="open" />

          <template #content>
            <CalendarEventForm
              :event="event"
              @save="updateEvent"
              @remove="requestRemoval"
              @submit="closeEvent(event.id)"
              @escape="closeEvent(event.id)"
            />
          </template>
        </B24Popover>
      </div>
    </B24ContextMenu>

    <B24Modal
      v-if="active"
      v-model:open="confirming"
      title="Удалить событие?"
      description="Событие исчезнет из календаря. Восстановить его нельзя."
      :confirm="{
        warning: true,
        actions: [
          { key: 'cancel', label: 'Отмена' },
          { key: 'confirm', label: 'Удалить' }
        ]
      }"
      @confirm="onRemove"
    />
  </div>
</template>
