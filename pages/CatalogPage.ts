import { type Page, type Locator } from '@playwright/test';
import { LoginPage } from './LoginPage';

// Position of each product in the grid (CAT-1 order).
export const PRODUCT = {
  headphones: { index: 0, name: 'Wireless Headphones' },
  hub: { index: 1, name: 'USB-C Hub 7-in-1' },
  keyboard: { index: 2, name: 'Mechanical Keyboard' },
  webcam: { index: 3, name: 'Webcam HD 1080p' },
} as const;

// Locators and actions only. Assertions belong in the spec files.
export class CatalogPage {
  constructor(private readonly page: Page) {}

  // Browse the catalog as a guest. No login is needed for cart or checkout tests.
  async openAsGuest(): Promise<void> {
    const login = new LoginPage(this.page);
    await login.goto();
    await login.browseAsGuestButton.click();
  }

  // TODO(testability): product cards have no role or label, so the Add to Cart
  // button is found by its position in the grid. Recommend role="article" with an
  // aria-label holding the product name, so this can be scoped by name.
  addToCartButton(index: number): Locator {
    return this.page.getByRole('button', { name: 'Add to Cart', exact: true }).nth(index);
  }

  async addToCart(product: { index: number }): Promise<void> {
    await this.addToCartButton(product.index).click();
  }

  // TODO(testability): the discounted price has no label or role. It is found by
  // position: each card shows an original price and then a discounted price, so the
  // discounted price for card N is match 2N+1 of the price pattern. Recommend
  // aria-label on each price so this can be found by product name.
  discountedPrice(product: { index: number }): Locator {
    return this.page.getByText(/^\$\d+\.\d{2}$/).nth(product.index * 2 + 1);
  }

  // The Cart element also contains the count badge, so an exact match finds nothing.
  get cartLink(): Locator {
    return this.page.getByRole('navigation').getByText('Cart');
  }

  get productsLink(): Locator {
    return this.page.getByRole('navigation').getByText('Products', { exact: true });
  }

  // TODO(testability): the navbar cart count is a plain <span> with no label. Recommend
  // aria-label="Cart items" on it. Until then this matches any number in the navbar.
  get cartCount(): Locator {
    return this.page.getByRole('navigation').getByText(/^-?\d+$/);
  }
}
