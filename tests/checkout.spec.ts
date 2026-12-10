import { type Page } from '@playwright/test';
import { test, expect } from './fixtures';
import { CatalogPage, PRODUCT } from '../pages/CatalogPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';

// Checkout cases from test-cases.md (CO-*, and REG-07 to REG-11).
// Every case starts on the normal user path: add an item, open the cart, click
// "Proceed to Checkout". The blocker (Surprise CO-1) stops that path today.

type Field = 'firstName' | 'lastName' | 'email' | 'phone' | 'cardNumber' | 'expiry' | 'cvv';

// Reject rows: one field is set to a value the spec forbids. Everything else is valid.
const REJECT_ROWS: Array<{ id: string; title: string; field: Field; value: string }> = [
  { id: 'CO-NEG-02', title: 'Invalid email is rejected', field: 'email', value: 'notanemail' },
  { id: 'CO-NEG-03', title: 'Card number with 4 digits is rejected', field: 'cardNumber', value: '1234' },
  { id: 'CO-NEG-04', title: 'Phone with 3 digits is rejected', field: 'phone', value: '123' },
  { id: 'CO-NEG-05', title: 'Expiry with an invalid month is rejected', field: 'expiry', value: '13/27' },
  { id: 'CO-NEG-06', title: 'Expiry in the past is rejected', field: 'expiry', value: '01/20' },
  { id: 'CO-NEG-07', title: 'CVV with 2 digits is rejected', field: 'cvv', value: '12' },
  { id: 'CO-NEG-08', title: 'CVV with letters is rejected', field: 'cvv', value: 'abc' },
  { id: 'CO-NEG-09', title: 'Card number with letters is rejected', field: 'cardNumber', value: '4111aaaa11111111' },
  { id: 'CO-NEG-10', title: 'Phone with letters is rejected', field: 'phone', value: 'abcdefghij' },
  { id: 'CO-NEG-11', title: 'Expiry without the MM/YY slash is rejected', field: 'expiry', value: '1227' },
  { id: 'CO-NEG-12', title: 'Whitespace-only first name is rejected', field: 'firstName', value: '   ' },
  { id: 'CO-EDGE-02', title: 'Card with 15 digits is rejected', field: 'cardNumber', value: '411111111111111' },
  { id: 'CO-EDGE-03', title: 'Card with 17 digits is rejected', field: 'cardNumber', value: '41111111111111111' },
  { id: 'CO-EDGE-05', title: 'Phone with 9 digits is rejected', field: 'phone', value: '555010012' },
  { id: 'CO-EDGE-06', title: 'Phone with 11 digits is rejected', field: 'phone', value: '55501001234' },
  { id: 'CO-EDGE-08', title: 'CVV with 4 digits is rejected', field: 'cvv', value: '1234' },
  { id: 'CO-EDGE-10', title: 'Expiry one month in the past is rejected', field: 'expiry', value: '11/26' },
  { id: 'CO-EDGE-11', title: 'Blank CVV alone blocks the order', field: 'cvv', value: '' },
];

// Accept rows: the value is valid, so the order must be placed.
// CO-EDGE-09 (current month) needs the team to confirm the rule first.
const ACCEPT_ROWS: Array<{ id: string; title: string; field: Field; value: string }> = [
  { id: 'CO-EDGE-01', title: 'Card with exactly 16 digits is accepted', field: 'cardNumber', value: '4111111111111111' },
  { id: 'CO-EDGE-04', title: 'Phone with exactly 10 digits is accepted', field: 'phone', value: '5550100123' },
  { id: 'CO-EDGE-07', title: 'CVV with exactly 3 digits is accepted', field: 'cvv', value: '123' },
  { id: 'CO-EDGE-09', title: 'Expiry in the current month is accepted (rule to confirm)', field: 'expiry', value: '12/26' },
];

// Reach the checkout form the normal way. This assertion is the CO-1 check: the
// "Proceed to Checkout" button must open the form.
async function openCheckout(guestPage: Page) {
  const catalog = new CatalogPage(guestPage);
  const cart = new CartPage(guestPage);
  const checkout = new CheckoutPage(guestPage);
  await catalog.addToCart(PRODUCT.headphones);
  await catalog.cartLink.click();
  await cart.proceedToCheckoutButton.click();
  await expect(checkout.firstName).toBeVisible();
  return checkout;
}

