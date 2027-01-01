import { Globe, Mail, MapPin, Phone, LifeBuoy, Clock3 } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { buttonClassName } from '../../components/ui/Button.tsx'
import { routePaths } from '../../routes/routePaths.ts'

interface ContactMethod {
  icon: LucideIcon
  label: string
  value: string
  /** When present, the whole card links out (mailto / tel / URL). */
  href?: string
}

// TODO: replace with the project's real contact details.
const CONTACT_METHODS: ReadonlyArray<ContactMethod> = [
  {
    icon: Mail,
    label: 'Email',
    value: 'hello@nutriguideai.app',
    href: 'mailto:hello@nutriguideai.app',
  },
  {
    icon: Phone,
    label: 'Phone',
    value: '+94 700 000 000',
    href: 'tel:+94700000000',
  },
  {
    icon: MapPin,
    label: 'Location',
    value: 'Colombo, Sri Lanka',
  },
  {
    icon: Globe,
    label: 'Website',
    value: 'nutriguideai.app',
    href: 'https://nutriguideai.app',
  },
]

// TODO: replace with the project's real social profiles.
const SOCIAL_LINKS = [
  { label: 'GitHub', href: 'https://github.com/your-handle' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/your-handle' },
] as const

const HELP_TOPICS = [
  'Questions about your meal plan or nutrition targets',
  'Problems with your account, sign-in or email verification',
  'Feedback on the food catalog or AI recommendations',
  'Partnership and research ideas',
] as const

/**
 * Contact page.
 *
 * Static contact channels — the backend has no messaging endpoint, so
 * cards link out via mailto/tel/URL and social profiles open
 * externally. Socials are plain text links because lucide-react no
 * longer ships brand icons.
 */
export function ContactPage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(55rem_32rem_at_50%_-15%,color-mix(in_oklch,var(--primary)_16%,transparent),transparent)]"
        />
        <div className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 sm:py-20 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium text-primary shadow-sm">
            <Mail aria-hidden="true" className="h-3.5 w-3.5" />
            Get in touch
          </span>
          <h1 className="mx-auto mt-6 max-w-2xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            We’d love to hear{' '}
            <span className="bg-gradient-to-r from-primary to-emerald-500 bg-clip-text text-transparent">
              from you
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base text-muted-foreground sm:text-lg">
            Questions, feedback, or partnership ideas — reach out through any
            channel below.
          </p>
        </div>
      </section>

      {/* Contact channels */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CONTACT_METHODS.map((method) => {
            const card = (
              <div className="group flex h-full flex-col items-center justify-center rounded-2xl border border-border bg-card p-6 text-center shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <method.icon aria-hidden="true" className="h-5 w-5" />
                </span>
                <h2 className="mt-4 font-semibold">{method.label}</h2>
                <p className="mt-1 break-all text-sm text-muted-foreground">
                  {method.value}
                </p>
              </div>
            )

            return method.href ? (
              <a
                key={method.label}
                href={method.href}
                className="rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {card}
              </a>
            ) : (
              <div key={method.label}>{card}</div>
            )
          })}
        </div>

        {/* Help panel */}
        <div className="mt-14 grid gap-6 rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8 lg:grid-cols-2">
          <div>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <LifeBuoy aria-hidden="true" className="h-5 w-5" />
            </span>
            <h2 className="mt-4 text-xl font-semibold tracking-tight">What can we help with?</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              We reply to most messages within two working days.
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-muted-foreground">
              {HELP_TOPICS.map((topic) => (
                <li key={topic} className="flex items-start gap-2.5">
                  <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  {topic}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col justify-between gap-6 rounded-2xl border border-border bg-muted/30 p-6">
            <div>
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
                <Clock3 aria-hidden="true" className="h-4 w-4" />
                Support hours
              </span>
              <p className="mt-2 text-sm text-muted-foreground">
                Monday to Friday, 9:00 – 17:00 (GMT+5:30)
              </p>
              <p className="mt-4 text-sm text-muted-foreground">
                Looking for answers now? Check your profile, goals and health
                conditions in your account.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to={routePaths.dashboard} className={buttonClassName('primary', 'md')}>
                Open dashboard
              </Link>
              <Link to={routePaths.about} className={buttonClassName('outline', 'md')}>
                Learn more
              </Link>
            </div>
          </div>
        </div>

        {/* Social links — text-only, no brand icons needed */}
        <div className="mt-14 text-center">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Follow us
          </h2>
          <div className="mt-4 flex items-center justify-center gap-6 text-sm">
            {SOCIAL_LINKS.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-sm font-medium text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {social.label}
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}