import { test, expect } from './fixtures';
import { CatalogPage, PRODUCT } from '../pages/CatalogPage';
import { CartPage } from '../pages/CartPage';

// Run only this file's tests with a visible browser window. Other spec files stay headless.
test.use({ headless: false });


// Cart cases from test-cases.md (CART-*). Each test starts from the guest catalog
// with an empty cart (guestPage fixture), so tests run in any order.

test.describe('Cart: positive', () => {
  test('CART-POS-01 Add to Cart puts a product in the cart and updates the cart count', async ({ guestPage }) => {
    const catalog = new CatalogPage(guestPage);
    await catalog.addToCart(PRODUCT.headphones);

    await expect(catalog.cartCount).toHaveText('1');
  });

  test('CART-POS-02 Cart shows name, unit price, quantity, line total, and order total', async ({ guestPage }) => {
    const catalog = new CatalogPage(guestPage);
    const cart = new CartPage(guestPage);
    await catalog.addToCart(PRODUCT.headphones);
    await catalog.cartLink.click();

    await expect(cart.itemName(PRODUCT.headphones.name)).toBeVisible();
    await expect(cart.quantity).toHaveValue('1');
    await expect(cart.amount('88.19').first()).toBeVisible();
    await expect(cart.amount('93.18').first()).toBeVisible();
  });

  test('CART-POS-03 Increment raises the quantity by one', async ({ guestPage }) => {
    test.fail(); // Known bug: Surprise CART-3. Observed: no "+" control exists (element not found).
    const catalog = new CatalogPage(guestPage);
    const cart = new CartPage(guestPage);
    await catalog.addToCart(PRODUCT.headphones);
    await catalog.cartLink.click();

    // The control is missing today. The assertion below is the bug itself.
    await expect(cart.incrementButton).toBeVisible();
    await cart.incrementButton.click();

    await expect(cart.quantity).toHaveValue('2');
  });

  test('CART-POS-04 Quantity 2 updates the line total and order total (REG-06)', async ({ guestPage }) => {
    test.fail(); // Known bug: Surprise CART-2. Observed: totals stay at $88.19 when quantity is 2; no "$176.38" shown.
    const catalog = new CatalogPage(guestPage);
    const cart = new CartPage(guestPage);
    await catalog.addToCart(PRODUCT.headphones);
    await catalog.cartLink.click();

    await cart.quantity.fill('2');
    await cart.quantity.press('Tab');

    await expect(cart.amount('176.38').first()).toBeVisible();
    await expect(cart.amount('181.37').first()).toBeVisible();
  });

  test('CART-POS-05 Remove deletes the item and updates the totals', async ({ guestPage }) => {
    test.fail(); // Known bug: Surprise CART-4. Observed: item row removed, but totals stay at $88.19 and $93.18 (no "$0.00").
    const catalog = new CatalogPage(guestPage);
    const cart = new CartPage(guestPage);
    await catalog.addToCart(PRODUCT.headphones);
    await catalog.cartLink.click();

    await cart.removeButton.click();

    await expect(cart.itemName(PRODUCT.headphones.name)).toBeHidden();
    await expect(cart.amount('0.00').first()).toBeVisible();
  });

  test('CART-POS-06 Cart keeps its items when the user moves between pages', async ({ guestPage }) => {
    const catalog = new CatalogPage(guestPage);
    const cart = new CartPage(guestPage);
    await catalog.addToCart(PRODUCT.headphones);
    await catalog.productsLink.click();
    await catalog.cartLink.click();

    await expect(cart.itemName(PRODUCT.headphones.name)).toBeVisible();
    await expect(catalog.cartCount).toHaveText('1');
  });

  test('CART-POS-07 Subtotal and Total add up across several products', async ({ guestPage }) => {
    const catalog = new CatalogPage(guestPage);
    const cart = new CartPage(guestPage);
    await catalog.addToCart(PRODUCT.headphones);
    await catalog.addToCart(PRODUCT.keyboard);
    await catalog.cartLink.click();

    await expect(cart.amount('216.88').first()).toBeVisible();
    await expect(cart.amount('221.87').first()).toBeVisible();
  });

  test('CART-POS-08 Removing one of two products keeps the other and updates the totals', async ({ guestPage }) => {
    test.fail(); // Known bug: Surprise CART-4. Observed: the other product stays, but no "$133.68" total is shown (totals stale).
    const catalog = new CatalogPage(guestPage);
    const cart = new CartPage(guestPage);
    await catalog.addToCart(PRODUCT.headphones);
    await catalog.addToCart(PRODUCT.keyboard);
    await catalog.cartLink.click();

    // Rows appear in the order they were added, so the first Remove is the headphones row.
    await cart.removeButton.first().click();

    await expect(cart.itemName(PRODUCT.headphones.name)).toBeHidden();
    await expect(cart.itemName(PRODUCT.keyboard.name)).toBeVisible();
    await expect(cart.amount('128.69').first()).toBeVisible();
    await expect(cart.amount('133.68').first()).toBeVisible();
  });
});

