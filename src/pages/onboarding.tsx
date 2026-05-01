import { useState } from 'react'
import clsx from 'clsx'
import Layout from 'components/Layout'
import ConnectionPicker from 'components/ConnectionPicker'
import Avatar from 'components/Avatar'
import CodeBlock from 'components/CodeBlock'
import GuideCallout from 'components/GuideCallout'
import { useConnections } from 'hooks/useConnections'
import { useSession } from 'hooks/useSession'
import { isMockServiceId } from 'lib/mockData'
import { ONBOARDING_EXAMPLE } from 'lib/examples'

const DEPARTMENTS = [
  'Engineering',
  'Design',
  'Product',
  'Sales',
  'Marketing',
  'People',
  'Finance',
  'Operations'
]

const AGENT_CAPABILITIES = [
  {
    title: 'Create the HRIS record',
    body: 'POST /hris/employees against your chosen connector — BambooHR, Workday, …',
    icon: '🪪'
  },
  {
    title: 'Provision accounts',
    body: 'Hand off to identity providers, IT systems, and welcome flows.',
    icon: '🔑'
  },
  {
    title: 'Schedule equipment',
    body: 'Trigger laptop/peripherals fulfilment via downstream tools.',
    icon: '💻'
  },
  {
    title: 'Send a welcome email',
    body: 'Templated message with first-day info and team intros.',
    icon: '✉️'
  }
]

const mcpConfigJson = (apiKey: string, appId: string, consumerId: string) =>
  JSON.stringify(
    {
      mcpServers: {
        'apideck-employee-onboarding': {
          url: 'https://mcp.apideck.dev/mcp',
          headers: {
            'x-apideck-api-key': apiKey || '<API_KEY>',
            'x-apideck-app-id': appId || '<APP_ID>',
            'x-apideck-consumer-id': consumerId || '<CONSUMER_ID>'
          }
        }
      }
    },
    null,
    2
  )

