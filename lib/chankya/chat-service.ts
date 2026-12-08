import { z } from 'zod'
import { isEligibleChankyaStudent, type ChankyaProfile } from './profile'
import { buildChankyaInstructions } from './instructions'

export const chankyaChatRequestSchema = z.object({
  message: z.string().trim().min(1).max(1200),
  conversationId: z.string().uuid().optional(),
}).strict()

export const CHANKYA_DAILY_LIMIT = 25
export const CHANKYA_HISTORY_LIMIT = 12
const MAX_REQUEST_BYTES = 8192

export type ChankyaMessage = {
  role: 'user' | 'assistant'
  content: string
}

export class ChankyaDependencyError extends Error {
  readonly dependency: 'auth' | 'profile' | 'storage' | 'quota' | 'moderation' | 'openai'

  constructor(dependency: 'auth' | 'profile' | 'storage' | 'quota' | 'moderation' | 'openai') {
    super(`Chankya ${dependency} dependency failed.`)
    this.dependency = dependency
  }
}

export type ChankyaChatDependencies = {
  authenticate: () => Promise<{ id: string } | null>
  getProfile: (userId: string) => Promise<ChankyaProfile | null>
  hasAccessGrant: (userId: string) => Promise<boolean>
  enabled: boolean
  configured: boolean
  ownsConversation: (userId: string, conversationId: string) => Promise<boolean>
  getHistory: (conversationId: string, limit: number) => Promise<ChankyaMessage[]>
  consumeDailyQuota: (userId: string, limit: number) => Promise<boolean>
  moderate: (content: string) => Promise<boolean>
  generateAnswer: (profile: ChankyaProfile, history: ChankyaMessage[], message: string, instructions: string) => Promise<string>
  createConversation: (userId: string, title: string) => Promise<string>
  saveTurn: (conversationId: string, userMessage: string, assistantMessage: string) => Promise<void>
}

function json(body: Record<string, unknown>, status: number) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
}

