import type { EmployeeInput } from '@apideck/unify/models/components'
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { initApideck } from 'lib/apideck'
import { handleApiError } from 'lib/handleApiError'
import { withProtection } from 'lib/withProtection'

async function handler(
  req: VercelRequest,
  res: VercelResponse,
  ctx: { jwt: string; serviceId: string }
) {
  let employee: EmployeeInput
  try {
    employee = typeof req.body === 'string' ? JSON.parse(req.body) : req.body
  } catch {
    return res.status(400).json({ message: 'Invalid JSON body' })
  }

  try {
    const apideck = initApideck(ctx.jwt)
    const response = await apideck.hris.employees.create({
      serviceId: ctx.serviceId,
      employee
    })
    res.json(response.createEmployeeResponse?.data ?? response)
  } catch (error) {
    handleApiError(res, error, 'Failed to create employee')
  }
}

export default withProtection(handler, { requireServiceId: true, requireBody: true })
