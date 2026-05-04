import type { VercelRequest, VercelResponse } from '@vercel/node'
import { initApideck } from 'lib/apideck'
import { handleApiError } from 'lib/handleApiError'
import { withProtection } from 'lib/withProtection'

async function handler(
  req: VercelRequest,
  res: VercelResponse,
  ctx: { jwt: string; serviceId: string }
) {
  const resource = (req.query.resource as string) || 'employees'

  try {
    const apideck = initApideck(ctx.jwt)
    const result = await apideck.vault.connectionCustomMappings.list({
      unifiedApi: 'hris',
      serviceId: ctx.serviceId,
      resource
    })
    res.json(result)
  } catch (error) {
    handleApiError(res, error, 'Failed to fetch custom mappings')
  }
}

export default withProtection(handler, { requireServiceId: true })
