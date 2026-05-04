import type { CustomMapping } from '@apideck/unify/models/components'
import useSWR from 'swr'
import { fetcher } from 'lib/fetcher'
import { isMockServiceId } from 'lib/mockData'
import { useSession } from 'hooks/useSession'

export const useCustomMappings = (serviceId?: string, resource: string = 'employees') => {
  const { token } = useSession()

  const url =
    serviceId && token && !isMockServiceId(serviceId)
      ? `/api/vault/custom-mappings?jwt=${token}&serviceId=${serviceId}&resource=${resource}`
      : null

  const { data, error, mutate } = useSWR(url, fetcher)

  const mappings =
    (data?.getCustomMappingsResponse?.data as CustomMapping[] | undefined) ?? []

  return {
    mappings,
    isLoading: !data && !error && !!url,
    error,
    refresh: mutate,
    supported: !!url
  }
}
