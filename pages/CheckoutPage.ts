import { type Page, type Locator } from '@playwright/test';

// Locators and actions only. Assertions belong in the spec files.
export class CheckoutPage {
  constructor(private readonly page: Page) {}

  // TODO(testability): checkout labels are <label> elements with no "for" link, so
  // getByLabel cannot find the inputs. Until they are linked, the inputs are found by
  // their placeholder text, which is fragile. Recommend <label for="co-firstname">
  // (and the same for each field) so these can use getByLabel.
  get firstName(): Locator { return this.page.getByPlaceholder('John', { exact: true }); }
  get lastName(): Locator { return this.page.getByPlaceholder('Doe', { exact: true }); }
  get address(): Locator { return this.page.getByPlaceholder('123 Main Street', { exact: true }); }
  get city(): Locator { return this.page.getByPlaceholder('New York', { exact: true }); }
  get zip(): Locator { return this.page.getByPlaceholder('10001', { exact: true }); }
  get email(): Locator { return this.page.getByPlaceholder('john@example.com', { exact: true }); }
  get phone(): Locator { return this.page.getByPlaceholder('555-0100', { exact: true }); }
  get cardNumber(): Locator { return this.page.getByPlaceholder('1234 5678 9012 3456', { exact: true }); }
  get expiry(): Locator { return this.page.getByPlaceholder('MM/YY', { exact: true }); }
  get cvv(): Locator { return this.page.getByPlaceholder('123', { exact: true }); }

  get placeOrderButton(): Locator {
    return this.page.getByRole('button', { name: 'Place Order', exact: true });
  }

  // TODO(testability): the broken app shows no error message. Recommend role="alert"
  // on the error element, as for the login error (see LoginPage).
  get errorMessage(): Locator {
    return this.page.getByRole('alert');
  }

  get confirmationHeading(): Locator {
    return this.page.getByText('Order Placed!', { exact: true });
  }

  // TODO(testability): the confirmation shows no order reference in the broken app.
  // Recommend a labelled element (for example aria-label="Order number").
  get orderReference(): Locator {
    return this.page.getByText(/order\s*(#|no\.?|number|reference)/i);
  }

  // Fill every field with valid data (test-cases.md "Valid test data"). Tests then
  // change one field to test a rule.
  async fillValid(): Promise<void> {
    await this.firstName.fill('Test');
    await this.lastName.fill('Shopper');
    await this.address.fill('123 Test St');
    await this.city.fill('Testville');
    await this.zip.fill('12345');
    await this.email.fill('test@example.com');
    await this.phone.fill('5550100123');
    await this.cardNumber.fill('4111111111111111');
    await this.expiry.fill('12/27');
    await this.cvv.fill('123');
  }
}
