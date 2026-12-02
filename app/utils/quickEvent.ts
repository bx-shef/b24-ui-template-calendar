import { addDays, addHours, startOfDay } from 'date-fns'

export interface QuickEvent {
  title: string
  start: Date
  end: Date
  allDay: boolean
}

// Parse a Russian date phrase offline, without downloading model weights.
export async function parseQuickEvent(text: string): Promise<QuickEvent | null> {
  const { ru } = await import('chrono-node')
  const [result] = ru.parse(text, new Date(), { forwardDate: true })
  if (!result) return null

  const allDay = !result.start.isCertain('hour')
  const start = allDay ? startOfDay(result.start.date()) : result.start.date()
  const end = result.end?.date() ?? (allDay ? addDays(start, 1) : addHours(start, 1))
  const before = text.slice(0, result.index).replace(/\s+(?:в|на|с)\s*$/iu, '')
  const title = (before + ' ' + text.slice(result.index + result.text.length)).trim()
  return { title, start, end, allDay }
}
