<script setup lang="ts">
import { computed, ref } from 'vue'
import { parseDate, today } from '@internationalized/date'
import {
  blankVisit,
  isDay,
  isSource,
  moveVisit,
  quickVisit,
  shiftDay as shift,
  sourceColor,
  sources,
  visitError,
  visitLabel,
  visitOnDay,
  type SourceId,
  type Visit
} from '~/utils/schedule'

definePageMeta({
  key: 'schedule',
  validate(route) {
    if (route.path === '/') return true
    const parts = route.path.split('/')
    if (parts.length !== 3 || !['day', 'week', 'month', 'year', 'list'].includes(parts[1] ?? ''))
      return false
    try {
      return (
        /^\d{4}-\d{2}-\d{2}$/.test(parts[2] ?? '') && parseDate(parts[2]!).toString() === parts[2]
      )
    } catch {
      return false
    }
  }
})
const views = [
  { label: 'День', value: 'day' },
  { label: 'Неделя', value: 'week' },
  { label: 'Месяц', value: 'month' },
  { label: 'Год', value: 'year' },
  { label: 'Список', value: 'list' }
]
const route = useRoute()
const demoDay = useState('schedule-day', () => today('Europe/Minsk').toString())
const view = computed(() => route.path.split('/')[1] || 'month')
const selectedDay = computed(() => route.path.split('/')[2] || demoDay.value)
const pageTitle = computed(() =>
  route.path === '/'
    ? 'Расписание замеров и монтажа · Бригада'
    : (views.find((item) => item.value === view.value)?.label ?? 'Расписание') +
      ' · ' +
      selectedDay.value +
      ' · Бригада'
)
useSeoMeta({
  title: () => pageTitle.value,
  ogTitle: () => pageTitle.value,
  robots: () => (route.path === '/' ? 'index, follow' : 'noindex, follow')
})
const current = computed(() => parseDate(selectedDay.value))
const months = computed(() =>
  Array.from({ length: 12 }, (_, index) => current.value.set({ month: index + 1, day: 1 }))
)
const monthDays = computed(() => {
  const first = current.value.set({ day: 1 }).toString()
  const firstMonday = shift(first, -((new Date(first + 'T12:00:00Z').getUTCDay() + 6) % 7))
  return Array.from({ length: 42 }, (_, index) => shift(firstMonday, index))
})
function openView(mode: string | number, day = selectedDay.value) {
  if (mode !== view.value)
    document.dispatchEvent(
      new CustomEvent('template-action', { detail: { name: 'calendar_view_change' } })
    )
  return navigateTo('/' + mode + '/' + day)
}
function step(direction: number) {
  const duration =
    view.value === 'year'
      ? { years: direction }
      : view.value === 'month'
        ? { months: direction }
        : { days: direction * (view.value === 'week' ? (compact.value ? 3 : 7) : 1) }
  return openView(view.value, current.value.add(duration).toString())
}
function dayLabel(value: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat('ru-RU', { ...options, timeZone: 'UTC' }).format(
    new Date(value + 'T12:00:00Z')
  )
}

