import { useMemo } from 'react'
import { ApideckVault } from '@apideck/vault-js'
import type { CustomMapping } from '@apideck/unify/models/components'
import { useSession } from 'hooks/useSession'
import { useCustomMappings } from 'hooks/useCustomMappings'

interface Props {
  serviceId?: string
  onChange?: () => void
}

export default function CustomMappingsPanel({ serviceId, onChange }: Props) {
  const { token } = useSession()
  const { mappings, isLoading, supported, refresh } = useCustomMappings(serviceId)

  const { mapped, unmapped } = useMemo(() => {
    const mapped: CustomMapping[] = []
    const unmapped: CustomMapping[] = []
    for (const m of mappings) (m.value ? mapped : unmapped).push(m)
    return { mapped, unmapped }
  }, [mappings])

  if (!supported || !serviceId) return null

  const configure = () => {
    if (!token) return
    ApideckVault.open({
      token,
      unifiedApi: 'hris',
      serviceId,
      initialView: 'custom-mapping' as never,
      onConnectionChange: () => {
        refresh()
        onChange?.()
      },
      onClose: () => {
        refresh()
        onChange?.()
      }
    })
  }

  return (
    <section className="card p-5 animate-fade-up">
      <header className="flex items-center justify-between gap-3 mb-4">
        <div>
          <div className="label-eyebrow mb-1">Field mappings</div>
          <h2 className="text-base font-semibold text-ink-900">Custom mappings</h2>
          <p className="text-xs text-ink-600 mt-0.5">
            Map a downstream field to a unified property. Mapped values appear under{' '}
            <code className="text-[11px]">customMappings</code> on each employee.
          </p>
        </div>
        <button onClick={configure} className="btn-ghost shrink-0" disabled={!token}>
          Configure in Vault →
        </button>
      </header>

      {isLoading ? (
        <div className="h-16 shimmer rounded-lg" />
      ) : mappings.length === 0 ? (
        <div className="text-sm text-ink-500 border border-dashed border-ink-200 rounded-lg p-4">
          This connector doesn&rsquo;t expose custom mappings.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-ink-100">
          <table className="w-full text-sm">
            <thead className="bg-ink-50/60">
              <tr className="text-left">
                <th className="label-eyebrow px-4 py-2 font-semibold">Response key</th>
                <th className="label-eyebrow px-4 py-2 font-semibold">Source field</th>
                <th className="label-eyebrow px-4 py-2 font-semibold w-28">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {[...mapped, ...unmapped].map((m) => (
                <tr key={m.id ?? m.key} className="hover:bg-ink-50/40 transition">
                  <td className="px-4 py-2.5">
                    <div className="font-medium text-ink-900">
                      {m.label || m.key}
                      {m.required && <span className="text-rose-500 ml-0.5">*</span>}
                    </div>
                    {m.key && m.label && m.label !== m.key && (
                      <div className="text-[11px] text-ink-500 font-mono">{m.key}</div>
                    )}
                  </td>
                  <td className="px-4 py-2.5 text-ink-700 font-mono text-xs">
                    {m.value ? m.value : <span className="text-ink-400">— not mapped</span>}
                  </td>
                  <td className="px-4 py-2.5">
                    {m.value ? (
                      <span className="inline-flex items-center rounded-full bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 px-2 py-0.5 text-[11px] font-semibold">
                        Mapped
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-ink-50 text-ink-600 ring-1 ring-ink-200 px-2 py-0.5 text-[11px] font-semibold">
                        Unmapped
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
