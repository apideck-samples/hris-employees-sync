import type { Connection } from '@apideck/unify/models/components'
import useSWR from 'swr'
import { fetcher } from 'lib/fetcher'
import { useSession } from 'hooks/useSession'
import { MOCK_CONNECTIONS } from 'lib/mockData'

export const useConnections = (options: { includeMock?: boolean } = {}) => {
  const { token } = useSession()
  const url = token ? `/api/vault/connections?jwt=${token}` : null
  const { data, error, mutate } = useSWR(url, fetcher)

  const connections = (data?.getConnectionsResponse?.data ?? data?.data) as
    | Connection[]
    | undefined

  const realCallable = connections?.filter((c) => c.state === 'callable') ?? []
  const includeMock = options.includeMock ?? true
  const callable = includeMock
    ? [...realCallable, ...MOCK_CONNECTIONS]
    : realCallable

  return {
    connections: connections ?? [],
    callableConnections: callable,
    realCallableConnections: realCallable,
    mockConnections: MOCK_CONNECTIONS,
    isLoading: !data && !error && !!url,
    error,
    refresh: mutate
  }
}
