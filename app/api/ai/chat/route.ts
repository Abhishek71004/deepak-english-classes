import 'server-only'
import OpenAI from 'openai'
import { createServerSupabase, isAuthSessionMissingError } from '@/lib/supabase/server'
import { getChankyaProfile } from '@/lib/chankya/profile'
import { hasChankyaServerConfiguration, isChankyaEnabled } from '@/lib/chankya/config'
import { createChankyaAdminSupabase, hasChankyaAccessGrant } from '@/lib/chankya/access'
import {
  chankyaDependencyResponse,
  ChankyaDependencyError,
  handleChankyaChat,
  type ChankyaMessage,
} from '@/lib/chankya/chat-service'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  const supabase = await createServerSupabase()
  const configured = hasChankyaServerConfiguration()
  const admin = createChankyaAdminSupabase()
  const apiKey = process.env.OPENAI_API_KEY
  const openai = apiKey
    ? new OpenAI({ apiKey, maxRetries: 1, timeout: 30_000 })
    : null

  try {
    return await handleChankyaChat(request, {
      authenticate: async () => {
        if (!supabase) return null
        const { data, error } = await supabase.auth.getUser()
        if (error && !isAuthSessionMissingError(error)) throw new ChankyaDependencyError('auth')
        return data.user ? { id: data.user.id } : null
      },
      getProfile: async (userId) => {
        if (!supabase) throw new ChankyaDependencyError('profile')
        return getChankyaProfile(supabase, userId)
      },
      hasAccessGrant: (userId) => hasChankyaAccessGrant(admin, userId),
      enabled: isChankyaEnabled(),
      configured,
      ownsConversation: async (userId, conversationId) => {
        if (!supabase) throw new ChankyaDependencyError('storage')
        const { data, error } = await supabase
          .from('chat_conversations')
          .select('id')
          .eq('id', conversationId)
          .eq('user_id', userId)
          .maybeSingle()
        if (error) throw new ChankyaDependencyError('storage')
        return Boolean(data)
      },
      getHistory: async (conversationId, limit) => {
        if (!supabase) throw new ChankyaDependencyError('storage')
        const { data, error } = await supabase
          .from('chat_messages')
          .select('role,content')
          .eq('conversation_id', conversationId)
          .order('created_at', { ascending: false })
          .limit(limit)
        if (error) throw new ChankyaDependencyError('storage')
        return (data ?? []).reverse() as ChankyaMessage[]
      },
      consumeDailyQuota: async (userId, limit) => {
        if (!admin) throw new ChankyaDependencyError('quota')
        const { data, error } = await admin.rpc('consume_chankya_daily_quota', {
          p_user_id: userId,
          p_daily_limit: limit,
        })
        if (error) throw new ChankyaDependencyError('quota')
        return data === true
      },
      moderate: async (content) => {
        if (!openai) throw new ChankyaDependencyError('moderation')
        const result = await openai.moderations.create({
          model: 'omni-moderation-latest',
          input: content,
        })
        return result.results[0]?.flagged !== false
      },
      generateAnswer: async (_profile, history, message, instructions) => {
        if (!openai || !process.env.OPENAI_MODEL) throw new ChankyaDependencyError('openai')
        const input = [
          ...history.map(({ role, content }) => ({ role, content })),
          { role: 'user' as const, content: message },
        ]
        const response = await openai.responses.create({
          model: process.env.OPENAI_MODEL,
          instructions,
          input,
          max_output_tokens: 700,
          store: false,
        })
        return response.output_text
      },
      createConversation: async (userId, title) => {
        if (!supabase) throw new ChankyaDependencyError('storage')
        const { data, error } = await supabase
          .from('chat_conversations')
          .insert({ user_id: userId, title })
          .select('id')
          .single()
        if (error || !data) throw new ChankyaDependencyError('storage')
        return data.id
      },
      saveTurn: async (conversationId, userMessage, assistantMessage) => {
        if (!admin) throw new ChankyaDependencyError('storage')
        const { error } = await admin.from('chat_messages').insert([
          { conversation_id: conversationId, role: 'user', content: userMessage },
          { conversation_id: conversationId, role: 'assistant', content: assistantMessage },
        ])
        if (error) throw new ChankyaDependencyError('storage')
      },
    })
  } catch (error) {
    return chankyaDependencyResponse(error)
  }
}