test.describe('Checkout: positive', () => {
  test('CO-POS-01 Proceed to Checkout opens the checkout form (REG-09, blocker)', async ({ guestPage }) => {
    test.fail(); // Known bug: Surprise CO-1 (blocker). Observed: the checkout form stays hidden after Proceed to Checkout, so this case cannot reach its own check.
    const catalog = new CatalogPage(guestPage);
    const cart = new CartPage(guestPage);
    const checkout = new CheckoutPage(guestPage);
    await catalog.addToCart(PRODUCT.headphones);
    await catalog.cartLink.click();
    await cart.proceedToCheckoutButton.click();

    await expect(checkout.firstName).toBeVisible();
  });

  test('CO-POS-02 Checkout form has all seven required fields', async ({ guestPage }) => {
    test.fail(); // Known bug: Surprise CO-1 (blocker). Observed: the checkout form stays hidden after Proceed to Checkout, so this case cannot reach its own check.
    const checkout = await openCheckout(guestPage);

    await expect(checkout.firstName).toBeVisible();
    await expect(checkout.lastName).toBeVisible();
    await expect(checkout.email).toBeVisible();
    await expect(checkout.phone).toBeVisible();
    await expect(checkout.cardNumber).toBeVisible();
    await expect(checkout.expiry).toBeVisible();
    await expect(checkout.cvv).toBeVisible();
  });

  test('CO-POS-03 A valid order is placed and confirmed with order reference, items, and total (REG-11)', async ({ guestPage }) => {
    test.fail(); // Known bug: Surprise CO-1 (blocker). Observed: the checkout form stays hidden after Proceed to Checkout, so this case cannot reach its own check.
    const checkout = await openCheckout(guestPage);
    await checkout.fillValid();
    await checkout.placeOrderButton.click();

    await expect(checkout.confirmationHeading).toBeVisible();
    await expect(checkout.orderReference).toBeVisible();
  });
});

test.describe('Checkout: negative', () => {
  test('CO-NEG-01 Empty submission is rejected (REG-10)', async ({ guestPage }) => {
    test.fail(); // Known bug: Surprise CO-1 (blocker). Observed: the checkout form stays hidden after Proceed to Checkout, so this case cannot reach its own check.
    const checkout = await openCheckout(guestPage);
    await checkout.placeOrderButton.click();

    await expect(checkout.confirmationHeading).toBeHidden();
    await expect(checkout.errorMessage).toBeVisible();
  });

  for (const row of REJECT_ROWS.filter((r) => r.id.startsWith('CO-NEG'))) {
    test(`${row.id} ${row.title}`, async ({ guestPage }) => {
      test.fail(); // Known bug: Surprise CO-1 (blocker). Observed: the checkout form stays hidden after Proceed to Checkout, so this case cannot reach its own check.
      const checkout = await openCheckout(guestPage);
      await checkout.fillValid();
      await checkout[row.field].fill(row.value);
      await checkout.placeOrderButton.click();

      await expect(checkout.confirmationHeading).toBeHidden();
      await expect(checkout.errorMessage).toBeVisible();
    });
  }
});

test.describe('Checkout: edge', () => {
  for (const row of REJECT_ROWS.filter((r) => r.id.startsWith('CO-EDGE'))) {
    test(`${row.id} ${row.title}`, async ({ guestPage }) => {
      test.fail(); // Known bug: Surprise CO-1 (blocker). Observed: the checkout form stays hidden after Proceed to Checkout, so this case cannot reach its own check.
      const checkout = await openCheckout(guestPage);
      await checkout.fillValid();
      await checkout[row.field].fill(row.value);
      await checkout.placeOrderButton.click();

      await expect(checkout.confirmationHeading).toBeHidden();
      await expect(checkout.errorMessage).toBeVisible();
    });
  }

  for (const row of ACCEPT_ROWS) {
    test(`${row.id} ${row.title}`, async ({ guestPage }) => {
      test.fail(); // Known bug: Surprise CO-1 (blocker). Observed: the checkout form stays hidden after Proceed to Checkout, so this case cannot reach its own check.
      const checkout = await openCheckout(guestPage);
      await checkout.fillValid();
      await checkout[row.field].fill(row.value);
      await checkout.placeOrderButton.click();

      await expect(checkout.confirmationHeading).toBeVisible();
    });
  }
});
