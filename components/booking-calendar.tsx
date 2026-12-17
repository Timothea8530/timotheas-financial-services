'use client'

import { useState, useTransition } from 'react'
import useSWR from 'swr'
import { bookAppointment } from '@/app/actions/book-appointment'
import {
  SERVICES,
  TIME_ZONE_LABEL,
  formatDayParts,
  formatSlotFull,
  formatSlotTime,
} from '@/lib/booking'
import { cn } from '@/lib/utils'

type Availability = {
  days: string[]
  date: string
  slots: { iso: string; available: boolean }[]
}

const EMAIL = 'timotheas.financial.services@gmail.com'

const fetcher = async (url: string): Promise<Availability> => {
  const res = await fetch(url)
  if (!res.ok) throw new Error('Could not load availability')
  return res.json()
}

const inputClass =
  'w-full rounded-sm border-2 border-primary/30 bg-secondary px-3 py-2.5 text-[15px] text-secondary-foreground placeholder:text-secondary-foreground/45 focus-visible:border-primary focus-visible:outline-none'

export function BookingCalendar() {
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [confirmed, setConfirmed] = useState<{
    startsAt: string
    service: string
  } | null>(null)
  const [isPending, startTransition] = useTransition()

  const key = selectedDate
    ? `/api/availability?date=${selectedDate}`
    : '/api/availability'
  const { data, isLoading, error: loadError, mutate } = useSWR(key, fetcher)

  const activeDate = data?.date ?? selectedDate
  const openSlots = data?.slots.filter((slot) => slot.available) ?? []

  function chooseDate(date: string) {
    setSelectedDate(date)
    setSelectedSlot(null)
    setError(null)
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectedSlot) return
    const formData = new FormData(event.currentTarget)
    formData.set('startsAt', selectedSlot)
    setError(null)
    startTransition(async () => {
      const result = await bookAppointment(formData)
      if (result.ok) {
        setConfirmed({
          startsAt: result.startsAt,
          service: String(formData.get('service')),
        })
        setSelectedSlot(null)
      } else {
        setError(result.error)
        if (result.slotTaken) setSelectedSlot(null)
      }
      mutate()
    })
  }

  if (confirmed) {
    const when = formatSlotFull(confirmed.startsAt)
    const confirmHref = `mailto:${EMAIL}?subject=${encodeURIComponent(
      `Appointment booked: ${when}`,
    )}&body=${encodeURIComponent(
      `Hi Timothea,\n\nI just booked a ${confirmed.service.toLowerCase()} appointment for ${when} (${TIME_ZONE_LABEL}).\n\n`,
    )}`
    return (
      <section
        id="book"
        aria-labelledby="book-heading"
        className="flex flex-col gap-4 border-t-2 border-primary/15 bg-secondary px-8 py-8 text-secondary-foreground"
      >
        <h2
          id="book-heading"
          className="text-xs font-semibold uppercase tracking-widest text-primary"
        >
          You&apos;re booked
        </h2>
        <p
          role="status"
          className="font-serif text-2xl leading-snug text-primary text-balance"
        >
          {when}
        </p>
        <p className="text-sm leading-relaxed text-secondary-foreground/75">
          {confirmed.service} &middot; 30 minutes &middot; {TIME_ZONE_LABEL}
        </p>
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <a
            href={confirmHref}
            className="flex items-center justify-center rounded-sm border-2 border-primary bg-primary px-4 py-3 text-[15px] font-medium text-primary-foreground transition-colors hover:border-secondary-foreground hover:bg-secondary-foreground"
          >
            Email Timothea a confirmation
          </a>
          <button
            type="button"
            onClick={() => setConfirmed(null)}
            className="flex items-center justify-center rounded-sm border-2 border-primary px-4 py-3 text-[15px] font-medium text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            Book another time
          </button>
        </div>
      </section>
    )
  }

  return (
    <section
      id="book"
      aria-labelledby="book-heading"
      className="flex scroll-mt-4 flex-col gap-6 border-t-2 border-primary/15 bg-secondary px-8 py-8 text-secondary-foreground"
    >
      <div className="flex flex-col gap-1">
        <h2
          id="book-heading"
          className="text-xs font-semibold uppercase tracking-widest text-primary"
        >
          Book an appointment
        </h2>
        <p className="text-sm leading-relaxed text-secondary-foreground/75">
          {`30-minute appointments, Monday to Friday, 9am to 9pm ${TIME_ZONE_LABEL}.`}
        </p>
      </div>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 text-sm font-semibold">Choose a day</legend>
        <div className="-mx-8 flex gap-2 overflow-x-auto px-8 pb-1">
          {data
            ? data.days.map((day) => {
                const parts = formatDayParts(day)
                const active = day === activeDate
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => chooseDate(day)}
                    aria-pressed={active}
                    aria-label={parts.full}
                    className={cn(
                      'flex w-16 shrink-0 flex-col items-center gap-0.5 rounded-sm border-2 py-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-secondary',
                      active
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-primary/30 text-primary hover:border-primary',
                    )}
                  >
                    <span className="text-xs font-medium uppercase tracking-wider">
                      {parts.weekday}
                    </span>
                    <span className="font-serif text-xl leading-none">
                      {parts.day}
                    </span>
                    <span className="text-xs">{parts.month}</span>
                  </button>
                )
              })
            : Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="h-[76px] w-16 shrink-0 animate-pulse rounded-sm bg-primary/10"
                />
              ))}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 text-sm font-semibold">
          {activeDate
            ? `Times on ${formatDayParts(activeDate).full}`
            : 'Choose a time'}
        </legend>
        {loadError ? (
          <p role="alert" className="text-sm text-destructive">
            Couldn&apos;t load times. Please refresh the page.
          </p>
        ) : isLoading || !data ? (
          <div className="grid grid-cols-3 gap-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-11 animate-pulse rounded-sm bg-primary/10"
              />
            ))}
          </div>
        ) : openSlots.length === 0 ? (
          <p className="text-sm leading-relaxed text-secondary-foreground/75">
            No open times left on this day. Please choose another day.
          </p>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {openSlots.map((slot) => {
              const active = slot.iso === selectedSlot
              return (
                <button
                  key={slot.iso}
                  type="button"
                  onClick={() => {
                    setSelectedSlot(slot.iso)
                    setError(null)
                  }}
                  aria-pressed={active}
                  className={cn(
                    'rounded-sm border-2 py-2.5 text-sm font-medium tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-secondary',
                    active
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-primary/30 text-primary hover:border-primary',
                  )}
                >
                  {formatSlotTime(slot.iso)}
                </button>
              )
            })}
          </div>
        )}
      </fieldset>

      {selectedSlot ? (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <p className="rounded-sm bg-primary px-4 py-3 text-sm text-primary-foreground">
            {`Selected: ${formatSlotFull(selectedSlot)} ${TIME_ZONE_LABEL}`}
          </p>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="booking-name" className="text-sm font-semibold">
              Name
            </label>
            <input
              id="booking-name"
              name="name"
              required
              maxLength={100}
              autoComplete="name"
              className={inputClass}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="booking-email" className="text-sm font-semibold">
              Email
            </label>
            <input
              id="booking-email"
              name="email"
              type="email"
              required
              maxLength={200}
              autoComplete="email"
              className={inputClass}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="booking-service" className="text-sm font-semibold">
              Service
            </label>
            <select
              id="booking-service"
              name="service"
              required
              defaultValue=""
              className={inputClass}
            >
              <option value="" disabled>
                Choose a service
              </option>
              {SERVICES.map((service) => (
                <option key={service} value={service}>
                  {service}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="booking-notes" className="text-sm font-semibold">
              Notes <span className="font-normal opacity-70">(optional)</span>
            </label>
            <textarea
              id="booking-notes"
              name="notes"
              rows={3}
              maxLength={1000}
              className={cn(inputClass, 'resize-y leading-relaxed')}
            />
          </div>
          {error ? (
            <p role="alert" className="text-sm font-medium text-destructive">
              {error}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={isPending}
            className="rounded-sm border-2 border-primary bg-primary px-4 py-3.5 text-[15px] font-medium text-primary-foreground transition-colors hover:border-secondary-foreground hover:bg-secondary-foreground disabled:opacity-60"
          >
            {isPending ? 'Booking...' : 'Confirm appointment'}
          </button>
        </form>
      ) : error ? (
        <p role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      ) : null}
    </section>
  )
}
