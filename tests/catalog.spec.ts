import { test, expect } from './fixtures';
import { CatalogPage, PRODUCT } from '../pages/CatalogPage';

// Catalog cases from test-cases.md (CAT-*) and regression cases (REG-04).

test.describe('Catalog: regression', () => {
  test('REG-04 Discounted price matches the badge percentage', async ({ guestPage }) => {
    test.fail(); // Known bug: divides by 1000 (app.js line 93). Observed: "$88.19" shown where "$71.99" is expected. See bug-reports/BUG-discount.md.
    const catalog = new CatalogPage(guestPage);
    await catalog.openAsGuest();

    // Wireless Headphones: $89.99 with a 20% OFF badge, so the discounted price should be $71.99.
    await expect(catalog.discountedPrice(PRODUCT.headphones)).toHaveText('$71.99');
  });
});
