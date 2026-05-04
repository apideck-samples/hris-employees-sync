import clsx from 'clsx'
import type { CustomMapping, Employee } from '@apideck/unify/models/components'
import Avatar from 'components/Avatar'

const getEmail = (e: Employee) =>
  e.emails?.find((m) => m.type === 'work')?.email || e.emails?.[0]?.email

const fullName = (e: Employee) =>
  e.displayName || `${e.firstName ?? ''} ${e.lastName ?? ''}`.trim() || 'Unnamed'

const STATUS_TONE: Record<string, string> = {
  active: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  inactive: 'bg-amber-50 text-amber-700 ring-amber-200',
  terminated: 'bg-rose-50 text-rose-700 ring-rose-200'
}

const StatusChip = ({ status }: { status?: string | null }) => {
  if (!status) return <span className="text-ink-300">—</span>
  const tone = STATUS_TONE[status] ?? 'bg-ink-50 text-ink-700 ring-ink-200'
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 capitalize',
        tone
      )}
    >
      {status}
    </span>
  )
}

const formatMappingValue = (v: unknown): string => {
  if (v == null) return '—'
  if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') return String(v)
  try {
    return JSON.stringify(v)
  } catch {
    return '—'
  }
}

export default function EmployeesTable({
  employees,
  isLoading,
  customMappings = []
}: {
  employees: Employee[]
  isLoading?: boolean
  customMappings?: CustomMapping[]
}) {
  const mappedColumns = customMappings.filter((m) => !!m.value && !!m.key)
  if (isLoading) {
    return (
      <div className="card overflow-hidden">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-16 border-b border-ink-100 last:border-b-0 shimmer"
            style={{ animationDelay: `${i * 0.1}s` }}
          />
        ))}
      </div>
    )
  }
  if (!employees.length) {
    return (
      <div className="card p-10 text-center text-sm text-ink-500 border-dashed">
        No employees in this connection.
      </div>
    )
  }

  return (
    <div className="card overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left">
            <th className="label-eyebrow px-5 py-3 font-semibold">Employee</th>
            <th className="label-eyebrow px-5 py-3 font-semibold hidden md:table-cell">Title</th>
            <th className="label-eyebrow px-5 py-3 font-semibold hidden lg:table-cell">Email</th>
            <th className="label-eyebrow px-5 py-3 font-semibold hidden md:table-cell">Started</th>
            <th className="label-eyebrow px-5 py-3 font-semibold hidden lg:table-cell">Ended</th>
            <th className="label-eyebrow px-5 py-3 font-semibold">Status</th>
            {mappedColumns.map((m) => (
              <th
                key={m.id ?? m.key}
                className="label-eyebrow px-5 py-3 font-semibold hidden xl:table-cell"
                title={`Custom mapping → ${m.value}`}
              >
                {m.label || m.key}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-ink-100">
          {employees.map((e, i) => {
            const name = fullName(e)
            return (
              <tr
                key={e.id ?? i}
                className="group hover:bg-ink-50/60 transition animate-fade-up"
                style={{ animationDelay: `${i * 0.03}s` }}
              >
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <Avatar name={name} size={36} />
                    <div className="min-w-0">
                      <div className="font-semibold text-ink-900 truncate">{name}</div>
                      <div className="text-xs text-ink-500 md:hidden truncate">
                        {e.title || '—'}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-ink-700 hidden md:table-cell">
                  {e.title || '—'}
                </td>
                <td className="px-5 py-3.5 text-ink-600 hidden lg:table-cell font-mono text-xs">
                  {getEmail(e) || '—'}
                </td>
                <td className="px-5 py-3.5 text-ink-600 hidden md:table-cell">
                  {e.employmentStartDate
                    ? new Date(e.employmentStartDate).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })
                    : '—'}
                </td>
                <td className="px-5 py-3.5 text-ink-600 hidden lg:table-cell">
                  {e.employmentEndDate
                    ? new Date(e.employmentEndDate).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })
                    : '—'}
                </td>
                <td className="px-5 py-3.5">
                  <StatusChip status={e.employmentStatus as string | null | undefined} />
                </td>
                {mappedColumns.map((m) => {
                  const raw = (e.customMappings as Record<string, unknown> | null | undefined)?.[
                    m.key as string
                  ]
                  return (
                    <td
                      key={m.id ?? m.key}
                      className="px-5 py-3.5 text-ink-600 hidden xl:table-cell font-mono text-xs"
                    >
                      {formatMappingValue(raw)}
                    </td>
                  )
                })}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
