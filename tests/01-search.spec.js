// Flow 1: Search & browse — search, categories and brands show the right products
const { test, expect } = require('./helpers');

test.describe('Flow 1: Search & browse', () => {
  test('searching "dress" returns dress products', async ({ page }) => {
    await page.goto('/products');
    await page.locator('#search_product').fill('dress');
    await page.locator('#submit_search').click();
    await expect(page.locator('h2.title')).toHaveText(/searched products/i);

    const names = await page.locator('.productinfo p').allInnerTexts();
    expect(names.length).toBeGreaterThanOrEqual(3);
    expect(names.filter(n => /dress/i.test(n)).length).toBeGreaterThanOrEqual(3);
  });

  test('searching a product that does not exist returns nothing', async ({ page }) => {
    await page.goto('/products');
    await page.locator('#search_product').fill('zzqxnotaproduct');
    await page.locator('#submit_search').click();
    await expect(page.locator('h2.title')).toHaveText(/searched products/i);
    await expect(page.locator('.productinfo')).toHaveCount(0);
  });

  test('Women > Dress category lists dress products', async ({ page }) => {
    await page.goto('/category_products/1');
    await expect(page.locator('h2.title')).toHaveText(/women - dress products/i);
    expect(await page.locator('.productinfo').count()).toBeGreaterThan(0);
  });

  test('brand filter shows only that brand', async ({ page }) => {
    await page.goto('/brand_products/Polo');
    await expect(page.locator('h2.title')).toHaveText(/brand - polo products/i);
    expect(await page.locator('.productinfo').count()).toBeGreaterThan(0);
  });
});
