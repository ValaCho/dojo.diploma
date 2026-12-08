import { Page, Locator } from '@playwright/test';
import { BasePage, CourseFormData } from './BasePage';

/** Список курсів в адмінці + форма «Створити курс». */
export class AdminCoursesPage extends BasePage {
  protected readonly path = '/admin/courses';

  readonly newCourseForm: Locator;
  readonly titleInput: Locator;
  readonly createButton: Locator;
  readonly publishedCheckbox: Locator;
  readonly courseLinks: Locator;

  constructor(page: Page) {
    super(page);
    this.createButton = page.getByRole('button', { name: 'Створити курс' });
    this.newCourseForm = page.locator('form').filter({ has: this.createButton });
    this.titleInput = this.newCourseForm.getByLabel('Назва курсу');
    this.publishedCheckbox = this.newCourseForm.getByLabel('Опубліковано');
    this.courseLinks = page.locator('a[href^="/admin/courses/"]');
  }

  courseLink(title: string): Locator {
    return this.page.getByRole('link', { name: title });
  }

  async fillNewCourse(data: CourseFormData) {
    await this.fillCourseForm(this.newCourseForm, data);
  }

  async submitNewCourse() {
    await this.createButton.click();
  }

  async createCourse(data: CourseFormData): Promise<string> {
    await this.open();
    await this.fillNewCourse(data);
    await this.submitNewCourse();
    // TODO(звірити): після створення сайт може вести на сторінку курсу, а не у список
    await this.open();
    return this.slugOf(data.title!);
  }

  async slugOf(title: string): Promise<string> {
    const href = await this.courseLink(title).first().getAttribute('href');
    
    return href!.split('/').pop()!;
  }
}
