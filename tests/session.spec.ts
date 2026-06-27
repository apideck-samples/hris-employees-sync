import { expect, test } from '@playwright/test'

const STORAGE_KEY = 'apideck-hris-sample-token'

// A structurally valid JWT whose `exp` is in the past (2021-01-01).
const EXPIRED_TOKEN =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJjb25zdW1lcl9pZCI6ImRlbW8taHJpcy1leHBpcmVkIiwiYXBwbGljYXRpb25faWQiOiJkZW1vLWFwcCIsInNjb3BlcyI6W10sImV4cCI6MTYwOTQ2MjgwMH0.XxjtVqxj_rDsQeQGlCnd1YvvLzK-HiRMZj9VSIHL_gU'

test.describe('expired session handling', () => {
  test('treats a stored expired token as no session and purges it', async ({ page }) => {
    await page.addInitScript(
      ([key, value]) => window.localStorage.setItem(key, value),
      [STORAGE_KEY, EXPIRED_TOKEN]
    )

    await page.goto('/')

    // Header shows the no-session affordance, not an active session menu.
    await expect(page.getByRole('button', { name: /No session — open Vault/i })).toBeVisible()

    // The dead token is purged so it can't drive any further 401s.
    const stored = await page.evaluate((key) => window.localStorage.getItem(key), STORAGE_KEY)
    expect(stored).toBeNull()
  })

  test('webhooks falls back to the sample stream instead of failing on an expired token', async ({
    page
  }) => {
    await page.addInitScript(
      ([key, value]) => window.localStorage.setItem(key, value),
      [STORAGE_KEY, EXPIRED_TOKEN]
    )

    await page.goto('/webhooks')

    // The graceful no-session banner is shown rather than a Vault 401.
    await expect(page.getByText(/Live subscriptions\s+require a Vault session/i)).toBeVisible()
    await expect(page.getByRole('heading', { name: /Sample event stream/i })).toBeVisible()
  })
})
