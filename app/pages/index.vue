<script setup lang="ts">
import { computed, ref } from 'vue'

interface Meeting {
  id: number
  title: string
  date: string
  time: string
}

const meetings = ref<Meeting[]>([{ id: 1, title: 'Продление договора', date: '2026-11-23', time: '10:00' }])
const week = ref('2026-11-23')
const list = ref(false)
const editing = ref<number>()
const title = ref('')
const date = ref(week.value)
const time = ref('10:00')
let nextId = 2

function shift(day: string, count: number) {
  const value = new Date(day + 'T12:00:00Z')
  value.setUTCDate(value.getUTCDate() + count)
  return value.toISOString().slice(0, 10)
}

const days = computed(() => Array.from({ length: 7 }, (_, index) => shift(week.value, index)))
const ordered = computed(() => [...meetings.value].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)))

function edit(item: Meeting) {
  editing.value = item.id
  title.value = item.title
  date.value = item.date
  time.value = item.time
}

function reset() {
  editing.value = undefined
  title.value = ''
  date.value = week.value
  time.value = '10:00'
}

function save() {
  if (!title.value.trim() || !date.value || !time.value) return
  const meeting = { id: editing.value ?? nextId++, title: title.value.trim(), date: date.value, time: time.value }
  meetings.value = [...meetings.value.filter(item => item.id !== meeting.id), meeting]
  week.value = shift(meeting.date, -((new Date(meeting.date + 'T12:00:00Z').getUTCDay() + 6) % 7))
  reset()
}

function remove() {
  meetings.value = meetings.value.filter(item => item.id !== editing.value)
  reset()
}
</script>

<template>
  <B24Container class="grid gap-4 py-8 text-(--ui-color-base-0)">
    <h1 class="text-3xl font-bold">Встречи по сделкам</h1>
    <div class="flex flex-wrap gap-2">
      <B24Button label="Неделя" :aria-pressed="!list" @click="list = false" />
      <B24Button label="Список" :aria-pressed="list" @click="list = true" />
      <template v-if="!list">
        <B24Button label="Предыдущая неделя" @click="week = shift(week, -7)" />
        <B24Button label="Следующая неделя" @click="week = shift(week, 7)" />
      </template>
    </div>
    <div v-if="list" class="grid justify-items-start gap-2">
      <B24Button v-for="item in ordered" :key="item.id" :label="item.date + ' ' + item.time + ' · ' + item.title" @click="edit(item)" />
      <p v-if="!ordered.length">Встреч пока нет.</p>
    </div>
    <div v-else class="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
      <B24Card v-for="day in days" :key="day">
        <h2 class="mb-2 font-bold">{{ day }}</h2>
        <B24Button v-for="item in ordered.filter(meeting => meeting.date === day)" :key="item.id" :label="item.time + ' · ' + item.title" @click="edit(item)" />
      </B24Card>
    </div>
    <form class="grid justify-items-start gap-3" @submit.prevent="save">
      <h2 class="text-xl font-bold">{{ editing ? 'Изменить встречу' : 'Новая встреча' }}</h2>
      <label>Название <B24Input v-model="title" required /></label>
      <label>Дата <input v-model="date" type="date" required></label>
      <label>Время <input v-model="time" type="time" required></label>
      <B24Button type="submit" label="Сохранить встречу" />
      <template v-if="editing">
        <B24Button label="Отменить встречу" @click="remove" />
        <B24Button label="Закрыть редактирование" @click="reset" />
      </template>
    </form>
  </B24Container>
</template>
