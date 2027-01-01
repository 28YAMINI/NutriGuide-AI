console.log('🔥 THIS ONBOARDING PAGE FILE IS RUNNING')
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  Check,
  ChevronLeft,
  HeartPulse,
  Leaf,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'

import { useAuth } from '../../hooks/useAuth'
import { routePaths } from '../../routes/routePaths'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Alert } from '../../components/ui/Alert'

import type {
  ActivityLevel,
  Gender,
} from '../../types/user'

import type {
  MedicalConditionResponse,
} from '../../types/health.types'

import { conditionService } from '../../services/conditionService'
import { goalService } from '../../services/goalService'
import { healthService } from '../../services/healthService'
import { preferenceService } from '../../services/preferenceService'

const STEPS = [
  'About you',
  'Health',
  'Goals',
  'Food preferences',
  'Review',
] as const

const conditionMeta: Record<
  string,
  { label: string; icon: string }
> = {
  DIABETES: {
    label: 'Diabetes',
    icon: '🩺',
  },

  HYPERTENSION: {
    label: 'High BP / Hypertension',
    icon: '❤️',
  },

  PCOD: {
    label: 'PCOD / PCOS',
    icon: '🌸',
  },

  PCOS: {
    label: 'PCOS',
    icon: '🌸',
  },

  THYROID: {
    label: 'Thyroid',
    icon: '🦋',
  },

  HIGH_CHOLESTEROL: {
    label: 'High cholesterol',
    icon: '🫀',
  },

  FATTY_LIVER: {
    label: 'Fatty liver',
    icon: '🌿',
  },

  KIDNEY_DISEASE: {
    label: 'Kidney disease',
    icon: '💧',
  },

  ANEMIA: {
    label: 'Anemia',
    icon: '🩸',
  },

  NONE: {
    label: 'No known condition',
    icon: '✓',
  },
}

const activityOptions: {
  value: ActivityLevel
  label: string
  help: string
}[] = [
  {
    value: 'SEDENTARY',
    label: 'Sedentary',
    help: 'Little or no exercise',
  },
  {
    value: 'LIGHT',
    label: 'Light',
    help: '1–2 days/week',
  },
  {
    value: 'MODERATE',
    label: 'Moderate',
    help: '3–5 days/week',
  },
  {
    value: 'ACTIVE',
    label: 'Active',
    help: '6–7 days/week',
  },
  {
    value: 'VERY_ACTIVE',
    label: 'Very active',
    help: 'Intense daily exercise',
  },
]

