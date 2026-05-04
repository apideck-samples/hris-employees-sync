import { Apideck } from '@apideck/unify'
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { randomUUID } from 'crypto'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).end()
  if (!process.env.API_KEY) return res.status(500).json({ message: 'API_KEY not set' })
  if (!process.env.APP_ID) return res.status(500).json({ message: 'APP_ID not set' })

  const consumerId = `demo-hris-${randomUUID()}`

  try {
    const apideck = new Apideck({
      apiKey: process.env.API_KEY,
      appId: process.env.APP_ID,
      consumerId
    })

    const result = await apideck.vault.sessions.create({
      session: { settings: { sandboxMode: true } }
    })

    if (result.createSessionResponse?.data) {
      return res.json({ ...result.createSessionResponse.data, consumerId })
    }
    return res.status(500).json({ message: 'Unexpected response from Vault' })
  } catch (error: any) {
    console.error('[vault/sessions]', error)
    return res
      .status(error?.statusCode || 500)
      .json({ message: error?.message || 'Session creation failed' })
  }
}
