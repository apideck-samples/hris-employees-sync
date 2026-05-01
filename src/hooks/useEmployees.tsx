import type { Employee } from '@apideck/unify/models/components'
import { useState } from 'react'
import useSWR from 'swr'
import { fetcher } from 'lib/fetcher'
import { useSession } from 'hooks/useSession'

export const useEmployees = (serviceId?: string) => {
  const { token } = useSession()
  const [cursor, setCursor] = useState<string | null>(null)

  const url = serviceId
    ? `/api/hris/employees/all?jwt=${token ?? 'mock'}&serviceId=${serviceId}${
        cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''
      }`
    : null

  const { data, error, mutate } = useSWR(url, fetcher)

  const payload = data?.getEmployeesResponse ?? data
  const employees = payload?.data as Employee[] | undefined
  const meta = payload?.meta

  return {
    employees: employees ?? [],
    isLoading: !data && !error && !!url,
    error,
    nextCursor: meta?.cursors?.next as string | undefined,
    prevCursor: meta?.cursors?.previous as string | undefined,
    setCursor,
    refresh: mutate
  }
}
