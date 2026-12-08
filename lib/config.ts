export const siteConfig = {
  name: 'Deepak English Classes',
  shortName: 'DEC',
  description: 'Structured English learning, confident communication, and exam preparation.',
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || '',
  phone: process.env.NEXT_PUBLIC_CONTACT_PHONE || '',
  address: process.env.NEXT_PUBLIC_CONTACT_ADDRESS || '',
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
}
