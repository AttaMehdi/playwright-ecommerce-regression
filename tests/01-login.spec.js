// Flow 1: Login — valid user gets in, locked and empty logins show the right error
const { test, expect } = require('@playwright/test');
const { USERS, PASSWORD, login } = require('./helpers');

test.describe('Flow 1: Login', () => {
  test('valid user lands on the products page', async ({ page }) => {
    await login(page);
    await expect(page.getByTestId('title')).toHaveText('Products');
  });

  test('locked-out user sees an error and stays on login', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('username').fill(USERS.locked);
    await page.getByTestId('password').fill(PASSWORD);
    await page.getByTestId('login-button').click();
    await expect(page.getByTestId('error')).toContainText('locked out');
    await expect(page).not.toHaveURL(/inventory/);
  });

  test('empty form asks for a username', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('login-button').click();
    await expect(page.getByTestId('error')).toContainText('Username is required');
  });
});
