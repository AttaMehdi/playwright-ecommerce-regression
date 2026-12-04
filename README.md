# Playwright E-commerce Regression Suite

Automated regression tests for the 5 core workflows of an e-commerce store, written in **Playwright (JavaScript)** by [Syed Atta Mehdi](https://attamehdi.github.io).

Tests run against the public [Sauce Labs demo store](https://www.saucedemo.com), a site built for test automation practice.

## The 5 workflows

| # | Flow | What is checked |
|---|------|-----------------|
| 1 | **Login** | Valid login, locked-out user error, empty-form validation |
| 2 | **Product catalog** | Price and name sorting, product detail matches the list |
| 3 | **Cart** | Add/remove items, badge count, cart survives a reload |
| 4 | **Checkout** | Required-field validation, item total + tax = order total, order completes |
| 5 | **Logout & session** | Logout works, protected pages are blocked after logout |

13 tests × 2 browser profiles (Desktop Chrome, Pixel 5 mobile) = **26 test runs**.

## Run it

```bash
npm install
npx playwright install chromium
npm test            # run all tests headless
npm run test:headed # watch the browser
npm run report      # open the HTML report
```

## Approach

- Locators use the site's `data-test` attributes (`getByTestId`) so tests don't break on styling changes.
- A shared `login()` helper keeps each test short and focused on one behaviour.
- Assertions check business rules, not just visibility (sorted order, price totals, session state).
- Screenshots on failure and traces on retry for fast debugging.
