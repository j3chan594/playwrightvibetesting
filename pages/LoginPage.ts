import { type Page, type Locator } from '@playwright/test';

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3000';

// Locators and actions only. Assertions belong in the spec files.
export class LoginPage {
  constructor(private readonly page: Page) {}

  // TODO(testability): the first input is labelled "Username", but the spec says
  // "email". This locator matches either label so a test can check the label
  // itself (LOGIN-POS-04).
  get identifierField(): Locator {
    return this.page.getByRole('textbox', { name: /username|email/i });
  }

  // TODO(testability): the password input has no associated <label>. It is also
  // type="text" in the broken app. Once it becomes type="password" it loses its
  // textbox role and this locator stops matching. Recommend <label for="login-pass">
  // (or a data-testid) so this can use getByLabel('Password', { exact: true }).
  get passwordField(): Locator {
    return this.page.getByRole('textbox', { name: 'Password', exact: true });
  }

  get signInButton(): Locator {
    return this.page.getByRole('button', { name: 'Sign In', exact: true });
  }

  get browseAsGuestButton(): Locator {
    return this.page.getByRole('button', { name: 'Browse as Guest', exact: true });
  }

  get welcomeHeading(): Locator {
    return this.page.getByRole('heading', { name: 'Welcome back', exact: true });
  }

  get catalogHeading(): Locator {
    return this.page.getByRole('heading', { name: 'Our Products', exact: true });
  }

  get navbar(): Locator {
    return this.page.getByRole('navigation');
  }

  // TODO(testability): the broken app shows no error message at all. The fixed app
  // shows one in a <div> with no role. Recommend role="alert" on that element so
  // this locator matches. Until then, the error check cannot pass on the fixed app.
  get errorMessage(): Locator {
    return this.page.getByRole('alert');
  }

  async goto(): Promise<void> {
    await this.page.goto(BASE_URL);
  }

  async signIn(identifier: string, password: string): Promise<void> {
    await this.identifierField.fill(identifier);
    await this.passwordField.fill(password);
    await this.signInButton.click();
  }
}
