import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Activity, ArrowRight, Droplets, Flame, HeartPulse, Pencil, Scale, Sparkles, User as UserIcon } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'

import type { ActivityLevel, Goal, UserResponse } from '../../types/user'
import { routePaths } from '../../routes/routePaths'
import { Card } from '../../components/ui/Card'
import { buttonClassName } from '../../components/ui/Button'
import { PageState } from '../../components/ui/PageState'
import type {GoalResponse} from "../../types/goal.types.ts";
import {conditionService} from "../../services/conditionService.ts";
import type {MedicalConditionResponse} from "../../types/health.types.ts";
import {goalService} from "../../services/goalService.ts";

const ACTIVITY_LABELS: Record<ActivityLevel, string> = { SEDENTARY: 'Sedentary', LIGHT: 'Light', MODERATE: 'Moderate', ACTIVE: 'Active', VERY_ACTIVE: 'Very active' }
const LEGACY_GOAL_LABELS: Record<Goal, string> = { LOSE_WEIGHT: 'Lose weight', GAIN_WEIGHT: 'Gain weight', MAINTAIN_WEIGHT: 'Maintain weight' }
const PRIMARY_GOAL_LABELS: Record<GoalResponse['primaryGoal'], string> = { WEIGHT_LOSS: 'Lose weight', WEIGHT_GAIN: 'Gain weight', MUSCLE_GAIN: 'Build muscle', MAINTENANCE: 'Maintain weight', HEALTHY_LIFESTYLE: 'Healthy lifestyle' }

function bmiOf(user: UserResponse) { return user.weight / ((user.height / 100) ** 2) }
function bmiCategory(bmi: number) { return bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Overweight' : 'Obesity range' }
function bmrOf(user: UserResponse) { const base = 10 * user.weight + 6.25 * user.height - 5 * user.age; return user.gender === 'FEMALE' ? base - 161 : base + 5 }
const multipliers: Record<ActivityLevel, number> = { SEDENTARY: 1.2, LIGHT: 1.375, MODERATE: 1.55, ACTIVE: 1.725, VERY_ACTIVE: 1.9 }
function format(value: number) { return Math.round(value).toLocaleString() }

function Skeleton() { return <div className="mx-auto max-w-7xl animate-pulse px-4 py-10 sm:px-6 lg:px-8"><div className="h-10 w-72 rounded-xl bg-muted" /><div className="mt-3 h-5 w-96 max-w-full rounded bg-muted" /><div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 4 }).map((_,i)=><div key={i} className="h-32 rounded-2xl border border-border bg-card" />)}</div></div> }

