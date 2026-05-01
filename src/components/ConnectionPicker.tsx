import type { Connection } from '@apideck/unify/models/components'
import clsx from 'clsx'

interface Props {
  connections: Connection[]
  value?: string
  onChange: (serviceId: string) => void
  label?: string
  disabledServiceId?: string
  accent?: 'violet' | 'cyan'
  testId?: string
}

export default function ConnectionPicker({
  connections,
  value,
  onChange,
  label,
  disabledServiceId,
  accent = 'violet',
  testId
}: Props) {
  const accentClass =
    accent === 'cyan'
      ? 'before:from-accent-cyan before:to-accent-indigo'
      : 'before:from-accent-violet before:to-accent-fuchsia'

  if (!connections.length) {
    return (
      <div className="card p-6 text-sm text-ink-500 border-dashed">
        No HRIS providers connected yet — open Vault from the home page.
      </div>
    )
  }

  return (
    <div data-testid={testId}>
      {label && <div className="label-eyebrow mb-3">{label}</div>}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {connections.map((c) => {
          const disabled = c.serviceId === disabledServiceId
          const selected = c.serviceId === value
          return (
            <button
              key={c.id}
              type="button"
              disabled={disabled}
              onClick={() => onChange(c.serviceId!)}
              className={clsx(
                'group relative overflow-hidden rounded-2xl p-3.5 text-left transition',
                "before:absolute before:inset-0 before:bg-gradient-to-br before:opacity-0 before:transition before:content-['']",
                accentClass,
                selected
                  ? 'bg-white ring-2 ring-offset-2 ring-offset-transparent ring-ink-900 shadow-glow before:opacity-10'
                  : 'bg-white/80 border border-ink-100 hover:-translate-y-0.5 hover:shadow-soft',
                disabled && 'opacity-30 cursor-not-allowed hover:translate-y-0'
              )}
            >
              <div className="relative flex items-center gap-3">
                {c.icon ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={c.icon}
                    alt=""
                    className="h-9 w-9 rounded-lg ring-1 ring-ink-100 bg-white object-contain p-0.5"
                  />
                ) : (
                  <div className="h-9 w-9 rounded-lg bg-ink-100" />
                )}
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-ink-900 truncate">{c.name}</div>
                  <div className="text-[11px] text-ink-500 truncate font-mono">{c.serviceId}</div>
                </div>
              </div>
              {selected && (
                <div className="relative mt-3 flex items-center gap-1 text-[11px] font-semibold text-ink-900">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse-slow" />
                  Selected
                </div>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