export default function OnboardingPage() {
  const { token, session } = useSession()
  const { callableConnections } = useConnections()

  const [serviceId, setServiceId] = useState<string>()
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [title, setTitle] = useState('')
  const [department, setDepartment] = useState('Engineering')
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [created, setCreated] = useState<any | null>(null)
  const [copied, setCopied] = useState(false)

  const conn = callableConnections.find((c) => c.serviceId === serviceId)
  const allowMock = isMockServiceId(serviceId)

  const submit = async () => {
    if (!serviceId || !firstName || !lastName || !email) return
    if (!token && !allowMock) {
      setError('Live onboarding requires a Vault session. Pick a mock connector to try.')
      return
    }
    setBusy(true)
    setError(null)
    setCreated(null)
    try {
      const res = await fetch(`/api/hris/employees/onboard?jwt=${token ?? 'mock'}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          serviceId,
          firstName,
          lastName,
          email,
          title,
          department,
          startDate
        })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.message || 'Onboarding failed')
      setCreated(data.employee)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  const copyConfig = () => {
    navigator.clipboard.writeText(
      mcpConfigJson(
        '<API_KEY>',
        '<APP_ID>',
        session?.consumerId ?? '<CONSUMER_ID>'
      )
    )
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <Layout>
      <header className="mb-8 animate-fade-up">
        <div className="label-eyebrow mb-2">AI agent</div>
        <h1 className="heading-display text-4xl md:text-5xl">
          Employee onboarding{' '}
          <em className="gradient-text not-italic">via MCP</em>
        </h1>
        <p className="text-ink-600 mt-2 max-w-2xl">
          Plug the{' '}
          <a
            className="underline decoration-dotted"
            href="https://www.apideck.com/mcp-server/employee-onboarding"
            target="_blank"
            rel="noreferrer"
          >
            Apideck Employee Onboarding MCP server
          </a>{' '}
          into Claude Desktop, Cursor, or any MCP client — and let an AI agent run the
          onboarding flow against your HRIS connectors.
        </p>
      </header>

      <div className="mb-6">
        <GuideCallout
          title="Onboard & offboard employees with the HRIS API"
          body="A step-by-step Apideck guide covering the full lifecycle — listing employees, creating new hires, watching the three lifecycle fields (employmentStatus, employmentStartDate, employmentEndDate), and reacting to created/updated/terminated/deleted webhooks."
        />
      </div>

      <div className="grid lg:grid-cols-[1.2fr_1fr] gap-6">
        <section className="card p-6 space-y-5 animate-fade-up">
          <div>
            <div className="label-eyebrow mb-2">Target HRIS</div>
            <ConnectionPicker
              connections={callableConnections}
              value={serviceId}
              onChange={setServiceId}
              accent="cyan"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="First name" value={firstName} onChange={setFirstName} placeholder="Maya" />
            <Field label="Last name" value={lastName} onChange={setLastName} placeholder="Chen" />
            <Field
              label="Work email"
              value={email}
              onChange={setEmail}
              placeholder="maya@hutchinsons.co.uk"
              type="email"
            />
            <Field
              label="Job title"
              value={title}
              onChange={setTitle}
              placeholder="Software Engineer"
            />
            <div>
              <div className="label-eyebrow mb-2">Department</div>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="input"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </div>
            <Field
              label="Start date"
              value={startDate}
              onChange={setStartDate}
              type="date"
            />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={submit}
              disabled={busy || !serviceId || !firstName || !lastName || !email}
              className="btn-gradient"
            >
              {busy ? 'Onboarding…' : 'Onboard employee →'}
            </button>
            <span className="text-xs text-ink-500">
              Calls{' '}
              <code className="font-mono bg-ink-100 px-1.5 py-0.5 rounded">
                POST /hris/employees
              </code>{' '}
              on {conn?.name ?? 'the chosen connector'}
            </span>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm p-3">
              {error}
            </div>
          )}
          <CodeBlock title="Example" snippets={ONBOARDING_EXAMPLE} />

          {created && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 animate-fade-up">
              <div className="flex items-center gap-3">
                <Avatar name={created.displayName ?? `${firstName} ${lastName}`} size={40} />
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-emerald-900">
                    Welcome, {created.displayName ?? `${firstName} ${lastName}`}!
                  </div>
                  <div className="text-xs text-emerald-700 font-mono truncate">
                    id: {created.id ?? '—'} · {department} · {conn?.name}
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        <aside className="space-y-4 animate-fade-up">
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-3">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-accent-violet to-accent-fuchsia text-white flex items-center justify-center font-bold text-xs">
                MCP
              </div>
              <div className="font-semibold">Connect to an AI agent</div>
            </div>
            <p className="text-sm text-ink-600">
              Add this snippet to your{' '}
              <code className="font-mono bg-ink-100 px-1.5 py-0.5 rounded text-xs">
                claude_desktop_config.json
              </code>{' '}
              (or Cursor / any MCP-compatible client):
            </p>
            <pre className="mt-3 bg-ink-950 text-ink-50 rounded-xl p-4 text-[11px] font-mono overflow-x-auto">
{mcpConfigJson(
  '<API_KEY>',
  '<APP_ID>',
  session?.consumerId ?? '<CONSUMER_ID>'
)}
            </pre>
            <button onClick={copyConfig} className="btn-ghost mt-3 w-full justify-center">
              {copied ? '✓ Copied' : 'Copy MCP config'}
            </button>

            <div className="mt-4 rounded-lg bg-amber-50 border border-amber-200 p-3 text-[12px] text-amber-900 leading-relaxed">
              <strong>Scope:</strong> the MCP URL{' '}
              <code className="font-mono">mcp.apideck.dev/mcp</code> exposes every unified-API
              tool your <em>app</em> has enabled — not just onboarding. Scoping is done via
              the <code className="font-mono">app-id</code> /{' '}
              <code className="font-mono">consumer-id</code> headers (enabled APIs +
              connected services), <strong>not</strong> via the URL. To restrict to HRIS only,
              disable other APIs on the app, or filter tools in your MCP client.
            </div>
          </div>

          <div className="card p-6">
            <div className="label-eyebrow mb-3">What the agent can do</div>
            <ul className="space-y-3">
              {AGENT_CAPABILITIES.map((c) => (
                <li key={c.title} className="flex gap-3">
                  <span className="text-xl">{c.icon}</span>
                  <div>
                    <div className="font-medium text-ink-900 text-sm">{c.title}</div>
                    <div className="text-xs text-ink-600">{c.body}</div>
                  </div>
                </li>
              ))}
            </ul>
            <a
              href="https://www.apideck.com/mcp-server/employee-onboarding"
              target="_blank"
              rel="noreferrer"
              className="text-xs text-ink-500 hover:text-ink-900 mt-4 inline-flex items-center gap-1"
            >
              Read the docs →
            </a>
          </div>
        </aside>
      </div>
    </Layout>
  )
}

const Field = ({
  label,
  value,
  onChange,
  placeholder,
  type = 'text'
}: {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  type?: string
}) => (
  <label className="block">
    <div className="label-eyebrow mb-2">{label}</div>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="input"
    />
  </label>
)

// silence unused-import warning for clsx if needed
void clsx
