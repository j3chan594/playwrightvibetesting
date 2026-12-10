import { type Page, type Locator } from '@playwright/test';

// Locators and actions only. Assertions belong in the spec files.
export class CartPage {
  constructor(private readonly page: Page) {}

  // The only quantity input on the cart page.
  get quantity(): Locator {
    return this.page.getByRole('spinbutton');
  }

  // TODO(testability): the app has no + control. The cart test for it is expected to
  // fail until one exists. Use this locator to check for the control.
  get incrementButton(): Locator {
    return this.page.getByRole('button', { name: '+', exact: true });
  }

  get removeButton(): Locator {
    return this.page.getByRole('button', { name: 'Remove', exact: true });
  }

  get proceedToCheckoutButton(): Locator {
    return this.page.getByRole('button', { name: 'Proceed to Checkout', exact: true });
  }

  get continueShoppingButton(): Locator {
    return this.page.getByRole('button', { name: 'Continue Shopping', exact: true });
  }

  // Filtered to visible elements: the same name also exists, hidden, on the catalog page.
  itemName(name: string): Locator {
    return this.page.getByText(name, { exact: true }).filter({ visible: true });
  }

  // TODO(testability): the summary rows are not labelled for assertions. Subtotal,
  // Shipping, and Total are found by their exact amount text. Recommend an aria-label
  // on each amount (for example "Subtotal") so each value can be asserted by its name.
  // Filtered to visible elements. The same amount can appear more than once in the cart
  // (a row subtotal and the Subtotal), so assertions that use this add .first().
  amount(value: string): Locator {
    return this.page.getByText(`$${value}`, { exact: true }).filter({ visible: true });
  }

  get emptyCartMessage(): Locator {
    return this.page.getByText('Your cart is empty', { exact: true });
  }
}
