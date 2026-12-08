import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class CoursesCatalogPage extends BasePage {
  protected readonly path = '/courses';

  readonly searchInput: Locator;
  readonly categorySelect: Locator;
  readonly findButton: Locator;
  readonly resetLink: Locator;

  constructor(page: Page) {
    super(page);
    this.searchInput = page.getByPlaceholder('Назва або опис курсу');
    this.categorySelect = page.locator('select[name="category"]');
    this.findButton = page.getByRole('button', { name: 'Знайти' });
    this.resetLink = page.getByRole('link', { name: 'Скинути' });
  }

  courseLink(title: string): Locator {
    return this.page.getByRole('link', { name: title });
  }

  categoryOption(category: string): Locator {
    return this.categorySelect.locator('option', { hasText: category });
  }

  async search(query: string) {
    await this.searchInput.fill(query);
    await this.findButton.click();
  }

  async filterByCategory(category: string) {
    await this.categorySelect.selectOption({ label: category });
    await this.findButton.click();
  }

  async reset() {
    await this.resetLink.click();
  }
}
