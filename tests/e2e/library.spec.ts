import { test, expect } from '@playwright/test'

test.describe('tsdown-template Library E2E Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/test-page.html')
  })

  test('should load library and display version info', async ({ page }) => {
    const output = page.locator('#output')
    await expect(output).toContainText('Version:')
    await expect(output).toContainText('Development Mode:')
  })
})