export function OnboardingPage() {
  const { user, setUser } = useAuth()
  const navigate = useNavigate()

  const [step, setStep] = useState(0)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [
    conditions,
    setConditions,
  ] = useState<MedicalConditionResponse[]>([])

  const [
    selectedConditions,
    setSelectedConditions,
  ] = useState<number[]>([])

  const [form, setForm] = useState({
    age: user?.age ? String(user.age) : '',

    gender: (user?.gender ?? '') as Gender | '',

    height: user?.height
      ? String(user.height)
      : '',

    weight: user?.weight
      ? String(user.weight)
      : '',

    activityLevel:
      (user?.activityLevel ??
        'MODERATE') as ActivityLevel,

    primaryGoal:
      'WEIGHT_LOSS' as
        | 'WEIGHT_LOSS'
        | 'WEIGHT_GAIN'
        | 'MUSCLE_GAIN'
        | 'MAINTENANCE'
        | 'HEALTHY_LIFESTYLE',

    sleepHours: '7',

    waterIntakeMl: '2000',

    dietType:
      'VEGETARIAN' as
        | 'VEGETARIAN'
        | 'NON_VEGETARIAN'
        | 'VEGAN'
        | 'EGGETARIAN'
        | 'FLEXITARIAN',

    budgetLevel:
      'LOW' as
        | 'LOW'
        | 'MEDIUM'
        | 'HIGH',

    region: 'India',

    allergies: '',

    excludedFoods: '',
  })

  useEffect(() => {
    let cancelled = false

    const loadProfile = async () => {
      const [
        allConditionsResult,
        myConditionsResult,
        goalResult,
        preferencesResult,
      ] = await Promise.allSettled([
        conditionService.getAll(),
        conditionService.getMine(),
        goalService.get(),
        preferenceService.get(),
      ])

      if (cancelled) {
        return
      }

      if (
        allConditionsResult.status ===
        'fulfilled'
      ) {
        console.log(
          'MEDICAL CONDITIONS FROM API:',
          allConditionsResult.value,
        )

        setConditions(
          allConditionsResult.value.filter(
            (condition) =>
              condition.active !== false,
          ),
        )
      } else {
        console.error(
          'Unable to load health conditions:',
          allConditionsResult.reason,
        )
      }

      if (
        myConditionsResult.status ===
        'fulfilled'
      ) {
        setSelectedConditions(
          myConditionsResult.value.map(
            (condition) => condition.id,
          ),
        )
      } else {
        console.warn(
          'Unable to load existing health conditions:',
          myConditionsResult.reason,
        )
      }

      if (
        goalResult.status ===
        'fulfilled'
      ) {
        const goal = goalResult.value

        setForm((previous) => ({
          ...previous,

          primaryGoal:
            goal.primaryGoal ??
            previous.primaryGoal,

          activityLevel:
            goal.activityLevel ??
            previous.activityLevel,

          sleepHours:
            goal.sleepHours != null
              ? String(goal.sleepHours)
              : previous.sleepHours,

          waterIntakeMl:
            goal.waterIntakeMl != null
              ? String(goal.waterIntakeMl)
              : previous.waterIntakeMl,
        }))
      } else {
        console.warn(
          'Unable to load goal:',
          goalResult.reason,
        )
      }

      if (
        preferencesResult.status ===
        'fulfilled'
      ) {
        const preferences =
          preferencesResult.value

        setForm((previous) => ({
          ...previous,

          dietType:
            preferences.dietType ??
            previous.dietType,

          budgetLevel:
            preferences.budgetLevel ??
            previous.budgetLevel,

          region:
            preferences.region ??
            previous.region,

          allergies:
            preferences.allergies?.join(
              ', ',
            ) ?? previous.allergies,

          excludedFoods:
            preferences.excludedFoods ??
            previous.excludedFoods,
        }))
      } else {
        console.warn(
          'Unable to load preferences:',
          preferencesResult.reason,
        )
      }
    }

    void loadProfile()

    return () => {
      cancelled = true
    }
  }, [])

  const bmi = useMemo(() => {
    const heightInMeters =
      Number(form.height) / 100

    const weightKg =
      Number(form.weight)

    if (
      !heightInMeters ||
      !weightKg ||
      heightInMeters <= 0 ||
      weightKg <= 0
    ) {
      return null
    }

    return (
      weightKg /
      (heightInMeters *
        heightInMeters)
    )
  }, [form.height, form.weight])

  const bmiLabel =
    bmi == null
      ? 'Enter height and weight'
      : bmi < 18.5
        ? 'Underweight'
        : bmi < 25
          ? 'Normal range'
          : bmi < 30
            ? 'Overweight'
            : 'Obesity range'

  const update = <
    K extends keyof typeof form
  >(
    key: K,
    value: (typeof form)[K],
  ) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }))
  }

  const toggleCondition = (
    id: number,
  ) => {
    const condition =
      conditions.find(
        (item) => item.id === id,
      )

    if (!condition) {
      return
    }

    if (
      condition.name.toUpperCase() ===
      'NONE'
    ) {
      setSelectedConditions([id])
      return
    }

    setSelectedConditions(
      (current) => {
        const noneCondition =
          conditions.find(
            (item) =>
              item.name.toUpperCase() ===
              'NONE',
          )

        if (current.includes(id)) {
          return current.filter(
            (conditionId) =>
              conditionId !== id,
          )
        }

        return [
          ...current.filter(
            (conditionId) =>
              conditionId !==
              noneCondition?.id,
          ),
          id,
        ]
      },
    )
  }

  /*
   * ============================================================
   * SAVE PROFILE
   * ============================================================
   */
  const save = async () => {
    setSaving(true)
    setError(null)

    console.log('=== SAVING PROFILE ===')
    console.log(
      'Selected conditions:',
      selectedConditions,
    )
    console.log(
      'Available conditions:',
      conditions,
    )

    try {
      /*
       * --------------------------------------------------------
       * 1. Save vitals
       * --------------------------------------------------------
       */
      const updated =
        await healthService.upsertVitals({
          age: Number(form.age),
          gender:
            form.gender as Gender,
          height: Number(form.height),
          weight: Number(form.weight),
        })

      /*
       * Update local authenticated user
       * immediately after vitals are saved.
       */
      const updatedUser = (() => {
        const current = user

        if (!current) {
          return null
        }

        return {
          ...current,

          age:
            updated.age ??
            current.age,

          gender:
            (updated.gender ??
              current.gender) as Gender,

          height:
            updated.height ??
            current.height,

          weight:
            updated.weight ??
            current.weight,

          activityLevel:
            form.activityLevel,
        }
      })()

      if (updatedUser) {
        setUser(updatedUser)
      }

      /*
       * --------------------------------------------------------
       * 2. Save goals
       * --------------------------------------------------------
       */
      await goalService.upsert({
        primaryGoal:
          form.primaryGoal,

        activityLevel:
          form.activityLevel,

        sleepHours:
          Number(form.sleepHours),

        waterIntakeMl:
          Number(form.waterIntakeMl),
      })

      /*
       * --------------------------------------------------------
       * 3. Save food preferences
       * --------------------------------------------------------
       */
      await preferenceService.upsert({
        dietType:
          form.dietType,

        budgetLevel:
          form.budgetLevel,

        region:
          form.region.trim(),

        allergies:
          form.allergies
            .split(',')
            .map(
              (item) =>
                item.trim(),
            )
            .filter(Boolean),

        excludedFoods:
          form.excludedFoods.trim(),
      })

      /*
       * --------------------------------------------------------
       * 4. Save health conditions
       *
       * IMPORTANT:
       * Health-condition saving is intentionally isolated.
       *
       * If the backend returns 401/403/500 for the condition
       * endpoints, the vitals, goals and preferences have
       * already been saved successfully.
       *
       * Therefore, a condition API failure will NOT prevent
       * the user from completing onboarding.
       * --------------------------------------------------------
       */
      try {
        const existing =
          await conditionService.getMine()

        console.log(
          'Existing conditions from backend:',
          existing,
        )

        console.log(
          'Selected conditions before save:',
          selectedConditions,
        )

        /*
         * Create this BEFORE using it.
         *
         * This fixes the original error where existingIds
         * was referenced before its declaration.
         */
        const existingIds = new Set(
          existing.map(
            (condition) =>
              condition.id,
          ),
        )

        const selected = new Set(
          selectedConditions,
        )

        /*
         * Conditions that need to be removed.
         */
        const conditionsToRemove =
          existing.filter(
            (condition) =>
              !selected.has(
                condition.id,
              ),
          )

        /*
         * Conditions that need to be added.
         */
        const conditionsToAdd =
          selectedConditions.filter(
            (id) =>
              !existingIds.has(id),
          )

        console.log(
          'Conditions to remove:',
          conditionsToRemove,
        )

        console.log(
          'Conditions to add:',
          conditionsToAdd,
        )

        /*
         * Remove conditions that were previously
         * selected but are no longer selected.
         */
        await Promise.all(
          conditionsToRemove.map(
            (condition) =>
              conditionService.remove(
                condition.id,
              ),
          ),
        )

        /*
         * Add newly selected conditions.
         */
        await Promise.all(
          conditionsToAdd.map(
            (id) =>
              conditionService.add(id),
          ),
        )

        console.log(
          'Health conditions saved successfully.',
        )
      } catch (conditionError) {
        /*
         * Do NOT throw here.
         *
         * The other onboarding data has already been saved.
         * A problem with the health-condition endpoint should
         * not make the entire onboarding process fail.
         */
        console.error(
          'Unable to save health conditions:',
          conditionError,
        )
      }

      /*
       * --------------------------------------------------------
       * 5. Finish onboarding
       * --------------------------------------------------------
       */
      console.log(
        '=== PROFILE SAVED SUCCESSFULLY ===',
      )

      navigate(
        routePaths.dashboard,
      )
    } catch (saveError) {
      console.error(
        'Unable to save profile:',
        saveError,
      )

      let message =
        'We could not save your profile. Please check the details and try again.'

      if (
        saveError instanceof Error &&
        saveError.message
      ) {
        message =
          `Unable to save your profile: ${saveError.message}`
      }

      setError(message)
    } finally {
      setSaving(false)
    }
  }

  const canContinue =
    step === 0
      ? Number(form.age) >= 13 &&
        Number(form.height) >= 50 &&
        Number(form.weight) >= 20 &&
        Boolean(form.gender)
      : step === 1
        ? selectedConditions.length >
          0
        : true

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-background px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">

        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Sparkles className="h-6 w-6" />
          </div>

          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Build your nutrition profile
          </h1>

          <p className="mx-auto mt-2 max-w-2xl text-muted-foreground">
            Tell NutriGuide about your body,
            health conditions, goals and
            budget so recommendations are
            made for{' '}
            <strong className="text-foreground">
              you
            </strong>
            .
          </p>
        </div>

        <div className="mt-8 flex items-center justify-between gap-2 overflow-x-auto pb-2">
          {STEPS.map(
            (label, index) => (
              <div
                key={label}
                className="flex min-w-max items-center gap-2"
              >
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${
  index <= step
      ? 'bg-primary text-primary-foreground'
      : 'bg-muted text-muted-foreground'
}`}
                >
                  {index < step ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    index + 1
                  )}
                </div>

                <span
                  className={`hidden text-xs font-medium sm:inline ${
  index === step
      ? 'text-foreground'
      : 'text-muted-foreground'
}`}
                >
                  {label}
                </span>

                {index <
                  STEPS.length - 1 && (
                  <div
                    className={`h-px w-6 sm:w-10 ${
  index < step
      ? 'bg-primary'
      : 'bg-border'
}`}
                  />
                )}
              </div>
            ),
          )}
        </div>

        {error && (
          <div className="mt-5">
            <Alert tone="error">
              {error}
            </Alert>
          </div>
        )}

        <Card className="mt-5 overflow-hidden">
          <div className="border-b border-border/60 bg-muted/30 px-5 py-5 sm:px-7">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Step {step + 1} of{' '}
              {STEPS.length}
            </p>

            <h2 className="mt-1 text-xl font-semibold">
              {STEPS[step]}
            </h2>
          </div>

          <div className="p-5 sm:p-7">

            {step === 0 && (
              <section className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold">
                    Start with your basics
                  </h3>

                  <p className="mt-1 text-sm text-muted-foreground">
                    These details help us
                    calculate BMI and daily
                    energy needs.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {(
                    [
                      [
                        'age',
                        'Age',
                        'years',
                      ],
                      [
                        'height',
                        'Height',
                        'cm',
                      ],
                      [
                        'weight',
                        'Weight',
                        'kg',
                      ],
                    ] as const
                  ).map(
                    ([
                      key,
                      label,
                      unit,
                    ]) => (
                      <label
                        key={key}
                        className="block"
                      >
                        <span className="text-sm font-medium">
                          {label}
                        </span>

                        <div className="relative mt-2">
                          <input
                            type="number"
                            min={
                              key ===
                              'age'
                                ? 13
                                : key ===
                                    'height'
                                  ? 50
                                  : 20
                            }
                            value={
                              form[key]
                            }
                            onChange={(
                              event,
                            ) =>
                              update(
                                key,
                                event
                                  .target
                                  .value,
                              )
                            }
                            className="h-11 w-full rounded-lg border border-input bg-background px-3 pr-14 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                          />

                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                            {unit}
                          </span>
                        </div>
                      </label>
                    ),
                  )}

                  <label className="block">
                    <span className="text-sm font-medium">
                      Gender
                    </span>

                    <select
                      value={
                        form.gender
                      }
                      onChange={(
                        event,
                      ) =>
                        update(
                          'gender',
                          event
                            .target
                            .value as Gender,
                        )
                      }
                      className="mt-2 h-11 w-full rounded-lg border border-input bg-background px-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    >
                      <option value="">
                        Select
                      </option>

                      <option value="MALE">
                        Male
                      </option>

                      <option value="FEMALE">
                        Female
                      </option>

                      <option value="OTHER">
                        Other
                      </option>
                    </select>
                  </label>
                </div>

                <div className="rounded-2xl bg-primary/5 p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">
                        Your BMI
                      </p>

                      <p className="mt-1 text-3xl font-bold">
                        {bmi == null
                          ? '—'
                          : bmi.toFixed(1)}
                      </p>

                      <p className="mt-1 text-sm text-primary">
                        {bmiLabel}
                      </p>
                    </div>

                    <ShieldCheck className="h-6 w-6 text-primary" />
                  </div>

                  {bmi != null && (
                    <div className="mt-5 h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{
                          width: `${Math.min(
    Math.max(
        (bmi /
            40) *
        100,
        5,
    ),
    100,
)}%`,
                        }}
                      />
                    </div>
                  )}
                </div>
              </section>
            )}

            {step === 1 && (
              <section className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold">
                    Tell us about your
                    health
                  </h3>

                  <p className="mt-1 text-sm text-muted-foreground">
                    Select all that apply.
                    Your conditions will be
                    used to personalize meal
                    recommendations.
                  </p>
                </div>

                {conditions.length ===
                0 ? (
                  <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                    No health conditions are
                    available yet. You can
                    continue and add them later
                    from your profile.
                  </div>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {conditions.map(
                      (condition) => {
                        const selected =
                          selectedConditions.includes(
                            condition.id,
                          )

                        const key =
                          condition.name.toUpperCase()

                        const meta =
                          conditionMeta[
                            key
                          ] ?? {
                            label:
                              condition.name,
                            icon: '•',
                          }

                        return (
                          <button
                            key={
                              condition.id
                            }
                            type="button"
                            onClick={() =>
                              toggleCondition(
                                condition.id,
                              )
                            }
                            className={`rounded-2xl border p-4 text-left transition ${
  selected
      ? 'border-primary bg-primary/5 ring-2 ring-primary/15'
      : 'border-border hover:bg-muted/60'
}`}
                          >
                            <div className="flex items-start gap-3">
                              <span className="text-xl">
                                {
                                  meta.icon
                                }
                              </span>

                              <span className="min-w-0 flex-1">
                                <span className="block font-semibold">
                                  {
                                    meta.label
                                  }
                                </span>

                                <span className="mt-1 block text-xs text-muted-foreground">
                                  {condition.description ??
                                    'Used to personalize your nutrition guidance.'}
                                </span>
                              </span>

                              <span
                                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
  selected
      ? 'border-primary bg-primary text-primary-foreground'
      : 'border-border'
}`}
                              >
                                {selected && (
                                  <Check className="h-3 w-3" />
                                )}
                              </span>
                            </div>
                          </button>
                        )
                      },
                    )}
                  </div>
                )}

                <div className="rounded-xl bg-muted/50 p-4 text-sm text-muted-foreground">
                  <HeartPulse className="mr-2 inline h-4 w-4 text-primary" />
                  Nutrition guidance
                  complements—not replaces—
                  care from your doctor or
                  dietitian.
                </div>
              </section>
            )}

            {step === 2 && (
              <section className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold">
                    What are you working
                    toward?
                  </h3>

                  <p className="mt-1 text-sm text-muted-foreground">
                    We will calculate your
                    daily targets on the
                    server.
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {(
                    [
                      [
                        'WEIGHT_LOSS',
                        'Lose weight',
                      ],
                      [
                        'WEIGHT_GAIN',
                        'Gain weight',
                      ],
                      [
                        'MUSCLE_GAIN',
                        'Build muscle',
                      ],
                      [
                        'MAINTENANCE',
                        'Maintain weight',
                      ],
                      [
                        'HEALTHY_LIFESTYLE',
                        'Healthy lifestyle',
                      ],
                    ] as const
                  ).map(
                    ([
                      value,
                      label,
                    ]) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() =>
                          update(
                            'primaryGoal',
                            value,
                          )
                        }
                        className={`rounded-xl border p-4 text-left font-medium transition ${
  form.primaryGoal ===
  value
      ? 'border-primary bg-primary/5 ring-2 ring-primary/15'
      : 'border-border hover:bg-muted/60'
}`}
                      >
                        <TargetIcon />
                        {label}
                      </button>
                    ),
                  )}
                </div>

                <div>
                  <p className="text-sm font-medium">
                    Activity level
                  </p>

                  <div className="mt-3 grid gap-2 sm:grid-cols-5">
                    {activityOptions.map(
                      (option) => (
                        <button
                          key={
                            option.value
                          }
                          type="button"
                          onClick={() =>
                            update(
                              'activityLevel',
                              option.value,
                            )
                          }
                          className={`rounded-xl border p-3 text-left transition ${
  form.activityLevel ===
  option.value
      ? 'border-primary bg-primary/5'
      : 'border-border hover:bg-muted/60'
}`}
                        >
                          <Activity className="h-4 w-4 text-primary" />

                          <span className="mt-2 block text-sm font-semibold">
                            {
                              option.label
                            }
                          </span>

                          <span className="mt-1 block text-[11px] text-muted-foreground">
                            {
                              option.help
                            }
                          </span>
                        </button>
                      ),
                    )}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-sm font-medium">
                      Sleep
                      (hours/day)
                    </span>

                    <input
                      type="number"
                      min="2"
                      max="16"
                      step="0.5"
                      value={
                        form.sleepHours
                      }
                      onChange={(event) =>
                        update(
                          'sleepHours',
                          event.target
                            .value,
                        )
                      }
                      className="mt-2 h-11 w-full rounded-lg border border-input bg-background px-3"
                    />
                  </label>

                  <label className="block">
                    <span className="text-sm font-medium">
                      Water target
                      (ml/day)
                    </span>

                    <input
                      type="number"
                      min="200"
                      max="10000"
                      step="100"
                      value={
                        form.waterIntakeMl
                      }
                      onChange={(event) =>
                        update(
                          'waterIntakeMl',
                          event.target
                            .value,
                        )
                      }
                      className="mt-2 h-11 w-full rounded-lg border border-input bg-background px-3"
                    />
                  </label>
                </div>
              </section>
            )}

            {step === 3 && (
              <section className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold">
                    Make the plan practical
                  </h3>

                  <p className="mt-1 text-sm text-muted-foreground">
                    Tell us what fits your
                    kitchen, culture and
                    budget.
                  </p>
                </div>

                <div>
                  <p className="text-sm font-medium">
                    Diet type
                  </p>

                  <div className="mt-3 grid gap-2 sm:grid-cols-3">
                    {(
                      [
                        [
                          'VEGETARIAN',
                          'Vegetarian',
                        ],
                        [
                          'NON_VEGETARIAN',
                          'Non-vegetarian',
                        ],
                        [
                          'VEGAN',
                          'Vegan',
                        ],
                        [
                          'EGGETARIAN',
                          'Eggetarian',
                        ],
                        [
                          'FLEXITARIAN',
                          'Flexitarian',
                        ],
                      ] as const
                    ).map(
                      ([
                        value,
                        label,
                      ]) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() =>
                            update(
                              'dietType',
                              value,
                            )
                          }
                          className={`rounded-xl border px-4 py-3 text-sm font-medium ${
  form.dietType ===
  value
      ? 'border-primary bg-primary/5 text-primary'
      : 'border-border hover:bg-muted/60'
}`}
                        >
                          {label}
                        </button>
                      ),
                    )}
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium">
                    Food budget
                  </p>

                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    {(
                      [
                        [
                          'LOW',
                          'Budget-friendly',
                          'Millets, jowar, wheat, rice, dal & local produce',
                        ],
                        [
                          'MEDIUM',
                          'Balanced',
                          'More variety with moderate-cost options',
                        ],
                        [
                          'HIGH',
                          'Flexible',
                          'Wider range of ingredients',
                        ],
                      ] as const
                    ).map(
                      ([
                        value,
                        label,
                        help,
                      ]) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() =>
                            update(
                              'budgetLevel',
                              value,
                            )
                          }
                          className={`rounded-2xl border p-4 text-left ${
  form.budgetLevel ===
  value
      ? 'border-primary bg-primary/5 ring-2 ring-primary/15'
      : 'border-border hover:bg-muted/60'
}`}
                        >
                          <Leaf className="h-5 w-5 text-primary" />

                          <span className="mt-2 block font-semibold">
                            {
                              label
                            }
                          </span>

                          <span className="mt-1 block text-xs text-muted-foreground">
                            {
                              help
                            }
                          </span>
                        </button>
                      ),
                    )}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-sm font-medium">
                      Region
                    </span>

                    <input
                      value={
                        form.region
                      }
                      onChange={(event) =>
                        update(
                          'region',
                          event.target
                            .value,
                        )
                      }
                      placeholder="e.g. Telangana, India"
                      className="mt-2 h-11 w-full rounded-lg border border-input bg-background px-3"
                    />
                  </label>

                  <label className="block">
                    <span className="text-sm font-medium">
                      Allergies
                    </span>

                    <input
                      value={
                        form.allergies
                      }
                      onChange={(event) =>
                        update(
                          'allergies',
                          event.target
                            .value,
                        )
                      }
                      placeholder="Comma separated"
                      className="mt-2 h-11 w-full rounded-lg border border-input bg-background px-3"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="text-sm font-medium">
                    Foods you avoid
                  </span>

                  <input
                    value={
                      form.excludedFoods
                    }
                    onChange={(event) =>
                      update(
                        'excludedFoods',
                        event.target
                          .value,
                      )
                    }
                    placeholder="e.g. mushrooms, very spicy foods"
                    className="mt-2 h-11 w-full rounded-lg border border-input bg-background px-3"
                  />
                </label>
              </section>
            )}

            {step === 4 && (
              <section className="space-y-5">
                <div>
                  <h3 className="text-lg font-semibold">
                    Your profile is ready
                  </h3>

                  <p className="mt-1 text-sm text-muted-foreground">
                    Review the information
                    before NutriGuide saves
                    it.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {[
                    [
                      'BMI',
                      bmi == null
                        ? '—'
                        : `${bmi.toFixed(1)} · ${bmiLabel}`,
                    ],
                    [
                      'Goal',
                      form.primaryGoal
                        .replaceAll(
                          '_',
                          ' ',
                        )
                        .toLowerCase(),
                    ],
                    [
                      'Activity',
                      form.activityLevel
                        .replaceAll(
                          '_',
                          ' ',
                        )
                        .toLowerCase(),
                    ],
                    [
                      'Diet',
                      form.dietType
                        .replaceAll(
                          '_',
                          ' ',
                        )
                        .toLowerCase(),
                    ],
                    [
                      'Budget',
                      form.budgetLevel ===
                      'LOW'
                        ? 'Budget-friendly'
                        : form.budgetLevel,
                    ],
                    [
                      'Health conditions',
                      selectedConditions.length
                        ? `${selectedConditions.length} selected`
                        : 'None reported',
                    ],
                  ].map(
                    ([
                      label,
                      value,
                    ]) => (
                      <div
                        key={label}
                        className="rounded-xl bg-muted/40 p-4"
                      >
                        <p className="text-xs uppercase tracking-wider text-muted-foreground">
                          {label}
                        </p>

                        <p className="mt-1 font-semibold capitalize">
                          {value}
                        </p>
                      </div>
                    ),
                  )}
                </div>

                <div className="rounded-2xl border border-primary/20 bg-primary/5 p-5">
                  <p className="font-semibold">
                    What happens next?
                  </p>

                  <p className="mt-1 text-sm text-muted-foreground">
                    Your BMI, health
                    conditions, goals, diet
                    and budget will be used to
                    personalize your dashboard
                    and AI meal plans.
                  </p>
                </div>
              </section>
            )}
          </div>
        </Card>

        <div className="mt-5 flex items-center justify-between gap-3">
          <Button
            variant="outline"
            onClick={() =>
              setStep(
                (current) =>
                  Math.max(
                    0,
                    current - 1,
                  ),
              )
            }
            disabled={
              step === 0 || saving
            }
          >
            <ChevronLeft className="h-4 w-4" />
            Back
          </Button>

          {step <
          STEPS.length - 1 ? (
            <Button
              onClick={() =>
                setStep(
                  (current) =>
                    current + 1,
                )
              }
              disabled={
                !canContinue
              }
            >
              Continue
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              onClick={() =>
                void save()
              }
              isLoading={saving}
            >
              <Sparkles className="h-4 w-4" />
              Create my plan
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

function TargetIcon() {
  return (
    <span className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
      <span className="text-sm">
        🎯
      </span>
    </span>
  )
}



