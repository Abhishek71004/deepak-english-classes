import { NextResponse } from 'next/server'
import { getAdminAccess } from '@/lib/admin/access'
import { adminUpdateSchema } from '@/lib/admin/validation'

function accessError(reason: 'configuration' | 'unauthenticated' | 'forbidden' | 'unavailable') {
  const status = reason === 'unauthenticated' ? 401
    : reason === 'forbidden' ? 403
      : 503
  const message = reason === 'unauthenticated' ? 'Please sign in.'
    : reason === 'forbidden' ? 'You are not allowed to manage these records.'
      : 'The staff dashboard is not available. Check the Supabase server configuration.'

  return NextResponse.json({ message }, { status, headers: { 'Cache-Control': 'no-store' } })
}

export async function PATCH(request: Request) {
  const access = await getAdminAccess()
  if (!access.ok) return accessError(access.reason)

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ message: 'Please submit a valid update.' }, { status: 400 })
  }

  const parsed = adminUpdateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ message: 'The requested status update is invalid.' }, { status: 400 })
  }

  if (parsed.data.resource === 'admission') {
    const { data, error } = await access.supabase
      .from('admission_enquiries')
      .update({ status: parsed.data.status })
      .eq('id', parsed.data.id)
      .select('id')
      .maybeSingle()

    if (error) {
      console.error('Admission status update failed', error.code)
      return NextResponse.json({ message: 'We could not update this enquiry.' }, { status: 500 })
    }
    if (!data) return NextResponse.json({ message: 'The enquiry was not found.' }, { status: 404 })
  } else {
    const { data, error } = await access.supabase
      .from('profiles')
      .update({ account_status: parsed.data.status, updated_at: new Date().toISOString() })
      .eq('id', parsed.data.id)
      .eq('role', 'student')
      .select('id')
      .maybeSingle()

    if (error) {
      console.error('Student account status update failed', error.code)
      return NextResponse.json({ message: 'We could not update this student account.' }, { status: 500 })
    }
    if (!data) return NextResponse.json({ message: 'The student account was not found.' }, { status: 404 })
  }

  return NextResponse.json({ success: true }, { headers: { 'Cache-Control': 'no-store' } })
}
