import type { VercelRequest, VercelResponse } from '@vercel/node'
import { initApideck } from 'lib/apideck'
import { handleApiError } from 'lib/handleApiError'
import { withProtection } from 'lib/withProtection'

async function handler(_: VercelRequest, res: VercelResponse, ctx: { jwt: string }) {
  try {
    const apideck = initApideck(ctx.jwt)
    const result = await apideck.vault.connections.list({ api: 'hris' })
    res.json(result)
  } catch (error) {
    handleApiError(res, error, 'Failed to list HRIS connections')
  }
}

export default withProtection(handler)