test.describe('Cart: negative', () => {
  test('CART-NEG-01 Empty cart shows "Your cart is empty" after the last item is removed', async ({ guestPage }) => {
    test.fail(); // Known bug: Surprise CART-5. Observed: the message is not in the page (element not found).
    const catalog = new CatalogPage(guestPage);
    const cart = new CartPage(guestPage);
    await catalog.addToCart(PRODUCT.headphones);
    await catalog.cartLink.click();
    await cart.removeButton.click();

    await expect(cart.emptyCartMessage).toBeVisible();
  });

  test('CART-NEG-02 Order under $10.00 is rejected with "Minimum order value is $10.00"', async () => {
    // Untestable: every product costs more than $10 (cheapest is $34.47), so no
    // order under $10 can be built. Needs a fixture product priced under $10.
    test.fixme();
  });

  test('CART-NEG-03 Opening the cart with nothing in it shows "Your cart is empty"', async ({ guestPage }) => {
    test.fail(); // Known bug: Surprise CART-5. Observed: the message is not in the page (element not found).
    const catalog = new CatalogPage(guestPage);
    const cart = new CartPage(guestPage);
    await catalog.cartLink.click();

    await expect(cart.emptyCartMessage).toBeVisible();
  });

  test('CART-NEG-04 Quantity 1.5 is not accepted', async ({ guestPage }) => {
    const catalog = new CatalogPage(guestPage);
    const cart = new CartPage(guestPage);
    await catalog.addToCart(PRODUCT.headphones);
    await catalog.cartLink.click();

    await cart.quantity.fill('1.5');
    await cart.quantity.press('Tab');

    await expect(cart.quantity).not.toHaveValue('1.5');
  });
});

test.describe('Cart: edge', () => {
  test('CART-EDGE-01 Quantity 1 is accepted, the minimum allowed value', async ({ guestPage }) => {
    const catalog = new CatalogPage(guestPage);
    const cart = new CartPage(guestPage);
    await catalog.addToCart(PRODUCT.headphones);
    await catalog.cartLink.click();

    await expect(cart.quantity).toHaveValue('1');
    await expect(cart.amount('93.18').first()).toBeVisible();
  });

  test('CART-EDGE-02 Quantity 0 (just below the minimum) is rejected', async ({ guestPage }) => {
    test.fail(); // Known bug: Surprise CART-3. Observed: navbar count shows "0".
    const catalog = new CatalogPage(guestPage);
    const cart = new CartPage(guestPage);
    await catalog.addToCart(PRODUCT.headphones);
    await catalog.cartLink.click();

    await cart.quantity.fill('0');
    await cart.quantity.press('Tab');

    await expect(catalog.cartCount).not.toHaveText('0');
  });

  test('CART-EDGE-03 Quantity -1 (below the minimum) is rejected', async ({ guestPage }) => {
    test.fail(); // Known bug: Surprise CART-3. Observed: navbar count shows "-1".
    const catalog = new CatalogPage(guestPage);
    const cart = new CartPage(guestPage);
    await catalog.addToCart(PRODUCT.headphones);
    await catalog.cartLink.click();

    await cart.quantity.fill('-1');
    await cart.quantity.press('Tab');

    await expect(catalog.cartCount).not.toHaveText('-1');
  });

  test('CART-EDGE-04 Setting the quantity back to 1 restores the original totals', async ({ guestPage }) => {
    // Passes today for the wrong reason: totals never change with quantity (CART-POS-04),
    // so returning to 1 also shows the original totals. Useful once CART-POS-04 is fixed.
    const catalog = new CatalogPage(guestPage);
    const cart = new CartPage(guestPage);
    await catalog.addToCart(PRODUCT.headphones);
    await catalog.cartLink.click();

    await cart.quantity.fill('2');
    await cart.quantity.press('Tab');
    await cart.quantity.fill('1');
    await cart.quantity.press('Tab');

    await expect(cart.amount('88.19').first()).toBeVisible();
    await expect(cart.amount('93.18').first()).toBeVisible();
  });
});
