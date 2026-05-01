import type { VercelRequest, VercelResponse } from '@vercel/node'
import { initApideck } from 'lib/apideck'
import { handleApiError } from 'lib/handleApiError'
import { withProtection } from 'lib/withProtection'
import { buildMockEmployees, buildMockEmployeesResponse, isMockServiceId } from 'lib/mockData'

async function handler(
  req: VercelRequest,
  res: VercelResponse,
  ctx: { jwt: string; serviceId: string }
) {
  const { cursor, limit } = req.query
  const lim = limit ? Number(limit) : 25

  if (isMockServiceId(ctx.serviceId)) {
    const overlap = ctx.serviceId === 'mock-workday' ? 'mock-bamboohr' : undefined
    const employees = buildMockEmployees(ctx.serviceId, lim, overlap)
    return res.json({
      getEmployeesResponse: buildMockEmployeesResponse(ctx.serviceId, employees)
    })
  }

  try {
    const apideck = initApideck(ctx.jwt)
    const response = await apideck.hris.employees.list({
      serviceId: ctx.serviceId,
      limit: lim,
      cursor: cursor as string | undefined
    })
    res.json(response)
  } catch (error) {
    handleApiError(res, error, 'Failed to fetch employees')
  }
}

export default withProtection(handler, { requireServiceId: true })
