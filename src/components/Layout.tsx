import Link from 'next/link'
import { useRouter } from 'next/router'
import { ReactNode, useEffect, useRef, useState } from 'react'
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
              <SessionMenu
                consumerId={session.consumerId}
                onEnd={() => clearSession()}
                onOpenVault={launchVault}
              />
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

interface SessionMenuProps {
  consumerId: string
  onEnd: () => void
  onOpenVault: () => void
}

function SessionMenu({ consumerId, onEnd, onOpenVault }: SessionMenuProps) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const ref = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(consumerId)
      setCopied(true)
      setTimeout(() => setCopied(false), 1200)
    } catch {
      /* ignore */
    }
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="inline-flex items-center gap-2 rounded-full border border-ink-200 bg-white/80 backdrop-blur pl-2.5 pr-2 py-1 text-xs font-medium text-ink-700 hover:border-accent-indigo hover:bg-white transition shadow-soft"
        title="Session menu"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse-slow" />
        <span className="hidden sm:inline font-mono text-[10px] max-w-[180px] truncate">
          {consumerId}
        </span>
        <span className="sm:hidden">Session</span>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          className={clsx('text-ink-400 transition', open && 'rotate-180')}
          aria-hidden
        >
          <path
            d="m6 9 6 6 6-6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-72 rounded-xl bg-white shadow-glow border border-ink-100 overflow-hidden z-40 animate-fade-up"
        >
          <div className="px-4 py-3 border-b border-ink-100 bg-ink-50/40">
            <div className="label-eyebrow">Active session</div>
            <div className="mt-1 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse-slow" />
              <span className="font-mono text-[11px] text-ink-800 truncate">{consumerId}</span>
            </div>
          </div>
          <ul className="py-1 text-sm">
            <MenuItem
              onClick={() => {
                setOpen(false)
                onOpenVault()
              }}
              icon={
                <path
                  d="M5 12h14m0 0-5-5m5 5-5 5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              }
              label="Open Vault"
            />
            <MenuItem
              onClick={copy}
              icon={
                <path
                  d="M9 9V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-4M5 9h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              }
              label={copied ? '✓ Copied' : 'Copy consumer ID'}
            />
          </ul>
          <div className="border-t border-ink-100 py-1">
            <MenuItem
              tone="danger"
              onClick={() => {
                setOpen(false)
                onEnd()
              }}
              icon={
                <path
                  d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4m7 14 5-5-5-5m5 5H9"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              }
              label="End session"
            />
          </div>
        </div>
      )}
    </div>
  )
}

function MenuItem({
  onClick,
  icon,
  label,
  tone = 'default'
}: {
  onClick: () => void
  icon: ReactNode
  label: string
  tone?: 'default' | 'danger'
}) {
  return (
    <li>
      <button
        type="button"
        role="menuitem"
        onClick={onClick}
        className={clsx(
          'w-full flex items-center gap-2.5 px-4 py-2 text-left transition',
          tone === 'danger'
            ? 'text-rose-700 hover:bg-rose-50'
            : 'text-ink-700 hover:bg-ink-50'
        )}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
          {icon}
        </svg>
        <span>{label}</span>
      </button>
    </li>
  )
}
