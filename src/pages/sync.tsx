import { useEffect, useMemo, useState } from 'react'
import clsx from 'clsx'
import type { Employee } from '@apideck/unify/models/components'
import Layout from 'components/Layout'
import ConnectionPicker from 'components/ConnectionPicker'
import SyncFlowDiagram from 'components/SyncFlowDiagram'
import Avatar from 'components/Avatar'
import CodeBlock from 'components/CodeBlock'
import { useConnections } from 'hooks/useConnections'
import { useSession } from 'hooks/useSession'
import { fetcher } from 'lib/fetcher'
import { isMockServiceId } from 'lib/mockData'
import { SYNC_EXAMPLES } from 'lib/examples'

type SyncMode = 'full' | 'selected' | 'department'

interface SyncResultRow {
  sourceId?: string
  name?: string
  email?: string
  department?: string
  status: 'created' | 'skipped' | 'failed'
  reason?: string
  targetId?: string
}
interface SyncResponse {
  mode: SyncMode
  summary: { total: number; created: number; skipped: number; failed: number }
  results: SyncResultRow[]
}

const SCENARIOS: {
  id: SyncMode
  title: string
  body: string
  icon: JSX.Element
}[] = [
  {
    id: 'full',
    title: 'Full import',
    body: 'Copy every employee from source to target. Existing records are skipped.',
    icon: (
      <path
        d="M4 7h16M4 12h16M4 17h16"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    )
  },
  {
    id: 'selected',
    title: 'Selected employees',
    body: 'Cherry-pick a few employees to onboard manually.',
    icon: (
      <path
        d="m4 12 5 5L20 6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    )
  },
  {
    id: 'department',
    title: 'By department',
    body: 'Sync only one team — Engineering, Sales, etc.',
    icon: (
      <path
        d="M3 7h18M6 12h12M9 17h6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    )
  }
]

const getEmail = (e: Employee) =>
  e.emails?.find((m) => m.type === 'work')?.email || e.emails?.[0]?.email
const getDept = (e: Employee): string | undefined =>
  (e as any).departmentName ?? e.department ?? undefined

export default function SyncPage() {
  const { token } = useSession()
  const { callableConnections, realCallableConnections } = useConnections()
  const [source, setSource] = useState<string>()
  const [target, setTarget] = useState<string>()
  const [mode, setMode] = useState<SyncMode>('full')
  const [limit, setLimit] = useState(25)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [department, setDepartment] = useState<string>()
  const [running, setRunning] = useState(false)
  const [result, setResult] = useState<SyncResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  const sourceConn = callableConnections.find((c) => c.serviceId === source)
  const targetConn = callableConnections.find((c) => c.serviceId === target)

  const sourceIsMock = isMockServiceId(source)
  const allMock = isMockServiceId(source) && isMockServiceId(target)

  const previewUrl =
    source && (token || sourceIsMock)
      ? `/api/hris/employees/all?jwt=${token ?? 'mock'}&serviceId=${source}&limit=50`
      : null

  const [preview, setPreview] = useState<Employee[]>([])
  useEffect(() => {
    if (!previewUrl) {
      setPreview([])
      return
    }
    let cancelled = false
    fetcher(previewUrl)
      .then((d) => {
        if (cancelled) return
        const data = (d?.getEmployeesResponse?.data ?? d?.data ?? []) as Employee[]
        setPreview(data)
      })
      .catch(() => !cancelled && setPreview([]))
    return () => {
      cancelled = true
    }
  }, [previewUrl])

  useEffect(() => {
    setSelectedIds(new Set())
    setDepartment(undefined)
  }, [source, mode])

  const departments = useMemo(() => {
    const set = new Set<string>()
    preview.forEach((e) => {
      const d = getDept(e)
      if (d) set.add(d)
    })
    return Array.from(set).sort()
  }, [preview])

  const runSync = async () => {
    if (!source || !target) return
    if (!token && !allMock) {
      setError('Live sync requires a Vault session. Pick mock connectors to try without one.')
      return
    }
    setRunning(true)
    setError(null)
    setResult(null)
    try {
      const res = await fetch(`/api/hris/employees/sync?jwt=${token ?? 'mock'}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          sourceServiceId: source,
          targetServiceId: target,
          mode,
          limit,
          employeeIds: mode === 'selected' ? Array.from(selectedIds) : undefined,
          department: mode === 'department' ? department : undefined
        })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.message || 'Sync failed')
      setResult(data)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setRunning(false)
    }
  }

  const canRun =
    !!source &&
    !!target &&
    (mode !== 'selected' || selectedIds.size > 0) &&
    (mode !== 'department' || !!department)

  if (!token && !realCallableConnections.length) {
    // still allow mock-only flow — no early return, just an info banner below
  }

  return (
    <Layout>
      <header className="mb-8 animate-fade-up">
        <div className="label-eyebrow mb-2">Transfer</div>
        <h1 className="heading-display text-4xl md:text-5xl">Sync employees</h1>
        <p className="text-ink-600 mt-2 max-w-xl">
          Choose a scenario, pick a source and target, and copy employees between HRIS
          providers. Mock connectors work without a Vault session.
        </p>
      </header>

      {!token && (
        <div className="card p-4 mb-6 flex items-center justify-between gap-4">
          <div className="text-sm text-ink-700">
            <strong>No session.</strong> You can still try the flow with the{' '}
            <span className="chip">mock</span> connectors below.
          </div>
          <a href="/" className="btn-ghost">
            Create session
          </a>
        </div>
      )}

      <div className="space-y-8">
        <SyncFlowDiagram
          source={sourceConn}
          target={targetConn}
          active={running}
          summary={result?.summary}
        />

        <div>
          <div className="label-eyebrow mb-3">Scenario</div>
          <div className="grid md:grid-cols-3 gap-3 mb-4">
            {SCENARIOS.map((s) => (
              <button
                key={s.id}
                onClick={() => setMode(s.id)}
                className={clsx(
                  'card p-4 text-left transition',
                  mode === s.id
                    ? 'ring-2 ring-ink-900 shadow-glow'
                    : 'hover:-translate-y-0.5'
                )}
              >
                <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-accent-violet to-accent-indigo text-white flex items-center justify-center shadow-soft mb-3">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    {s.icon}
                  </svg>
                </div>
                <div className="font-semibold text-ink-900">{s.title}</div>
                <div className="text-xs text-ink-600 mt-1">{s.body}</div>
              </button>
            ))}
          </div>
          <CodeBlock title={`Example · ${mode}`} snippets={SYNC_EXAMPLES[mode]} />
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          <ConnectionPicker
            label="Source"
            connections={callableConnections}
            value={source}
            onChange={setSource}
            disabledServiceId={target}
            accent="violet"
            testId="source-picker"
          />
          <ConnectionPicker
            label="Target"
            connections={callableConnections}
            value={target}
            onChange={setTarget}
            disabledServiceId={source}
            accent="cyan"
            testId="target-picker"
          />
        </div>

        {mode === 'department' && source && (
          <div className="card p-5 animate-fade-up">
            <div className="label-eyebrow mb-3">Pick a department</div>
            {departments.length === 0 ? (
              <div className="text-sm text-ink-500">Loading departments…</div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {departments.map((d) => (
                  <button
                    key={d}
                    onClick={() => setDepartment(d)}
                    className={clsx(
                      'rounded-full px-3 py-1.5 text-xs font-medium transition border',
                      department === d
                        ? 'bg-ink-900 text-white border-ink-900 shadow-soft'
                        : 'bg-white border-ink-200 text-ink-700 hover:border-ink-400'
                    )}
                  >
                    {d}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {mode === 'selected' && source && (
          <div className="card animate-fade-up">
            <div className="px-5 py-4 border-b border-ink-100 flex items-center justify-between">
              <div className="label-eyebrow">Pick employees</div>
              <div className="flex items-center gap-2 text-xs text-ink-500">
                <span className="font-mono">{selectedIds.size}</span> selected
                <button
                  className="btn-ghost py-1 px-2 text-xs"
                  onClick={() =>
                    setSelectedIds(
                      selectedIds.size === preview.length
                        ? new Set()
                        : new Set(preview.map((e) => e.id!).filter(Boolean))
                    )
                  }
                >
                  {selectedIds.size === preview.length ? 'Clear' : 'All'}
                </button>
              </div>
            </div>
            <div className="max-h-80 overflow-y-auto divide-y divide-ink-100">
              {preview.map((e) => {
                const checked = selectedIds.has(e.id ?? '')
                return (
                  <label
                    key={e.id}
                    className={clsx(
                      'flex items-center gap-3 px-5 py-3 cursor-pointer transition',
                      checked ? 'bg-ink-50' : 'hover:bg-ink-50/50'
                    )}
                  >
                    <input
                      type="checkbox"
                      className="rounded text-ink-900"
                      checked={checked}
                      onChange={(ev) => {
                        const next = new Set(selectedIds)
                        if (ev.target.checked) next.add(e.id!)
                        else next.delete(e.id!)
                        setSelectedIds(next)
                      }}
                    />
                    <Avatar name={e.displayName ?? `${e.firstName} ${e.lastName}`} size={32} />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-ink-900 truncate">
                        {e.displayName || `${e.firstName} ${e.lastName}`}
                      </div>
                      <div className="text-xs text-ink-500 truncate font-mono">
                        {getEmail(e)}
                      </div>
                    </div>
                    {getDept(e) && <span className="chip">{getDept(e)}</span>}
                  </label>
                )
              })}
            </div>
          </div>
        )}

        <div className="card p-5 flex flex-wrap items-end gap-5">
          <label>
            <div className="label-eyebrow mb-2">Limit</div>
            <input
              type="number"
              min={1}
              max={100}
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
              className="input w-28"
            />
          </label>
          <div className="text-xs text-ink-500">
            Mode: <span className="font-mono text-ink-800">{mode}</span>
            {mode === 'selected' && (
              <>
                {' · '}
                <span className="font-mono text-ink-800">{selectedIds.size}</span> selected
              </>
            )}
            {mode === 'department' && department && (
              <>
                {' · '}
                <span className="font-mono text-ink-800">{department}</span>
              </>
            )}
          </div>
          <button onClick={runSync} disabled={!canRun || running} className="btn-gradient ml-auto">
            {running ? (
              <>
                <Spinner /> Syncing…
              </>
            ) : (
              <>Run sync →</>
            )}
          </button>
        </div>

        {error && (
          <div className="card border-rose-200 bg-rose-50/80 text-rose-800 p-4 text-sm">
            {error}
          </div>
        )}

        {result && (
          <section className="space-y-5 animate-fade-up">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Stat label="Total" value={result.summary.total} accent="ink" />
              <Stat label="Created" value={result.summary.created} accent="emerald" />
              <Stat label="Skipped" value={result.summary.skipped} accent="amber" />
              <Stat label="Failed" value={result.summary.failed} accent="rose" />
            </div>

            <div className="card overflow-hidden">
              <div className="px-5 py-4 border-b border-ink-100 flex items-center justify-between">
                <div className="font-semibold text-ink-900">Per-record result</div>
                <div className="text-xs text-ink-500 font-mono">
                  mode={result.mode} · {result.results.length} record
                  {result.results.length === 1 ? '' : 's'}
                </div>
              </div>
              <div className="divide-y divide-ink-100">
                {result.results.map((row, i) => (
                  <div
                    key={`${row.sourceId}-${i}`}
                    className="px-5 py-3 flex items-center gap-4 animate-fade-up"
                    style={{ animationDelay: `${i * 0.03}s` }}
                  >
                    <Avatar name={row.name ?? '?'} size={36} />
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-ink-900 truncate">{row.name}</div>
                      <div className="text-xs text-ink-500 font-mono truncate">
                        {row.email || '—'}
                      </div>
                    </div>
                    {row.department && <span className="chip">{row.department}</span>}
                    <div className="hidden md:block max-w-xs text-xs text-ink-500 text-right truncate">
                      {row.reason || row.targetId || ''}
                    </div>
                    <StatusPill status={row.status} />
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    </Layout>
  )
}

const Spinner = () => (
  <svg className="animate-spin-slow" width="14" height="14" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.5" opacity="0.25" />
    <path
      d="M21 12a9 9 0 0 0-9-9"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
  </svg>
)

const Stat = ({
  label,
  value,
  accent
}: {
  label: string
  value: number
  accent: 'ink' | 'emerald' | 'amber' | 'rose'
}) => {
  const tone = {
    ink: 'text-ink-900',
    emerald: 'text-emerald-600',
    amber: 'text-amber-600',
    rose: 'text-rose-600'
  }[accent]
  const dot = {
    ink: 'bg-ink-900',
    emerald: 'bg-emerald-500',
    amber: 'bg-amber-500',
    rose: 'bg-rose-500'
  }[accent]
  return (
    <div className="stat-card">
      <div className="flex items-center gap-2">
        <span className={clsx('h-1.5 w-1.5 rounded-full', dot)} />
        <span className="label-eyebrow">{label}</span>
      </div>
      <div className={clsx('font-display text-4xl mt-1', tone)}>{value}</div>
    </div>
  )
}

const StatusPill = ({ status }: { status: SyncResultRow['status'] }) => {
  const cfg = {
    created: { c: 'bg-emerald-50 text-emerald-700 ring-emerald-200', label: '✓ Created' },
    skipped: { c: 'bg-amber-50 text-amber-700 ring-amber-200', label: '↪ Skipped' },
    failed: { c: 'bg-rose-50 text-rose-700 ring-rose-200', label: '✕ Failed' }
  }[status]
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1',
        cfg.c
      )}
    >
      {cfg.label}
    </span>
  )
}
