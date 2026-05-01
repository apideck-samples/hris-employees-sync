import type { Connection, Employee } from '@apideck/unify/models/components'

export const MOCK_SERVICE_IDS = ['mock-bamboohr', 'mock-workday', 'mock-hibob'] as const
export type MockServiceId = (typeof MOCK_SERVICE_IDS)[number]

export const isMockServiceId = (id?: string): id is MockServiceId =>
  !!id && (MOCK_SERVICE_IDS as readonly string[]).includes(id)

export const MOCK_CONNECTIONS: Connection[] = [
  {
    id: 'mock-bamboohr',
    serviceId: 'mock-bamboohr',
    name: 'BambooHR (mock)',
    icon: 'https://res.cloudinary.com/apideck/icons/bamboohr',
    state: 'callable',
    unifiedApi: 'hris',
    enabled: true,
    tagLine: 'Demo data only — no real connection.'
  } as unknown as Connection,
  {
    id: 'mock-workday',
    serviceId: 'mock-workday',
    name: 'Workday (mock)',
    icon: 'https://res.cloudinary.com/apideck/icons/workday',
    state: 'callable',
    unifiedApi: 'hris',
    enabled: true,
    tagLine: 'Demo data only — no real connection.'
  } as unknown as Connection,
  {
    id: 'mock-hibob',
    serviceId: 'mock-hibob',
    name: 'HiBob (mock)',
    icon: 'https://res.cloudinary.com/apideck/icons/hibob',
    state: 'callable',
    unifiedApi: 'hris',
    enabled: true,
    tagLine: 'Demo data only — no real connection.'
  } as unknown as Connection
]

const FIRST = [
  'Aarav', 'Maya', 'Liam', 'Sofia', 'Noah', 'Amara', 'Ethan', 'Yui', 'Mateo',
  'Zara', 'Kai', 'Priya', 'Lucas', 'Aisha', 'Ravi', 'Elena', 'Jin', 'Hannah',
  'Diego', 'Fatima', 'Oliver', 'Naomi', 'Ezra', 'Camila'
]
const LAST = [
  'Patel', 'Chen', "O'Brien", 'Garcia', 'Kim', 'Nakamura', 'Silva', 'Khan',
  'Hassan', 'Rossi', 'Müller', 'Tanaka', 'Andersen', 'Cohen', 'Reyes', 'Singh'
]
const TITLES = [
  'Software Engineer', 'Senior Designer', 'Product Manager', 'Data Analyst',
  'Recruiter', 'Account Executive', 'Customer Success Lead', 'Engineering Manager',
  'DevOps Engineer', 'Marketing Manager', 'Finance Analyst', 'People Operations'
]
const DEPARTMENTS = ['Engineering', 'Design', 'Product', 'Sales', 'Marketing', 'People', 'Finance']
const DIVISIONS = ['R&D', 'GTM', 'Operations']
const CITIES = [
  ['New York', 'NY', 'US'],
  ['London', null, 'GB'],
  ['Berlin', null, 'DE'],
  ['Tokyo', null, 'JP'],
  ['Amsterdam', null, 'NL'],
  ['Lisbon', null, 'PT']
]
const EMPLOYMENT_STATUSES = ['active', 'active', 'active', 'active', 'inactive', 'terminated']

const seeded = (seed: string) => {
  // 32-bit unsigned hash → keep state non-negative across iterations.
  let s = 2166136261
  for (let i = 0; i < seed.length; i++) {
    s ^= seed.charCodeAt(i)
    s = Math.imul(s, 16777619) >>> 0
  }
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 0x100000000
  }
}

const pad = (n: number) => String(n).padStart(2, '0')
const isoDate = (year: number, m: number, d: number) =>
  `${year}-${pad(m)}-${pad(d)}`

const SERVICE_LABEL: Record<MockServiceId, string> = {
  'mock-bamboohr': 'bamboohr',
  'mock-workday': 'workday',
  'mock-hibob': 'hibob'
}

/**
 * Build a mock Employee record that mirrors the shape Apideck Unify returns
 * for a real HRIS connector — including manager, addresses, jobs, custom
 * fields, and the connector-native `raw` payload.
 */
