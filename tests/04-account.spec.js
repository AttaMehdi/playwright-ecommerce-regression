// Flow 4: Account — sign up, log out, log back in, wrong password is rejected, account deleted
const { test, expect, newCustomer, signUp, deleteAccount } = require('./helpers');

test.describe('Flow 4: Account', () => {
  test('sign up, logout and login again with a new customer', async ({ page }) => {
    const c = newCustomer();
    await signUp(page, c);

    await page.getByRole('link', { name: 'Logout' }).click();
    await expect(page).toHaveURL(/\/login/);

    await page.getByTestId('login-email').fill(c.email);
    await page.getByTestId('login-password').fill(c.password);
    await page.getByTestId('login-button').click();
    await expect(page.getByText(`Logged in as ${c.name}`)).toBeVisible();

    await deleteAccount(page);
  });

  test('wrong password shows an error and does not log in', async ({ page }) => {
    await page.goto('/login');
    await page.getByTestId('login-email').fill('john.carter.nobody@example.com');
    await page.getByTestId('login-password').fill('wrong-password');
    await page.getByTestId('login-button').click();
    await expect(page.getByText('Your email or password is incorrect!')).toBeVisible();
    await expect(page.getByText('Logged in as')).toHaveCount(0);
  });

  test('signing up with an email that already exists is blocked', async ({ page }) => {
    const c = newCustomer();
    await signUp(page, c);
    await page.getByRole('link', { name: 'Logout' }).click();

    await page.getByTestId('signup-name').fill(c.name);
    await page.getByTestId('signup-email').fill(c.email);
    await page.getByTestId('signup-button').click();
    await expect(page.getByText('Email Address already exist!')).toBeVisible();

    // clean up: log in and delete
    await page.getByTestId('login-email').fill(c.email);
    await page.getByTestId('login-password').fill(c.password);
    await page.getByTestId('login-button').click();
    await deleteAccount(page);
  });
});
