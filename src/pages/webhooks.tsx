import { useEffect, useState } from 'react'
import clsx from 'clsx'
import Layout from 'components/Layout'
import WebhookEventCard from 'components/WebhookEventCard'
import type { WebhookSiteRequest } from 'components/WebhookEventCard'
import CodeBlock from 'components/CodeBlock'
import GuideCallout from 'components/GuideCallout'
import { useSession } from 'hooks/useSession'
import { useWebhookEvents } from 'hooks/useWebhookEvents'
import { buildMockWebhookEvents } from 'lib/mockData'
import { WEBHOOK_EXAMPLES, POLLING_FALLBACK } from 'lib/examples'

interface SetupState {
  uuid: string
  deliveryUrl: string
  viewUrl: string
  subscriptionId?: string
  events: string[]
  preset?: string
}

const STORAGE_KEY = 'apideck-hris-sample-webhook'

const PRESETS: {
  id: string
  title: string
  body: string
  events: string[]
  accent: string
}[] = [
  {
    id: 'all',
    title: 'All HRIS events',
    body: 'Listen to every HRIS event — employees + companies, all actions.',
    events: [
      'hris.employee.created',
      'hris.employee.updated',
      'hris.employee.deleted',
      'hris.employee.terminated',
      'hris.company.created',
      'hris.company.updated',
      'hris.company.deleted'
    ],
    accent: 'from-accent-violet to-accent-indigo'
  },
  {
    id: 'onboarding',
    title: 'Onboarding only',
    body: 'New employees joining: hris.employee.created.',
    events: ['hris.employee.created'],
    accent: 'from-emerald-400 to-cyan-500'
  },
  {
    id: 'offboarding',
    title: 'Offboarding only',
    body: 'Departures and removals: terminated + deleted.',
    events: ['hris.employee.terminated', 'hris.employee.deleted'],
    accent: 'from-rose-400 to-fuchsia-500'
  },
  {
    id: 'changes',
    title: 'Profile changes',
    body: 'Updates to employee records over time.',
    events: ['hris.employee.updated'],
    accent: 'from-amber-400 to-orange-500'
  }
]

