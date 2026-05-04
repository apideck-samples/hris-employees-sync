import { useState } from 'react'
import Layout from 'components/Layout'
import ConnectionPicker from 'components/ConnectionPicker'
import EmployeesTable from 'components/EmployeesTable'
import CodeBlock from 'components/CodeBlock'
import CustomMappingsPanel from 'components/CustomMappingsPanel'
import { EMPLOYEES_LIST_EXAMPLE } from 'lib/examples'
import { useConnections } from 'hooks/useConnections'
import { useEmployees } from 'hooks/useEmployees'
import { useCustomMappings } from 'hooks/useCustomMappings'
import { useSession } from 'hooks/useSession'

export default function EmployeesPage() {
  const { token } = useSession()
  const { callableConnections } = useConnections()
  const [serviceId, setServiceId] = useState<string | undefined>()

  const { employees, isLoading, nextCursor, prevCursor, setCursor, refresh } =
    useEmployees(serviceId)
  const { mappings } = useCustomMappings(serviceId)
  const active = callableConnections.find((c) => c.serviceId === serviceId)

  // No session? Allow mock connectors only.

  return (
    <Layout>
      {!token && (
        <div className="card p-4 mb-6 flex items-center justify-between gap-4">
          <div className="text-sm text-ink-700">
            <strong>No session.</strong> Showing <span className="chip">mock</span> connectors.
            Real connectors require a Vault session.
          </div>
          <a href="/" className="btn-ghost">
            Create session
          </a>
        </div>
      )}
      <header className="mb-8 animate-fade-up">
        <div className="label-eyebrow mb-2">Browse</div>
        <h1 className="heading-display text-4xl md:text-5xl">Employees</h1>
        <p className="text-ink-600 mt-2 max-w-xl">
          Inspect employee records from any connected HRIS. Pagination uses Apideck cursors.
        </p>
      </header>

      <div className="space-y-6">
        <ConnectionPicker
          label="Pick a connection"
          connections={callableConnections}
          value={serviceId}
          onChange={(id) => {
            setServiceId(id)
            setCursor(null)
          }}
        />

        <CodeBlock title="Example" snippets={EMPLOYEES_LIST_EXAMPLE} />

        <CustomMappingsPanel serviceId={serviceId} onChange={refresh} />

        {serviceId && (
          <div className="space-y-4 animate-fade-up">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-ink-600">
                {active?.icon && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={active.icon} alt="" className="h-5 w-5 rounded" />
                )}
                Showing employees from <strong className="text-ink-900">{active?.name}</strong>
              </div>
              <div className="text-xs text-ink-500 font-mono">{employees.length} on page</div>
            </div>

            <EmployeesTable
              employees={employees}
              isLoading={isLoading}
              customMappings={mappings}
            />

            <div className="flex items-center justify-between">
              <button
                onClick={() => prevCursor && setCursor(prevCursor)}
                disabled={!prevCursor}
                className="btn-ghost disabled:opacity-30"
              >
                ← Previous
              </button>
              <button
                onClick={() => nextCursor && setCursor(nextCursor)}
                disabled={!nextCursor}
                className="btn-ghost disabled:opacity-30"
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  )
}

