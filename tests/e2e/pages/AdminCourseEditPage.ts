import { Page, Locator } from '@playwright/test';
import { BasePage, CourseFormData } from './BasePage';

/** Сторінка керування одним курсом: налаштування, розділи, учасники. */
export class AdminCourseEditPage extends BasePage {
  protected readonly path = '/admin/courses';

  readonly saveButton: Locator;
  readonly settingsForm: Locator;
  readonly chapterLinks: Locator;
  readonly deleteCourseButton: Locator;
  readonly memberEmailInput: Locator;
  readonly addMemberButton: Locator;
  readonly revokeAccessButton: Locator;

  constructor(page: Page) {
    super(page);
    this.saveButton = page.getByRole('button', { name: 'Зберегти курс' });
    this.settingsForm = page.locator('form').filter({ has: this.saveButton });
    this.chapterLinks = page.locator('a[href*="/chapters/"]');
    this.deleteCourseButton = page.getByRole('button', { name: 'Видалити курс' });

    this.memberEmailInput = page.getByLabel('Email студента');
    this.addMemberButton = page.getByRole('button', { name: 'Додати учасника' });
    this.revokeAccessButton = page.getByRole('button', { name: 'Відкликати доступ' });
  }

  async openCourse(slug: string) {
    await this.page.goto(`${this.path}/${slug}`);
  }

  async saveSettings(data: CourseFormData) {
    await this.fillCourseForm(this.settingsForm, data);
    await this.saveButton.click();
  }

  // Розділи
  chapterLink(title: string): Locator {
    return this.page.getByRole('link', { name: title });
  }

  async addChapter(title: string, published: boolean) {
    const chapterForm = await this.expandSection('Новий розділ');
    const checkbox = chapterForm.locator('input[name="published"]');

    await chapterForm.getByRole('textbox').first().fill(title);
    if (published) await checkbox.check();
    else await checkbox.uncheck();
    await chapterForm.locator('button[type="submit"]').click()
  }

  async moveChapterDown(title: string) {
    await this.page.getByRole('button', { name: `↓ ${title}` }).click();
  }

  async openChapter(title: string) {
    await this.chapterLink(title).click();
  }

  // Учасники
  membersHeading(count: number): Locator {
    return this.text(new RegExp(`Учасники \\(${count}\\)`));
  }

  async addMember(email: string) {
    await this.memberEmailInput.fill(email);
    await this.addMemberButton.click();
  }

  async revokeAccess() {
    await this.revokeAccessButton.click();
  }

  async deleteCourse() {
    await this.deleteCourseButton.click();
  }
}