const sourceIds = sources.map(({ id }) => id)
const seedVisits: [string, number, string, SourceId][] = [
  ['Замер кухни · ул. Садовая', 0, '10:00', 'measure'],
  ['Монтаж шкафа · ул. Лесная', 1, '12:30', 'install'],
  ['Приёмка кухни · ул. Мира', 2, '15:00', 'delivery'],
  ['Монтаж кухни · ул. Парковая', 7, '09:00', 'install'],
  ['Приёмка гардеробной · ул. Центральная', 7, '14:00', 'delivery'],
  ['Доставка фасадов · ул. Южная', 9, '11:00', 'delivery']
]
const visits = ref(
  seedVisits.map(([title, offset, time, source], index) => ({
    ...blankVisit(shift(demoDay.value, offset), time),
    id: `demo-${index}`,
    title,
    source
  }))
)
const week = computed(() =>
  shift(selectedDay.value, -((new Date(selectedDay.value + 'T12:00:00Z').getUTCDay() + 6) % 7))
)
const compact = ref(false)
const days = computed(() =>
  Array.from({ length: compact.value ? 3 : 7 }, (_, index) =>
    shift(compact.value ? selectedDay.value : week.value, index)
  )
)
const activeSources = ref<SourceId[]>([...sourceIds])
const ordered = computed(() =>
  [...visits.value]
    .filter((visit) => activeSources.value.includes(visit.source))
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
)
const sidebarOpen = ref(false)
const searchOpen = ref(false)
const query = ref('')
const results = computed(() =>
  ordered.value.filter((visit) =>
    `${visit.title} ${visit.notes}`
      .toLocaleLowerCase('ru')
      .includes(query.value.trim().toLocaleLowerCase('ru'))
  )
)
const quickOpen = ref(false)
const phrase = ref('')
const feedback = ref('')
const error = ref('')
const draft = ref<Visit>()
const formOpen = computed({
  get: () => Boolean(draft.value),
  set: (open) => {
    if (!open) draft.value = undefined
  }
})
const storageKey = 'b24-calendar-visits-v2'
let ready = false
let viewport: MediaQueryList | undefined
let touch: { x: number; y: number } | undefined

function syncViewport() {
  compact.value = Boolean(viewport?.matches)
}
onMounted(() => {
  viewport = matchMedia('(max-width: 639px)')
  syncViewport()
  viewport.addEventListener('change', syncViewport)
  window.addEventListener('keydown', keyboard)
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null')
    if (Array.isArray(saved?.visits))
      visits.value = saved.visits.filter(
        (visit: Visit) =>
          visit &&
          typeof visit.id === 'string' &&
          typeof visit.allDay === 'boolean' &&
          typeof visit.title === 'string' &&
          typeof visit.notes === 'string' &&
          !visitError(visit)
      )
    if (Array.isArray(saved?.sources)) activeSources.value = saved.sources.filter(isSource)
  } catch {
    feedback.value = 'Календарь доступен в этой вкладке.'
  }
  ready = true
})
onBeforeUnmount(() => {
  viewport?.removeEventListener('change', syncViewport)
  window.removeEventListener('keydown', keyboard)
})
watch([visits, activeSources], () => {
  if (!ready) return
  try {
    localStorage.setItem(
      storageKey,
      JSON.stringify({ visits: visits.value, sources: activeSources.value })
    )
  } catch {
    feedback.value = 'Не удалось сохранить изменения в браузере.'
  }
})