export const buildMockEmployees = (
  serviceId: string,
  count = 16,
  overlapWith?: string
): Employee[] => {
  const rand = seeded(serviceId)
  const overlapRand = overlapWith ? seeded(overlapWith) : null
  const sLabel = SERVICE_LABEL[serviceId as MockServiceId] ?? serviceId

  return Array.from({ length: count }).map((_, i) => {
    const r = rand()
    // Force at least 30% of the source size to overlap with the partner connector,
    // so idempotency-by-email is observable in the sync UI even at small limits.
    const overlapTarget = Math.max(2, Math.floor(count * 0.3))
    const useOverlap = !!overlapRand && i < overlapTarget
    const r2 = useOverlap ? overlapRand!() : r
    const r3 = useOverlap ? overlapRand!() : rand()
    const first = FIRST[Math.floor(r2 * FIRST.length)]
    const last = LAST[Math.floor(r3 * LAST.length)]
    const preferredName = first
    const title = TITLES[Math.floor(rand() * TITLES.length)]
    const dept = DEPARTMENTS[Math.floor(rand() * DEPARTMENTS.length)]
    const division = DIVISIONS[Math.floor(rand() * DIVISIONS.length)]
    const startYear = 2018 + Math.floor(rand() * 7)
    const startMonth = 1 + Math.floor(rand() * 12)
    const startDay = 1 + Math.floor(rand() * 28)
    const birthYear = 1970 + Math.floor(rand() * 35)
    const status = EMPLOYMENT_STATUSES[Math.floor(rand() * EMPLOYMENT_STATUSES.length)]
    const city = CITIES[Math.floor(rand() * CITIES.length)]
    const email = `${first.toLowerCase()}.${last.toLowerCase().replace(/[^a-z]/g, '')}@hutchinsons.co.uk`
    const empId = `${serviceId}-emp-${String(i + 1).padStart(4, '0')}`
    const managerId = i > 2 ? `${serviceId}-emp-${String(((i - 2) % count) + 1).padStart(4, '0')}` : null
    const annualSalary = 60000 + Math.floor(rand() * 90000)

    const employee = {
      id: empId,
      firstName: first,
      lastName: last,
      displayName: `${first} ${last}`,
      preferredName,
      initials: `${first[0]}${last[0]}`,
      title,
      gender: rand() > 0.5 ? 'female' : 'male',
      pronouns: rand() > 0.5 ? 'she/her' : 'he/him',
      birthday: isoDate(birthYear, 1 + Math.floor(rand() * 12), 1 + Math.floor(rand() * 28)),
      department: dept,
      departmentId: `${serviceId}-dept-${dept.toLowerCase()}`,
      departmentName: dept,
      division,
      divisionId: `${serviceId}-div-${division.toLowerCase().replace(/[^a-z]/g, '')}`,
      employmentStartDate: isoDate(startYear, startMonth, startDay),
      employmentEndDate: status === 'terminated' ? isoDate(2026, 1, 15) : null,
      employmentStatus: status,
      employmentType: rand() > 0.85 ? 'contractor' : 'employee',
      employeeNumber: String(1000 + i),
      manager: managerId
        ? { id: managerId, name: `${first} Manager`, firstName: first, lastName: 'Manager' }
        : null,
      managerId,
      addresses: [
        {
          id: `${empId}-addr-1`,
          type: 'home',
          line1: `${1 + Math.floor(rand() * 999)} ${last} Street`,
          city: city[0],
          state: city[1],
          country: city[2],
          countryCode: city[2],
          postalCode: String(10000 + Math.floor(rand() * 89999))
        }
      ],
      company: {
        id: 'hutchinsons',
        name: 'Hutchinsons',
        domain: 'hutchinsons.co.uk',
        url: 'https://hutchinsons.co.uk'
      },
      companyId: 'hutchinsons',
      companyName: 'Hutchinsons',
      phoneNumbers: [
        {
          id: `${empId}-phone-1`,
          number: `+1-555-${String(1000 + i).padStart(4, '0')}`,
          type: 'work'
        }
      ],
      emails: [
        { email, type: 'work' },
        { email: `${first.toLowerCase()}@personal.example.com`, type: 'personal' }
      ],
      socialLinks: [
        { url: `https://linkedin.com/in/${first.toLowerCase()}-${last.toLowerCase()}`, type: 'linkedin' }
      ],
      photoUrl: `https://i.pravatar.cc/200?u=${encodeURIComponent(empId)}`,
      jobs: [
        {
          id: `${empId}-job-1`,
          title,
          isPrimary: true,
          startDate: isoDate(startYear, startMonth, startDay),
          payRate: { value: annualSalary, currency: 'USD' as any, period: 'year' as any }
        }
      ],
      compensations: [
        {
          id: `${empId}-comp-1`,
          rate: annualSalary,
          currency: 'USD',
          period: 'year',
          effectiveDate: isoDate(startYear, startMonth, startDay)
        }
      ],
      tags: [dept.toLowerCase(), division.toLowerCase()],
      customFields: [
        { id: 'tshirt_size', name: 'T-shirt size', value: ['S', 'M', 'L', 'XL'][Math.floor(rand() * 4)] },
        { id: 'github_handle', name: 'GitHub handle', value: `${first.toLowerCase()}-${last.toLowerCase()}` }
      ],
      timezone: ['Europe/Amsterdam', 'America/New_York', 'Asia/Tokyo'][Math.floor(rand() * 3)],
      languageLocale: 'en-US',
      maritalStatus: rand() > 0.5 ? 'single' : 'married',
      createdAt: isoDate(startYear, startMonth, startDay) + 'T09:00:00.000Z',
      updatedAt: '2026-04-15T14:33:00.000Z',
      // Connector-native payload as Apideck would surface it under `raw`
      raw: buildRawForService(sLabel, {
        empId,
        first,
        last,
        email,
        title,
        dept,
        annualSalary,
        startDate: isoDate(startYear, startMonth, startDay),
        status
      })
    }

    return employee as unknown as Employee
  })
}

