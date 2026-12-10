import { test as base, expect, type Page } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { CatalogPage } from '../pages/CatalogPage';

// Read a required credential from the environment. Fail with a clear message
// that names the variable, never with its value.
export function requireEnv(name: 'TEST_EMAIL' | 'TEST_PASSWORD'): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing environment variable ${name}. Set it in your shell, or copy .env.example to .env and fill it in.`,
    );
  }
  return value;
}

type Fixtures = {
  // A page that is already signed in. Tests ask for it by name.
  authedPage: Page;
  // The catalog, opened as a guest. Cart and checkout tests use it, so they need
  // no login. Each test gets a fresh page, so the cart starts empty.
  guestPage: Page;
};

export const test = base.extend<Fixtures>({
  guestPage: async ({ page }, use) => {
    const catalog = new CatalogPage(page);
    await catalog.openAsGuest();
    await expect(page.getByRole('heading', { name: 'Our Products', exact: true })).toBeVisible();

    await use(page);
  },

  authedPage: async ({ page }, use) => {
    const email = requireEnv('TEST_EMAIL');
    const password = requireEnv('TEST_PASSWORD');

    const login = new LoginPage(page);
    await login.goto();
    await login.signIn(email, password);

    // Confirm the login worked before handing the page over. If sign-in
    // failed, the fixture fails here, so no test runs on a logged-out page.
    await expect(login.catalogHeading).toBeVisible();

    await use(page);
  },
});

export { expect };
