import { Apideck } from '@apideck/unify'
import type { Session } from '@apideck/unify/models/components'
import type { VercelRequest, VercelResponse } from '@vercel/node'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).end()
  if (!process.env.API_KEY) return res.status(500).json({ message: 'API_KEY not set' })
  if (!process.env.APP_ID) return res.status(500).json({ message: 'APP_ID not set' })

  const consumerId =
    (req.query.consumerId as string | undefined) ||
    `demo-hris-${Math.random().toString(36).slice(2, 10)}-${Date.now()}`

  let sessionData: Session
  try {
    sessionData = !req.body ? {} : typeof req.body === 'string' ? JSON.parse(req.body) : req.body
  } catch (e) {
    return res.status(400).json({ message: 'Invalid JSON body' })
  }

  try {
    const apideck = new Apideck({
      apiKey: process.env.API_KEY,
      appId: process.env.APP_ID,
      consumerId
    })

    const result = await apideck.vault.sessions.create({ session: sessionData })

    if (result.createSessionResponse?.data) {
      return res.json({ ...result.createSessionResponse.data, consumerId })
    }
    return res.status(500).json({ message: 'Unexpected response from Vault' })
  } catch (error: any) {
    console.error('[vault/sessions]', error)
    return res
      .status(error?.statusCode || 500)
      .json({ message: error?.message || 'Session creation failed', detail: error })
  }
}
