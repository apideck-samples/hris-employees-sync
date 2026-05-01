import Link from 'next/link'
import { useRouter } from 'next/router'
import { ReactNode } from 'react'
import clsx from 'clsx'
import { ApideckVault } from '@apideck/vault-js'
import Logo from 'components/Logo'
import { useSession } from 'hooks/useSession'

const NAV = [
  { href: '/', label: 'Overview' },
  { href: '/employees', label: 'Employees' },
  { href: '/sync', label: 'Sync' },
  { href: '/onboarding', label: 'Onboarding' },
  { href: '/webhooks', label: 'Webhooks' }
]

export default function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useRouter()
  const { session, token, clearSession, createSession, isLoading } = useSession()

  const launchVault = async () => {
    let jwt = token
    if (!jwt) {
      await createSession()
      jwt = (typeof window !== 'undefined'
        ? localStorage.getItem('apideck-hris-sample-token')
        : null) as string | null
    }
    if (jwt) ApideckVault.open({ token: jwt, unifiedApi: 'hris' })
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 backdrop-blur-xl bg-white/60 border-b border-white/60">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <Logo />
            <div className="leading-tight">
              <div className="text-sm font-semibold text-ink-900">HRIS Sync</div>
              <div className="text-[10px] uppercase tracking-[0.18em] text-ink-500">
                Apideck Sample
              </div>
            </div>
          </Link>
          <nav className="hidden md:flex items-center gap-1 rounded-full bg-white/80 border border-ink-100 p-1 shadow-soft">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  'px-3.5 py-1.5 text-sm rounded-full transition',
                  pathname === item.href
                    ? 'bg-ink-900 text-white shadow-soft'
                    : 'text-ink-600 hover:text-ink-900'
                )}
              >
                {item.label}
              </Link>
            ))}
            <a
              href="https://github.com/apideck-samples/hris-employees-sync"
              target="_blank"
              rel="noreferrer"
              className="ml-1 px-2.5 py-1.5 text-sm rounded-full text-ink-500 hover:text-ink-900 transition flex items-center gap-1.5"
              title="View on GitHub"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.38-3.88-1.38-.52-1.33-1.27-1.69-1.27-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.76 2.69 1.25 3.35.95.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.27-5.24-5.66 0-1.25.45-2.27 1.18-3.07-.12-.29-.51-1.46.11-3.04 0 0 .96-.31 3.16 1.17.92-.26 1.9-.39 2.88-.39s1.96.13 2.88.39c2.2-1.48 3.16-1.17 3.16-1.17.62 1.58.23 2.75.11 3.04.74.8 1.18 1.82 1.18 3.07 0 4.4-2.69 5.36-5.25 5.65.41.36.78 1.05.78 2.13v3.16c0 .31.21.67.8.55C20.21 21.39 23.5 17.08 23.5 12 23.5 5.65 18.35.5 12 .5z"/>
              </svg>
              <span className="hidden lg:inline">GitHub</span>
            </a>
          </nav>
          <div className="flex items-center gap-3">
            {session ? (
              <>
                <span className="hidden sm:inline-flex chip font-mono text-[10px]">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse-slow" />
                  {session.consumerId}
                </span>
                <button onClick={clearSession} className="btn-ghost py-1.5 px-3">
                  End session
                </button>
              </>
            ) : (
              <button
                onClick={launchVault}
                disabled={isLoading}
                className="chip hover:border-accent-indigo hover:bg-white transition group"
                title="Create a session and open Vault"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-ink-300 group-hover:bg-accent-indigo transition" />
                {isLoading ? 'Connecting…' : 'No session — open Vault →'}
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-10">{children}</main>

      <footer className="py-6 text-center text-xs text-ink-500 space-x-3">
        <span>
          Built with{' '}
          <a
            className="underline decoration-dotted"
            href="https://www.apideck.com/hris-api"
            target="_blank"
            rel="noreferrer"
          >
            Apideck HRIS
          </a>
        </span>
        <span>·</span>
        <a
          className="underline decoration-dotted hover:text-ink-900"
          href="https://developers.apideck.com/guides/onboard-and-offboard-employees-hris-api"
          target="_blank"
          rel="noreferrer"
        >
          Onboarding guide
        </a>
        <span>·</span>
        <span>MIT</span>
      </footer>
    </div>
  )
}
