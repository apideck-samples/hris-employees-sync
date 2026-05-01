import { expect, test } from '@playwright/test'

test.describe('webhooks page', () => {
  test('shows the guide callout and a sample event stream without a session', async ({
    page
  }) => {
    await page.goto('/webhooks')

    await expect(page.getByText('From the Apideck guide')).toBeVisible()
    await expect(page.getByRole('heading', { name: /Sample event stream/i })).toBeVisible()
    await expect(page.locator('text=hris.employee.created').first()).toBeVisible()
  })

  test('has presets and a polling-fallback details panel', async ({ page }) => {
    await page.goto('/webhooks')

    await expect(page.getByText('Onboarding only')).toBeVisible()
    await expect(page.getByText('Offboarding only')).toBeVisible()

    const polling = page.getByText(/No webhooks\? Use the polling fallback/i)
    await expect(polling).toBeVisible()
    await polling.click()
    await expect(page.getByText(/Polling fallback/)).toBeVisible()
  })
})
