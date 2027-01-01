import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { BarChart3, BookOpen, CalendarDays, ChevronDown, Leaf, LogOut, Menu, Moon, Settings, Shield, Sun, UserRound, X } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useTheme } from '../../hooks/useTheme'
import { routePaths } from '../../routes/routePaths'

const publicLinks = [
  { to: routePaths.home, label: 'Home' },
  { to: routePaths.foods, label: 'Foods' },
  { to: routePaths.about, label: 'About' },
  { to: routePaths.contact, label: 'Contact' },
]
const appLinks = [
  { to: routePaths.dashboard, label: 'Dashboard', icon: Leaf },
  { to: routePaths.mealPlan, label: 'My Plan', icon: CalendarDays },
  { to: routePaths.foodDiary, label: 'Diary', icon: BookOpen },
  { to: routePaths.progress, label: 'Progress', icon: BarChart3 },
]

export function Navbar() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  const close = () => { setOpen(false); setProfileOpen(false) }
  const handleLogout = () => { logout(); close(); navigate(routePaths.login) }

  useEffect(() => { close() }, [location.pathname])

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8" aria-label="Primary navigation">
        <Link to={routePaths.home} onClick={close} className="flex shrink-0 items-center gap-2.5 font-bold tracking-tight">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <Leaf className="h-5 w-5" />
          </span>
          <span className="hidden sm:inline">NutriGuide <span className="text-primary">AI</span></span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {!isAuthenticated && publicLinks.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === routePaths.home} className={linkClass}>{link.label}</NavLink>
          ))}
          {isAuthenticated && appLinks.map((link) => (
            <NavLink key={link.to} to={link.to} className={linkClass}>
              <span className="flex items-center gap-2"><link.icon className="h-4 w-4" />{link.label}</span>
            </NavLink>
          ))}
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {isAuthenticated ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((v) => !v)}
                aria-expanded={profileOpen}
                className="flex items-center gap-2 rounded-xl border border-border bg-card px-2.5 py-1.5 transition hover:bg-muted"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary"><UserRound className="h-4 w-4" /></span>
                <span className="max-w-28 truncate text-sm font-medium">{user?.firstName ?? 'Profile'}</span>
                <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
              </button>
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-xl border border-border bg-card p-1.5 shadow-lg">
                  <p className="truncate px-3 pb-1.5 pt-1 text-xs text-muted-foreground">{user?.email}</p>
                  <Link onClick={close} to={routePaths.profile} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted"><Settings className="h-4 w-4" />Health profile</Link>
                  {isAdmin && <Link onClick={close} to={routePaths.admin} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted"><Shield className="h-4 w-4" />Admin</Link>}
                  <button onClick={handleLogout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-destructive hover:bg-destructive/10"><LogOut className="h-4 w-4" />Logout</button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to={routePaths.login} className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground">Sign in</Link>
              <Link to={routePaths.register} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90">Get started</Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-border md:hidden"
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-border bg-background md:hidden">
          <div className="mx-auto max-w-7xl space-y-1 px-4 py-3 sm:px-6">
            {(!isAuthenticated ? publicLinks : appLinks).map((link) => (
              <NavLink key={link.to} to={link.to} onClick={close} end={link.to === routePaths.home} className={linkClass}>
                {'icon' in link ? <span className="flex items-center gap-2"><link.icon className="h-4 w-4" />{link.label}</span> : link.label}
              </NavLink>
            ))}
            {isAuthenticated && (
              <>
                <Link to={routePaths.profile} onClick={close} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted">
                  <Settings className="h-4 w-4" />Health profile
                </Link>
                {isAdmin && (
                  <Link to={routePaths.admin} onClick={close} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted">
                    <Shield className="h-4 w-4" />Admin
                  </Link>
                )}
              </>
            )}
            <div className="mt-2 flex items-center gap-2 border-t border-border pt-3">
              <button
                type="button"
                onClick={toggleTheme}
                className="flex h-10 items-center justify-center gap-2 rounded-lg border border-border px-3 text-sm text-muted-foreground"
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
              {isAuthenticated ? (
                <button onClick={handleLogout} className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-destructive px-3 py-2 text-sm font-medium text-destructive-foreground">
                  <LogOut className="h-4 w-4" />Logout
                </button>
              ) : (
                <>
                  <Link to={routePaths.login} onClick={close} className="flex-1 rounded-lg border border-border px-3 py-2 text-center text-sm">Sign in</Link>
                  <Link to={routePaths.register} onClick={close} className="flex-1 rounded-lg bg-primary px-3 py-2 text-center text-sm font-semibold text-primary-foreground">Get started</Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}