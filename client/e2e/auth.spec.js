// e2e/auth.spec.js
import { test, expect } from '@playwright/test';

test.describe('Authentication & Security', () => {

  test('Admin Login and Role Verification', async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[type="email"]', 'admin@kiams.com');
    await page.fill('input[type="password"]', 'admin123');
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL('/');
    // Check for Admin specific elements
    await expect(page.getByRole('button', { name: 'Administration' })).toBeVisible();
  });

  test('SPOC Login and Role Verification', async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[type="email"]', 'spoc@kiams.com');
    await page.fill('input[type="password"]', 'spoc123');
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL('/');
    await expect(page.getByRole('link', { name: 'Asset Management' })).toBeVisible();
  });

  test('User Login and Role Verification', async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[type="email"]', 'user@kiams.com');
    await page.fill('input[type="password"]', 'user123');
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL('/');
    await expect(page.getByRole('link', { name: 'Dashboard' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Administration' })).not.toBeVisible();
  });

  test('Logout Functionality', async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[type="email"]', 'admin@kiams.com');
    await page.fill('input[type="password"]', 'admin123');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL('/');

    await page.click('button:has-text("Logout")');
    await expect(page).toHaveURL('/login');
  });
});
