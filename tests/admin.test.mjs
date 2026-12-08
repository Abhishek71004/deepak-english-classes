import assert from 'node:assert/strict'
import test from 'node:test'
import { adminUpdateSchema } from '../lib/admin/validation.ts'

const id = 'a34fc120-b8dd-4474-9ceb-60bad1cfd1a2'

test('accepts supported admission and student status updates', () => {
  assert.equal(adminUpdateSchema.safeParse({
    resource: 'admission',
    id,
    status: 'contacted',
  }).success, true)
  assert.equal(adminUpdateSchema.safeParse({
    resource: 'student',
    id,
    status: 'active',
  }).success, true)
})

test('rejects invalid statuses, identifiers, and privileged fields', () => {
  assert.equal(adminUpdateSchema.safeParse({
    resource: 'student',
    id,
    status: 'admin',
  }).success, false)
  assert.equal(adminUpdateSchema.safeParse({
    resource: 'student',
    id: 'not-a-uuid',
    status: 'active',
  }).success, false)
  assert.equal(adminUpdateSchema.safeParse({
    resource: 'student',
    id,
    status: 'active',
    role: 'admin',
  }).success, false)
})
