import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState
} from 'react'
import camelCaseKeys from 'camelcase-keys-deep'
import { decode } from 'jsonwebtoken'
import type { Session } from 'types/session'

interface ContextProps {
  session: Session | null
  token: string | null
  isLoading: boolean
  createSession: () => Promise<void>
  setToken: (token: string | null) => void
  clearSession: () => void
}

const STORAGE_KEY = 'apideck-hris-sample-token'
// Drop a token slightly before its real expiry to avoid racing the server clock.
const EXPIRY_SKEW_MS = 30_000
const SessionContext = createContext<Partial<ContextProps>>({})

/**
 * Vault session tokens are short-lived (~1h TTL). A stale token in localStorage
 * is still a structurally valid JWT, so without this check the app treats it as
 * an active session and every real Vault call (connections, webhooks, Open Vault)
 * fails with 401. Anything without a future `exp` is treated as no session.
 */
const isTokenExpired = (jwt: string): boolean => {
  try {
    const decoded = decode(jwt)
    if (!decoded || typeof decoded !== 'object' || typeof decoded.exp !== 'number') {
      return true
    }
    return decoded.exp * 1000 <= Date.now() + EXPIRY_SKEW_MS
  } catch {
    return true
  }
}

export const SessionProvider = ({ children }: { children: ReactNode }) => {
  const [token, setTokenState] = useState<string | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const setToken = useCallback((value: string | null) => {
    if (typeof window !== 'undefined') {
      if (value) localStorage.setItem(STORAGE_KEY, value)
      else localStorage.removeItem(STORAGE_KEY)
    }
    setTokenState(value)
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') return
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return
    if (isTokenExpired(stored)) {
      // Purge the dead token so the app falls back to the no-session UX.
      localStorage.removeItem(STORAGE_KEY)
      return
    }
    setTokenState(stored)
  }, [])

  useEffect(() => {
    if (!token) {
      setSession(null)
      return
    }
    if (isTokenExpired(token)) {
      // Token lapsed while stored or in use — drop back to the no-session state.
      setToken(null)
      return
    }
    const decoded = decode(token)
    if (decoded && typeof decoded === 'object') {
      const camel = camelCaseKeys(decoded as Record<string, any>) as Session
      setSession({ ...camel, jwt: token })

      // Auto-clear the instant the token expires so we never start emitting 401s
      // mid-session — the UI cleanly reverts to "no session" instead.
      const msUntilExpiry = (decoded.exp as number) * 1000 - Date.now()
      if (Number.isFinite(msUntilExpiry)) {
        const timer = setTimeout(() => setToken(null), Math.max(0, msUntilExpiry))
        return () => clearTimeout(timer)
      }
    }
  }, [token, setToken])

  const createSession = useCallback(async () => {
    setIsLoading(true)
    try {
      const res = await fetch('/api/vault/sessions', { method: 'POST' })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.message || 'Could not create session')
      if (data.sessionToken) setToken(data.sessionToken)
    } finally {
      setIsLoading(false)
    }
  }, [setToken])

  const clearSession = useCallback(() => setToken(null), [setToken])

  return (
    <SessionContext.Provider
      value={{ session, token, isLoading, createSession, setToken, clearSession }}
    >
      {children}
    </SessionContext.Provider>
  )
}

export const useSession = () => useContext(SessionContext) as ContextProps