function edit(visit: Visit) {
  error.value = ''
  draft.value = { ...visit }
}
function create(date = selectedDay.value, time = '10:00', end?: { date: string; time: string }) {
  const visit = blankVisit(date, time)
  edit(end ? { ...visit, endDate: end.date, endTime: end.time } : visit)
}
function jumpTo(day: string) {
  if (isDay(day)) return openView(view.value, day)
}
function persist(visit: Visit) {
  visits.value = [...visits.value.filter((existing) => existing.id !== visit.id), visit]
  feedback.value = 'Выезд сохранён.'
  document.dispatchEvent(
    new CustomEvent('template-action', { detail: { name: 'appointment_saved' } })
  )
}
function save() {
  if (!draft.value) return
  error.value = visitError(draft.value)
  if (error.value) return
  const visit = {
    ...draft.value,
    title: draft.value.title.trim(),
    id: draft.value.id || crypto.randomUUID()
  }
  persist(visit)
  if (!activeSources.value.includes(visit.source))
    activeSources.value = [...activeSources.value, visit.source]
  draft.value = undefined
  void jumpTo(visit.date)
}
function remove() {
  visits.value = visits.value.filter((visit) => visit.id !== draft.value?.id)
  draft.value = undefined
  feedback.value = 'Выезд отменён.'
}
function dragChange(visit: Visit, day: string, time: string, resize: boolean) {
  const changed = resize ? { ...visit, endDate: day, endTime: time } : moveVisit(visit, day, time)
  const invalid = visitError(changed)
  if (invalid) feedback.value = invalid
  else persist(changed)
}
function previewQuick() {
  const draft = quickVisit(phrase.value, selectedDay.value, demoDay.value)
  if (!draft) {
    error.value = 'Проверьте дату и время в записи.'
    return
  }
  quickOpen.value = false
  phrase.value = ''
  edit(draft)
}
function openQuick() {
  error.value = ''
  quickOpen.value = true
}
async function openResult(visit: Visit) {
  searchOpen.value = false
  if (view.value === 'year') await openView('day', visit.date)
  else await jumpTo(visit.date)
  edit(visit)
}
function keyboard(event: KeyboardEvent) {
  if (event.defaultPrevented || event.repeat || event.altKey || event.shiftKey) return
  if (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey)) {
    if (!draft.value && !quickOpen.value) {
      event.preventDefault()
      searchOpen.value = true
    }
    return
  }
  if (event.ctrlKey || event.metaKey || draft.value || searchOpen.value || quickOpen.value) return
  if (
    event.target instanceof HTMLElement &&
    event.target.closest('input, textarea, select, [contenteditable], [role="tablist"]')
  )
    return
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault()
    void step(event.key === 'ArrowLeft' ? -1 : 1)
    return
  }
  const action = ({ d: 'day', w: 'week', m: 'month', y: 'year' } as Record<string, string>)[
    event.key.toLowerCase()
  ]
  if (action) void openView(action)
  if (event.key.toLowerCase() === 't') void jumpTo(demoDay.value)
  if (event.key.toLowerCase() === 'n') create()
}
function beginSwipe(event: TouchEvent) {
  const first = event.touches[0]
  if (first && event.touches.length === 1) touch = { x: first.clientX, y: first.clientY }
}
function endSwipe(event: TouchEvent) {
  const first = event.changedTouches[0]
  const start = touch
  touch = undefined
  if (!first || !start || draft.value || view.value === 'list') return
  const dx = first.clientX - start.x
  const dy = first.clientY - start.y
  if (Math.abs(dx) > 75 && Math.abs(dx) > Math.abs(dy) * 2) void step(dx < 0 ? 1 : -1)
}
</script>

