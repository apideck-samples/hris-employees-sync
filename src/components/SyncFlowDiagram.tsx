import type { Connection } from '@apideck/unify/models/components'
import clsx from 'clsx'

interface Props {
  source?: Connection
  target?: Connection
  active?: boolean
  summary?: { total: number; created: number; skipped: number; failed: number } | null
}

const Node = ({ connection, label }: { connection?: Connection; label: string }) => (
  <div className="flex flex-col items-center gap-2 w-40">
    <div className="label-eyebrow">{label}</div>
    <div
      className={clsx(
        'card-strong h-24 w-24 flex items-center justify-center relative overflow-hidden',
        connection ? 'shadow-glow' : 'border-dashed bg-white/50'
      )}
    >
      {connection?.icon ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={connection.icon} alt="" className="h-12 w-12 object-contain" />
      ) : (
        <div className="text-ink-300 text-xs">—</div>
      )}
    </div>
    <div className="text-sm font-semibold text-ink-900 text-center truncate w-full">
      {connection?.name ?? 'Not selected'}
    </div>
    <div className="font-mono text-[10px] text-ink-400 truncate w-full text-center">
      {connection?.serviceId ?? ''}
    </div>
  </div>
)

export default function SyncFlowDiagram({ source, target, active, summary }: Props) {
  return (
    <div className="card relative overflow-hidden p-8">
      <div className="absolute inset-0 dotted-bg opacity-50 pointer-events-none" />
      <div className="absolute -top-24 -left-24 h-64 w-64 rounded-full bg-accent-violet/10 blur-3xl" />
      <div className="absolute -bottom-24 -right-24 h-64 w-64 rounded-full bg-accent-cyan/10 blur-3xl" />

      <div className="relative flex items-center justify-between gap-6">
        <Node connection={source} label="Source" />

        <div className="flex-1 relative h-32 flex items-center">
          <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
            <defs>
              <linearGradient id="flow-line" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#8b5cf6" />
                <stop offset="50%" stopColor="#6366f1" />
                <stop offset="100%" stopColor="#22d3ee" />
              </linearGradient>
            </defs>
            <line
              x1="0"
              y1="50%"
              x2="100%"
              y2="50%"
              stroke="url(#flow-line)"
              strokeWidth="2"
              className={clsx(active && 'flow-dash')}
            />
          </svg>
          <div className="relative w-full flex justify-center">
            <div
              className={clsx(
                'card-strong px-4 py-2 flex items-center gap-2 text-sm',
                active && 'shadow-glow'
              )}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 12h12m0 0-4-4m4 4-4 4"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="font-medium">
                {active
                  ? 'Syncing…'
                  : summary
                  ? `${summary.created} created · ${summary.skipped} skipped · ${summary.failed} failed`
                  : 'Apideck Unified API'}
              </span>
              {active && (
                <span className="flex gap-0.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent-violet animate-pulse-slow" />
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-accent-indigo animate-pulse-slow"
                    style={{ animationDelay: '0.2s' }}
                  />
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-accent-cyan animate-pulse-slow"
                    style={{ animationDelay: '0.4s' }}
                  />
                </span>
              )}
            </div>
          </div>
        </div>

        <Node connection={target} label="Target" />
      </div>
    </div>
  )
}
