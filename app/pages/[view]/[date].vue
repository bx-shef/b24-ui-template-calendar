<script setup lang="ts">
import { parseDate } from '@internationalized/date'
import type { TabsItem } from '@bxshefby/b24ui-nuxt'

definePageMeta({
  // Date changes update the mounted view in place, the default key would
  // remount the page (and reset the month view scroll) on every URL sync
  key: route => route.params.view as string,
  validate(route) {
    if (!['day', 'week', 'month', 'year'].includes(route.params.view as string)) {
      return false
    }

    try {
      parseDate(route.params.date as string)
      return true
    } catch {
      return false
    }
  },
  // The month view scrolls continuously and syncs the URL as it goes,
  // sliding view transitions would fight the scroll
  middleware: [(to, from) => {
    if (to.params.view === 'month' && from?.params.view === 'month') {
      to.meta.viewTransition = false
    }
  }]
})

const { view, date, title, monthLabelsVisible, prevDate, nextDate, pathFor, setDirection, isSidebarOpen } = useCalendar()
const { online, queue, calendars, hiddenCalendars } = useCalendarEvents()
const allHidden = computed(() => calendars.value.length > 0 && calendars.value.every(item => hiddenCalendars.value.includes(item.id)))

const pickerOpen = ref(false)
const views = [
  { label: 'День', value: 'day' },
  { label: 'Неделя', value: 'week' },
  { label: 'Месяц', value: 'month' },
  { label: 'Год', value: 'year' }
] satisfies TabsItem[]

// The room the title has, handed to the month labels that dock on it so they
// cut off where it does rather than running under the switcher
const heading = useTemplateRef('heading')
const { width: headingWidth } = useElementSize(heading)

function onViewChange(value: string | number) {
  navigateTo(pathFor(date.value, value as CalendarView))
}
</script>

