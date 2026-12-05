// Flow 3: Cart — add and remove items, every line total = price x quantity
const { test, expect, toPrice, addFromList } = require('./helpers');

test.describe('Flow 3: Cart', () => {
  test('two products in the cart, each line total is correct', async ({ page }) => {
    await page.goto('/products');
    await addFromList(page, 1);
    await addFromList(page, 2);
    await page.goto('/view_cart');

    const rows = page.locator('#cart_info_table tbody tr');
    await expect(rows).toHaveCount(2);
    for (let i = 0; i < 2; i++) {
      const r = rows.nth(i);
      const price = toPrice(await r.locator('.cart_price').innerText());
      const qty = Number(await r.locator('.cart_quantity').innerText());
      expect(toPrice(await r.locator('.cart_total').innerText())).toBe(price * qty);
    }
  });

  test('removing items updates the cart until it is empty', async ({ page }) => {
    await page.goto('/products');
    await addFromList(page, 1);
    await addFromList(page, 2);
    await page.goto('/view_cart');

    const rows = page.locator('#cart_info_table tbody tr');
    await rows.first().locator('.cart_quantity_delete').click();
    await expect(rows).toHaveCount(1);
    await rows.first().locator('.cart_quantity_delete').click();
    await expect(page.locator('#empty_cart')).toBeVisible();
  });
});
