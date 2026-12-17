import { CardHeader } from '@/components/card-header'
import { ServiceLinks } from '@/components/service-links'
import { ContactFooter } from '@/components/contact-footer'
import { BookingCalendar } from '@/components/booking-calendar'

export default function Page() {
  return (
    <div className="flex min-h-dvh items-center justify-center px-4 py-8">
      <main className="w-full max-w-xl overflow-hidden rounded-md border bg-card text-card-foreground shadow-2xl">
        <CardHeader />
        <ServiceLinks />
        <BookingCalendar />
        <ContactFooter />
      </main>
    </div>
  )
}
