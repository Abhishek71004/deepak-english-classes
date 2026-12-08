import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { admissionSchema } from '@/lib/validation'

const submissions = new Map<string, { count: number; resetAt: number }>()

export async function POST(request: Request) {
  const ip = request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim()
    || request.headers.get('cf-connecting-ip')?.trim()
    || request.headers.get('x-real-ip')?.trim()
    || 'unknown'
  const now = Date.now()
  const entry = submissions.get(ip)

  if (entry && entry.resetAt > now && entry.count >= 5) {
    return NextResponse.json({ message: 'Too many enquiries submitted recently. Please try again later.' }, { status: 429 })
  }

  const body = await request.json().catch(() => null)
  if (!body) return NextResponse.json({ message: 'Please check your submission.' }, { status: 400 })

  const parsed = admissionSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ message: parsed.error.issues[0]?.message || 'Please check your submission.' }, { status: 400 })
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SECRET_KEY
    || process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !serviceKey) {
    return NextResponse.json({ message: 'Admissions are not configured yet. Please try again later.' }, { status: 503 })
  }

  const supabase = createClient(url, serviceKey, { auth: { persistSession: false } })
  const recent = new Date(Date.now() - 60 * 60 * 1000).toISOString()
  let duplicateQuery = supabase.from('admission_enquiries').select('id').eq('phone', parsed.data.phone).gte('created_at', recent).limit(1)
  if (parsed.data.email) {
    duplicateQuery = supabase.from('admission_enquiries').select('id').or(`phone.eq.${parsed.data.phone},email.eq.${parsed.data.email}`).gte('created_at', recent).limit(1)
  }
  const { data: duplicate } = await duplicateQuery
  if (duplicate && duplicate.length > 0) {
    return NextResponse.json({ success: true, duplicate: true })
  }

  const { error } = await supabase.from('admission_enquiries').insert({
    guardian_name: parsed.data.guardianName,
    phone: parsed.data.phone,
    email: parsed.data.email || null,
    class_level: parsed.data.classLevel,
    education_board: parsed.data.educationBoard,
    message: parsed.data.message || null,
    consent_at: new Date().toISOString(),
  })

  if (error) {
    console.error('Admission insert failed', error.code)
    return NextResponse.json({ message: 'We could not save your enquiry. Please try again.' }, { status: 500 })
  }

  if (!entry || entry.resetAt <= now) submissions.set(ip, { count: 1, resetAt: now + 60 * 60 * 1000 })
  else submissions.set(ip, { ...entry, count: entry.count + 1 })

  return NextResponse.json({ success: true })
}
