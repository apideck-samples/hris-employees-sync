import type { EmployeeInput } from '@apideck/unify/models/components'
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { initApideck } from 'lib/apideck'
import { handleApiError } from 'lib/handleApiError'
import { isMockServiceId } from 'lib/mockData'

interface OnboardBody {
  serviceId: string
  firstName: string
  lastName: string
  email: string
  title?: string
  department?: string
  startDate?: string
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).end()
  const { jwt } = req.query

  let body: OnboardBody
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body
  } catch {
    return res.status(400).json({ message: 'Invalid JSON body' })
  }

  if (!body.serviceId || !body.firstName || !body.lastName || !body.email)
    return res.status(400).json({ message: 'serviceId, firstName, lastName, email required' })

  const employee: EmployeeInput = {
    firstName: body.firstName,
    lastName: body.lastName,
    displayName: `${body.firstName} ${body.lastName}`,
    title: body.title,
    department: body.department,
    departmentName: body.department,
    employmentStartDate: body.startDate,
    emails: [{ email: body.email, type: 'work' }]
  } as EmployeeInput

  if (isMockServiceId(body.serviceId)) {
    return res.json({
      mock: true,
      employee: {
        ...employee,
        id: `${body.serviceId}-onboard-${Date.now()}`,
        serviceId: body.serviceId
      }
    })
  }

  if (!jwt) return res.status(400).json({ message: 'JWT required for live connections' })

  try {
    const apideck = initApideck(jwt as string)
    const result = await apideck.hris.employees.create({
      serviceId: body.serviceId,
      employee
    })
    res.json({ employee: result.createEmployeeResponse?.data })
  } catch (error) {
    handleApiError(res, error, 'Failed to onboard employee')
  }
}
