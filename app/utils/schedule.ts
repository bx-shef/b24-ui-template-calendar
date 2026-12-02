import { parseDate } from '@internationalized/date'

export const sources = [
  { id: 'measure', label: 'Замеры', color: 'air-secondary-accent' },
  { id: 'install', label: 'Монтаж', color: 'air-secondary-accent-1' },
  { id: 'delivery', label: 'Приёмка и доставка', color: 'air-secondary-no-accent' }
] as const

export type SourceId = (typeof sources)[number]['id']
export interface Visit {
  id: string
  title: string
  date: string
  time: string
  endDate: string
  endTime: string
  allDay: boolean
  source: SourceId
  notes: string
}

export function isSource(value: unknown): value is SourceId {
  return sources.some((source) => source.id === value)
}

export function isDay(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  try {
    return parseDate(value).toString() === value
  } catch {
    return false
  }
}

export function isTime(value: string) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value)
}

export function visitError(visit: Visit) {
  if (!visit.title.trim() || visit.title.length > 100) return 'Введите название до 100 символов.'
  if (!isSource(visit.source) || visit.notes.length > 1000) return 'Проверьте календарь и заметку.'
  if (!isDay(visit.date) || !isDay(visit.endDate) || !isTime(visit.time) || !isTime(visit.endTime))
    return 'Проверьте даты и время.'
  if (
    visit.endDate < visit.date ||
    (!visit.allDay && visit.endDate + visit.endTime <= visit.date + visit.time)
  )
    return 'Окончание должно быть позже начала.'
  return ''
}

export function shiftDay(day: string, count: number) {
  return parseDate(day).add({ days: count }).toString()
}

export function visitOnDay(visit: Visit, day: string) {
  return (
    visit.date <= day &&
    (visit.endDate > day || (visit.endDate === day && (visit.allDay || visit.endTime !== '00:00')))
  )
}

function timestamp(date: string, time = '00:00') {
  return Date.parse(`${date}T${time}:00Z`)
}

export function moveVisit(visit: Visit, date: string, time: string) {
  if (!isDay(date) || !isTime(time)) return visit
  const duration = visit.allDay
    ? timestamp(visit.endDate) - timestamp(visit.date)
    : timestamp(visit.endDate, visit.endTime) - timestamp(visit.date, visit.time)
  const end = new Date(
    timestamp(date, visit.allDay ? '00:00' : time) +
      (visit.allDay ? Math.max(duration, 0) : duration > 0 ? duration : 3600000)
  ).toISOString()
  return {
    ...visit,
    date,
    time,
    endDate: end.slice(0, 10),
    endTime: visit.allDay ? visit.endTime : end.slice(11, 16)
  }
}

export function blankVisit(date: string, time = '10:00'): Visit {
  return moveVisit(
    {
      id: '',
      title: '',
      date,
      time: '10:00',
      endDate: date,
      endTime: '11:00',
      allDay: false,
      source: 'measure',
      notes: ''
    },
    date,
    time
  )
}

export function visitLabel(visit: Visit) {
  return `${visit.allDay ? 'Весь день' : visit.time} · ${visit.title}`
}

export function sourceColor(visit: Visit) {
  return sources.find((source) => source.id === visit.source)?.color ?? 'air-secondary-no-accent'
}

export function quickVisit(raw: string, anchor: string, today: string) {
  const phrase = raw.trim()
  const timing = phrase.match(
    /(?:^|\s)(сегодня|завтра|\d{4}-\d{2}-\d{2})(?:\s+в)?\s+(\d{1,2}:\d{2})$/i
  )
  if (!timing) return { ...blankVisit(anchor), title: phrase }
  const [, token = '', clock = ''] = timing
  const time = clock.padStart(5, '0')
  const date =
    token.toLowerCase() === 'сегодня'
      ? today
      : token.toLowerCase() === 'завтра'
        ? shiftDay(today, 1)
        : token
  if (!isDay(date) || !isTime(time)) return undefined
  return { ...blankVisit(date, time), title: phrase.slice(0, timing.index).trim() }
}
