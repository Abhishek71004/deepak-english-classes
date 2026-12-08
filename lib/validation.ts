import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(8, 'Password must be at least 8 characters.').max(72),
  next: z.string().optional(),
})

export const signupSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name.').max(80),
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(8, 'Use at least 8 characters.').max(72).regex(/[A-Za-z]/, 'Include a letter.').regex(/[0-9]/, 'Include a number.'),
  confirmPassword: z.string(),
  guardianConsent: z.literal(true, { message: 'Guardian acknowledgement is required.' }),
}).refine((value) => value.password === value.confirmPassword, {
  message: 'Passwords do not match.',
  path: ['confirmPassword'],
})

const indianPhone = z.string().trim()
  .transform((value) => value.replace(/[\s()-]/g, ''))
  .refine((value) => /^([+]?91)?[6-9]\d{9}$/.test(value), 'Enter a valid Indian phone number.')

export const admissionSchema = z.object({
  guardianName: z.string().trim().min(2, 'Enter the parent or guardian name.').max(80),
  email: z.string().trim().email('Enter a valid email address.').optional().or(z.literal('')),
  phone: indianPhone,
  classLevel: z.coerce.number().int().min(6).max(12),
  educationBoard: z.enum(['CBSE', 'ICSE', 'State Board', 'Other']),
  message: z.string().trim().max(1000).optional(),
  consent: z.literal(true, { message: 'Privacy acknowledgement and contact permission are required.' }),
  website: z.string().max(0, 'Submission rejected.').optional(),
})

export const onboardingSchema = z.object({
  classLevel: z.coerce.number().int().min(6).max(12),
  educationBoard: z.enum(['CBSE', 'ICSE', 'State Board', 'Other']),
  preferredLanguage: z.enum(['English', 'Hindi', 'Hinglish']),
})

export const profileSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name.').max(80),
  classLevel: z.coerce.number().int().min(6).max(12),
  educationBoard: z.enum(['CBSE', 'ICSE', 'State Board', 'Other']),
  preferredLanguage: z.enum(['English', 'Hindi', 'Hinglish']),
})

export function isSafeInternalPath(value?: string | null) {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return '/dashboard'
  try {
    const url = new URL(value, 'https://deepak-english-classes.local')
    return url.origin === 'https://deepak-english-classes.local' ? `${url.pathname}${url.search}` : '/dashboard'
  } catch {
    return '/dashboard'
  }
}
