# HRIS Employees Sync · Apideck Sample

[![MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![Tests](https://img.shields.io/badge/tests-20%2F20%20passing-success)](./tests)
[![Apideck HRIS](https://img.shields.io/badge/Apideck-HRIS-8b5cf6)](https://www.apideck.com/hris-api)

An open-source sample showing how to **sync, onboard, and listen to HRIS employee events** through [Apideck's unified HRIS API](https://www.apideck.com/hris-api).

Works with any HRIS connector Apideck supports (BambooHR, HiBob, Workday, Personio, Sage HR, Gusto, …) — and ships with **mock connectors that work without any credentials**, so you can explore every flow before plugging in your own keys.

> Companion to the Apideck [Onboard & Offboard guide](https://developers.apideck.com/guides/onboard-and-offboard-employees-hris-api) and the [Employee Onboarding MCP server](https://www.apideck.com/mcp-server/employee-onboarding).

## What's inside

| Page | Demonstrates |
|---|---|
| `/` | Vault session creation + the connector flow |
| `/employees` | List employees, paginated, with the lifecycle fields the guide recommends watching (`employmentStatus`, `employmentStartDate`, `employmentEndDate`) |
| `/sync` | **Three sync scenarios** — full import, cherry-picked employees, by department — with idempotent skip-by-work-email |
| `/onboarding` | Create a new hire on a connector + connect Apideck's **Employee Onboarding MCP server** to Claude Desktop / Cursor |
| `/webhooks` | Subscribe to HRIS events with **4 presets** (All / Onboarding / Offboarding / Profile changes), live-tail them via [webhook.site](https://webhook.site), or fall back to polling |

Every page surfaces a tabbed **TypeScript / cURL / JSON** code example for the active mode so you can copy-paste it into your own project.

## Stack

- Next.js 14 + TypeScript + Tailwind CSS
- [`@apideck/unify`](https://www.npmjs.com/package/@apideck/unify) (server)
- [`@apideck/vault-js`](https://www.npmjs.com/package/@apideck/vault-js) (client)
- SWR for data fetching
- Playwright for end-to-end tests

## Quickstart

```bash
git clone https://github.com/apideck-samples/hris-employees-sync.git
cd hris-employees-sync
cp .env.example .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The mock connectors work immediately — fill in `API_KEY` + `APP_ID` from [platform.apideck.com](https://platform.apideck.com) to enable real ones.

## Testing

```bash
npm test            # run the full Playwright suite
npm run test:ui     # interactive UI runner
npm run test:report # open the last HTML report
```

20 tests cover: navigation, employee listing, all three sync scenarios with idempotent skip, webhook presets + polling fallback, onboarding form, and direct API contract checks (envelope shape, connector-native `raw` payloads, mode filtering).

## Sync scenarios at a glance

```ts
import { Apideck } from '@apideck/unify'
const apideck = new Apideck({ apiKey, appId, consumerId })

// 1. Full import — copy every employee, skip work-email duplicates
await apideck.hris.employees.list({ serviceId: 'bamboohr', limit: 100 })

// 2. Selected — cherry-pick by ID
await apideck.hris.employees.get({ id: 'emp_123', serviceId: 'bamboohr' })

// 3. By department — filter then push
const team = list.data.filter(e => e.departmentName === 'Engineering')
```

The `/sync` page renders the full TS + cURL example for whichever mode is active.

## Webhook subscriptions

```ts
await apideck.webhook.webhooks.create({
  createWebhookRequest: {
    description: 'New hire onboarding',
    unifiedApi: 'hris',
    status: 'enabled',
    deliveryUrl: 'https://webhook.site/<your-uuid>',
    events: ['hris.employee.created']  // or .terminated/.deleted/.updated
  }
})
```

Webhook subscriptions belong to the app, so they receive the events of all its consumers. The setup is off by default. Set `ENABLE_WEBHOOK_SETUP=true` only on a local copy with your own Apideck app, never on a public deployment.

The sample creates a fresh `webhook.site` URL for you, registers the subscription, and live-tails received events with colored status pills per event type.

## MCP — let an AI agent run onboarding

Drop this into `claude_desktop_config.json` (or any MCP-compatible client) to let Claude / Cursor call your unified HRIS API directly:

```json
{
  "mcpServers": {
    "apideck": {
      "url": "https://mcp.apideck.dev/mcp",
      "headers": {
        "x-apideck-api-key": "<API_KEY>",
        "x-apideck-app-id": "<APP_ID>",
        "x-apideck-consumer-id": "<CONSUMER_ID>"
      }
    }
  }
}
```

⚠️ **Scope:** that single URL exposes every unified-API tool your app has enabled — not just onboarding. Restrict scope by disabling APIs on your app, or by filtering tools in your MCP client.

## Mocks

The mock connectors (`mock-bamboohr`, `mock-workday`, `mock-hibob`) generate employees that match the **real Apideck Unify response shape** — including `manager`, `addresses`, `phoneNumbers`, `compensations`, `customFields`, `socialLinks`, `photoUrl`, `employmentStatus` lifecycle fields, plus a `raw` block that mirrors what each native connector would return (BambooHR camelCase, Workday's nested `Worker_Reference` / `Personal_Data`, HiBob's `work` / `payroll` shape).

The data is deterministic-seeded so:
- Workday and HiBob mocks share ~30% of work emails with BambooHR — making the **idempotent skip** path observable in the sync UI without any setup.

## Project structure

```
src/
├── pages/
│   ├── api/
│   │   ├── vault/{sessions,connections}.ts
│   │   ├── hris/employees/{all,add,onboard,sync}.ts
│   │   └── webhooks/{setup,events,teardown}.ts
│   ├── index.tsx           # session creation + Vault opener
│   ├── employees.tsx       # paginated browser + status chips
│   ├── sync.tsx            # 3 scenario modes, animated flow diagram
│   ├── onboarding.tsx      # form + MCP config panel
│   └── webhooks.tsx        # presets + live event stream
├── components/             # Layout, Avatar, ConnectionPicker, CodeBlock,
│                           # SyncFlowDiagram, WebhookEventCard, GuideCallout, …
├── hooks/                  # useSession, useConnections, useEmployees, useWebhookEvents
└── lib/                    # apideck (JWT init), withProtection, handleApiError,
                            # fetcher, mockData (Apideck-shaped), examples (TS/cURL)
tests/                      # Playwright e2e + API contract specs
```

## License

[MIT](./LICENSE) — fork, rip apart, ship.
