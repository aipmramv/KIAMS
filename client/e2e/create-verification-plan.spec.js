import { test, expect } from '@playwright/test';

test('Create a new verification plan', async ({ page }) => {
  await page.goto('http://localhost:5173/login');

  // Login
  await page.fill('input[type="email"]', 'testadmin@kiams.com');
  await page.fill('input[type="password"]', 'password123');
  await page.click('button[type="submit"]');
  await page.waitForURL('http://localhost:5173/');

  // Navigate to Verification Plans
  await page.click('button:has-text("Asset Transactions")');
  await page.click('a[href="/verification/plans"]');
  await page.waitForURL('http://localhost:5173/verification/plans');

  // Wait for the "New Plan" button to appear
  await page.waitForSelector('button:has-text("New Plan")');

  // Take a screenshot
  await page.screenshot({ path: 'e2e/screenshot.png' });

  // Create a new plan
  await page.click('button:has-text("New Plan")');
  await page.waitForURL('http://localhost:5173/verification/create');

  // Fill in the form
  await page.fill('input[type="text"]', 'Q4 2023 Asset Verification');
  await page.selectOption('select:nth-of-type(1)', { label: 'IT' });
  await page.selectOption('select:nth-of-type(2)', { label: 'Main Office' });
  await page.selectOption('select:nth-of-type(3)', { label: 'Laptops' });
  await page.selectOption('select:nth-of-type(4)', { label: 'In Use' });
  await page.click('button:has-text("Preview Matching Assets")');
  await page.click('button:has-text("Create Plan")');

  // Check that the plan was created
  await page.waitForURL('http://localhost:5173/verification');
  const planName = await page.textContent('td:has-text("Q4 2023 Asset Verification")');
  expect(planName).toBe('Q4 2023 Asset Verification');
});
