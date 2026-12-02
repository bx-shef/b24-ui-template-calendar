import { parse } from 'gpu-time'
import { z } from 'zod'
import { defineEventHandler, readValidatedBody } from 'nuxt/server'

const input = z.object({
  text: z.string().trim().min(1).max(100),
  reference: z.iso.datetime(),
  timeZone: z.string().max(64)
})

export default defineEventHandler(async event => {
  const { text, reference, timeZone } = await readValidatedBody(event, input)
  const result = await parse(text, { reference, timeZone, weekStart: 'MO', limit: 1 })
  const occurrence = result.occurrences[0]
  return occurrence ? { occurrence, spans: result.spans } : null
})
