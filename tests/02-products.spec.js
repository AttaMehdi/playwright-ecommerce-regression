// Flow 2: Product catalog — sorting works and product detail matches the list
const { test, expect } = require('@playwright/test');
const { login, toPrice } = require('./helpers');

test.describe('Flow 2: Product catalog', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('sort by price low to high orders the list correctly', async ({ page }) => {
    await page.getByTestId('product-sort-container').selectOption('lohi');
    const prices = (await page.getByTestId('inventory-item-price').allTextContents()).map(toPrice);
    expect(prices.length).toBeGreaterThan(0);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test('sort by name Z to A orders the list correctly', async ({ page }) => {
    await page.getByTestId('product-sort-container').selectOption('za');
    const names = await page.getByTestId('inventory-item-name').allTextContents();
    expect(names).toEqual([...names].sort().reverse());
  });

  test('product detail page shows the same name and price as the list', async ({ page }) => {
    const firstName = await page.getByTestId('inventory-item-name').first().textContent();
    const firstPrice = await page.getByTestId('inventory-item-price').first().textContent();
    await page.getByTestId('inventory-item-name').first().click();
    await expect(page.getByTestId('inventory-item-name')).toHaveText(firstName);
    await expect(page.getByTestId('inventory-item-price')).toHaveText(firstPrice);
  });
});