export async function handleChankyaChat(request: Request, dependencies: ChankyaChatDependencies) {
  const declaredSize = Number(request.headers.get('content-length'))
  if (Number.isFinite(declaredSize) && declaredSize > MAX_REQUEST_BYTES) {
    return json({ error: 'request_too_large', message: 'The request is too large.' }, 413)
  }

  const reader = request.body?.getReader()
  if (!reader) {
    return json({ error: 'invalid_json', message: 'Send a valid JSON request.' }, 400)
  }

  const chunks: Uint8Array[] = []
  let byteLength = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      byteLength += value.byteLength
      if (byteLength > MAX_REQUEST_BYTES) {
        await reader.cancel()
        return json({ error: 'request_too_large', message: 'The request is too large.' }, 413)
      }
      chunks.push(value)
    }
  } catch {
    return json({ error: 'invalid_json', message: 'Send a valid JSON request.' }, 400)
  }

  const bytes = new Uint8Array(byteLength)
  let offset = 0
  for (const chunk of chunks) {
    bytes.set(chunk, offset)
    offset += chunk.byteLength
  }

  let body: unknown
  try {
    body = JSON.parse(new TextDecoder().decode(bytes))
  } catch {
    return json({ error: 'invalid_json', message: 'Send a valid JSON request.' }, 400)
  }

  const parsed = chankyaChatRequestSchema.safeParse(body)
  if (!parsed.success) {
    return json({ error: 'invalid_message', message: 'Enter a message of up to 1,200 characters.' }, 400)
  }

  let user: { id: string } | null
  try {
    user = await dependencies.authenticate()
  } catch {
    throw new ChankyaDependencyError('auth')
  }
  if (!user) return json({ error: 'unauthenticated', message: 'Sign in to use Chankya.' }, 401)

  let profile: ChankyaProfile | null
  try {
    profile = await dependencies.getProfile(user.id)
  } catch {
    throw new ChankyaDependencyError('profile')
  }
  if (!isEligibleChankyaStudent(profile)) {
    return json({ error: 'not_eligible', message: 'An active, approved student account is required.' }, 403)
  }

  let hasAccessGrant: boolean
  try {
    hasAccessGrant = await dependencies.hasAccessGrant(user.id)
  } catch {
    throw new ChankyaDependencyError('profile')
  }
  if (!hasAccessGrant) {
    return json({ error: 'not_eligible', message: 'Chankya access has not been approved for this account.' }, 403)
  }

  if (!dependencies.enabled) {
    return json({ error: 'ai_disabled', message: 'Chankya is disabled until the required student-safety arrangements are configured.' }, 503)
  }
  if (!dependencies.configured) {
    return json({ error: 'ai_not_configured', message: 'Chankya is not configured on this server.' }, 503)
  }

  const { message, conversationId: requestedConversationId } = parsed.data
  let conversationId = requestedConversationId
  let history: ChankyaMessage[] = []

  if (conversationId) {
    let ownsConversation: boolean
    try {
      ownsConversation = await dependencies.ownsConversation(user.id, conversationId)
    } catch {
      throw new ChankyaDependencyError('storage')
    }
    if (!ownsConversation) {
      return json({ error: 'conversation_not_found', message: 'That conversation was not found.' }, 404)
    }

    try {
      history = await dependencies.getHistory(conversationId, CHANKYA_HISTORY_LIMIT)
    } catch {
      throw new ChankyaDependencyError('storage')
    }
  }

  let withinLimit: boolean
  try {
    withinLimit = await dependencies.consumeDailyQuota(user.id, CHANKYA_DAILY_LIMIT)
  } catch {
    throw new ChankyaDependencyError('quota')
  }
  if (!withinLimit) {
    return json({ error: 'usage_limit', message: 'You have reached today’s Chankya message limit. Please try again tomorrow.' }, 429)
  }

  let inputFlagged: boolean
  try {
    inputFlagged = await dependencies.moderate(message)
  } catch {
    throw new ChankyaDependencyError('moderation')
  }
  if (inputFlagged) {
    return json({ error: 'input_not_allowed', message: 'Please rephrase your question so Chankya can help with English learning.' }, 422)
  }

  let answer: string
  try {
    answer = (await dependencies.generateAnswer(
      profile,
      history,
      message,
      buildChankyaInstructions(profile),
    )).trim()
  } catch {
    throw new ChankyaDependencyError('openai')
  }
  if (!answer || answer.length > 20000) {
    throw new ChankyaDependencyError('openai')
  }

  let outputFlagged: boolean
  try {
    outputFlagged = await dependencies.moderate(answer)
  } catch {
    throw new ChankyaDependencyError('moderation')
  }
  if (outputFlagged) {
    return json({ error: 'answer_not_allowed', message: 'Chankya could not provide a safe answer. Try a different English-learning question.' }, 502)
  }

  if (!conversationId) {
    try {
      conversationId = await dependencies.createConversation(user.id, message.slice(0, 80))
    } catch {
      throw new ChankyaDependencyError('storage')
    }
  }

  try {
    await dependencies.saveTurn(conversationId, message, answer)
  } catch {
    throw new ChankyaDependencyError('storage')
  }

  return json({
    conversationId,
    messages: [
      { role: 'user', content: message },
      { role: 'assistant', content: answer },
    ],
  }, 200)
}

export function chankyaDependencyResponse(error: unknown) {
  if (!(error instanceof ChankyaDependencyError)) throw error

  const status = error.dependency === 'openai' || error.dependency === 'moderation' ? 502 : 503
  const message = status === 502
    ? 'Chankya could not complete a safe response right now. Please try again later.'
    : 'Chankya is temporarily unavailable. Please try again later.'
  console.error(`[Chankya] ${error.dependency} dependency failed.`)
  return json({ error: 'service_unavailable', message }, status)
}
