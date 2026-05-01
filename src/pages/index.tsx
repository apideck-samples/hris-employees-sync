import { useEffect, useState } from 'react'
import { ApideckVault } from '@apideck/vault-js'
import Layout from 'components/Layout'
import Avatar from 'components/Avatar'
import { useSession } from 'hooks/useSession'
import { useConnections } from 'hooks/useConnections'

const FEATURES = [
  {
    title: 'One Vault, every HRIS',
    body: 'Drop in BambooHR, HiBob, Workday, Personio, Sage, Gusto and 30+ more.',
    icon: (
      <path
        d="M4 7h16M4 12h16M4 17h10"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    )
  },
  {
    title: 'Unified employee model',
    body: 'Stop normalising every vendor. One canonical Employee shape.',
    icon: (
      <path
        d="M12 12a4 4 0 100-8 4 4 0 000 8Zm-7 8a7 7 0 0114 0"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    )
  },
  {
    title: 'Idempotent sync',
    body: 'Match by work email, skip duplicates, surface failures per-row.',
    icon: (
      <path
        d="M4 12a8 8 0 1115.3 3.3M20 4v6h-6M20 12a8 8 0 01-15.3-3.3M4 20v-6h6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    )
  }
]

export default function HomePage() {
  const { session, token, isLoading, createSession } = useSession()
  const { callableConnections, refresh } = useConnections()
  const [consumerId, setConsumerId] = useState('')

  useEffect(() => {
    if (session?.consumerId && !consumerId) setConsumerId(session.consumerId)
  }, [session, consumerId])

  const openVault = () => {
    if (!token) return
    ApideckVault.open({
      token,
      onConnectionChange: () => refresh(),
      onClose: () => refresh()
    })
  }

  return (
    <Layout>
      <section className="relative">
        <div className="absolute inset-x-0 -top-10 h-72 bg-mesh-light blur-2xl pointer-events-none" />

        <div className="relative animate-fade-up">
          <div className="chip mb-5">
            <span className="h-1.5 w-1.5 rounded-full bg-accent-violet animate-pulse-slow" />
            Open-source sample · Apideck HRIS
          </div>
          <h1 className="heading-display text-5xl md:text-6xl lg:text-7xl leading-[1.05] max-w-4xl">
            Sync employees across <em className="gradient-text not-italic">any HRIS</em>{' '}
            with one unified API.
          </h1>
          <p className="mt-5 text-lg text-ink-600 max-w-2xl">
            A minimal, beautiful Next.js sample that connects two HRIS providers through
            Apideck Vault and copies employees from a source connector into a target — with a
            live, animated flow you can actually watch.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {!token ? (
              <>
                <input
                  value={consumerId}
                  onChange={(e) => setConsumerId(e.target.value)}
                  placeholder="consumer-id (optional)"
                  className="input max-w-xs"
                />
                <button
                  onClick={() => createSession(consumerId || undefined)}
                  disabled={isLoading}
                  className="btn-gradient"
                >
                  {isLoading ? 'Creating session…' : 'Create Vault session'}
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M5 12h14m0 0-5-5m5 5-5 5"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </>
            ) : (
              <>
                <button onClick={openVault} className="btn-gradient">
                  Open Apideck Vault
                </button>
                <a href="/sync" className="btn-ghost">
                  Try a sync →
                </a>
              </>
            )}
            <a
              href="https://www.apideck.com/unified-apis/hris"
              target="_blank"
              rel="noreferrer"
              className="text-sm text-ink-600 hover:text-ink-900 underline decoration-dotted underline-offset-4 ml-1"
            >
              Read the docs
            </a>
          </div>
        </div>

        <HeroVisual connectionCount={callableConnections.length} hasSession={!!token} />
      </section>

      <section className="mt-24 grid md:grid-cols-3 gap-4">
        {FEATURES.map((f, i) => (
          <div
            key={f.title}
            className="card p-6 animate-fade-up"
            style={{ animationDelay: `${i * 0.08}s` }}
          >
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-accent-violet to-accent-indigo text-white flex items-center justify-center shadow-soft mb-4">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                {f.icon}
              </svg>
            </div>
            <h3 className="font-semibold text-ink-900">{f.title}</h3>
            <p className="text-sm text-ink-600 mt-1.5">{f.body}</p>
          </div>
        ))}
      </section>

      <section className="mt-16 card p-8 relative overflow-hidden">
        <div className="absolute inset-0 dotted-bg opacity-40 pointer-events-none" />
        <div className="relative grid md:grid-cols-3 gap-6 items-center">
          <div className="md:col-span-2">
            <div className="label-eyebrow mb-2">How it works</div>
            <h2 className="heading-display text-3xl md:text-4xl leading-tight">
              Three small steps. One unified API.
            </h2>
          </div>
          <ol className="md:col-span-3 grid md:grid-cols-3 gap-4 mt-2">
            {[
              {
                n: '01',
                t: 'Create a session',
                d: 'A Vault session is scoped to your end-user’s consumer ID.'
              },
              {
                n: '02',
                t: 'Connect two HRIS',
                d: 'Open the Vault modal and connect a source + target.'
              },
              {
                n: '03',
                t: 'Run the sync',
                d: 'Watch the animated flow as employees move source → target.'
              }
            ].map((s) => (
              <div key={s.n} className="card-strong p-5">
                <div className="font-mono text-xs text-accent-indigo">{s.n}</div>
                <div className="font-semibold text-ink-900 mt-1">{s.t}</div>
                <div className="text-sm text-ink-600 mt-1">{s.d}</div>
              </div>
            ))}
          </ol>
        </div>
      </section>
    </Layout>
  )
}

const SAMPLE_NAMES = ['Aarav Patel', 'Maya Chen', 'Liam OBrien', 'Sofia Garcia', 'Noah Kim']

function HeroVisual({
  connectionCount,
  hasSession
}: {
  connectionCount: number
  hasSession: boolean
}) {
  return (
    <div className="relative mt-14 animate-fade-up" style={{ animationDelay: '0.15s' }}>
      <div className="card relative overflow-hidden p-6 md:p-8">
        <div className="absolute -top-32 -left-32 h-72 w-72 rounded-full bg-accent-violet/15 blur-3xl" />
        <div className="absolute -top-20 -right-20 h-72 w-72 rounded-full bg-accent-cyan/15 blur-3xl" />
        <div className="absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-accent-fuchsia/10 blur-3xl" />

        <div className="relative grid md:grid-cols-[1fr_auto_1fr] gap-6 items-center">
          <FauxConnector
            name="BambooHR"
            color="from-emerald-400 to-teal-500"
            badge="Source · Hutchinsons"
            sample
          />

          <div className="flex flex-col items-center gap-3">
            <svg width="120" height="60" viewBox="0 0 120 60" className="hidden md:block">
              <defs>
                <linearGradient id="hero-flow" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#8b5cf6" />
                  <stop offset="100%" stopColor="#22d3ee" />
                </linearGradient>
              </defs>
              <path
                d="M5 30 Q 60 0 115 30"
                fill="none"
                stroke="url(#hero-flow)"
                strokeWidth="2"
                className="flow-dash"
              />
              <path
                d="M5 30 Q 60 60 115 30"
                fill="none"
                stroke="url(#hero-flow)"
                strokeWidth="2"
                className="flow-dash"
                style={{ animationDelay: '0.7s' }}
              />
            </svg>
            <div className="card-strong px-3 py-1.5 text-xs font-semibold text-ink-900 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-accent-indigo animate-pulse-slow" />
              {hasSession
                ? `${connectionCount} HRIS connection${connectionCount === 1 ? '' : 's'}`
                : 'Apideck Unified API'}
            </div>
            <svg width="120" height="60" viewBox="0 0 120 60" className="md:hidden rotate-90">
              <path d="M5 30 Q 60 0 115 30" fill="none" stroke="#8b5cf6" strokeWidth="2" />
            </svg>
          </div>

          <FauxConnector
            name="Workday"
            color="from-indigo-400 to-violet-500"
            badge="Target · Hutchinsons"
          />
        </div>
      </div>
    </div>
  )
}

function FauxConnector({
  name,
  color,
  badge,
  sample
}: {
  name: string
  color: string
  badge: string
  sample?: boolean
}) {
  return (
    <div className="card-strong p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div
            className={`h-10 w-10 rounded-xl bg-gradient-to-br ${color} shadow-soft text-white flex items-center justify-center font-bold`}
          >
            {name[0]}
          </div>
          <div>
            <div className="font-semibold text-ink-900">{name}</div>
            <div className="text-[11px] text-ink-500">hris connector</div>
          </div>
        </div>
        <span className="chip">{badge}</span>
      </div>
      <div className="space-y-2">
        {SAMPLE_NAMES.map((n, i) => (
          <div
            key={n}
            className="flex items-center gap-3 rounded-xl border border-ink-100 bg-white/60 px-3 py-2"
            style={sample ? { animationDelay: `${i * 0.1}s` } : {}}
          >
            <Avatar name={n} size={28} />
            <div className="text-sm text-ink-800 truncate">{n}</div>
            {sample && i < 3 && (
              <span className="ml-auto h-1.5 w-1.5 rounded-full bg-accent-indigo animate-pulse-slow" />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
