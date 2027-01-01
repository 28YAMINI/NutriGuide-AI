import { useEffect, useMemo, useState } from 'react'
import {
  conditionService,
  type MedicalConditionResponse,
} from '../services/conditionService'
import { Card } from './ui/Card'
import { Button } from './ui/Button'

interface Props {
  onSaved?: () => void
}

/**
 * Lets the user pick the health conditions that shape the meal plan.
 * The backend reads these saved conditions when it builds the AI prompt.
 */
export default function HealthConditionsCard({ onSaved }: Props) {
  const [all, setAll] = useState<MedicalConditionResponse[]>([])
  const [saved, setSaved] = useState<number[]>([])
  const [selected, setSelected] = useState<number[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const [allList, mine] = await Promise.all([
          conditionService.getAll(),
          conditionService.getMine(),
        ])
        if (cancelled) return
        setAll(allList.filter((c) => c.active !== false))
        const ids = mine.map((c) => c.id)
        setSaved(ids)
        setSelected(ids)
      } catch {
        if (!cancelled) setError('Unable to load health conditions. Please refresh the page.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [])

  const noneId = useMemo(
    () => all.find((c) => c.name.toUpperCase() === 'NONE')?.id,
    [all],
  )

  const dirty =
    selected.length !== saved.length || selected.some((id) => !saved.includes(id))

  const toggle = (id: number) => {
    setMessage(null)
    setSelected((current) => {
      if (id === noneId) return current.includes(id) ? [] : [id]
      const withoutNone = current.filter((x) => x !== noneId)
      return withoutNone.includes(id)
        ? withoutNone.filter((x) => x !== id)
        : [...withoutNone, id]
    })
  }

  const save = async () => {
    setSaving(true)
    setError(null)
    setMessage(null)
    try {
      const toRemove = saved.filter((id) => !selected.includes(id))
      const toAdd = selected.filter((id) => !saved.includes(id))
      for (const id of toRemove) await conditionService.remove(id)
      for (const id of toAdd) await conditionService.add(id)
      setSaved(selected)
      setMessage('Saved. Click Generate Meal Plan to build a plan for these conditions.')
      onSaved?.()
    } catch {
      setError('Could not save your health conditions. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <Card
        title="Health conditions"
        description="Select any that apply. Your meal plan is built around them."
      >
        <div className="h-10 animate-pulse rounded-lg bg-muted" />
      </Card>
    )
  }

  return (
    <Card
      title="Health conditions"
      description="Select any that apply. Your meal plan is built around them."
    >
      {all.length === 0 && !error && (
        <p className="text-sm text-muted-foreground">
          No health conditions are available.
        </p>
      )}

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {all.map((c) => {
          const checked = selected.includes(c.id)

          return (
            <label
              key={c.id}
              className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm transition ${
                checked
                  ? 'border-primary/60 bg-primary/5'
                  : 'border-border hover:bg-muted/60'
              }`}
            >
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 accent-[var(--primary)]"
                checked={checked}
                onChange={() => toggle(c.id)}
              />

              <span>
                <span className="block font-medium">
                  {c.name.replace(/_/g, ' ')}
                </span>

                {c.description && (
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    {c.description}
                  </span>
                )}
              </span>
            </label>
          )
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button
          onClick={() => void save()}
          disabled={saving || !dirty}
          isLoading={saving}
        >
          {saving ? 'Saving…' : 'Save conditions'}
        </Button>

        {message && (
          <span role="status" className="text-sm text-muted-foreground">
            {message}
          </span>
        )}

        {error && (
          <span role="alert" className="text-sm text-destructive">
            {error}
          </span>
        )}
      </div>
    </Card>
  )
}