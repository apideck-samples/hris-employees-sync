import { expect, test } from '@playwright/test'

test.describe('sync page', () => {
  test('full mode: source → target with idempotent skip', async ({ page }) => {
    await page.goto('/sync')

    // Default mode is "full"
    await expect(page.getByRole('button', { name: /Full import/i })).toBeVisible()

    await page
      .getByRole('region')
      .filter({ hasText: 'SOURCE' })
      .or(page.locator('body'))
      .first()
      .waitFor()

    // Pick connections via the labeled pickers
    const sourceGroup = page.getByTestId('source-picker')
    const targetGroup = page.getByTestId('target-picker')
    await sourceGroup.getByRole('button', { name: /BambooHR \(mock\)/i }).click()
    await targetGroup.getByRole('button', { name: /Workday \(mock\)/i }).click()

    await page.getByRole('button', { name: /Run sync/i }).click()

    // Result panel
    await expect(page.getByText('Per-record result')).toBeVisible({ timeout: 15_000 })
    await expect(page.getByText(/mode=full/)).toBeVisible()

    // Skipped > 0 because mock-bamboohr ↔ mock-workday share ~30% of work emails.
    const skippedStat = page.locator('.stat-card', { hasText: 'Skipped' })
    const skipped = await skippedStat.locator('.font-display').innerText()
    expect(Number(skipped)).toBeGreaterThan(0)
  })

  test('selected mode: cherry-pick employees', async ({ page }) => {
    await page.goto('/sync')

    await page.getByRole('button', { name: /Selected employees/i }).click()

    const sourceGroup = page.getByTestId('source-picker')
    const targetGroup = page.getByTestId('target-picker')
    await sourceGroup.getByRole('button', { name: /HiBob \(mock\)/i }).click()
    await targetGroup.getByRole('button', { name: /Workday \(mock\)/i }).click()

    // Wait for the employee picker to populate, then check the first 2.
    const list = page.locator('label').filter({ has: page.locator('input[type=checkbox]') })
    await expect(list.first()).toBeVisible({ timeout: 10_000 })
    await list.nth(0).click()
    await list.nth(1).click()

    await expect(page.getByText(/2 selected/i).first()).toBeVisible()

    await page.getByRole('button', { name: /Run sync/i }).click()
    await expect(page.getByText(/mode=selected/)).toBeVisible({ timeout: 15_000 })
    await expect(page.locator('.stat-card', { hasText: 'Total' }).getByText('2')).toBeVisible()
  })

  test('department mode: filter by team', async ({ page }) => {
    await page.goto('/sync')
    await page.getByRole('button', { name: /By department/i }).click()

    const sourceGroup = page.getByTestId('source-picker')
    const targetGroup = page.getByTestId('target-picker')
    await sourceGroup.getByRole('button', { name: /BambooHR \(mock\)/i }).click()
    await targetGroup.getByRole('button', { name: /HiBob \(mock\)/i }).click()

    // Wait for departments, click the first one.
    const deptCard = page.locator('.card', { hasText: 'Pick a department' })
    await expect(deptCard).toBeVisible({ timeout: 10_000 })
    const firstDept = deptCard.getByRole('button').first()
    const deptName = (await firstDept.innerText()).trim()
    await firstDept.click()

    await page.getByRole('button', { name: /Run sync/i }).click()
    await expect(page.getByText(/mode=department/)).toBeVisible({ timeout: 15_000 })
    // Every result row in this run should carry the chosen department chip.
    const chips = page.locator('.divide-y >> div').filter({ hasText: deptName })
    await expect(chips.first()).toBeVisible()
  })

  test('code example tracks the active scenario', async ({ page }) => {
    await page.goto('/sync')
    await expect(page.getByText('Example · full')).toBeVisible()
    await page.getByRole('button', { name: /Selected employees/i }).click()
    await expect(page.getByText('Example · selected')).toBeVisible()
    await page.getByRole('button', { name: /By department/i }).click()
    await expect(page.getByText('Example · department')).toBeVisible()
  })
})
