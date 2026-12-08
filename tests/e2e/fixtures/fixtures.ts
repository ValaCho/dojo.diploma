import { test as base, expect, Browser, Page, WorkerInfo } from '@playwright/test';

import { AuthPage, Credentials } from '../pages/AuthPage';
import { CoursesCatalogPage } from '../pages/CoursesCatalogPage';
import { DashboardPage } from '../pages/DashboardPage';
import { ChapterPage } from '../pages/ChapterPage';
import { AdminCoursesPage } from '../pages/AdminCoursesPage';
import { AdminCourseEditPage } from '../pages/AdminCourseEditPage';
import { AdminChapterEditPage } from '../pages/AdminChapterEditPage';
import { users } from '../suites/auth/auth-test-data';

type TestFixtures = {
  authPage: AuthPage;
  studentPage: Page;
  adminPage: Page;
  catalogPage: CoursesCatalogPage;
  dashboardPage: DashboardPage;
  chapterPage: ChapterPage;
  adminCoursesPage: AdminCoursesPage;
  adminCourseEditPage: AdminCourseEditPage;
  adminChapterEditPage: AdminChapterEditPage;
};

type WorkerFixtures = {
  studentState: string;
  adminState: string;
};

// Логіниться один раз і зберігає сесію у файл (по одному на воркер)
async function saveSession(
  browser: Browser,
  info: WorkerInfo,
  name: string,
  creds: Credentials,
): Promise<string> {
  const path = `.auth/${name}-${info.workerIndex}.json`;
  const baseURL = info.project.use.baseURL;
  const browserContext = await browser.newContext({ baseURL });
  const page = await browserContext.newPage();
  const authPage = new AuthPage(page);
  
  await authPage.open();
  await authPage.login(creds.email, creds.password);
  await expect(page).not.toHaveURL(/\/sign-in/);
  await browserContext.storageState({ path });
  await browserContext.close();
  return path;
}

export const test = base.extend<TestFixtures, WorkerFixtures>({
  // ── Worker: сесії ──
  studentState: [
    async ({ browser }, use, info) => {
      await use(await saveSession(browser, info, 'student', users.studentUser));
    },
    { scope: 'worker' },
  ],
  adminState: [
    async ({ browser }, use, info) => {
      await use(await saveSession(browser, info, 'admin', users.adminUser));
    },
    { scope: 'worker' },
  ],

  // ── Test: сторінки із сесіями ──
  studentPage: async ({ browser, studentState, baseURL }, use) => {
    const studentContext = await browser.newContext({ baseURL, storageState: studentState });
    await use(await studentContext.newPage());
    await studentContext.close();
  },
  adminPage: async ({ browser, adminState, baseURL }, use) => {
    const adminContext = await browser.newContext({ baseURL, storageState: adminState });
    await use(await adminContext.newPage());
    await adminContext.close();
  },

  // Page Objects
  authPage: async ({ page }, use) => {
    await use(new AuthPage(page));
  },
  catalogPage: async ({ studentPage }, use) => {
    await use(new CoursesCatalogPage(studentPage));
  },
  dashboardPage: async ({ studentPage }, use) => {
    await use(new DashboardPage(studentPage));
  },
  chapterPage: async ({ studentPage }, use) => {
    await use(new ChapterPage(studentPage));
  },
  adminCoursesPage: async ({ adminPage }, use) => {
    await use(new AdminCoursesPage(adminPage));
  },
  adminCourseEditPage: async ({ adminPage }, use) => {
    await use(new AdminCourseEditPage(adminPage));
  },
  adminChapterEditPage: async ({ adminPage }, use) => {
    await use(new AdminChapterEditPage(adminPage));
  },
});

export { expect };
