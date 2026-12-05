// Flow 2: Product details — key info is shown and the chosen quantity reaches the cart
const { test, expect, toPrice } = require('./helpers');

test.describe('Flow 2: Product details', () => {
  test('product page shows name, category, price, availability and brand', async ({ page }) => {
    await page.goto('/product_details/1');
    const info = page.locator('.product-information');
    await expect(info.locator('h2')).toHaveText('Blue Top');
    await expect(info).toContainText('Category: Women > Tops');
    await expect(info).toContainText(/Rs\. \d+/);
    await expect(info).toContainText('Availability: In Stock');
    await expect(info).toContainText('Brand: Polo');
  });

  test('choosing quantity 3 adds 3 to the cart with the right total', async ({ page }) => {
    await page.goto('/product_details/1');
    const price = toPrice(await page.locator('.product-information span span').first().innerText());
    await page.locator('#quantity').fill('3');
    await page.locator('.product-information button.cart').click();
    await page.locator('#cartModal').getByRole('link', { name: 'View Cart' }).click();

    const row = page.locator('#cart_info_table tbody tr').first();
    await expect(row.locator('.cart_quantity')).toHaveText('3');
    expect(toPrice(await row.locator('.cart_total').innerText())).toBe(price * 3);
  });
});
