import { test, expect } from '../../fixtures/course-fixtures';
import { CoursesCatalogPage } from '../../pages/CoursesCatalogPage';
import { CoursePage } from '../../pages/CoursePage';
import { buildTestCourse, markdown } from './admin-test-data';

test.describe('Admin courses', () => {
  test('course without a title is not created, draft is not visible in the catalog', async ({
    adminPage,
    adminCoursesPage,
    adminCourseEditPage,
  }) => {
    const catalog = new CoursesCatalogPage(adminPage);
    await adminCoursesPage.open();
    const before = await adminCoursesPage.courseLinks.count();

    // Валідація: порожня назва
    await adminCoursesPage.submitNewCourse();
    await adminCoursesPage.expectFieldInvalid(adminCoursesPage.titleInput, 'valueMissing');
    await expect(adminCoursesPage.courseLinks).toHaveCount(before);

    // Створення неопублікованого курсу
    const data = buildTestCourse();
    await adminCoursesPage.fillNewCourse({
      title: data.title,
      description: data.description,
      category: data.category,
    });
    await expect(adminCoursesPage.publishedCheckbox).not.toBeChecked();
    await adminCoursesPage.submitNewCourse();

    // TODO(звірити): куди веде після створення (список чи сторінка курсу)
    await adminCoursesPage.open();
    await expect(adminCoursesPage.courseLink(data.title)).toBeVisible();
    const slug = await adminCoursesPage.slugOf(data.title);

    try {
      // Чернетка не видна в каталозі
      await catalog.open();
      await expect(catalog.courseLink(data.title)).toHaveCount(0);
    } finally {
      // Cleanup — курс створено самим тестом, а не фікстурою
      adminPage.on('dialog', (d) => d.accept());
      await adminCourseEditPage.openCourse(slug);
      await adminCourseEditPage.deleteCourse();
    }

    await adminCoursesPage.open();
    await expect(adminCoursesPage.courseLink(data.title)).toHaveCount(0);
  });

  test('publish and edit a course with Markdown rendering', async ({
    adminPage,
    adminCourseEditPage,
    testCourse,
  }) => {
    const catalog = new CoursesCatalogPage(adminPage);
    const course = new CoursePage(adminPage);
    const md = markdown(testCourse.stamp);

    // Публікація
    await adminCourseEditPage.openCourse(testCourse.slug);
    await adminCourseEditPage.saveSettings({ published: true });

    await catalog.open();
    await expect(catalog.courseLink(testCourse.title).first()).toBeVisible();
    await expect(catalog.categoryOption(testCourse.category)).toHaveCount(1);

    // Редагування
    const newTitle = `${testCourse.title} (ред.)`;
    await adminCourseEditPage.openCourse(testCourse.slug);
    await adminCourseEditPage.saveSettings({ title: newTitle, description: md.description });

    await course.openCourse(testCourse.slug);
    await expect(course.heading(newTitle)).toBeVisible();
    await expect(course.heading(md.heading)).toBeVisible();
    await expect(course.text('## Заголовок')).toHaveCount(0);
  });
});
