import { Link } from 'react-router-dom'

import { Compass, Home, Utensils } from 'lucide-react'
import { buttonClassName } from '../../components/ui/Button.tsx'
import { routePaths } from '../../routes/routePaths.ts'

/**
 * 404 page.
 *
 * Shown for unknown routes. Offers a clear way back home and into
 * the food catalog so the user never hits a dead end.
 */
export function NotFoundPage() {
  return (
    <main className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden px-6 py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(45rem_28rem_at_50%_0%,color-mix(in_oklch,var(--primary)_14%,transparent),transparent)]"
      />
      <div className="mx-auto max-w-md text-center">
        <p className="text-7xl font-bold tracking-tight text-primary/20 sm:text-8xl" aria-hidden="true">
          404
        </p>

        <span className="mx-auto -mt-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-card text-primary shadow-sm">
          <Compass aria-hidden="true" className="h-7 w-7" />
        </span>

        <h1 className="mt-6 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Page not found
        </h1>

        <p className="mt-3 text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            to={routePaths.home}
            className={buttonClassName('primary', 'md', 'w-full sm:w-auto')}
          >
            <Home aria-hidden="true" className="h-4 w-4" />
            Back to home
          </Link>
          <Link
            to={routePaths.foods}
            className={buttonClassName('outline', 'md', 'w-full sm:w-auto')}
          >
            <Utensils aria-hidden="true" className="h-4 w-4" />
            Browse foods
          </Link>
        </div>
      </div>
    </main>
  )
}