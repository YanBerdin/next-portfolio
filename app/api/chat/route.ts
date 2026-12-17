import { createHash } from 'node:crypto'
import {
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  streamText,
  toUIMessageStream,
  validateUIMessages,
} from 'ai'
import { z } from 'zod'
import { mistral } from '@ai-sdk/mistral'
import { retrieveContext } from '@/lib/chat/retrieval'
import { buildInstructions } from '@/lib/chat/prompt'
import { checkRateLimit } from '@/lib/chat/rate-limit'
import type { PortfolioUIMessage } from '@/lib/chat/types'

export const maxDuration = 60

const MAX_MESSAGE_LENGTH = 1000

const chatRequestSchema = z.object({
  messages: z.array(z.unknown()).min(1),
})

export async function POST(req: Request): Promise<Response> {
  const ip =
    (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'unknown'
  const ipHash = createHash('sha256')
    .update(`${ip}:${process.env.CHAT_RATE_LIMIT_SALT ?? 'portfolio-chat'}`)
    .digest('hex')

  const allowed = await checkRateLimit(ipHash)
  if (!allowed) {
    return Response.json(
      { error: 'Trop de requêtes. Réessayez dans quelques minutes.' },
      { status: 429 }
    )
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Requête invalide.' }, { status: 400 })
  }

  const parsed = chatRequestSchema.safeParse(body)
  if (!parsed.success) {
    return Response.json({ error: 'Requête invalide.' }, { status: 400 })
  }

  let messages: PortfolioUIMessage[]
  try {
    messages = await validateUIMessages<PortfolioUIMessage>({
      messages: parsed.data.messages,
    })
  } catch {
    return Response.json({ error: 'Requête invalide.' }, { status: 400 })
  }

  const lastUser = [...messages].reverse().find((m) => m.role === 'user')
  const lastText =
    lastUser?.parts
      .filter((p) => p.type === 'text')
      .map((p) => p.text)
      .join(' ') ?? ''
  if (!lastText.trim()) {
    return Response.json({ error: 'Message vide.' }, { status: 400 })
  }
  if (lastText.length > MAX_MESSAGE_LENGTH) {
    return Response.json(
      { error: 'Message trop long (1000 caractères maximum).' },
      { status: 400 }
    )
  }

  const { docs, mode } = await retrieveContext(lastText)
  const sources = docs.map((doc) => ({ id: doc.id, title: doc.title }))

  const stream = createUIMessageStream<PortfolioUIMessage>({
    execute: async ({ writer }) => {
      writer.write({ type: 'start' })
      writer.write({
        type: 'data-sources',
        data: sources,
        transient: mode === 'full',
      })
      const result = streamText({
        model: mistral('mistral-small-latest'),
        instructions: buildInstructions(docs),
        messages: await convertToModelMessages(messages),
      })
      writer.merge(
        toUIMessageStream({
          stream: result.stream,
          sendStart: false,
          onError: (error: unknown): string => {
            if (error instanceof Error) {
              console.error('[chat] stream error:', error.message)
            } else {
              console.error('[chat] stream error inconnu:', error)
            }
            return 'Une erreur est survenue. Réessayez dans quelques instants.'
          },
        })
      )
    },
    onError: () => 'Une erreur est survenue. Réessayez dans quelques instants.',
  })

  return createUIMessageStreamResponse({ stream })
}
