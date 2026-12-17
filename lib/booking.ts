export const TIME_ZONE = 'America/Denver'
export const TIME_ZONE_LABEL = 'Mountain Time'
export const SLOT_MINUTES = 30
export const DAY_START_HOUR = 9
export const DAY_END_HOUR = 21
export const BOOKABLE_DAYS = 15

export const SERVICES = [
  'Tax preparation',
  'Bookkeeping',
  'Client onboarding',
] as const

export type Service = (typeof SERVICES)[number]

const partsFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

function zonedParts(date: Date) {
  const parts = Object.fromEntries(
    partsFormatter.formatToParts(date).map((p) => [p.type, p.value]),
  )
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour),
    minute: Number(parts.minute),
  }
}

function zonedToUtc(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
) {
  const guess = Date.UTC(year, month - 1, day, hour, minute)
  const p = zonedParts(new Date(guess))
  const offset = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - guess
  return new Date(guess - offset)
}

function pad(n: number) {
  return String(n).padStart(2, '0')
}

function parseDateKey(key: string) {
  const [year, month, day] = key.split('-').map(Number)
  return { year, month, day }
}

export function isDateKey(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value)
}

export function upcomingWeekdays(now: Date, count = BOOKABLE_DAYS) {
  const today = zonedParts(now)
  const days: string[] = []
  const cursor = new Date(Date.UTC(today.year, today.month - 1, today.day))
  while (days.length < count) {
    const weekday = cursor.getUTCDay()
    if (weekday !== 0 && weekday !== 6) {
      days.push(
        `${cursor.getUTCFullYear()}-${pad(cursor.getUTCMonth() + 1)}-${pad(cursor.getUTCDate())}`,
      )
    }
    cursor.setUTCDate(cursor.getUTCDate() + 1)
  }
  return days
}

export function slotsForDay(dateKey: string) {
  const { year, month, day } = parseDateKey(dateKey)
  const slots: Date[] = []
  for (
    let minutes = DAY_START_HOUR * 60;
    minutes < DAY_END_HOUR * 60;
    minutes += SLOT_MINUTES
  ) {
    slots.push(
      zonedToUtc(year, month, day, Math.floor(minutes / 60), minutes % 60),
    )
  }
  return slots
}

export function isBookableSlot(startsAt: Date, now: Date) {
  if (Number.isNaN(startsAt.getTime()) || startsAt <= now) return false
  const p = zonedParts(startsAt)
  const key = `${p.year}-${pad(p.month)}-${pad(p.day)}`
  if (!upcomingWeekdays(now).includes(key)) return false
  return slotsForDay(key).some((slot) => slot.getTime() === startsAt.getTime())
}

export function formatSlotTime(iso: string) {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: TIME_ZONE,
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(iso))
}

export function formatSlotFull(iso: string) {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: TIME_ZONE,
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(iso))
}

export function formatDayParts(dateKey: string) {
  const { year, month, day } = parseDateKey(dateKey)
  const date = new Date(Date.UTC(year, month - 1, day, 12))
  const fmt = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...options }).format(
      date,
    )
  return {
    weekday: fmt({ weekday: 'short' }),
    day: fmt({ day: 'numeric' }),
    month: fmt({ month: 'short' }),
    full: fmt({ weekday: 'long', month: 'long', day: 'numeric' }),
  }
}
