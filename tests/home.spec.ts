import { expect, test } from '@playwright/test'

test.describe('home / overview', () => {
  test('renders the hero', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Sync employees/i)
    await expect(page.getByText(/Apideck/i).first()).toBeVisible()
  })

  test('nav links navigate to every page', async ({ page }) => {
    await page.goto('/')
    for (const [label, path] of [
      ['Employees', '/employees'],
      ['Sync', '/sync'],
      ['Onboarding', '/onboarding'],
      ['Webhooks', '/webhooks'],
      ['Overview', '/']
    ] as const) {
      await page.getByRole('link', { name: label, exact: true }).click()
      await expect(page).toHaveURL(path)
    }
  })

  test('"No session" pill is interactive', async ({ page }) => {
    await page.goto('/')
    const pill = page.getByRole('button', { name: /No session/i })
    await expect(pill).toBeVisible()
    await expect(pill).toBeEnabled()
  })

  test('footer guide link points to the Apideck guide', async ({ page }) => {
    await page.goto('/')
    const guide = page.getByRole('link', { name: /Onboarding guide/i })
    await expect(guide).toHaveAttribute(
      'href',
      'https://developers.apideck.com/guides/onboard-and-offboard-employees-hris-api'
    )
  })
})
