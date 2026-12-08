import { test as base, expect } from './fixtures';
import { AdminCoursesPage } from '../pages/AdminCoursesPage';
import { AdminCourseEditPage } from '../pages/AdminCourseEditPage';
import { buildTestCourse, buildChapterTitle } from '../suites/admin/admin-test-data';

export type TestCourse = {
  slug: string;
  stamp: string;
  title: string;
  description: string;
  category: string;
};

type CourseFixtures = {
  testCourse: TestCourse;
  testChapter: string;
};

export const test = base.extend<CourseFixtures>({
  testCourse: async ({ adminPage }, use) => {
    const data = buildTestCourse();
    const coursesPage = new AdminCoursesPage(adminPage);
    const slug = await coursesPage.createCourse({
      title: data.title,
      description: data.description,
      category: data.category,
      published: false,
    });

    await use({ slug, ...data });

    // Teardown виконується навіть якщо тест впав
    adminPage.on('dialog', (d) => d.accept());
    const editPage = new AdminCourseEditPage(adminPage);

    await editPage.openCourse(slug);
    await editPage.deleteCourse();
  },

  testChapter: async ({ adminPage, testCourse }, use) => {
    const title = buildChapterTitle('1');
    const editPage = new AdminCourseEditPage(adminPage);

    await editPage.openCourse(testCourse.slug);
    await editPage.addChapter(title, true);
    await expect(editPage.chapterLink(title)).toBeVisible();
    await use(title);
  },
});

export { expect };