<template>
  <B24DashboardGroup as="main" :persistent="false">
    <B24DashboardSidebar v-model:open="sidebarOpen">
      <template #header
        ><B24Button to="/" label="Бригада" color="air-tertiary-no-accent"
      /></template>
      <template #default>
        <B24CheckboxGroup
          v-model="activeSources"
          :items="sources.map((source) => ({ label: source.label, value: source.id }))"
          legend="Календари бригады"
          variant="list"
          class="mb-3"
        />
        <B24Calendar
          size="xs"
          :week-starts-on="1"
          fixed-weeks
          :model-value="parseDate(selectedDay)"
          @update:model-value="(value) => value && jumpTo(value.toString())"
        />
        <label
          >Перейти к дате
          <input
            type="date"
            :value="selectedDay"
            @change="jumpTo(($event.target as HTMLInputElement).value)"
        ></label> </template
      ><template #footer
        ><nav class="grid gap-2">
          <B24Button
            color="air-tertiary-no-accent"
            label="Календарь Битрикс24"
            to="https://www.bitrix24.ru/features/company/calendar/"
          /><B24Button
            color="air-tertiary-no-accent"
            label="Мастерская · Заказы в производстве"
            to="https://dashboard-vue.templates.bx-shef.by/"
          /><TemplateTools /></nav
      ></template>
    </B24DashboardSidebar>
    <B24DashboardPanel
      ><B24DashboardNavbar
        :b24ui="{ title: 'block text-lg whitespace-normal sm:text-[length:25px]' }"
        :title="
          dayLabel(
            selectedDay,
            view === 'year' ? { year: 'numeric' } : { month: 'long', year: 'numeric' }
          )
        "
        ><template #right>
          <B24Button color="air-primary" label="Назначить выезд" @click="create()" /></template
      ></B24DashboardNavbar>
      <B24DashboardToolbar class="h-auto flex-wrap py-2 gap-2">
        <B24Tabs
          :model-value="view"
          :items="views"
          :content="false"
          size="sm"
          @update:model-value="(mode) => openView(mode)"
        />
        <B24Button label="Сегодня" @click="jumpTo(demoDay)" /><B24Button
          label="Назад"
          @click="step(-1)"
        /><B24Button label="Вперёд" @click="step(1)" />
        <B24Button label="Поиск" @click="searchOpen = true" />
        <B24Button label="Быстрая запись" @click="openQuick" />
      </B24DashboardToolbar>
      <p v-if="feedback" class="px-2 text-sm" role="status">{{ feedback }}</p>
      <div
        class="min-h-0 flex-1 overflow-auto p-2 sm:p-4"
        @touchstart.passive="beginSwipe"
        @touchend="endSwipe"
      >
        <div v-if="view === 'year'" class="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-4">
          <section v-for="month in months" :key="month.toString()" class="min-w-0">
            <B24Button
              :label="dayLabel(month.toString(), { month: 'long' })"
              color="air-tertiary-accent"
              @click="openView('month', month.toString())"
            />
            <B24Calendar
              size="xs"
              :placeholder="month"
              :b24ui="{
                header: 'sr-only',
                body: 'pt-0',
                cellTrigger: 'size-6 sm:size-7 mx-auto',
                headCell: 'text-xs'
              }"
              :week-starts-on="1"
              :month-controls="false"
              :year-controls="false"
              fixed-weeks
              @update:model-value="(day) => day && openView('day', day.toString())"
            />
          </section>
        </div>
        <div v-else-if="view === 'month'" class="month-grid">
          <strong v-for="weekday in ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']" :key="weekday">{{
            weekday
          }}</strong>
          <div v-for="day in monthDays" :key="day" class="min-w-0 border-t py-1">
            <B24Button
              :aria-label="day"
              :label="String(Number(day.slice(-2)))"
              :color="day === selectedDay ? 'air-primary' : 'air-tertiary-no-accent'"
              size="xs"
              @click="openView('day', day)"
            />
            <B24Button
              v-for="item in ordered.filter((visit) => visitOnDay(visit, day))"
              :key="item.id"
              :aria-label="visitLabel(item)"
              :title="visitLabel(item)"
              :color="sourceColor(item)"
              class="max-w-full"
              :b24ui="{ baseLine: 'min-w-0 max-sm:px-1' }"
              size="xs"
              @click="edit(item)"
            >
              <span class="sm:hidden">{{ item.allDay ? 'День' : item.time }}</span>
              <span class="hidden min-w-0 truncate sm:inline">{{ visitLabel(item) }}</span>
            </B24Button>
          </div>
        </div>
        <div v-else-if="view === 'list'" class="grid justify-items-start gap-2">
          <B24Button
            v-for="item in ordered"
            :key="item.id"
            :label="`${item.date} ${visitLabel(item)}`"
            :color="sourceColor(item)"
            @click="edit(item)"
          />
          <p v-if="!ordered.length">Встреч пока нет.</p>
        </div>
        <section
          v-if="view === 'day'"
          class="mb-3 grid gap-2 sm:hidden"
          aria-label="Выезды на день"
        >
          <h2 class="font-semibold">
            Выезды на {{ dayLabel(selectedDay, { day: 'numeric', month: 'long' }) }}
          </h2>
          <B24Button
            v-for="item in ordered.filter((visit) => visitOnDay(visit, selectedDay))"
            :key="item.id"
            :label="visitLabel(item)"
            @click="edit(item)"
          />
          <p v-if="!ordered.some((visit) => visitOnDay(visit, selectedDay))">
            Свободный день для нового выезда.
          </p>
        </section>
        <TimeGrid
          v-if="view === 'day' || view === 'week'"
          :days="view === 'day' ? [selectedDay] : days"
          :meetings="ordered"
          @edit="edit"
          @create="create"
          @change="dragChange"
        />
      </div>
    </B24DashboardPanel>
    <B24Modal v-model:open="formOpen" :title="draft?.id ? 'Изменить встречу' : 'Новая встреча'">
      <template #body>
        <form v-if="draft" class="grid gap-3" @submit.prevent="save">
          <B24FormField label="Название"
            ><B24Input v-model="draft.title" required maxlength="100" class="w-full"
          /></B24FormField>
          <B24FormField label="Календарь"
            ><B24Select
              v-model="draft.source"
              :items="sources.map(({ id, label }) => ({ label, value: id }))"
              class="w-full"
          /></B24FormField>
          <B24Checkbox v-model="draft.allDay" label="Весь день" variant="list" />
          <div class="grid grid-cols-2 gap-2">
            <label class="grid gap-1"
              >Дата начала
              <input
                type="date"
                required
                :value="draft.date"
                @change="
                  draft = moveVisit(draft!, ($event.target as HTMLInputElement).value, draft!.time)
                "
            ></label>
            <label v-if="!draft.allDay" class="grid gap-1"
              >Время начала
              <input
                type="time"
                required
                :value="draft.time"
                @change="
                  draft = moveVisit(draft!, draft!.date, ($event.target as HTMLInputElement).value)
                "
            ></label>
            <label class="grid gap-1"
              >Дата окончания <input v-model="draft.endDate" type="date" required
            ></label>
            <label v-if="!draft.allDay" class="grid gap-1"
              >Время окончания <input v-model="draft.endTime" type="time" required
            ></label>
          </div>
          <B24FormField label="Заметка"
            ><B24Textarea v-model="draft.notes" maxlength="1000" class="w-full"
          /></B24FormField>
          <p v-if="error" role="alert">{{ error }}</p>
          <div class="flex flex-wrap gap-2">
            <B24Button type="submit" color="air-primary" label="Сохранить встречу" />
            <B24Button v-if="draft.id" label="Отменить встречу" @click="remove" />
            <B24Button label="Закрыть редактирование" @click="formOpen = false" />
          </div>
        </form>
      </template>
    </B24Modal>
    <B24Modal v-model:open="quickOpen" title="Быстрая запись">
      <template #body>
        <form class="grid gap-3" @submit.prevent="previewQuick">
          <B24FormField
            label="Название, дата и время"
            description="Например, Замер гардеробной завтра в 14:30 или Монтаж 2027-01-12 09:00."
          >
            <B24Input v-model="phrase" required maxlength="135" class="w-full" />
          </B24FormField>
          <p v-if="error" role="alert">{{ error }}</p>
          <B24Button
            type="submit"
            label="Проверить запись"
            color="air-primary"
            class="justify-self-start"
          />
        </form>
      </template>
    </B24Modal>
    <B24Modal v-model:open="searchOpen" title="Поиск по выездам">
      <template #body>
        <B24Input
          v-model="query"
          aria-label="Название или заметка"
          placeholder="Название или заметка"
          class="w-full"
        />
        <ul class="mt-3 grid max-h-[50dvh] gap-2 overflow-auto">
          <li v-for="visit in results" :key="visit.id">
            <B24Button
              :label="`${visit.date} · ${visitLabel(visit)}`"
              class="max-w-full"
              @click="openResult(visit)"
            />
          </li>
        </ul>
        <p v-if="!results.length" role="status">Выезды не найдены.</p>
      </template>
    </B24Modal>
  </B24DashboardGroup>
</template>
