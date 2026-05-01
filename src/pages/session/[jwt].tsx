import { useEffect } from 'react'
import { useRouter } from 'next/router'
import Layout from 'components/Layout'
import { useSession } from 'hooks/useSession'

/**
 * Apply a session from a JWT in the URL.
 *
 * Triggered when the apideck.com /samples/hris page redirects users into
 * the live demo: it forwards the freshly-minted JWT as
 *   https://hris.apideck.dev/session/<jwt>
 * — we capture it, persist it via the session hook, and bounce to /.
 */
export default function SessionPage() {
  const router = useRouter()
  const { setToken } = useSession()

  useEffect(() => {
    if (!router.isReady) return
    const jwt = router.query.jwt
    if (typeof jwt === 'string' && jwt.length > 0) {
      setToken(jwt)
      router.replace('/')
    }
  }, [router, setToken])

  return (
    <Layout>
      <div className="card p-10 text-center max-w-lg mx-auto">
        <div className="heading-display text-2xl">Loading session…</div>
        <p className="text-ink-600 mt-2 text-sm">
          Hooking up your demo Vault session. This will only take a moment.
        </p>
        <div className="mt-6 inline-flex">
          <span className="h-2 w-2 rounded-full bg-accent-violet animate-pulse-slow mr-1" />
          <span
            className="h-2 w-2 rounded-full bg-accent-indigo animate-pulse-slow mr-1"
            style={{ animationDelay: '0.15s' }}
          />
          <span
            className="h-2 w-2 rounded-full bg-accent-cyan animate-pulse-slow"
            style={{ animationDelay: '0.3s' }}
          />
        </div>
      </div>
    </Layout>
  )
}
