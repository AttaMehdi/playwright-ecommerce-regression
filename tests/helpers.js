const { expect } = require('@playwright/test');

const USERS = {
  standard: 'standard_user',
  locked: 'locked_out_user',
};
const PASSWORD = 'secret_sauce';

/** Logs in through the UI and waits for the product list. */
async function login(page, username = USERS.standard) {
  await page.goto('/');
  await page.getByTestId('username').fill(username);
  await page.getByTestId('password').fill(PASSWORD);
  await page.getByTestId('login-button').click();
  await expect(page).toHaveURL(/inventory\.html/);
}

/** Reads "$29.99" style text and returns 29.99 */
function toPrice(text) {
  return Number(text.replace(/[^0-9.]/g, ''));
}

module.exports = { USERS, PASSWORD, login, toPrice };
