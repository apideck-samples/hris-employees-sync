import type { CodeSnippet } from 'components/CodeBlock'

const tsSetup = `import { Apideck } from '@apideck/unify'

const apideck = new Apideck({
  apiKey: process.env.API_KEY!,
  appId: process.env.APP_ID!,
  consumerId: 'user_123'
})`

const curlHeaders = `-H "x-apideck-api-key: $API_KEY" \\
  -H "x-apideck-app-id: $APP_ID" \\
  -H "x-apideck-consumer-id: user_123" \\
  -H "x-apideck-service-id: bamboohr"`

export const SYNC_EXAMPLES: Record<'full' | 'selected' | 'department', CodeSnippet[]> = {
  full: [
    {
      language: 'ts',
      label: 'TypeScript',
      code: `${tsSetup}

// 1. List employees from the source HRIS
const { getEmployeesResponse } = await apideck.hris.employees.list({
  serviceId: 'bamboohr',
  limit: 100
})

// 2. Build a set of work emails already in the target (idempotency)
const { getEmployeesResponse: targetList } = await apideck.hris.employees.list({
  serviceId: 'workday',
  limit: 100
})
const seen = new Set(
  targetList?.data?.flatMap(e =>
    e.emails?.filter(m => m.type === 'work').map(m => m.email?.toLowerCase()) ?? []
  )
)

// 3. Create only the missing employees in the target
for (const e of getEmployeesResponse?.data ?? []) {
  const email = e.emails?.find(m => m.type === 'work')?.email?.toLowerCase()
  if (email && seen.has(email)) continue

  await apideck.hris.employees.create({
    serviceId: 'workday',
    employee: {
      firstName: e.firstName,
      lastName: e.lastName,
      displayName: e.displayName,
      title: e.title,
      departmentName: e.departmentName,
      emails: e.emails,
      employmentStartDate: e.employmentStartDate
    }
  })
}`
    },
    {
      language: 'bash',
      label: 'cURL',
      code: `# 1. List employees from the source connector
curl "https://unify.apideck.com/hris/employees?limit=100" \\
  ${curlHeaders}

# 2. Create one in the target (repeat for each)
curl -X POST "https://unify.apideck.com/hris/employees" \\
  -H "x-apideck-service-id: workday" \\
  -H "x-apideck-api-key: $API_KEY" \\
  -H "x-apideck-app-id: $APP_ID" \\
  -H "x-apideck-consumer-id: user_123" \\
  -H "Content-Type: application/json" \\
  -d '{
    "first_name": "Maya",
    "last_name": "Chen",
    "emails": [{ "email": "maya@hutchinsons.co.uk", "type": "work" }],
    "title": "Software Engineer"
  }'`
    }
  ],

  selected: [
    {
      language: 'ts',
      label: 'TypeScript',
      code: `${tsSetup}

// User-picked employee IDs from your UI
const employeeIds = ['emp_123', 'emp_456', 'emp_789']

for (const id of employeeIds) {
  // Fetch the full record from the source
  const { getEmployeeResponse } = await apideck.hris.employees.get({
    id,
    serviceId: 'bamboohr'
  })
  const e = getEmployeeResponse?.data
  if (!e) continue

  // Create it in the target HRIS
  await apideck.hris.employees.create({
    serviceId: 'workday',
    employee: {
      firstName: e.firstName,
      lastName: e.lastName,
      title: e.title,
      emails: e.emails,
      departmentName: e.departmentName,
      employmentStartDate: e.employmentStartDate
    }
  })
}`
    },
    {
      language: 'bash',
      label: 'cURL',
      code: `# Fetch one employee from source
curl "https://unify.apideck.com/hris/employees/emp_123" \\
  ${curlHeaders}

# Create it in target
curl -X POST "https://unify.apideck.com/hris/employees" \\
  -H "x-apideck-service-id: workday" \\
  -H "x-apideck-api-key: $API_KEY" \\
  -H "x-apideck-app-id: $APP_ID" \\
  -H "x-apideck-consumer-id: user_123" \\
  -H "Content-Type: application/json" \\
  -d @employee.json`
    }
  ],

  department: [
    {
      language: 'ts',
      label: 'TypeScript',
      code: `${tsSetup}

const TARGET_DEPARTMENT = 'Engineering'

// Page through source until we have everyone in the department
const all: any[] = []
let cursor: string | undefined
do {
  const page = await apideck.hris.employees.list({
    serviceId: 'bamboohr',
    limit: 100,
    cursor
  })
  all.push(...(page.getEmployeesResponse?.data ?? []))
  cursor = page.getEmployeesResponse?.meta?.cursors?.next ?? undefined
} while (cursor)

const team = all.filter(e => e.departmentName === TARGET_DEPARTMENT)

// Push each to the target
for (const e of team) {
  await apideck.hris.employees.create({
    serviceId: 'workday',
    employee: {
      firstName: e.firstName,
      lastName: e.lastName,
      title: e.title,
      departmentName: e.departmentName,
      emails: e.emails
    }
  })
}`
    },
    {
      language: 'bash',
      label: 'cURL',
      code: `# Apideck's unified filter for department (where supported by the connector)
curl "https://unify.apideck.com/hris/employees?filter[department]=Engineering&limit=100" \\
  ${curlHeaders}

# Then POST each into the target as in the Full / Selected examples`
    }
  ]
}