function DashboardPage() {
  const { user, isLoading } = useAuth()
  const [conditions, setConditions] = useState<MedicalConditionResponse[]>([])
  const [goal, setGoal] = useState<GoalResponse | null>(null)

  useEffect(() => {
    console.log('[Dashboard] useEffect running, user:', user)
    if (!user) return

    Promise.allSettled([
      conditionService.getMine(),
      goalService.get(),
    ]).then(([c, g]) => {
      if (c.status === 'fulfilled') {
        console.log('[Dashboard] Conditions:', c.value)
        setConditions(c.value)
      } else {
        console.error('[Dashboard] Conditions request failed:', c.reason)
      }

      if (g.status === 'fulfilled') {
        console.log('[Dashboard] Goal:', g.value)
        setGoal(g.value)
      } else {
        console.error('[Dashboard] Goal request failed:', g.reason)
      }
    })
  }, [user])

  const stats = useMemo(() => {
    if (!user) return []
    const bmi = bmiOf(user)
    const bmr = bmrOf(user)
    const target = goal?.targetCalories ?? Math.round(bmr * multipliers[user.activityLevel])
    return [
      { icon: Scale, label: 'BMI', value: bmi.toFixed(1), caption: bmiCategory(bmi) },
      { icon: Flame, label: 'Daily target', value: `${format(target)} kcal`, caption: goal ? PRIMARY_GOAL_LABELS[goal.primaryGoal] : LEGACY_GOAL_LABELS[user.goal] },
      { icon: Activity, label: 'Activity', value: ACTIVITY_LABELS[goal?.activityLevel ?? user.activityLevel], caption: 'Used for your target' },
      { icon: Droplets, label: 'Water target', value: goal?.waterIntakeMl ? `${(goal.waterIntakeMl / 1000).toFixed(1)} L` : '—', caption: 'Daily goal' },
    ] as const
  }, [user, goal])

  if (isLoading) return <Skeleton />
  if (!user) return <PageState icon={UserIcon} title="No profile data" message="Sign in and complete your health profile to see your personalized dashboard." action={<Link to={routePaths.login} className={buttonClassName('primary','md')}>Sign in</Link>} />

  const bmi = bmiOf(user)
  const goalLabel = goal ? PRIMARY_GOAL_LABELS[goal.primaryGoal] : LEGACY_GOAL_LABELS[user.goal]

  return <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
    <section className="overflow-hidden rounded-3xl border border-primary/10 bg-gradient-to-br from-primary/10 via-card to-card p-6 shadow-sm sm:p-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl"><div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary"><Sparkles className="h-3.5 w-3.5" />Personalized nutrition dashboard</div><h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">Welcome back, {user.firstName} 👋</h1><p className="mt-2 text-muted-foreground">Your recommendations combine your body metrics, health profile, goals, food preferences and budget.</p></div><div className="flex flex-wrap gap-2"><Link to={routePaths.mealPlan} className={buttonClassName('primary','md')}>Open my plan<ArrowRight className="h-4 w-4" /></Link><Link to={routePaths.profile} className={buttonClassName('outline','md')}><Pencil className="h-4 w-4" />Update profile</Link></div>
      </div>
    </section>

    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{stats.map((stat)=><Card key={stat.label} className="group transition hover:-translate-y-0.5 hover:shadow-md"><div className="flex items-center justify-between"><p className="text-sm font-medium text-muted-foreground">{stat.label}</p><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><stat.icon className="h-5 w-5" /></span></div><p className="mt-5 text-2xl font-bold tracking-tight">{stat.value}</p><p className="mt-1 text-xs text-muted-foreground">{stat.caption}</p></Card>)}</div>

    <div className="mt-6 grid gap-6 lg:grid-cols-[1.35fr_.65fr]">
      <Card title="Health focus" description="These conditions are included when your AI meal plan is generated.">
        {conditions.length ? <div className="grid gap-3 sm:grid-cols-2">{conditions.map((condition)=><div key={condition.id} className="flex items-start gap-3 rounded-xl border border-border bg-muted/30 p-4"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary"><HeartPulse className="h-4 w-4" /></span><div><p className="font-semibold">{condition.name === 'PCOD' ? 'PCOD / PCOS' : condition.name.replaceAll('_',' ')}</p><p className="mt-1 text-xs text-muted-foreground">{condition.description ?? 'Used as a personalization constraint.'}</p></div></div>)}</div> : <div className="rounded-xl bg-muted/40 p-5"><p className="font-medium">No conditions reported</p><p className="mt-1 text-sm text-muted-foreground">If you have a diagnosed condition, add it to improve personalization.</p></div>}
        <Link to={routePaths.profile} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">Manage health profile <ArrowRight className="h-4 w-4" /></Link>
      </Card>

      <Card title="Your snapshot" description="The numbers behind your plan"><dl className="space-y-4"><div className="flex justify-between gap-4"><dt className="text-sm text-muted-foreground">BMI</dt><dd className="text-sm font-semibold">{bmi.toFixed(1)} · {bmiCategory(bmi)}</dd></div><div className="flex justify-between gap-4"><dt className="text-sm text-muted-foreground">Goal</dt><dd className="text-sm font-semibold">{goalLabel}</dd></div><div className="flex justify-between gap-4"><dt className="text-sm text-muted-foreground">Height</dt><dd className="text-sm font-semibold">{user.height} cm</dd></div><div className="flex justify-between gap-4"><dt className="text-sm text-muted-foreground">Weight</dt><dd className="text-sm font-semibold">{user.weight} kg</dd></div></dl><div className="mt-5 rounded-xl bg-primary/5 p-4"><p className="text-xs font-semibold uppercase tracking-wider text-primary">Why this matters</p><p className="mt-1 text-sm text-muted-foreground">Your meal plan is generated from these inputs instead of using a one-size-fits-all menu.</p></div></Card>
    </div>

    <div className="mt-6 grid gap-4 sm:grid-cols-3">{[[routePaths.mealPlan,'AI meal plan','Generate meals around your health profile and budget.','🍽️'],['/foods','Budget-friendly foods','Explore millets, jowar, wheat, pulses and other staples.','🌾'],[routePaths.foodDiary,'Food diary','Track what you eat and compare it with your targets.','📖']].map(([to,title,desc,icon])=><Link key={String(to)} to={String(to)} className="rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"><span className="text-2xl">{icon}</span><h2 className="mt-3 font-semibold">{title}</h2><p className="mt-1 text-sm text-muted-foreground">{desc}</p><span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">Explore <ArrowRight className="h-4 w-4" /></span></Link>)}</div>
  </div>
}

export default DashboardPage
