import { z } from 'zod'
import { createServerSupabase, isAuthSessionMissingError } from '@/lib/supabase/server'
import { getChankyaProfile, isEligibleChankyaStudent } from '@/lib/chankya/profile'
import { createChankyaAdminSupabase, hasChankyaAccessGrant } from '@/lib/chankya/access'

export const runtime = 'nodejs'

function json(body: Record<string, unknown>, status: number) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
}

export async function GET(request: Request) {
  const supabase = await createServerSupabase()
  if (!supabase) {
    return json({ error: 'configuration', message: 'Student data is not configured on this server.' }, 503)
  }

  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError && !isAuthSessionMissingError(authError)) {
    console.error('[Chankya] Authentication lookup failed.')
    return json({ error: 'auth_unavailable', message: 'Student authentication is temporarily unavailable.' }, 503)
  }
  if (!user) return json({ error: 'unauthenticated', message: 'Sign in to view Chankya conversations.' }, 401)

  let profile
  try {
    profile = await getChankyaProfile(supabase, user.id)
  } catch {
    console.error('[Chankya] Student profile lookup failed.')
    return json({ error: 'profile_unavailable', message: 'Student profile is temporarily unavailable.' }, 503)
  }
  if (!isEligibleChankyaStudent(profile)) {
    return json({ error: 'not_eligible', message: 'An active, approved student account is required.' }, 403)
  }
  try {
    if (!await hasChankyaAccessGrant(createChankyaAdminSupabase(), user.id)) {
      return json({ error: 'not_eligible', message: 'Chankya access has not been approved for this account.' }, 403)
    }
  } catch {
    console.error('[Chankya] Account access approval lookup failed.')
    return json({ error: 'approval_unavailable', message: 'Chankya access approval is temporarily unavailable.' }, 503)
  }

  const conversationId = new URL(request.url).searchParams.get('conversationId')
  if (conversationId) {
    if (!z.string().uuid().safeParse(conversationId).success) {
      return json({ error: 'invalid_conversation', message: 'That conversation was not found.' }, 404)
    }

    const { data: conversation, error: conversationError } = await supabase
      .from('chat_conversations')
      .select('id,title,created_at,updated_at')
      .eq('id', conversationId)
      .eq('user_id', user.id)
      .maybeSingle()
    if (conversationError) {
      console.error('[Chankya] Conversation lookup failed.')
      return json({ error: 'storage_unavailable', message: 'Conversation history is temporarily unavailable.' }, 503)
    }
    if (!conversation) {
      return json({ error: 'conversation_not_found', message: 'That conversation was not found.' }, 404)
    }

    const { data: messages, error: messagesError } = await supabase
      .from('chat_messages')
      .select('id,role,content,created_at')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: false })
      .limit(100)
    if (messagesError) {
      console.error('[Chankya] Conversation messages lookup failed.')
      return json({ error: 'storage_unavailable', message: 'Conversation history is temporarily unavailable.' }, 503)
    }

    return json({
      conversation,
      messages: (messages ?? []).reverse(),
    }, 200)
  }

  const { data: conversations, error } = await supabase
    .from('chat_conversations')
    .select('id,title,created_at,updated_at')
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false })
    .limit(30)
  if (error) {
    console.error('[Chankya] Conversation list lookup failed.')
    return json({ error: 'storage_unavailable', message: 'Conversation history is temporarily unavailable.' }, 503)
  }
  return json({ conversations: conversations ?? [] }, 200)
}
