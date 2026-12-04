// Flow 4: Checkout — required fields are validated, totals add up, order completes
const { test, expect } = require('@playwright/test');
const { login, toPrice } = require('./helpers');

test.describe('Flow 4: Checkout', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.getByTestId('add-to-cart-sauce-labs-backpack').click();
    await page.getByTestId('add-to-cart-sauce-labs-bolt-t-shirt').click();
    await page.getByTestId('shopping-cart-link').click();
    await page.getByTestId('checkout').click();
  });

  test('missing customer details block the next step', async ({ page }) => {
    await page.getByTestId('continue').click();
    await expect(page.getByTestId('error')).toContainText('First Name is required');
    await page.getByTestId('firstName').fill('Atta');
    await page.getByTestId('continue').click();
    await expect(page.getByTestId('error')).toContainText('Last Name is required');
  });

  test('item total + tax equals the order total, then the order completes', async ({ page }) => {
    await page.getByTestId('firstName').fill('Atta');
    await page.getByTestId('lastName').fill('Mehdi');
    await page.getByTestId('postalCode').fill('75500');
    await page.getByTestId('continue').click();

    const itemPrices = (await page.getByTestId('inventory-item-price').allTextContents()).map(toPrice);
    const subtotal = toPrice(await page.getByTestId('subtotal-label').textContent());
    const tax = toPrice(await page.getByTestId('tax-label').textContent());
    const total = toPrice(await page.getByTestId('total-label').textContent());

    const sum = itemPrices.reduce((a, b) => a + b, 0);
    expect(subtotal).toBeCloseTo(sum, 2);
    expect(total).toBeCloseTo(subtotal + tax, 2);

    await page.getByTestId('finish').click();
    await expect(page.getByTestId('complete-header')).toHaveText('Thank you for your order!');
    await expect(page.getByTestId('shopping-cart-badge')).toHaveCount(0);
  });
});
