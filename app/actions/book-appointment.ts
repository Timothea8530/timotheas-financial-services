'use server'

import { db } from '@/lib/db'
import { appointments } from '@/lib/db/schema'
import { SERVICES, isBookableSlot, type Service } from '@/lib/booking'

export type BookingResult =
  | { ok: true; startsAt: string }
  | { ok: false; error: string; slotTaken?: boolean }

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function field(formData: FormData, key: string) {
  const value = formData.get(key)
  return typeof value === 'string' ? value.trim() : ''
}

function isUniqueViolation(error: unknown) {
  const candidates = [error, (error as { cause?: unknown })?.cause]
  return candidates.some(
    (e) => (e as { code?: string } | undefined)?.code === '23505',
  )
}

export async function bookAppointment(
  formData: FormData,
): Promise<BookingResult> {
  const startsAtRaw = field(formData, 'startsAt')
  const name = field(formData, 'name')
  const email = field(formData, 'email')
  const service = field(formData, 'service')
  const notes = field(formData, 'notes')

  const startsAt = new Date(startsAtRaw)
  if (!isBookableSlot(startsAt, new Date())) {
    return { ok: false, error: 'Please choose an available time.' }
  }
  if (name.length < 1 || name.length > 100) {
    return { ok: false, error: 'Please enter your name.' }
  }
  if (email.length > 200 || !EMAIL_PATTERN.test(email)) {
    return { ok: false, error: 'Please enter a valid email address.' }
  }
  if (!SERVICES.includes(service as Service)) {
    return { ok: false, error: 'Please choose a service.' }
  }
  if (notes.length > 1000) {
    return { ok: false, error: 'Notes must be 1,000 characters or fewer.' }
  }

  try {
    await db.insert(appointments).values({
      startsAt,
      name,
      email,
      service,
      notes: notes || null,
    })
  } catch (error) {
    if (isUniqueViolation(error)) {
      return {
        ok: false,
        slotTaken: true,
        error: 'That time was just booked. Please pick another.',
      }
    }
    throw error
  }

  return { ok: true, startsAt: startsAt.toISOString() }
}
