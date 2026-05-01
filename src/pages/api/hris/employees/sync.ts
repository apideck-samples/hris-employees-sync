import type { Employee, EmployeeInput } from '@apideck/unify/models/components'
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { initApideck } from 'lib/apideck'
import { handleApiError } from 'lib/handleApiError'
import { buildMockEmployees, isMockServiceId } from 'lib/mockData'

type SyncMode = 'full' | 'selected' | 'department'

interface SyncBody {
  sourceServiceId: string
  targetServiceId: string
  mode?: SyncMode
  limit?: number
  employeeIds?: string[]
  department?: string
}

interface SyncResultRow {
  sourceId?: string
  name?: string
  email?: string
  department?: string
  status: 'created' | 'skipped' | 'failed'
  reason?: string
  targetId?: string
}

const getEmail = (e: Employee): string | undefined => {
  const m = e.emails?.find((m) => m.type === 'work')?.email ?? e.emails?.[0]?.email
  return m ?? undefined
}
const getDepartment = (e: Employee): string | undefined =>
  (e as any).departmentName ?? e.department ?? undefined

const toInput = (e: Employee): EmployeeInput => ({
  firstName: e.firstName,
  lastName: e.lastName,
  displayName: e.displayName,
  preferredName: e.preferredName,
  title: e.title,
  emails: e.emails,
  phoneNumbers: e.phoneNumbers,
  birthday: e.birthday,
  gender: e.gender,
  employmentStartDate: e.employmentStartDate,
  jobs: e.jobs,
  description: e.description
})

async function fetchEmployees(
  apideck: ReturnType<typeof initApideck> | null,
  serviceId: string,
  limit: number
): Promise<Employee[]> {
  if (isMockServiceId(serviceId)) {
    const overlap = serviceId === 'mock-workday' ? 'mock-bamboohr' : undefined
    return buildMockEmployees(serviceId, limit, overlap)
  }
  if (!apideck) throw new Error('Apideck client required for non-mock service')
  const r = await apideck.hris.employees.list({ serviceId, limit })
  return (r.getEmployeesResponse?.data as Employee[]) ?? []
}

async function createEmployee(
  apideck: ReturnType<typeof initApideck> | null,
  serviceId: string,
  employee: Employee
): Promise<{ id?: string }> {
  if (isMockServiceId(serviceId)) {
    return { id: `${serviceId}-imported-${employee.id}` }
  }
  if (!apideck) throw new Error('Apideck client required')
  const r = await apideck.hris.employees.create({
    serviceId,
    employee: toInput(employee)
  })
  return { id: r.createEmployeeResponse?.data?.id ?? undefined }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).end()
  const { jwt } = req.query

  let body: SyncBody
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body
  } catch {
    return res.status(400).json({ message: 'Invalid JSON body' })
  }
  const { sourceServiceId, targetServiceId } = body
  const mode: SyncMode = body.mode ?? 'full'
  const limit = Math.min(body.limit ?? 25, 100)

  if (!sourceServiceId || !targetServiceId)
    return res.status(400).json({ message: 'sourceServiceId and targetServiceId required' })
  if (sourceServiceId === targetServiceId)
    return res.status(400).json({ message: 'Source and target must be different' })

  const allMock = isMockServiceId(sourceServiceId) && isMockServiceId(targetServiceId)
  if (!jwt && !allMock)
    return res.status(400).json({ message: 'JWT is required for live connections' })

  try {
    // Only init the SDK when at least one side is a real (non-mock) connector.
    const needsLive = !isMockServiceId(sourceServiceId) || !isMockServiceId(targetServiceId)
    const apideck = needsLive && jwt && jwt !== 'mock' ? initApideck(jwt as string) : null

    const [sourceEmployees, targetEmployees] = await Promise.all([
      fetchEmployees(apideck, sourceServiceId, limit),
      fetchEmployees(apideck, targetServiceId, 100)
    ])

    let scoped = sourceEmployees
    if (mode === 'selected') {
      const wanted = new Set(body.employeeIds ?? [])
      scoped = sourceEmployees.filter((e) => e.id && wanted.has(e.id))
    } else if (mode === 'department') {
      const dep = body.department?.toLowerCase()
      scoped = sourceEmployees.filter((e) => getDepartment(e)?.toLowerCase() === dep)
    }

    const targetEmails = new Set(
      targetEmployees.map((e) => getEmail(e)?.toLowerCase()).filter(Boolean) as string[]
    )

    const results: SyncResultRow[] = []
    for (const employee of scoped) {
      const email = getEmail(employee)
      const row: SyncResultRow = {
        sourceId: employee.id ?? undefined,
        name:
          employee.displayName ||
          `${employee.firstName ?? ''} ${employee.lastName ?? ''}`.trim() ||
          'Unnamed',
        email,
        department: getDepartment(employee),
        status: 'skipped'
      }

      if (email && targetEmails.has(email.toLowerCase())) {
        row.status = 'skipped'
        row.reason = 'Already exists in target (matched by work email)'
        results.push(row)
        continue
      }
      try {
        const created = await createEmployee(apideck, targetServiceId, employee)
        row.status = 'created'
        row.targetId = created.id
        if (email) targetEmails.add(email.toLowerCase())
      } catch (err: any) {
        row.status = 'failed'
        row.reason = err?.data$?.message || err?.message || 'Unknown error'
      }
      results.push(row)
    }

    res.json({
      mode,
      summary: {
        total: results.length,
        created: results.filter((r) => r.status === 'created').length,
        skipped: results.filter((r) => r.status === 'skipped').length,
        failed: results.filter((r) => r.status === 'failed').length
      },
      results
    })
  } catch (error) {
    handleApiError(res, error, 'Sync failed')
  }
}
