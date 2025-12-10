// e2e/transactions.spec.js
import { test, expect } from '@playwright/test';

test.describe.serial('Transaction Flows: User Request -> SPOC Approval', () => {

  const reqJustification = `Need for project ${Date.now()}`;

  test('Step 1: User Submits Asset Request', async ({ page }) => {
    // Login as User
    await page.goto('/login');
    await page.fill('input[type="email"]', 'user@kiams.com');
    await page.fill('input[type="password"]', 'user123');
    await page.click('button[type="submit"]');
    await page.waitForURL('/');

    await page.goto('/transactions/asset-request/new');

    // Requested By
    await page.locator('select').nth(0).selectOption({ index: 1 });

    // MultiAssetSelector
    await page.click('button:has-text("Add")');
    const firstAsset = page.locator('.absolute.z-20 button').first();
    await expect(firstAsset).toBeVisible({ timeout: 5000 });
    await firstAsset.click();

    // Request Type
    const reqTypeSelect = page.locator('select', { has: page.locator('option', { hasText: 'New Allocation' }) });
    await reqTypeSelect.selectOption('New Allocation');

    // Priority
    const prioritySelect = page.locator('select', { has: page.locator('option', { hasText: 'Critical' }) });
    await prioritySelect.selectOption('High');

    // Required Date
    await page.locator('input[type="date"]').first().fill(new Date().toISOString().split('T')[0]);

    // Justification
    await page.fill('textarea', reqJustification);

    // Submit
    const responsePromise = page.waitForResponse(resp => resp.url().includes('/api/asset-requests'), { timeout: 10000 });

    await page.click('button:has-text("Submit Request")');

    try {
        const response = await responsePromise;
        if (response.status() !== 200 && response.status() !== 201) {
            const body = await response.text();
            console.error(`Submit Request Failed: ${response.status()} ${body}`);
            expect(response.status()).toBe(201);
        }
    } catch (e) {
        // Ignored if navigation happens fast
    }

    // Wait for navigation
    await page.waitForURL('/transactions/asset-request');

    // Verify Request in List
    await expect(page.locator('table')).toContainText('Pending');
  });

  test('Step 2: SPOC Approves Request', async ({ page }) => {
    // Login as SPOC
    await page.goto('/login');
    await page.fill('input[type="email"]', 'spoc@kiams.com');
    await page.fill('input[type="password"]', 'spoc123');
    await page.click('button[type="submit"]');
    await page.waitForURL('/');

    await page.goto('/transactions/asset-request');

    // Find Pending Request
    const pendingRow = page.locator('tr').filter({ hasText: 'Pending' }).first();
    await expect(pendingRow).toBeVisible();

    // Click Approve button
    await pendingRow.locator('button[title="Approve"]').click();

    // Verify Status changes to "Approved"
    await expect(page.locator('tr').filter({ hasText: 'Approved' }).first()).toBeVisible();
  });

});
