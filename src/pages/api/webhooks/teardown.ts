import type { VercelRequest, VercelResponse } from '@vercel/node'
import { initApideck } from 'lib/apideck'
import { handleApiError } from 'lib/handleApiError'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).end()
  const { jwt } = req.query
  if (!jwt) return res.status(400).json({ message: 'JWT is required' })

  let body: { subscriptionId?: string } = {}
  try {
    body = req.body
      ? typeof req.body === 'string'
        ? JSON.parse(req.body)
        : req.body
      : {}
  } catch {
    return res.status(400).json({ message: 'Invalid JSON body' })
  }
  if (!body.subscriptionId)
    return res.status(400).json({ message: 'subscriptionId required' })

  try {
    const apideck = initApideck(jwt as string)
    await apideck.webhook.webhooks.delete({ id: body.subscriptionId })
    res.json({ ok: true })
  } catch (error) {
    handleApiError(res, error, 'Failed to delete webhook subscription')
  }
}
