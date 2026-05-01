import { expect, test } from '@playwright/test'

test.describe('API routes (mock service IDs)', () => {
  test('GET /api/hris/employees/all returns Apideck-shaped envelope', async ({ request }) => {
    const res = await request.get(
      '/api/hris/employees/all?jwt=mock&serviceId=mock-bamboohr&limit=10'
    )
    expect(res.ok()).toBeTruthy()
    const body = await res.json()
    expect(body).toHaveProperty('getEmployeesResponse')
    const env = body.getEmployeesResponse
    expect(env.statusCode).toBe(200)
    expect(env.service).toBe('bamboohr')
    expect(env.resource).toBe('Employees')
    expect(Array.isArray(env.data)).toBe(true)
    expect(env.data.length).toBe(10)

    const e = env.data[0]
    expect(e).toMatchObject({
      firstName: expect.any(String),
      lastName: expect.any(String),
      displayName: expect.any(String),
      employmentStatus: expect.any(String),
      employmentStartDate: expect.any(String),
      emails: expect.any(Array)
    })
    // Connector-native payload mirror.
    expect(e.raw).toBeTruthy()
    expect(e.raw.workEmail).toBeTruthy()
  })

  test('Workday raw payload uses connector-native nesting', async ({ request }) => {
    const res = await request.get(
      '/api/hris/employees/all?jwt=mock&serviceId=mock-workday&limit=1'
    )
    const body = await res.json()
    const e = body.getEmployeesResponse.data[0]
    expect(e.raw.Personal_Data.Name_Data.Legal_Name_Data.First).toBe(e.firstName)
    expect(e.raw.Compensation_Data.Currency.ID[0]['@type']).toBe('Currency_ID')
  })

  test('POST /api/hris/employees/sync full mode skips overlapping work emails', async ({
    request
  }) => {
    const res = await request.post('/api/hris/employees/sync?jwt=mock', {
      data: {
        sourceServiceId: 'mock-bamboohr',
        targetServiceId: 'mock-workday',
        mode: 'full',
        limit: 25
      }
    })
    expect(res.ok()).toBeTruthy()
    const body = await res.json()
    expect(body.mode).toBe('full')
    expect(body.summary.total).toBe(25)
    expect(body.summary.skipped).toBeGreaterThan(0)
    expect(body.summary.created + body.summary.skipped + body.summary.failed).toBe(
      body.summary.total
    )
  })

  test('POST /api/hris/employees/sync selected mode honours employeeIds', async ({
    request
  }) => {
    const res = await request.post('/api/hris/employees/sync?jwt=mock', {
      data: {
        sourceServiceId: 'mock-hibob',
        targetServiceId: 'mock-workday',
        mode: 'selected',
        employeeIds: ['mock-hibob-emp-0001', 'mock-hibob-emp-0002', 'mock-hibob-emp-0003']
      }
    })
    const body = await res.json()
    expect(body.summary.total).toBe(3)
  })

  test('POST /api/hris/employees/sync department mode filters by team', async ({
    request
  }) => {
    const list = await request.get(
      '/api/hris/employees/all?jwt=mock&serviceId=mock-hibob&limit=50'
    )
    const employees = (await list.json()).getEmployeesResponse.data
    const dept: string = employees.find((e: any) => e.departmentName).departmentName

    const res = await request.post('/api/hris/employees/sync?jwt=mock', {
      data: {
        sourceServiceId: 'mock-hibob',
        targetServiceId: 'mock-bamboohr',
        mode: 'department',
        department: dept,
        limit: 50
      }
    })
    const body = await res.json()
    expect(body.results.every((r: any) => r.department === dept)).toBe(true)
  })

  test('POST /api/hris/employees/onboard creates a record on a mock connector', async ({
    request
  }) => {
    const res = await request.post('/api/hris/employees/onboard?jwt=mock', {
      data: {
        serviceId: 'mock-bamboohr',
        firstName: 'Maya',
        lastName: 'Chen',
        email: 'maya.chen@hutchinsons.co.uk',
        title: 'Software Engineer',
        department: 'Engineering',
        startDate: '2026-05-15'
      }
    })
    expect(res.ok()).toBeTruthy()
    const body = await res.json()
    expect(body.mock).toBe(true)
    expect(body.employee.id).toContain('mock-bamboohr-onboard-')
    expect(body.employee.emails[0].email).toBe('maya.chen@hutchinsons.co.uk')
  })
})
