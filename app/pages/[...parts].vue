<script setup lang="ts">
import { computed, ref } from 'vue'
import { parseDate, today } from '@internationalized/date'

definePageMeta({
  key: 'schedule',
  validate(route) {
    if (route.path === '/') return true
    const parts = route.path.split('/')
    if (parts.length !== 3 || !['day', 'week', 'month', 'year', 'list'].includes(parts[1] ?? ''))
      return false
    try {
      return parseDate(parts[2] ?? '').toString() === parts[2]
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
        : { days: direction * (view.value === 'week' ? 7 : 1) }
  return openView(view.value, current.value.add(duration).toString())
}
function dayLabel(value: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat('ru-RU', { ...options, timeZone: 'UTC' }).format(
    new Date(value + 'T12:00:00Z')
  )
}

interface Meeting {
  id: number
  title: string
  date: string
  time: string
}

const meetings = ref<Meeting[]>([
  { id: 1, title: 'Замер кухни · ул. Садовая', date: demoDay.value, time: '10:00' },
  { id: 2, title: 'Монтаж шкафа · ул. Лесная', date: shift(demoDay.value, 1), time: '12:30' },
  { id: 3, title: 'Приёмка кухни · ул. Мира', date: shift(demoDay.value, 2), time: '15:00' },
  { id: 4, title: 'Монтаж кухни · ул. Парковая', date: shift(demoDay.value, 7), time: '09:00' },
  {
    id: 5,
    title: 'Приёмка гардеробной · ул. Центральная',
    date: shift(demoDay.value, 7),
    time: '14:00'
  },
  { id: 6, title: 'Доставка фасадов · ул. Южная', date: shift(demoDay.value, 9), time: '11:00' }
])
const week = computed(() =>
  shift(selectedDay.value, -((new Date(selectedDay.value + 'T12:00:00Z').getUTCDay() + 6) % 7))
)
const sidebarOpen = ref(false)
const formOpen = ref(false)
const editing = ref<number>()
const title = ref('')
const date = ref(selectedDay.value)
const time = ref('10:00')
let nextId = Math.max(...meetings.value.map((meeting) => meeting.id)) + 1

function shift(day: string, count: number) {
  const value = new Date(day + 'T12:00:00Z')
  value.setUTCDate(value.getUTCDate() + count)
  return value.toISOString().slice(0, 10)
}

const days = computed(() => Array.from({ length: 7 }, (_, index) => shift(week.value, index)))
const ordered = computed(() =>
  [...meetings.value].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
)

function edit(item: Meeting) {
  formOpen.value = true
  editing.value = item.id
  title.value = item.title
  date.value = item.date
  time.value = item.time
}

function reset() {
  formOpen.value = false
  editing.value = undefined
  title.value = ''
  date.value = selectedDay.value
  time.value = '10:00'
}

function jumpTo(day: string) {
  if (day) return openView(view.value, day)
}

function save() {
  if (!title.value.trim() || !date.value || !time.value) return
  const meeting = {
    id: editing.value ?? nextId++,
    title: title.value.trim(),
    date: date.value,
    time: time.value
  }
  meetings.value = [...meetings.value.filter((item) => item.id !== meeting.id), meeting]
  document.dispatchEvent(new CustomEvent('template-action', { detail: { name: 'appointment_saved' } }))
  void jumpTo(meeting.date)
  reset()
}

function remove() {
  meetings.value = meetings.value.filter((item) => item.id !== editing.value)
  reset()
}
</script>

<template>
  <B24DashboardGroup as="main" :persistent="false">
    <B24DashboardSidebar v-model:open="sidebarOpen">
      <template #header><B24Button to="/" label="Бригада" color="air-tertiary-no-accent" /></template>
      <template #default>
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
        /></label> </template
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
          <B24Button
            color="air-primary"
            label="Назначить выезд"
            @click="
              () => {
                reset()
                formOpen = true
              }
            " /></template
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
      </B24DashboardToolbar>
      <div class="min-h-0 flex-1 overflow-auto p-2 sm:p-4">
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
              v-for="item in ordered.filter((it) => it.date === day)"
              :key="item.id"
              :aria-label="item.time + ' · ' + item.title"
              :title="item.time + ' · ' + item.title"
              :color="
                item.title.startsWith('Замер')
                  ? 'air-secondary-accent'
                  : item.title.startsWith('Монтаж')
                    ? 'air-secondary-accent-1'
                    : 'air-secondary-no-accent'
              "
              class="max-w-full"
              :b24ui="{ baseLine: 'min-w-0 max-sm:px-1' }"
              size="xs"
              @click="edit(item)"
            >
              <span class="sm:hidden">{{ item.time }}</span>
              <span class="hidden min-w-0 truncate sm:inline">{{ item.time }} · {{ item.title }}</span>
            </B24Button>
          </div>
        </div>
        <div v-else-if="view === 'list'" class="grid justify-items-start gap-2">
          <B24Button
            v-for="item in ordered"
            :key="item.id"
            :label="item.date + ' ' + item.time + ' · ' + item.title"
            @click="edit(item)"
          />
          <p v-if="!ordered.length">Встреч пока нет.</p>
        </div>
        <section v-if="view === 'day'" class="mb-3 grid gap-2 sm:hidden" aria-label="Выезды на день">
          <h2 class="font-semibold">
            Выезды на {{ dayLabel(selectedDay, { day: 'numeric', month: 'long' }) }}
          </h2>
          <B24Button
            v-for="item in ordered.filter((item) => item.date === selectedDay)"
            :key="item.id"
            :label="item.time + ' · ' + item.title"
            @click="edit(item)"
          />
          <p v-if="!ordered.some((item) => item.date === selectedDay)">
            Свободный день для нового выезда.
          </p>
        </section>
        <TimeGrid
          v-if="view === 'day' || view === 'week'"
          :days="view === 'day' ? [selectedDay] : days"
          :meetings="ordered"
          @edit="edit"
        />
      </div>
    </B24DashboardPanel>
    <B24Modal v-model:open="formOpen" :title="editing ? 'Изменить встречу' : 'Новая встреча'"
      ><template #body>
        <form class="grid justify-items-start gap-3" @submit.prevent="save">
          <label>Название <B24Input v-model="title" required /></label>
          <label>Дата <input v-model="date" type="date" required /></label>
          <label>Время <input v-model="time" type="time" required /></label>
          <B24Button type="submit" color="air-primary" label="Сохранить встречу" />
          <template v-if="editing">
            <B24Button label="Отменить встречу" @click="remove" />
          </template>
          <B24Button type="button" label="Закрыть редактирование" @click="reset" /></form></template
    ></B24Modal>
  </B24DashboardGroup>
</template>
