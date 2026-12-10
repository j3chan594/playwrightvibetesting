import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { requireEnv } from './fixtures';

// Credentials are read when a test runs, so a missing variable fails with a clear
// message. Values are never printed.
const email = () => requireEnv('TEST_EMAIL');
const password = () => requireEnv('TEST_PASSWORD');

// Same letters, opposite case for each character (password123 -> PASSWORD123).
const swapCase = (s: string) =>
  s.split('').map((c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())).join('');

// Shared assertion for a rejected login (matches test-cases.md):
// the catalog does not open, the sign-in form stays, and an error message is shown.
// The catalog check comes first so a failure names the real defect (the catalog
// opened) rather than a missing error message.
// Depends on role="alert" for the error message, which neither app has yet.
// See the TODO on LoginPage.errorMessage.
async function expectLoginRejected(login: LoginPage) {
  await expect(login.catalogHeading).toBeHidden();
  await expect(login.welcomeHeading).toBeVisible();
  await expect(login.errorMessage).toBeVisible();
}

// Each test starts on a fresh, logged-out page. Login tests must not use the
// authedPage fixture, because they test the login screen itself.

test.describe('Login: positive', () => {
  test('LOGIN-POS-01 Login accepts valid demo credentials and opens the catalog', async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.signIn(email(), password());

    await expect(login.catalogHeading).toBeVisible();
    await expect(login.welcomeHeading).toBeHidden();
  });

  test('LOGIN-POS-02 Login masks the password as it is typed (REG-01)', async ({ page }) => {
    test.fail(); // Known bug: Surprise LOGIN-3. Observed: type is "text", expected "password".
    const login = new LoginPage(page);
    await login.goto();
    await login.passwordField.fill(password());

    await expect(login.passwordField).toHaveAttribute('type', 'password');
  });

  test('LOGIN-POS-03 Login stays signed in after a page reload', async ({ page }) => {
    test.fail(); // Known bug: Surprise LOGIN-8. Observed: after reload the catalog heading is not found.
    const login = new LoginPage(page);
    await login.goto();
    await login.signIn(email(), password());
    await expect(login.catalogHeading).toBeVisible();

    await page.reload();

    await expect(login.catalogHeading).toBeVisible();
    await expect(login.welcomeHeading).toBeHidden();
  });

  test('LOGIN-POS-04 Login asks for an email address', async ({ page }) => {
    test.fail(); // Known bug: Surprise LOGIN-1. Observed: accessible name is "Username".
    const login = new LoginPage(page);
    await login.goto();

    await expect(login.identifierField).toHaveAccessibleName(/email/i);
  });
});

test.describe('Login: negative', () => {
  test('LOGIN-NEG-01 Login rejects empty fields with an error (REG-02)', async ({ page }) => {
    test.fail(); // Known bug: Surprise LOGIN-4. Observed: catalog opens after a blank sign-in (app.js buggyLogin).
    const login = new LoginPage(page);
    await login.goto();
    await login.signIn('', '');

    await expectLoginRejected(login);
  });

  test('LOGIN-NEG-02 Login rejects an empty password', async ({ page }) => {
    test.fail(); // Known bug: Surprise LOGIN-4 / LOGIN-7. Observed: catalog opens with a blank password (app.js buggyLogin, lines 82-84).
    const login = new LoginPage(page);
    await login.goto();
    await login.signIn(email(), '');

    await expectLoginRejected(login);
  });

  test('LOGIN-NEG-03 Login rejects an empty username', async ({ page }) => {
    test.fail(); // Known bug: Surprise LOGIN-4 / LOGIN-7. Observed: catalog opens with a blank username (app.js buggyLogin, lines 82-84).
    const login = new LoginPage(page);
    await login.goto();
    await login.signIn('', password());

    await expectLoginRejected(login);
  });

  test('LOGIN-NEG-04 Login rejects an email without @', async ({ page }) => {
    test.fail(); // Known bug: Surprise LOGIN-2. Observed: catalog opens for "notanemail" (app.js buggyLogin).
    const login = new LoginPage(page);
    await login.goto();
    await login.signIn('notanemail', password());

    await expectLoginRejected(login);
  });

  test('LOGIN-NEG-05 Login rejects an email with no domain', async ({ page }) => {
    test.fail(); // Known bug: Surprise LOGIN-2 / LOGIN-7. Observed: catalog opens for "demo@" (app.js buggyLogin, lines 82-84).
    const login = new LoginPage(page);
    await login.goto();
    await login.signIn('demo@', password());

    await expectLoginRejected(login);
  });

  test('LOGIN-NEG-06 Login rejects a wrong password (REG-03)', async ({ page }) => {
    test.fail(); // Known bug: Surprise LOGIN-7. Observed: catalog opens with a wrong password (app.js buggyLogin).
    const login = new LoginPage(page);
    await login.goto();
    await login.signIn(email(), 'wrongpassword999');

    await expectLoginRejected(login);
  });

  test('LOGIN-NEG-07 Login rejects an unknown account', async ({ page }) => {
    test.fail(); // Known bug: Surprise LOGIN-7. Observed: catalog opens for an unknown account (app.js buggyLogin, lines 82-84).
    const login = new LoginPage(page);
    await login.goto();
    await login.signIn('nobody@techshop.com', password());

    await expectLoginRejected(login);
  });

  test('LOGIN-NEG-08 Failed login stays on the login page', async ({ page }) => {
    test.fail(); // Known bug: Surprise LOGIN-7. Observed: after a failed login the welcome heading is not found.
    const login = new LoginPage(page);
    await login.goto();
    await login.signIn(email(), 'wrongpassword999');

    await expect(login.welcomeHeading).toBeVisible();
    await expect(login.catalogHeading).toBeHidden();
  });
});

test.describe('Login: edge', () => {
  test('LOGIN-EDGE-01 Login rejects whitespace-only fields', async ({ page }) => {
    test.fail(); // Known bug: Surprise LOGIN-4 / LOGIN-7. Observed: catalog opens with whitespace-only fields (app.js buggyLogin).
    const login = new LoginPage(page);
    await login.goto();
    await login.signIn('   ', '   ');

    await expectLoginRejected(login);
  });

  test('LOGIN-EDGE-02 Login rejects a password with swapped letter case', async ({ page }) => {
    test.fail(); // Known bug: Surprise LOGIN-7. Observed: catalog opens with "PASSWORD123" (app.js buggyLogin).
    const login = new LoginPage(page);
    await login.goto();
    await login.signIn(email(), swapCase(password()));

    await expectLoginRejected(login);
  });
});

test.describe('Login: regression', () => {
  test('REG-13 Navbar is hidden on the login page', async ({ page }) => {
    test.fail(); // Known bug: Catalog surprise 6. Observed: navigation is visible on the login page.
    const login = new LoginPage(page);
    await login.goto();

    await expect(login.navbar).toBeHidden();
  });
});
