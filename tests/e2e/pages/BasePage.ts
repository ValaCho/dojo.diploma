import { Page, Locator, expect } from '@playwright/test';
import { Header } from './Header';

export type ValidityKind = 'valueMissing' | 'typeMismatch';

export type CourseFormData = {
  title?: string;
  description?: string;
  category?: string;
  published?: boolean;
};

/** Базовий клас для всіх сторінок: спільний хедер, навігація і перевірки. */
export abstract class BasePage {
  readonly page: Page;
  readonly header: Header;

  constructor(page: Page) {
    this.page = page;
    this.header = new Header(page);
  }

  async open() {
    await this.page.goto('/');
  }

  heading(name: string | RegExp): Locator {
    return this.page.getByRole('heading', { name });
  }

  text(content: string | RegExp): Locator {
    return this.page.getByText(content);
  }

  /** Розкриваємий блок <details> за текстом його <summary>. */
  protected section(summary: string | RegExp): Locator {
    return this.page
      .locator('details')
      .filter({ has: this.page.locator('summary', { hasText: summary }) });
  }

  protected async expandSection(summary: string | RegExp): Promise<Locator> {
    const section = this.section(summary);

    await section.locator('summary').click();
    return section;
  }

  /** Спільне заповнення форми курсу (створення і налаштування). */
  protected async fillCourseForm(form: Locator, data: CourseFormData) {
    if (data.title !== undefined) await form.getByLabel('Назва курсу').fill(data.title);
    
    if (data.description !== undefined) {
      await form.getByLabel('Опис курсу (Markdown)').fill(data.description);
    }

    if (data.category !== undefined) await form.getByLabel('Категорія').fill(data.category);

    if (data.published !== undefined) {
      const publishedCheckbox = form.getByLabel('Опубліковано');

      if (data.published) await publishedCheckbox.check();
      else await publishedCheckbox.uncheck();
    }
  }

  // Перевіряє нативну HTML5-валідацію поля (форма не відправилась)
  async expectFieldInvalid(field: Locator, kind: ValidityKind) {
    const invalid = await field.evaluate(
      (el, k) => (el as HTMLInputElement).validity[k as ValidityKind],
      kind,
    );
    
    expect(invalid, `поле має бути невалідним: ${kind}`).toBe(true);
  }
}
