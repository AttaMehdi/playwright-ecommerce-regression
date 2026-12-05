// Flow 5: Checkout — logged-in customer places an order with a test card
const { test, expect, toPrice, newCustomer, signUp, deleteAccount, addFromList } = require('./helpers');

test.describe('Flow 5: Checkout', () => {
  test('order review shows the right address and total, then the order is placed', async ({ page }) => {
    const c = newCustomer();
    await signUp(page, c);

    await page.goto('/products');
    await addFromList(page, 1);
    await addFromList(page, 2);
    await page.goto('/view_cart');
    const lineTotals = (await page.locator('#cart_info_table .cart_total').allInnerTexts()).map(toPrice);
    await page.getByText('Proceed To Checkout').click();

    // Delivery address = the customer's details
    const delivery = page.locator('#address_delivery');
    await expect(delivery).toContainText(c.name);
    await expect(delivery).toContainText(c.city);
    await expect(delivery).toContainText(c.zip);

    // Order total = sum of the cart lines
    const total = toPrice(await page.locator('.cart_total_price').last().innerText());
    expect(total).toBe(lineTotals.reduce((a, b) => a + b, 0));

    await page.locator('textarea[name="message"]').fill('Please leave at the front desk.');
    await page.getByRole('link', { name: 'Place Order' }).click();

    await page.getByTestId('name-on-card').fill(c.card.name);
    await page.getByTestId('card-number').fill(c.card.number);
    await page.getByTestId('cvc').fill(c.card.cvc);
    await page.getByTestId('expiry-month').fill(c.card.month);
    await page.getByTestId('expiry-year').fill(c.card.year);
    await page.getByTestId('pay-button').click();

    await expect(page.getByTestId('order-placed')).toBeVisible();
    await expect(page.getByText('Congratulations! Your order has been confirmed!')).toBeVisible();

    await deleteAccount(page);
  });
});
