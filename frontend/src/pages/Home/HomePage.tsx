import { Link } from 'react-router-dom'

import {
  Activity,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  Flame,
  HeartPulse,
  Leaf,
  ShieldCheck,
  Sparkles,
  Target,
  Utensils,
  Wallet,
} from 'lucide-react'

import { useAuth } from '../../hooks/useAuth'
import { routePaths } from '../../routes/routePaths'
import { buttonClassName } from '../../components/ui/Button'

const FEATURES = [
  {
    icon: CalendarDays,
    title: 'Personalized meal plans',
    description:
      'Daily and weekly plans built around your goals, activity level, and food preferences.',
  },
  {
    icon: Utensils,
    title: 'Smart food diary',
    description:
      'Log your meals and track calories and nutrients without the guesswork.',
  },
  {
    icon: Wallet,
    title: 'Budget-friendly choices',
    description:
      'Recommendations that respect your budget and use locally available ingredients.',
  },
  {
    icon: Activity,
    title: 'Progress tracking',
    description:
      'Watch your weight, BMI, and nutrition trends improve over time.',
  },
  {
    icon: HeartPulse,
    title: 'Health-condition aware',
    description:
      'Plans that account for conditions like diabetes, hypertension, and more.',
  },
  {
    icon: Sparkles,
    title: 'AI-powered guidance',
    description:
      'Evidence-informed recommendations tailored to your unique health profile.',
  },
] as const

const STATS = [
  { value: '10+', label: 'Food categories' },
  { value: '9', label: 'Health conditions supported' },
  { value: '3', label: 'Steps to your first plan' },
  { value: '100%', label: 'Personalized plans' },
] as const

const STEPS = [
  {
    title: 'Create your profile',
    description: 'Add your age, body metrics, activity level and goal.',
  },
  {
    title: 'Tell us your needs',
    description: 'Pick your medical conditions, food preferences and budget.',
  },
  {
    title: 'Get your plan',
    description: 'Receive meals and daily targets you can follow.',
  },
] as const

const CONDITIONS = [
  'Diabetes',
  'Hypertension',
  'PCOD / PCOS',
  'Thyroid',
  'High cholesterol',
  'Fatty liver',
  'Kidney disease',
  'Anemia',
] as const

const PREVIEW_MEALS = [
  { meal: 'Breakfast', name: 'Oats with banana', kcal: '320 kcal' },
  { meal: 'Lunch', name: 'Dal, rice and salad', kcal: '540 kcal' },
  { meal: 'Dinner', name: 'Grilled paneer with vegetables', kcal: '410 kcal' },
] as const

const PREVIEW_MACROS = [
  { label: 'Protein', value: '68 / 110 g', percent: 62 },
  { label: 'Carbs', value: '140 / 230 g', percent: 61 },
  { label: 'Fat', value: '32 / 65 g', percent: 49 },
] as const

/**
 * Landing page.
 *
 * Hero → stats → how it works → features → health conditions → closing CTA.
 * All CTAs are auth-aware: signed-out visitors go to register/login,
 * signed-in visitors go straight to the dashboard.
 */