export const WEBHOOK_EXAMPLES: Record<
  'all' | 'onboarding' | 'offboarding' | 'changes',
  CodeSnippet[]
> = {
  all: [
    {
      language: 'ts',
      label: 'TypeScript',
      code: `${tsSetup}

await apideck.webhook.webhooks.create({
  createWebhookRequest: {
    description: 'All HRIS events',
    unifiedApi: 'hris',
    status: 'enabled',
    deliveryUrl: 'https://webhook.site/<your-uuid>',
    events: [
      'hris.employee.created',
      'hris.employee.updated',
      'hris.employee.deleted',
      'hris.employee.terminated',
      'hris.company.created',
      'hris.company.updated',
      'hris.company.deleted'
    ]
  }
})`
    }
  ],
  onboarding: [
    {
      language: 'ts',
      label: 'TypeScript',
      code: `${tsSetup}

// React to new hires across every connected HRIS
await apideck.webhook.webhooks.create({
  createWebhookRequest: {
    description: 'New hire onboarding',
    unifiedApi: 'hris',
    status: 'enabled',
    deliveryUrl: 'https://webhook.site/<your-uuid>',
    events: ['hris.employee.created']
  }
})

// Sample payload your endpoint will receive:
// {
//   "eventType": "hris.employee.created",
//   "unifiedApi": "hris",
//   "serviceId": "bamboohr",
//   "consumerId": "user_123",
//   "entityId": "emp_abc",
//   "occurredAt": "2026-05-01T10:23:00.000Z"
// }`
    },
    {
      language: 'bash',
      label: 'cURL',
      code: `curl -X POST "https://unify.apideck.com/webhook/webhooks" \\
  -H "x-apideck-api-key: $API_KEY" \\
  -H "x-apideck-app-id: $APP_ID" \\
  -H "x-apideck-consumer-id: user_123" \\
  -H "Content-Type: application/json" \\
  -d '{
    "description": "New hire onboarding",
    "unified_api": "hris",
    "status": "enabled",
    "delivery_url": "https://webhook.site/<your-uuid>",
    "events": ["hris.employee.created"]
  }'`
    }
  ],
  offboarding: [
    {
      language: 'ts',
      label: 'TypeScript',
      code: `${tsSetup}

await apideck.webhook.webhooks.create({
  createWebhookRequest: {
    description: 'Employee offboarding',
    unifiedApi: 'hris',
    status: 'enabled',
    deliveryUrl: 'https://webhook.site/<your-uuid>',
    events: ['hris.employee.terminated', 'hris.employee.deleted']
  }
})`
    }
  ],
  changes: [
    {
      language: 'ts',
      label: 'TypeScript',
      code: `${tsSetup}

await apideck.webhook.webhooks.create({
  createWebhookRequest: {
    description: 'Employee profile changes',
    unifiedApi: 'hris',
    status: 'enabled',
    deliveryUrl: 'https://webhook.site/<your-uuid>',
    events: ['hris.employee.updated']
  }
})`
    }
  ]
}

