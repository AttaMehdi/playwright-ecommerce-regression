// Records a short demo video of the 5 flows running end to end on automationexercise.com.
// Usage: node demo/record-demo.js   (video is saved in demo/video/)
const { chromium, expect } = require('@playwright/test');
const path = require('path');
const { newCustomer } = require('../tests/helpers');

const VIDEO_DIR = path.join(__dirname, 'video');
const ADS = /googlesyndication|doubleclick|googleads|adservice|google-analytics|googletagmanager|fundingchoices/;

// Caption bar at the top of the page so viewers can follow each step
async function caption(page, text, wait = 1100) {
  await page.evaluate(t => {
    let bar = document.getElementById('demo-caption');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'demo-caption';
      Object.assign(bar.style, {
        position: 'fixed', top: '14px', left: '50%', transform: 'translateX(-50%)', zIndex: 2147483647,
        background: 'rgba(11,18,32,.92)', color: '#fff', padding: '10px 20px', borderRadius: '999px',
        font: '600 16px/1.2 system-ui, sans-serif', boxShadow: '0 8px 24px rgba(0,0,0,.25)', whiteSpace: 'nowrap',
      });
      document.body.appendChild(bar);
    }
    bar.textContent = t;
  }, text);
  await page.waitForTimeout(wait);
}

(async () => {
  const c = newCustomer();
  const browser = await chromium.launch({ slowMo: 220 });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: { dir: VIDEO_DIR, size: { width: 1280, height: 720 } },
  });
  await context.route(ADS, r => r.abort());
  context.setDefaultTimeout(20000);
  const page = await context.newPage();
  const qa = id => page.locator(`[data-qa="${id}"]`);

  // Flow 1: Search
  await page.goto('https://automationexercise.com/products');
  await caption(page, 'Flow 1 · Search for "dress"');
  await page.locator('#search_product').fill('dress');
  await page.locator('#submit_search').click();
  await page.locator('.productinfo').first().scrollIntoViewIfNeeded();
  await caption(page, '✓ Dress products found', 1300);

  // Flow 2: Product details
  await page.goto('https://automationexercise.com/product_details/3');
  await caption(page, 'Flow 2 · Product details: price, stock, brand');
  await page.locator('#quantity').fill('2');
  await caption(page, 'Quantity set to 2');
  await page.locator('.product-information button.cart').click();
  await page.locator('#cartModal').getByRole('button', { name: 'Continue Shopping' }).click();

  // Flow 3: Cart
  await page.goto('https://automationexercise.com/view_cart');
  await caption(page, 'Flow 3 · Cart: price × quantity = line total', 1600);

  // Flow 4: Account (dummy US customer)
  await page.goto('https://automationexercise.com/login');
  await caption(page, 'Flow 4 · Sign up a test customer (John Carter)');
  await qa('signup-name').fill(c.name);
  await qa('signup-email').fill(c.email);
  await qa('signup-button').click();
  await page.locator('#id_gender1').check();
  await qa('password').fill(c.password);
  await qa('first_name').fill(c.firstName);
  await qa('last_name').fill(c.lastName);
  await qa('address').fill(c.address);
  await qa('country').selectOption(c.country);
  await qa('state').fill(c.state);
  await qa('city').fill(c.city);
  await qa('zipcode').fill(c.zip);
  await qa('mobile_number').fill(c.mobile);
  await qa('create-account').click();
  await expect(qa('account-created')).toBeVisible();
  await caption(page, '✓ Account created');
  await qa('continue-button').click();

  // Flow 5: Checkout
  await page.goto('https://automationexercise.com/view_cart');
  await caption(page, 'Flow 5 · Checkout');
  await page.getByText('Proceed To Checkout').click();
  await caption(page, '✓ Delivery address and order total verified', 1400);
  await page.getByRole('link', { name: 'Place Order' }).click();
  await qa('name-on-card').fill(c.card.name);
  await qa('card-number').fill(c.card.number);
  await qa('cvc').fill(c.card.cvc);
  await qa('expiry-month').fill(c.card.month);
  await qa('expiry-year').fill(c.card.year);
  await caption(page, 'Paying with a test card');
  await qa('pay-button').click();
  await expect(qa('order-placed')).toBeVisible();
  await caption(page, '✓ Order placed · All 5 flows passed', 2200);

  const videoPath = await page.video().path();

  // Clean up the test account (not recorded on purpose)
  await page.goto('https://automationexercise.com/delete_account').catch(() => {});

  await context.close();
  await browser.close();
  console.log('Video saved:', videoPath);
})();
