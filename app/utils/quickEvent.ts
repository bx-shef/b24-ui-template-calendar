import { addDays, addHours, startOfDay } from 'date-fns'

export interface QuickEvent {
  title: string
  start: Date
  end: Date
  allDay: boolean
}

// Words a title spends leading into its time, "Movie at 7pm", and would be
// left holding once the time is taken out
const CONNECTORS = new Set(['at', 'on', 'in', 'from', 'for', 'until', 'till', 'to', 'by', '@', '-', 'the', 'this', 'next', 'every', 'and'])

// The title is the phrase with the time cut out of it. `spans` says which
// characters the time was read from, so only the run leading into one sheds
// its connectors and a place after it keeps its own, "Dinner at 8 at Nobu"
function titleWithout(text: string, spans: { start: number, end: number }[]): string {
  const parts: string[] = []
  let cut = 0
  for (const span of spans) {
    parts.push(text.slice(cut, span.start))
    cut = span.end
  }
  parts.push(text.slice(cut))

  return parts
    .flatMap((part, index) => {
      const words = part.split(/\s+/).filter(Boolean)
      if (index < parts.length - 1) {
        while (words.length && CONNECTORS.has(words.at(-1)!.toLowerCase())) {
          words.pop()
        }
      }
      return words
    })
    .join(' ')
}

export async function parseQuickEvent(text: string): Promise<QuickEvent | null> {
  const phrase = text.trim()
  if (!phrase) return null
  // The upstream English model runs inside Nitro; its weights stay in the Docker image.
  if (!/[а-яё]/iu.test(phrase)) {
    try {
      const result = await $fetch('/api/quick-event', {
        method: 'POST',
        body: { text: phrase, reference: new Date().toISOString(), timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone }
      })
      if (!result) return null
      const { occurrence, spans } = result
      const start = new Date(occurrence.start)
      const end = occurrence.end ? new Date(occurrence.end) : occurrence.allDay ? addDays(start, 1) : addHours(start, 1)
      return { title: titleWithout(phrase, spans), start, end, allDay: occurrence.allDay }
    } catch {
      return null
    }
  }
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