export default function WebhooksPage() {
  const { token } = useSession()
  const [setup, setSetup] = useState<SetupState | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activePreset, setActivePreset] = useState<string>('onboarding')
  const [copied, setCopied] = useState(false)
  const [mockEvents] = useState<WebhookSiteRequest[]>(() => buildMockWebhookEvents())

  useEffect(() => {
    const raw = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null
    if (raw) {
      try {
        setSetup(JSON.parse(raw))
      } catch {
        /* ignore */
      }
    }
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (setup) localStorage.setItem(STORAGE_KEY, JSON.stringify(setup))
    else localStorage.removeItem(STORAGE_KEY)
  }, [setup])

  const { events, error: pollError, lastPolledAt } = useWebhookEvents(setup?.uuid)

  const create = async () => {
    if (!token) {
      setError('Webhook subscriptions require a Vault session. Mock events are shown below.')
      return
    }
    const preset = PRESETS.find((p) => p.id === activePreset)!
    setBusy(true)
    setError(null)
    try {
      const res = await fetch(`/api/webhooks/setup?jwt=${token}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ events: preset.events, alias: `apideck-hris-${preset.id}` })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.message || 'Setup failed')
      setSetup({
        uuid: data.webhookSite.uuid,
        deliveryUrl: data.webhookSite.deliveryUrl,
        viewUrl: data.webhookSite.viewUrl,
        subscriptionId: data.subscription.id,
        events: data.subscription.events,
        preset: preset.id
      })
    } catch (e: any) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  const teardown = async () => {
    if (token && setup?.subscriptionId) {
      setBusy(true)
      try {
        await fetch(`/api/webhooks/teardown?jwt=${token}`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ subscriptionId: setup.subscriptionId })
        })
      } catch {
        /* ignore */
      } finally {
        setBusy(false)
      }
    }
    setSetup(null)
  }

  const copy = () => {
    if (!setup) return
    navigator.clipboard.writeText(setup.deliveryUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <Layout>
      <header className="mb-8 animate-fade-up">
        <div className="label-eyebrow mb-2">Listen</div>
        <h1 className="heading-display text-4xl md:text-5xl">Webhook events</h1>
        <p className="text-ink-600 mt-2 max-w-2xl">
          Spin up a public{' '}
          <a
            className="underline decoration-dotted"
            href="https://webhook.site"
            target="_blank"
            rel="noreferrer"
          >
            webhook.site
          </a>{' '}
          URL, register an Apideck webhook subscription pointing at it, and watch HRIS events
          arrive in real time.
        </p>
      </header>

      {!token && (
        <div className="card p-4 mb-6 flex items-center justify-between gap-4">
          <div className="text-sm text-ink-700">
            <strong>No session.</strong> Showing a sample event stream below. Live subscriptions
            require a Vault session.
          </div>
          <a href="/" className="btn-ghost">
            Create session
          </a>
        </div>
      )}

      {!setup && (
        <section className="space-y-6 animate-fade-up">
          <GuideCallout
            body="Apideck recommends webhooks as the primary sync strategy — subscribe to created, updated, deleted, and terminated, then watch employmentStatus, employmentStartDate, and employmentEndDate to drive your onboarding/offboarding flows."
          />
          <div>
            <div className="label-eyebrow mb-3">Pick a preset</div>
            <div className="grid md:grid-cols-2 gap-3">
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setActivePreset(p.id)}
                  className={clsx(
                    'card p-5 text-left transition group',
                    activePreset === p.id
                      ? 'ring-2 ring-ink-900 shadow-glow'
                      : 'hover:-translate-y-0.5'
                  )}
                >
                  <div
                    className={clsx(
                      'h-9 w-9 rounded-xl bg-gradient-to-br text-white flex items-center justify-center shadow-soft mb-3',
                      p.accent
                    )}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M4 4v6h6M20 20v-6h-6M4 10A8 8 0 0 1 18 6M20 14A8 8 0 0 1 6 18"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <div className="font-semibold text-ink-900">{p.title}</div>
                  <div className="text-xs text-ink-600 mt-1">{p.body}</div>
                  <div className="mt-3 flex flex-wrap gap-1">
                    {p.events.map((e) => (
                      <span key={e} className="chip font-mono text-[10px]">
                        {e}
                      </span>
                    ))}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <CodeBlock
            title={`Example · ${activePreset}`}
            snippets={WEBHOOK_EXAMPLES[activePreset as keyof typeof WEBHOOK_EXAMPLES]}
          />

          <details className="card p-4 group">
            <summary className="cursor-pointer text-sm font-semibold text-ink-800 list-none flex items-center gap-2">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                className="text-ink-500 transition group-open:rotate-90"
              >
                <path
                  d="m9 6 6 6-6 6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              No webhooks? Use the polling fallback
              <span className="chip ml-auto text-[10px]">from the guide</span>
            </summary>
            <div className="mt-3">
              <CodeBlock title="Polling fallback" snippets={POLLING_FALLBACK} />
            </div>
          </details>

          <div className="flex items-center gap-3">
            <button
              onClick={create}
              disabled={busy || !token}
              className="btn-gradient"
              title={!token ? 'Create a session first' : undefined}
            >
              {busy ? 'Setting up…' : 'Create subscription →'}
            </button>
            <span className="text-xs text-ink-500">
              {token
                ? 'Creates a webhook.site URL + an Apideck subscription'
                : 'Open Vault from the header pill to enable live subscriptions'}
            </span>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm p-3">
              {error}
            </div>
          )}
        </section>
      )}

      {setup && (
        <section className="space-y-6">
          <div className="card p-6 relative overflow-hidden animate-fade-up">
            <div className="absolute -top-20 -right-20 h-56 w-56 rounded-full bg-accent-cyan/15 blur-3xl pointer-events-none" />
            <div className="relative grid md:grid-cols-[1fr_auto] gap-4 items-end">
              <div className="space-y-3 min-w-0">
                <div className="flex items-center gap-2">
                  <div className="label-eyebrow">Delivery URL</div>
                  <span className="chip">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse-slow" />
                    Live
                  </span>
                  {setup.preset && <span className="chip">preset: {setup.preset}</span>}
                </div>
                <div className="flex items-center gap-2">
                  <code className="flex-1 truncate font-mono text-sm bg-ink-950 text-ink-50 rounded-lg px-3 py-2">
                    {setup.deliveryUrl}
                  </code>
                  <button onClick={copy} className="btn-ghost py-2 px-3 shrink-0">
                    {copied ? '✓ Copied' : 'Copy'}
                  </button>
                  <a
                    href={setup.viewUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-ghost py-2 px-3 shrink-0"
                  >
                    Open ↗
                  </a>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {setup.events.map((e) => (
                    <span key={e} className="chip font-mono">
                      {e}
                    </span>
                  ))}
                </div>
              </div>
              <button onClick={teardown} disabled={busy} className="btn-ghost">
                {busy ? 'Removing…' : 'Tear down'}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <h2 className="heading-display text-2xl">Live event stream</h2>
            <div className="flex items-center gap-2 text-xs text-ink-500">
              <span className="h-1.5 w-1.5 rounded-full bg-accent-indigo animate-pulse-slow" />
              Polling every 3s
              {lastPolledAt && (
                <span className="font-mono">· {lastPolledAt.toLocaleTimeString()}</span>
              )}
            </div>
          </div>

          {pollError && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm p-3">
              {pollError}
            </div>
          )}

          {!events.length ? (
            <div className="card border-dashed p-10 text-center">
              <div className="heading-display text-xl">Waiting for events…</div>
              <p className="text-ink-600 text-sm mt-2 max-w-md mx-auto">
                Trigger a change in a connected HRIS (or POST anything to the delivery URL above)
                and it will appear here.
              </p>
              <code className="font-mono text-xs text-ink-500 mt-4 inline-block">
                curl -X POST {setup.deliveryUrl} -d &apos;{`{"hello":"world"}`}&apos;
              </code>
            </div>
          ) : (
            <div className="space-y-2.5">
              {events.map((req) => (
                <WebhookEventCard key={req.uuid} request={req} />
              ))}
            </div>
          )}
        </section>
      )}

      {!setup && !token && (
        <section className="space-y-4 animate-fade-up mt-8">
          <div className="flex items-center justify-between">
            <h2 className="heading-display text-2xl">Sample event stream</h2>
            <span className="chip">mock</span>
          </div>
          <div className="space-y-2.5">
            {mockEvents.map((req) => (
              <WebhookEventCard key={req.uuid} request={req} />
            ))}
          </div>
        </section>
      )}
    </Layout>
  )
}