export function HomePage() {
  const { isAuthenticated } = useAuth()

  const primaryCta = isAuthenticated ? routePaths.dashboard : routePaths.register
  const heroCtaLabel = isAuthenticated
    ? 'Go to dashboard'
    : 'Get started — it’s free'

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60rem_40rem_at_50%_-10%,color-mix(in_oklch,var(--primary)_16%,transparent),transparent)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-24 -z-10 h-72 w-72 rounded-full bg-primary/10 blur-3xl"
        />

        <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 pb-20 pt-16 sm:px-6 sm:pb-24 sm:pt-24 lg:grid-cols-[1.1fr_.9fr] lg:px-8">
          <div className="text-center lg:text-left">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium text-primary shadow-sm">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-primary"
              />
              Evidence-informed · Personalized · Practical
            </span>

            <h1 className="mt-6 text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
              Your personal nutrition plan,{' '}
              <span className="bg-gradient-to-r from-primary to-emerald-500 bg-clip-text text-transparent">
                built for you
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg lg:mx-0">
              NutriGuide AI turns your health profile, goals, lifestyle, and
              budget into meal recommendations you can actually follow.
            </p>

            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
              <Link
                to={primaryCta}
                className={buttonClassName('primary', 'lg', 'w-full shadow-md shadow-primary/20 sm:w-auto')}
              >
                {heroCtaLabel}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
              <Link
                to={routePaths.foods}
                className={buttonClassName('outline', 'lg', 'w-full sm:w-auto')}
              >
                Explore foods
              </Link>
            </div>

            <ul className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground lg:justify-start">
              {['Free forever', 'No credit card required', 'Your data stays private'].map(
                (item) => (
                  <li key={item} className="flex items-center gap-1.5">
                    <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5 text-primary" />
                    {item}
                  </li>
                ),
              )}
            </ul>
          </div>

          {/* Plan preview */}
          <div aria-hidden="true" className="relative mx-auto w-full max-w-md pb-10 lg:mx-0">
            <div className="rounded-3xl border border-border bg-card p-5 shadow-xl shadow-primary/5 sm:p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                    <Leaf className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold">Today’s plan</p>
                    <p className="text-xs text-muted-foreground">Balanced · Budget-friendly</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                  <Flame className="h-3.5 w-3.5" />
                  1,270 kcal
                </span>
              </div>

              <div className="mt-5 space-y-2.5">
                {PREVIEW_MEALS.map((item) => (
                  <div
                    key={item.meal}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/30 px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                        {item.meal}
                      </p>
                      <p className="truncate text-sm font-medium">{item.name}</p>
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground">{item.kcal}</span>
                  </div>
                ))}
              </div>

              <div className="mt-5 space-y-3">
                {PREVIEW_MACROS.map((macro) => (
                  <div key={macro.label}>
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-foreground">{macro.label}</span>
                      <span className="text-muted-foreground">{macro.value}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${macro.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="absolute bottom-0 left-0 hidden items-center gap-2 rounded-2xl border border-border bg-card px-3.5 py-2.5 shadow-lg sm:flex">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-semibold">Condition aware</p>
                <p className="text-[11px] text-muted-foreground">Built around your health</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats band */}
      <section
        aria-label="NutriGuide AI in numbers"
        className="border-b border-border bg-muted/40"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-12 sm:px-6 lg:grid-cols-4 lg:px-8">
          {STATS.map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="text-3xl font-bold tracking-tight text-primary sm:text-4xl">
                {stat.value}
              </p>
              <p className="mt-1.5 text-sm text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section
        aria-labelledby="how-heading"
        className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold text-primary">How it works</p>
          <h2
            id="how-heading"
            className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl"
          >
            From profile to plan in minutes
          </h2>
          <p className="mt-3 text-muted-foreground">
            No complicated setup. Answer a few questions and start eating better.
          </p>
        </div>

        <ol className="mt-14 grid gap-5 sm:grid-cols-3">
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              className="relative rounded-2xl border border-border bg-card p-6 shadow-sm"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                {index + 1}
              </span>
              <h3 className="mt-4 font-semibold">{step.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* Features */}
      <section
        aria-labelledby="features-heading"
        className="border-y border-border bg-muted/30"
      >
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold text-primary">Features</p>
            <h2
              id="features-heading"
              className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl"
            >
              Everything you need to eat better
            </h2>
            <p className="mt-3 text-muted-foreground">
              One platform that understands your body, your goals, and your
              budget.
            </p>
          </div>

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <article
                key={feature.title}
                className="group rounded-2xl border border-border bg-card p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <feature.icon aria-hidden="true" className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-semibold text-foreground">
                  {feature.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Health conditions */}
      <section
        aria-labelledby="conditions-heading"
        className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8"
      >
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <HeartPulse aria-hidden="true" className="h-5 w-5" />
            </span>
            <h2
              id="conditions-heading"
              className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl"
            >
              Guidance that respects your health
            </h2>
            <p className="mt-4 max-w-lg text-muted-foreground">
              Tell us about your conditions, preferences and budget. Your plan
              and food suggestions adapt to the whole picture — not just
              calories.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to={routePaths.about}
                className={buttonClassName('outline', 'md')}
              >
                Learn how it works
              </Link>
              <Link
                to={isAuthenticated ? routePaths.mealPlan : routePaths.register}
                className={buttonClassName('ghost', 'md')}
              >
                {isAuthenticated ? 'Open my plan' : 'Build my plan'}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {CONDITIONS.map((condition) => (
              <div
                key={condition}
                className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 shadow-sm"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Target aria-hidden="true" className="h-4 w-4" />
                </span>
                <span className="text-sm font-medium">{condition}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="px-4 pb-20 sm:px-6 lg:px-8">
        <div
          aria-labelledby="cta-heading"
          className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl border border-primary/15 bg-gradient-to-br from-primary/10 via-card to-card px-6 py-14 text-center shadow-sm sm:px-12 sm:py-20"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-primary/15 blur-3xl"
          />
          <span className="relative inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <CircleDollarSign aria-hidden="true" className="h-3.5 w-3.5" />
            Free · Budget-friendly · Personalized
          </span>
          <h2
            id="cta-heading"
            className="relative mx-auto mt-5 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl"
          >
            Stop guessing. Start eating for your goals.
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl text-muted-foreground">
            Build your health profile in minutes and get your first personalized
            meal plan today.
          </p>
          <Link
            to={primaryCta}
            className={buttonClassName('primary', 'lg', 'relative mt-9 shadow-md shadow-primary/20')}
          >
            {isAuthenticated ? 'Open your dashboard' : 'Create your free account'}
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  )
}