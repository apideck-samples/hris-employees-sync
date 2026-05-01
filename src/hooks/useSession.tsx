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
  createSession: (consumerId?: string) => Promise<void>
  setToken: (token: string | null) => void
  clearSession: () => void
}

const STORAGE_KEY = 'apideck-hris-sample-token'
const SessionContext = createContext<Partial<ContextProps>>({})

export const SessionProvider = ({ children }: { children: ReactNode }) => {
  const [token, setTokenState] = useState<string | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const stored = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null
    if (stored) setTokenState(stored)
  }, [])

  useEffect(() => {
    if (!token) {
      setSession(null)
      return
    }
    const decoded = decode(token)
    if (decoded && typeof decoded === 'object') {
      const camel = camelCaseKeys(decoded as Record<string, any>) as Session
      setSession({ ...camel, jwt: token })
    }
  }, [token])

  const setToken = useCallback((value: string | null) => {
    if (typeof window !== 'undefined') {
      if (value) localStorage.setItem(STORAGE_KEY, value)
      else localStorage.removeItem(STORAGE_KEY)
    }
    setTokenState(value)
  }, [])

  const createSession = useCallback(
    async (consumerId?: string) => {
      setIsLoading(true)
      try {
        const url = consumerId
          ? `/api/vault/sessions?consumerId=${encodeURIComponent(consumerId)}`
          : '/api/vault/sessions'
        const res = await fetch(url, {
          method: 'POST',
          body: JSON.stringify({ settings: { sandbox_mode: true } })
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data?.message || 'Could not create session')
        if (data.sessionToken) setToken(data.sessionToken)
      } finally {
        setIsLoading(false)
      }
    },
    [setToken]
  )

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
