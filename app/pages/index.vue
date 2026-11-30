<script setup lang="ts">
import { computed, ref } from 'vue'
import { parseDate } from '@internationalized/date'

interface Meeting {
  id: number
  title: string
  date: string
  time: string
}

const meetings = ref<Meeting[]>([
  { id: 1, title: 'Замер кухни · ул. Садовая', date: '2026-11-23', time: '10:00' },
  { id: 2, title: 'Монтаж шкафа · ул. Лесная', date: '2026-11-25', time: '12:30' },
  { id: 3, title: 'Приёмка кухни · ул. Мира', date: '2026-11-27', time: '15:00' }
])
const selectedDay = ref('2026-11-23')
const week = computed(() =>
  shift(selectedDay.value, -((new Date(selectedDay.value + 'T12:00:00Z').getUTCDay() + 6) % 7))
)
const list = ref(false)
const formOpen = ref(false)
const editing = ref<number>()
const title = ref('')
const date = ref(selectedDay.value)
const time = ref('10:00')
let nextId = 4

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

function jumpTo(day: string, showWeek = true) {
  if (!day) return
  selectedDay.value = day
  if (showWeek) list.value = false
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
  jumpTo(meeting.date, false)
  reset()
}

function remove() {
  meetings.value = meetings.value.filter((item) => item.id !== editing.value)
  reset()
}
</script>

<template>
  <main class="workspace">
    <aside class="workspace-aside">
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
      ></label>
      <B24Button
        color="air-primary"
        label="Назначить выезд"
        @click="
          () => {
            reset()
            formOpen = true
          }
        "
      />
      <form v-if="formOpen" class="grid justify-items-start gap-3" @submit.prevent="save">
        <h2 class="text-xl font-bold">{{ editing ? 'Изменить встречу' : 'Новая встреча' }}</h2>
        <label>Название <B24Input v-model="title" required /></label>
        <label>Дата <input v-model="date" type="date" required ></label>
        <label>Время <input v-model="time" type="time" required ></label>
        <B24Button type="submit" color="air-primary" label="Сохранить встречу" />
        <template v-if="editing">
          <B24Button label="Отменить встречу" @click="remove" />
        </template>
        <B24Button type="button" label="Закрыть редактирование" @click="reset" />
      </form>
    </aside>
    <div class="workspace-main">
      <h1 class="text-3xl font-bold">Расписание замеров и монтажа</h1>
      <div class="flex flex-wrap gap-2">
        <B24Button label="Неделя" :aria-pressed="!list" @click="list = false" />
        <B24Button label="Список" :aria-pressed="list" @click="list = true" />
        <template v-if="!list">
          <B24Button label="Предыдущая неделя" @click="jumpTo(shift(selectedDay, -7))" />
          <B24Button label="Следующая неделя" @click="jumpTo(shift(selectedDay, 7))" />
        </template>
      </div>
      <div v-if="list" class="grid justify-items-start gap-2">
        <B24Button
          v-for="item in ordered"
          :key="item.id"
          :label="item.date + ' ' + item.time + ' · ' + item.title"
          @click="edit(item)"
        />
        <p v-if="!ordered.length">Встреч пока нет.</p>
      </div>
      <div v-else class="week-grid">
        <B24Card v-for="day in days" :key="day">
          <h2 class="mb-2 font-bold">
            {{
              new Date(day + 'T12:00:00Z').toLocaleDateString('ru-RU', {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
                timeZone: 'UTC'
              })
            }}
          </h2>
          <B24Button
            v-for="item in ordered.filter((meeting) => meeting.date === day)"
            :key="item.id"
            :label="item.time + ' · ' + item.title"
            @click="edit(item)"
          />
        </B24Card>
      </div>
    </div>
  </main>
</template>
