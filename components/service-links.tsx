import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'

const EMAIL = 'timotheas.financial.services@gmail.com'

function mailto(subject: string, body: string) {
  return `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

const services = [
  {
    label: 'Book an appointment',
    href: mailto(
      'Appointment Request',
      "Hi Timothea,\n\nI'd like to schedule an appointment.\n\nName:\nPhone:\nService needed:\nPreferred days/times:\n",
    ),
    primary: true,
  },
  {
    label: 'Request an intake checklist',
    href: mailto(
      'Intake Checklist Request',
      'Hi Timothea,\n\nPlease send me your intake checklist.\n\nName:\nService needed:\n',
    ),
  },
  {
    label: 'Get help organizing documents',
    href: mailto(
      'Document Organization',
      "Hi Timothea,\n\nI'd like help organizing my documents.\n\nName:\nWhat I need help with:\n",
    ),
  },
]

export function ServiceLinks() {
  return (
    <section
      aria-labelledby="get-started"
      className="flex flex-col gap-4 bg-secondary px-8 pt-7 pb-8 text-secondary-foreground"
    >
      <h2
        id="get-started"
        className="text-xs font-semibold uppercase tracking-widest text-primary"
      >
        Get started
      </h2>
      <ul className="flex flex-col gap-2.5">
        {services.map((service) => (
          <li key={service.label}>
            <a
              href={service.href}
              className={cn(
                'flex items-center justify-between gap-3 rounded-sm border-2 border-primary px-4 py-3.5 text-[15px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-secondary',
                service.primary
                  ? 'bg-primary text-primary-foreground hover:border-secondary-foreground hover:bg-secondary-foreground'
                  : 'text-primary hover:bg-primary hover:text-primary-foreground',
              )}
            >
              <span>{service.label}</span>
              <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
      <p className="text-sm leading-relaxed text-secondary-foreground/75">
        Each link opens a pre-filled email so you can send your request in one
        step.
      </p>
    </section>
  )
}