// Polling fallback recommended in the Apideck HRIS guide when webhooks aren't an option.
export const POLLING_FALLBACK: CodeSnippet[] = [
  {
    language: 'ts',
    label: 'TypeScript',
    code: `${tsSetup}

// Periodic poll: detect onboardings/offboardings by inspecting the
// three employment lifecycle fields the HRIS guide recommends watching:
//   - employmentStatus  (active | inactive | terminated)
//   - employmentStartDate
//   - employmentEndDate

const lastSeen = new Map<string, string>() // employeeId -> hash

setInterval(async () => {
  const { getEmployeesResponse } = await apideck.hris.employees.list({
    serviceId: 'bamboohr',
    limit: 100
  })

  for (const e of getEmployeesResponse?.data ?? []) {
    const hash = [e.employmentStatus, e.employmentStartDate, e.employmentEndDate].join('|')
    const prev = lastSeen.get(e.id!)

    if (prev !== hash) {
      if (!prev) onOnboarded(e)
      else if (e.employmentStatus === 'terminated' || e.employmentEndDate) onOffboarded(e)
      else onUpdated(e)
      lastSeen.set(e.id!, hash)
    }
  }
}, 60_000)`
  }
]

export const ONBOARDING_EXAMPLE: CodeSnippet[] = [
  {
    language: 'ts',
    label: 'TypeScript',
    code: `${tsSetup}

await apideck.hris.employees.create({
  serviceId: 'bamboohr',
  employee: {
    firstName: 'Maya',
    lastName: 'Chen',
    displayName: 'Maya Chen',
    title: 'Software Engineer',
    departmentName: 'Engineering',
    employmentStartDate: '2026-05-15',
    emails: [{ email: 'maya@hutchinsons.co.uk', type: 'work' }]
  }
})`
  },
  {
    language: 'bash',
    label: 'cURL',
    code: `curl -X POST "https://unify.apideck.com/hris/employees" \\
  -H "x-apideck-service-id: bamboohr" \\
  -H "x-apideck-api-key: $API_KEY" \\
  -H "x-apideck-app-id: $APP_ID" \\
  -H "x-apideck-consumer-id: user_123" \\
  -H "Content-Type: application/json" \\
  -d '{
    "first_name": "Maya",
    "last_name": "Chen",
    "title": "Software Engineer",
    "department_name": "Engineering",
    "employment_start_date": "2026-05-15",
    "emails": [{ "email": "maya@hutchinsons.co.uk", "type": "work" }]
  }'`
  },
  {
    language: 'json',
    label: 'MCP config',
    code: `// Note: this URL exposes EVERY unified-API tool your app has enabled
// — not just employee onboarding. Scope by enabling/disabling APIs on
// your app, or by filtering tools in your MCP client.
{
  "mcpServers": {
    "apideck": {
      "url": "https://mcp.apideck.dev/mcp",
      "headers": {
        "x-apideck-api-key": "<API_KEY>",
        "x-apideck-app-id": "<APP_ID>",
        "x-apideck-consumer-id": "user_123"
      }
    }
  }
}`
  }
]

export const EMPLOYEES_LIST_EXAMPLE: CodeSnippet[] = [
  {
    language: 'ts',
    label: 'TypeScript',
    code: `${tsSetup}

const { getEmployeesResponse } = await apideck.hris.employees.list({
  serviceId: 'bamboohr',
  limit: 25
})

console.log(getEmployeesResponse?.data)
// Page with the cursor returned in meta.cursors.next:
const next = getEmployeesResponse?.meta?.cursors?.next
if (next) {
  await apideck.hris.employees.list({ serviceId: 'bamboohr', limit: 25, cursor: next })
}`
  },
  {
    language: 'bash',
    label: 'cURL',
    code: `curl "https://unify.apideck.com/hris/employees?limit=25" \\
  ${curlHeaders}`
  }
]
