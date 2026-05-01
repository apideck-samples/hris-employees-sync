import { useEffect, useState } from 'react'
import type { WebhookSiteRequest } from 'components/WebhookEventCard'

interface Page {
  data: WebhookSiteRequest[]
  total: number
}

export const useWebhookEvents = (uuid?: string, intervalMs = 3000) => {
  const [events, setEvents] = useState<WebhookSiteRequest[]>([])
  const [error, setError] = useState<string | null>(null)
  const [lastPolledAt, setLastPolledAt] = useState<Date | null>(null)

  useEffect(() => {
    if (!uuid) {
      setEvents([])
      return
    }
    let cancelled = false

    const poll = async () => {
      try {
        const res = await fetch(`/api/webhooks/events?uuid=${encodeURIComponent(uuid)}`)
        const data: Page = await res.json()
        if (!res.ok) throw new Error((data as any)?.message || 'Failed')
        if (!cancelled) {
          setEvents(data.data ?? [])
          setError(null)
          setLastPolledAt(new Date())
        }
      } catch (e: any) {
        if (!cancelled) setError(e.message)
      }
    }

    poll()
    const id = setInterval(poll, intervalMs)
    return () => {
      cancelled = true
      clearInterval(id)
    }
  }, [uuid, intervalMs])

  return { events, error, lastPolledAt }
}