function buildRawForService(
  service: string,
  e: {
    empId: string
    first: string
    last: string
    email: string
    title: string
    dept: string
    annualSalary: number
    startDate: string
    status: string
  }
) {
  if (service === 'bamboohr') {
    return {
      id: e.empId.replace(/^.*-emp-/, ''),
      employeeNumber: e.empId.replace(/^.*-emp-/, ''),
      firstName: e.first,
      lastName: e.last,
      jobTitle: e.title,
      department: e.dept,
      workEmail: e.email,
      hireDate: e.startDate,
      companyName: 'Hutchinsons',
      employmentHistoryStatus: e.status === 'active' ? 'Active' : 'Inactive'
    }
  }
  if (service === 'workday') {
    return {
      Worker_ID: e.empId,
      Worker_Reference: { ID: [{ '#text': e.empId, '@type': 'Employee_ID' }] },
      Personal_Data: {
        Name_Data: { Legal_Name_Data: { First: e.first, Last: e.last } },
        Contact_Data: { Email_Address_Data: [{ Email_Address: e.email, Usage_Data: 'Work' }] }
      },
      Employment_Data: {
        Position_Data: { Position_Title: e.title, Job_Profile: { Name: e.title } },
        Worker_Status_Data: {
          Active: e.status === 'active',
          Hire_Date: e.startDate
        }
      },
      Compensation_Data: {
        Annual_Amount: e.annualSalary,
        Currency: { ID: [{ '#text': 'USD', '@type': 'Currency_ID' }] }
      }
    }
  }
  // hibob
  return {
    id: e.empId,
    email: e.email,
    firstName: e.first,
    surname: e.last,
    work: {
      title: e.title,
      department: e.dept,
      startDate: e.startDate,
      isManager: false
    },
    payroll: {
      employment: {
        type: e.status === 'active' ? 'Active' : 'Inactive',
        salary: { value: e.annualSalary, currency: 'USD' }
      }
    }
  }
}

/**
 * Wraps an array of employees in the standard Apideck Unify response envelope.
 */
export const buildMockEmployeesResponse = (
  serviceId: string,
  employees: Employee[]
) => ({
  statusCode: 200,
  status: 'OK',
  service: SERVICE_LABEL[serviceId as MockServiceId] ?? serviceId,
  resource: 'Employees',
  operation: 'all',
  data: employees,
  meta: {
    itemsOnPage: employees.length,
    cursors: { current: null, next: null, previous: null }
  },
  links: {
    previous: null,
    current: '/hris/employees',
    next: null
  }
})

const SAMPLE_PAYLOAD = (serviceId: string, action: 'created' | 'updated' | 'deleted') => ({
  payload: {
    eventId: `evt_${Math.random().toString(36).slice(2, 10)}`,
    eventType: `hris.employee.${action}`,
    unifiedApi: 'hris',
    serviceId: SERVICE_LABEL[serviceId as MockServiceId] ?? serviceId,
    consumerId: 'mock-consumer',
    entityType: 'employee',
    entityId: `${serviceId}-emp-0001`,
    occurredAt: new Date().toISOString()
  }
})

export const buildMockWebhookEvents = () => {
  const now = Date.now()
  const mk = (offset: number, sid: string, a: 'created' | 'updated' | 'deleted') => ({
    uuid: `mock-${offset}-${sid}-${a}`,
    created_at: new Date(now - offset * 60_000)
      .toISOString()
      .replace('T', ' ')
      .slice(0, 19),
    method: 'POST',
    content: JSON.stringify(SAMPLE_PAYLOAD(sid, a).payload, null, 2)
  })
  return [
    mk(1, 'mock-bamboohr', 'created'),
    mk(4, 'mock-workday', 'updated'),
    mk(11, 'mock-hibob', 'created'),
    mk(28, 'mock-bamboohr', 'deleted'),
    mk(63, 'mock-workday', 'created')
  ]
}