<template>
  <main
    class="relative flex-1 flex flex-col overflow-hidden -z-1"
    :style="headingWidth ? { '--heading-width': `${headingWidth}px` } : undefined"
  >
    <!-- Floating over the views so their content scrolls behind the blur, its
      own view transition name keeps it above the sliding grid snapshot (which
      is lifted into the transition overlay, out of reach of the blur) -->
    <header class="absolute top-0 pt-2 inset-x-0 z-10 flex items-center gap-2 sm:gap-4 h-[calc(var(--ui-header-height)+0.5rem)] px-4 border-b border-default bg-default [view-transition-name:header]">
      <!-- Its own gap rather than the header's, so the title starts at the
        same spot at every width the menu button shows at and the month view
        has a single offset to dock its labels on -->
      <div class="flex items-center gap-2 min-w-0 flex-1">
        <!-- Below `lg` the sidebar is a slideover, this is what opens it. It
          grows a size on a touch screen, and the month labels dock past it at
          that width too -->
        <B24Button
          icon="i-bx24-outline-hamburger-menu"
          color="air-secondary-no-accent"
          variant="soft"
          size="sm"
          aria-label="Открыть меню"
          class="lg:hidden shrink-0 pointer-coarse:min-h-9 pointer-coarse:min-w-9"
          @click="isSidebarOpen = true"
        />

        <!-- The month view slides its own copy of this title over the top
          while it scrolls, docking it right here, so this one steps aside for
          as long as they are up. Both sit at the same spot, and it steps aside
          without fading: two copies of the same text at half opacity each come
          out lighter than one at full, so a crossfade dips in the middle. It
          holds instead until the arriving label is all the way in, and is back
          before the leaving one starts out, always opaque under a partly
          transparent copy of itself -->
        <h1
          ref="heading"
          class="flex items-baseline gap-1.5 text-xl sm:text-2xl tracking-tight min-w-0 flex-1 transition-opacity duration-0"
          :class="view === 'month' && monthLabelsVisible ? 'opacity-0 delay-150' : 'opacity-100'"
        >
          <B24Popover
            v-if="view === 'week' || view === 'day'"
            v-model:open="pickerOpen"
            :content="{ align: 'start' }"
          >
            <button
              type="button"
              class="inline-flex min-w-0 items-center gap-1 font-bold text-highlighted"
              :aria-label="`Выбрать дату, ${title.months} ${title.year}`"
            >
              <span class="hidden min-[400px]:inline truncate">{{ title.months }}</span>
              <span class="text-sm min-[400px]:hidden">{{ formatShortMonth(toDate(date)) }}</span>
              <B24Icon name="i-bx24-outline-chevron-down-s" class="size-4 shrink-0 max-[360px]:hidden" />
            </button>
            <template #content>
              <CalendarMini class="p-2" @select="pickerOpen = false" />
            </template>
          </B24Popover>
          <span v-else class="font-bold text-highlighted truncate">{{ title.months }}</span>
          <span class="font-normal text-muted hidden sm:inline">{{ title.year }}</span>
        </h1>
      </div>

      <B24Tabs
        :items="views"
        :content="false"
        :model-value="view"
        size="sm"
        class="view-switcher shrink-0"
        @update:model-value="onViewChange"
      >
        <template #default="{ item }">
          <span class="sm:hidden">{{ item.value === 'week' ? '3 дня' : item.value === 'month' ? 'Мес.' : item.label }}</span>
          <span class="hidden sm:inline">{{ item.label }}</span>
        </template>
      </B24Tabs>

      <!-- Only the title grows below `md`, so the switcher and the controls
        stay together on the end rather than drifting apart -->
      <div class="hidden sm:flex items-center gap-2 md:flex-1 justify-end">
        <B24Tooltip
          v-if="!online"
          text="Изменения синхронизируются при подключении"
        >
          <B24Badge
            icon="i-bx24-outline-no-wifi"
            color="warning"
            variant="soft"
            :label="queue.length ? `Без сети (${queue.length})` : 'Без сети'"
          />
        </B24Tooltip>

        <B24Theme :props="{ button: { color: 'air-secondary-no-accent', size: 'sm' } }">
          <div class="flex items-center gap-1">
            <B24Tooltip
              text="Назад"
              :kbds="['arrowleft']"
            >
              <B24Button
                icon="i-bx24-outline-chevron-left-l"
                aria-label="Назад"
                class="pointer-coarse:min-h-9 pointer-coarse:min-w-9"
                prefetch-on="interaction"
                :to="pathFor(prevDate)"
                @click="setDirection('left')"
              />
            </B24Tooltip>
            <B24Tooltip
              text="Сегодня"
              :kbds="['t']"
            >
              <B24Button
                label="Сегодня"
                class="hidden sm:inline-flex"
                :to="pathFor(todayDate())"
              />
            </B24Tooltip>
            <B24Tooltip
              text="Вперёд"
              :kbds="['arrowright']"
            >
              <B24Button
                icon="i-bx24-outline-chevron-right-l"
                aria-label="Вперёд"
                class="pointer-coarse:min-h-9 pointer-coarse:min-w-9"
                prefetch-on="interaction"
                :to="pathFor(nextDate)"
                @click="setDirection('right')"
              />
            </B24Tooltip>
          </div>
        </B24Theme>
      </div>
    </header>

    <!-- The view transition name lives on each view's scroller: naming this
      wrapper would create a stacking context and keep the month labels from
      painting above the translucent header -->
    <div class="flex-1 flex flex-col min-h-0">
      <CalendarMonthView v-if="view === 'month'" />
      <CalendarYearView v-else-if="view === 'year'" />
      <CalendarWeekView v-else />
    </div>

    <div
      v-if="allHidden && view !== 'year'"
      role="status"
      class="flex flex-wrap justify-center items-center gap-2 text-sm py-1"
    >
      Календари скрыты
      <B24Button label="Показать все" size="sm" @click="hiddenCalendars = []" />
    </div>

    <div class="lg:hidden shrink-0 flex items-center gap-2 px-3 pt-1 border-t border-default">
      <B24Button
        aria-label="Назад"
        icon="i-bx24-outline-chevron-left-l"
        class="sm:hidden min-h-9 min-w-9"
        color="air-secondary-no-accent"
        :to="pathFor(prevDate)"
        @click="setDirection('left')"
      />
      <B24Button
        label="Сегодня"
        color="air-secondary-no-accent"
        variant="soft"
        size="sm"
        class="sm:hidden min-h-9"
        :to="pathFor(todayDate())"
      />

      <B24Button
        aria-label="Вперёд"
        icon="i-bx24-outline-chevron-right-l"
        class="sm:hidden min-h-9 min-w-9"
        color="air-secondary-no-accent"
        :to="pathFor(nextDate)"
        @click="setDirection('right')"
      />
      <span v-if="!online" class="sm:hidden text-xs">Без сети</span>
      <div class="ms-auto">
        <NewEventMenu floating />
      </div>
    </div>
    <p class="shrink-0 py-1 px-2 text-center text-xs text-muted">
      Демо. Изменения видны только вам и хранятся до суток.
    </p>
  </main>
</template>
