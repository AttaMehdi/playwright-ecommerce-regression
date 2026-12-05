const base = require('@playwright/test');
const { expect } = base;

// Block third-party ads/trackers so pop-up ads never cover the page during a test
const ADS = /googlesyndication|doubleclick|googleads|adservice|google-analytics|googletagmanager|fundingchoices/;
const test = base.test.extend({
  context: async ({ context }, use) => {
    await context.route(ADS, route => route.abort());
    await use(context);
  },
});

// Dummy US customer used for sign-up and checkout (never real personal data)
function newCustomer() {
  const id = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
  return {
    name: 'John Carter',
    firstName: 'John',
    lastName: 'Carter',
    email: `john.carter.${id}@example.com`,
    password: 'Test@12345',
    address: '350 5th Avenue',
    country: 'United States',
    state: 'New York',
    city: 'New York',
    zip: '10001',
    mobile: '2125550147',
    card: { name: 'John Carter', number: '4111111111111111', cvc: '123', month: '12', year: '2030' },
  };
}

/** "Rs. 1,500" -> 1500 */
function toPrice(text) {
  const m = String(text).match(/\d[\d,]*(\.\d+)?/);
  return m ? Number(m[0].replace(/,/g, '')) : NaN;
}

/** Creates a new account through the sign-up form and leaves the user logged in. */
async function signUp(page, c) {
  await page.goto('/login');
  await page.getByTestId('signup-name').fill(c.name);
  await page.getByTestId('signup-email').fill(c.email);
  await page.getByTestId('signup-button').click();

  await page.locator('#id_gender1').check();
  await page.getByTestId('password').fill(c.password);
  await page.getByTestId('days').selectOption('15');
  await page.getByTestId('months').selectOption('6');
  await page.getByTestId('years').selectOption('1995');
  await page.getByTestId('first_name').fill(c.firstName);
  await page.getByTestId('last_name').fill(c.lastName);
  await page.getByTestId('address').fill(c.address);
  await page.getByTestId('country').selectOption(c.country);
  await page.getByTestId('state').fill(c.state);
  await page.getByTestId('city').fill(c.city);
  await page.getByTestId('zipcode').fill(c.zip);
  await page.getByTestId('mobile_number').fill(c.mobile);
  await page.getByTestId('create-account').click();

  await expect(page.getByTestId('account-created')).toBeVisible();
  await page.getByTestId('continue-button').click();
  await expect(page.getByText(`Logged in as ${c.name}`)).toBeVisible();
}

/** Deletes the logged-in account so test data never piles up on the site. */
async function deleteAccount(page) {
  await page.goto('/delete_account');
  await expect(page.getByTestId('account-deleted')).toBeVisible();
}

/** Adds a product from the listing and closes the "Added!" pop-up. */
async function addFromList(page, productId) {
  await page.locator(`.productinfo a.add-to-cart[data-product-id="${productId}"]`).click();
  await expect(page.locator('#cartModal')).toContainText('Added!');
  await page.locator('#cartModal').getByRole('button', { name: 'Continue Shopping' }).click();
}

module.exports = { test, expect, newCustomer, toPrice, signUp, deleteAccount, addFromList };
