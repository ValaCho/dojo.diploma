import { test, expect } from '../../fixtures/fixtures';
import { DEMO_COURSE, searchData } from './catalog-test-data';

test.describe('Course catalog', () => {
  test.beforeEach(async ({ catalogPage }) => {
    await catalogPage.open();
  });

  test('search, category filter and reset', async ({ studentPage, catalogPage }) => {
    // Пошук
    await catalogPage.search(searchData.existingQuery);
    await expect(studentPage).toHaveURL(/q=/);
    await expect(catalogPage.courseLink(DEMO_COURSE.title)).toBeVisible();

    await catalogPage.search(searchData.missingQuery());
    await expect(catalogPage.courseLink(DEMO_COURSE.title)).toHaveCount(0);
    // TODO(звірити): текст порожнього стану

    // Фільтр за категорією
    await catalogPage.open();
    await catalogPage.filterByCategory(DEMO_COURSE.category);
    await expect(studentPage).toHaveURL(/category=/);
    await expect(catalogPage.courseLink(DEMO_COURSE.title)).toBeVisible();

    // Скидання
    await catalogPage.reset();
    await expect(studentPage).toHaveURL(/\/courses$/);
    await expect(catalogPage.searchInput).toHaveValue('');
    await expect(catalogPage.categorySelect).toHaveValue('');
  });
});
