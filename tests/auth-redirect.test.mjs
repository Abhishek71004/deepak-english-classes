import assert from 'node:assert/strict'
import test from 'node:test'
import { getPostLoginPath } from '../lib/auth/redirect.ts'

const activeStudent = {
  role: 'student',
  onboarding_completed: true,
  class_level: 8,
  education_board: 'CBSE',
  preferred_language: 'English',
  account_status: 'active',
}

test('routes administrators to staff review and students to their student dashboard', () => {
  assert.equal(getPostLoginPath({ ...activeStudent, role: 'admin' }), '/admin')
  assert.equal(getPostLoginPath(activeStudent), '/dashboard')
  assert.equal(getPostLoginPath({ ...activeStudent, role: 'admin' }, '/dashboard/profile'), '/admin')
})

test('sends students through onboarding and approval before opening the dashboard', () => {
  assert.equal(getPostLoginPath({ ...activeStudent, onboarding_completed: false }), '/onboarding')
  assert.equal(getPostLoginPath({ ...activeStudent, account_status: 'pending_review' }), '/profile?error=account_status')
  assert.equal(getPostLoginPath({ ...activeStudent, account_status: 'pending_review' }, '/admin'), '/profile?error=account_status')
})

test('preserves safe requested destinations for the signed-in user', () => {
  assert.equal(getPostLoginPath(activeStudent, '/dashboard/profile'), '/dashboard/profile')
  assert.equal(getPostLoginPath(activeStudent, 'https://example.com'), '/dashboard')
})
