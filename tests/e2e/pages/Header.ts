import { Page, Locator } from '@playwright/test';

/** Хедер сайту — спільний для всіх сторінок (композиція в BasePage). */
export class Header {
  readonly root: Locator;
  readonly signInLink: Locator;
  readonly signUpLink: Locator;
  readonly logoutButton: Locator;

  constructor(page: Page) {
    this.root = page.locator('header');
    this.signInLink = this.root.getByRole('link', { name: 'Увійти' });
    this.signUpLink = this.root.getByRole('link', { name: 'Зареєструватися' });
    this.logoutButton = page.getByRole('button', { name: 'Вийти' });
  }

  roleLabel(role: string): Locator {
    return this.root.getByText(role);
  }

  async logout() {
    await this.logoutButton.click();
  }
}
