import { expect, test } from '@playwright/test'

test.describe('onboarding page', () => {
  test('onboards a new employee via the mock connector', async ({ page }) => {
    await page.goto('/onboarding')

    await expect(page.getByText('Apideck Employee Onboarding MCP server')).toBeVisible()
    await page.getByRole('button', { name: /BambooHR \(mock\)/i }).click()

    await page.getByLabel('First name').fill('Maya')
    await page.getByLabel('Last name').fill('Chen')
    await page.getByLabel('Work email').fill('maya.chen@hutchinsons.co.uk')
    await page.getByLabel('Job title').fill('Software Engineer')

    await page.getByRole('button', { name: /Onboard employee/i }).click()
    await expect(page.getByText(/Welcome, Maya Chen/i)).toBeVisible({ timeout: 10_000 })
  })

  test('MCP panel shows the scoping warning', async ({ page }) => {
    await page.goto('/onboarding')
    await expect(page.getByText(/exposes every unified-API tool/)).toBeVisible()
  })
})
