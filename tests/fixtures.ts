import { test as base, expect, type Page } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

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
  // The catalog, signed in with the demo account. Cart and checkout tests use it.
  // The fixed app has no "Browse as Guest" button, so this signs in instead.
  // Each test gets a fresh page, so the cart starts empty.
  guestPage: Page;
};

export const test = base.extend<Fixtures>({
  guestPage: async ({ authedPage }, use) => {
    await use(authedPage);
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
