import { expect, test } from '@playwright/test'

test.describe('employees page (mock fallback)', () => {
  test('lists employees from a mock connector with status + dates', async ({ page }) => {
    await page.goto('/employees')

    await page.getByRole('button', { name: /BambooHR \(mock\)/i }).click()

    const table = page.locator('table')
    await expect(table).toBeVisible()
    await expect(table.getByRole('columnheader', { name: 'Status' })).toBeVisible()
    await expect(table.getByRole('columnheader', { name: 'Started' })).toBeVisible()
    await expect(table.locator('tbody tr')).toHaveCount(25)

    // At least one row has an "active" employment status badge.
    await expect(table.getByText('active', { exact: true }).first()).toBeVisible()
  })

  test('shows a code example with TS + cURL tabs', async ({ page }) => {
    await page.goto('/employees')
    await expect(page.getByRole('button', { name: /TypeScript/i }).first()).toBeVisible()
    await expect(page.getByRole('button', { name: /cURL/i }).first()).toBeVisible()
    await expect(page.getByText("apideck.hris.employees.list").first()).toBeVisible()
  })
})
