// Flow 3: Cart — add and remove items, badge count and cart contents stay in sync
const { test, expect } = require('@playwright/test');
const { login } = require('./helpers');

test.describe('Flow 3: Cart', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('adding two items updates the badge and the cart page', async ({ page }) => {
    await page.getByTestId('add-to-cart-sauce-labs-backpack').click();
    await page.getByTestId('add-to-cart-sauce-labs-bike-light').click();
    await expect(page.getByTestId('shopping-cart-badge')).toHaveText('2');

    await page.getByTestId('shopping-cart-link').click();
    await expect(page.getByTestId('inventory-item')).toHaveCount(2);
    await expect(page.getByTestId('inventory-item-name')).toContainText([
      'Sauce Labs Backpack',
      'Sauce Labs Bike Light',
    ]);
  });

  test('removing an item updates the badge, and the badge disappears at zero', async ({ page }) => {
    await page.getByTestId('add-to-cart-sauce-labs-backpack').click();
    await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
    await page.getByTestId('remove-sauce-labs-backpack').click();
    await expect(page.getByTestId('shopping-cart-badge')).toHaveCount(0);
  });

  test('cart keeps its items after a page reload', async ({ page }) => {
    await page.getByTestId('add-to-cart-sauce-labs-onesie').click();
    await page.reload();
    await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
  });
});
