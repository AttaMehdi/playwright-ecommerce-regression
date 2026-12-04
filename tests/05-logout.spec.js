// Flow 5: Logout & session — logging out ends the session and protects pages
const { test, expect } = require('@playwright/test');
const { login } = require('./helpers');

test.describe('Flow 5: Logout & session', () => {
  test('logout returns to the login page', async ({ page }) => {
    await login(page);
    await page.getByRole('button', { name: 'Open Menu' }).click();
    await page.getByTestId('logout-sidebar-link').click();
    await expect(page.getByTestId('login-button')).toBeVisible();
  });

  test('protected page cannot be opened after logout', async ({ page }) => {
    await login(page);
    await page.getByRole('button', { name: 'Open Menu' }).click();
    await page.getByTestId('logout-sidebar-link').click();
    await page.goto('/inventory.html');
    await expect(page.getByTestId('error')).toContainText('only access');
  });
});
