import { z } from 'zod'

export const adminUpdateSchema = z.discriminatedUnion('resource', [
  z.object({
    resource: z.literal('admission'),
    id: z.string().uuid(),
    status: z.enum(['new', 'contacted', 'closed']),
  }).strict(),
  z.object({
    resource: z.literal('student'),
    id: z.string().uuid(),
    status: z.enum(['pending_review', 'active', 'suspended']),
  }).strict(),
])

export type AdminUpdate = z.infer<typeof adminUpdateSchema>
