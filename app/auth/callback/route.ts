import { NextResponse } from 'next/server'
import { createServerSupabase } from '@/lib/supabase/server'
import { isSafeInternalPath } from '@/lib/validation'

export async function GET(request: Request) {
  const url = new URL(request.url)
  const code = url.searchParams.get('code')
  const next = isSafeInternalPath(url.searchParams.get('next'))

  if (code) {
    const supabase = await createServerSupabase()
    if (supabase) {
      const { error } = await supabase.auth.exchangeCodeForSession(code)
      if (!error) return NextResponse.redirect(new URL(next, url.origin))
    }
  }

  return NextResponse.redirect(new URL('/login?error=auth_callback', url.origin))
}
