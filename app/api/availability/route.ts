import { and, gte, lte } from 'drizzle-orm'
import { NextResponse, type NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { appointments } from '@/lib/db/schema'
import { isDateKey, slotsForDay, upcomingWeekdays } from '@/lib/booking'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const now = new Date()
  const days = upcomingWeekdays(now)
  const requested = request.nextUrl.searchParams.get('date')
  const date =
    requested && isDateKey(requested) && days.includes(requested)
      ? requested
      : days[0]

  const slots = slotsForDay(date)
  const taken = await db
    .select({ startsAt: appointments.startsAt })
    .from(appointments)
    .where(
      and(
        gte(appointments.startsAt, slots[0]),
        lte(appointments.startsAt, slots[slots.length - 1]),
      ),
    )
  const takenTimes = new Set(taken.map((row) => row.startsAt.getTime()))

  return NextResponse.json(
    {
      days,
      date,
      slots: slots.map((slot) => ({
        iso: slot.toISOString(),
        available: slot > now && !takenTimes.has(slot.getTime()),
      })),
    },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}
