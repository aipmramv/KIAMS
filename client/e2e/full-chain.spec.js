// e2e/full-chain.spec.js
import { test, expect } from '@playwright/test';

test.describe('Full Chain Asset Lifecycle', () => {

  const assetName = `Auto Asset ${Date.now()}`;
  const assetNumber = `AST-${Date.now()}`;
  const kmNumber = `KM-${Date.now()}`;

  test('Complete Lifecycle', async ({ page }) => {
    // 1. ADMIN CREATES ASSET
    await page.goto('/login');
    await page.fill('input[type="email"]', 'admin@kiams.com');
    await page.fill('input[type="password"]', 'admin123');
    await page.click('button[type="submit"]');
    await page.waitForURL('/');

    await page.click('a[href="/assets"]');
    await page.click('a[href="/assets/new"]');

    // Fill Identification
    await page.fill('input[name="asset_number"]', assetNumber);
    await page.fill('input[name="km_number"]', kmNumber);
    await page.fill('textarea[name="description"]', assetName);
    await page.fill('input[name="purchase_value"]', '50000');

    // Selects
    await page.selectOption('select[name="classification"]', { label: 'Electronics' });
    await page.selectOption('select[name="location"]', { label: 'Headquarters' });
    await page.selectOption('select[name="department"]', { label: 'Information Technology' });
    await page.selectOption('select[name="current_status"]', { label: 'In Stock' });

    // Save
    await page.click('button:has-text("Save Asset")');

    // Verify redirection to Asset List and asset presence
    await page.waitForURL('/assets');

    // Verify asset appears in the list
    await page.fill('input[placeholder*="Search"]', assetNumber);
    await page.keyboard.press('Enter');

    // Wait for filter
    await expect(page.locator(`text=${assetNumber}`)).toBeVisible();
  });
});
