import { BasePage } from './BasePage';

/** Публічна сторінка курсу /courses/:slug. */
export class CoursePage extends BasePage {
  protected readonly path = '/courses';

  async openCourse(slug: string) {
    return this.page.goto(`${this.path}/${slug}`);
  }
}
