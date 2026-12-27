import type { VercelRequest, VercelResponse } from '@vercel/node'
import { initApideckAdmin, isWebhookSetupEnabled } from 'lib/apideck'
import { handleApiError } from 'lib/handleApiError'

const HRIS_EVENTS = [
  'hris.employee.created',
  'hris.employee.updated',
  'hris.employee.deleted',
  'hris.employee.terminated',
  'hris.company.created',
  'hris.company.updated',
  'hris.company.deleted'
]

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).end()
  if (!isWebhookSetupEnabled()) {
    return res.status(403).json({
      message:
        'Webhook setup is disabled. Set ENABLE_WEBHOOK_SETUP=true on a local copy with your own Apideck app.'
    })
  }

  let body: { events?: string[]; alias?: string } = {}
  try {
    body = req.body
      ? typeof req.body === 'string'
        ? JSON.parse(req.body)
        : req.body
      : {}
  } catch {
    return res.status(400).json({ message: 'Invalid JSON body' })
  }

  try {
    const tokenRes = await fetch('https://webhook.site/token', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        default_status: 200,
        default_content: 'OK',
        default_content_type: 'text/plain',
        cors: false,
        alias: body.alias || `apideck-hris-${Date.now()}`
      })
    })
    if (!tokenRes.ok) {
      const detail = await tokenRes.text()
      return res
        .status(502)
        .json({ message: 'Could not create webhook.site token', detail })
    }
    const tokenData = (await tokenRes.json()) as { uuid: string }
    const deliveryUrl = `https://webhook.site/${tokenData.uuid}`

    const apideck = initApideckAdmin()
    const eventsToSubscribe = (body.events?.length ? body.events : HRIS_EVENTS) as any[]

    const subscription = await apideck.webhook.webhooks.create({
      createWebhookRequest: {
        description: 'HRIS sync sample · webhook.site relay',
        unifiedApi: 'hris' as any,
        status: 'enabled' as any,
        deliveryUrl,
        events: eventsToSubscribe
      }
    })

    const data = subscription.createWebhookResponse?.data
    res.json({
      webhookSite: {
        uuid: tokenData.uuid,
        deliveryUrl,
        viewUrl: `https://webhook.site/#!/view/${tokenData.uuid}`
      },
      subscription: {
        id: data?.id,
        events: data?.events ?? eventsToSubscribe,
        deliveryUrl: data?.deliveryUrl ?? deliveryUrl
      }
    })
  } catch (error) {
    handleApiError(res, error, 'Failed to set up webhook')
  }
}
