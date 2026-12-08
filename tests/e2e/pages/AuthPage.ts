import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export type Credentials = { email: string; password: string };

export class AuthPage extends BasePage {
  protected readonly path = '/sign-in';

  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly nameInput: Locator;
  readonly submitButton: Locator;
  readonly errorMessage: Locator;
  readonly duplicateEmailError: Locator;
  readonly signUpButton: Locator;

  constructor(page: Page) {
    super(page);
    this.emailInput = page.locator('[type="email"]');
    this.passwordInput = page.locator('[type="password"]');
    this.nameInput = page.getByLabel('Ім’я');
    this.submitButton = page.locator('[type="submit"]');
    this.errorMessage = page.getByRole('alert').filter({ hasText: 'Неправильний email або пароль' });
    this.duplicateEmailError = page.getByRole('alert').filter({ hasText: 'Цей email уже зареєстровано' });
    this.signUpButton = page.locator('a[href="/sign-up"]');
  }

  async login(email: string, password: string) {
    await this.header.signInLink.click();
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }

  async signUp(name: string, user: Credentials) {
    await this.nameInput.fill(name);
    await this.emailInput.fill(user.email);
    await this.passwordInput.fill(user.password);
    await this.submitButton.click();
  }
}
