/**
 * Dojo LMS Lite — чернетка автотестів (Playwright)
 * 15 сценаріїв студента + 15 сценаріїв адміна.
 *
 * Запуск:
 *   STUDENT_EMAIL=... STUDENT_PASSWORD=... ADMIN_EMAIL=... ADMIN_PASSWORD=... \
 *   npx playwright test lms.spec.ts --workers=2
 *
 * Облікові дані — ТІЛЬКИ з env. Не комітити значення.
 * Оцінка часу: студент ~37 с, адмін ~37 с; з --workers=2 (групи йдуть паралельно) ~40 с.
 *
 * Позначки `TODO(звірити)` — місця, де я не бачила реакцію сайту
 * (тексти повідомлень, редиректи після submit), бо під час огляду нічого не надсилала.
 */
import { test as base, expect, type Page, type Browser } from '@playwright/test';

// ───────────────────────── Конфіг і тестові дані ─────────────────────────

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3000';

const STUDENT = {
  email: process.env.STUDENT_EMAIL ?? '',
  password: process.env.STUDENT_PASSWORD ?? '',
};
const ADMIN = {
  email: process.env.ADMIN_EMAIL ?? '',
  password: process.env.ADMIN_PASSWORD ?? '',
};

const DEMO = {
  slug: 'demo-playwright',
  title: 'Перші кроки в автоматизації',
  category: 'Автоматизація',
  chapter1: '/learn/demo-playwright/0f9272e3-5bee-4542-84f6-a06ca375cf74',
  chapter2: '/learn/demo-playwright/12b4d51e-a1a1-4b68-b7bd-d93fff13aa66',
};

// ───────────────────────── Хелпери ─────────────────────────

async function login(page: Page, creds: { email: string; password: string }) {
  await page.goto(`${BASE_URL}/sign-in`);
  await page.getByLabel('Email').fill(creds.email);
  await page.getByLabel('Пароль').fill(creds.password);
  await page.getByRole('button', { name: 'Увійти' }).click();
  await expect(page).not.toHaveURL(/\/sign-in/);
}

async function newGuestPage(browser: Browser) {
  const ctx = await browser.newContext({ baseURL: BASE_URL });
  return ctx.newPage();
}

const header = (page: Page) => page.locator('header');

// ───────────────────────── Фікстури: логін 1 раз на воркер ─────────────────────────

type TestFixtures = { studentPage: Page; adminPage: Page };
type WorkerFixtures = { studentState: string; adminState: string };

const test = base.extend<TestFixtures, WorkerFixtures>({
  studentState: [
    async ({ browser }, use, workerInfo) => {
      const path = `.auth/student-${workerInfo.workerIndex}.json`;
      const ctx = await browser.newContext({ baseURL: BASE_URL });
      await login(await ctx.newPage(), STUDENT);
      await ctx.storageState({ path });
      await ctx.close();
      await use(path);
    },
    { scope: 'worker' },
  ],
  adminState: [
    async ({ browser }, use, workerInfo) => {
      const path = `.auth/admin-${workerInfo.workerIndex}.json`;
      const ctx = await browser.newContext({ baseURL: BASE_URL });
      await login(await ctx.newPage(), ADMIN);
      await ctx.storageState({ path });
      await ctx.close();
      await use(path);
    },
    { scope: 'worker' },
  ],
  studentPage: async ({ browser, studentState }, use) => {
    const ctx = await browser.newContext({ baseURL: BASE_URL, storageState: studentState });
    await use(await ctx.newPage());
    await ctx.close();
  },
  adminPage: async ({ browser, adminState }, use) => {
    const ctx = await browser.newContext({ baseURL: BASE_URL, storageState: adminState });
    await use(await ctx.newPage());
    await ctx.close();
  },
});

test.use({ baseURL: BASE_URL });

// ═════════════════════════ СТУДЕНТ ═════════════════════════

test.describe('Студент: авторизація', () => {
  // Ці тести логіняться у свіжому контексті, щоб не зламати збережену сесію.

  test('S01 Успішний вхід студента', async ({ page }) => {
    await login(page, STUDENT);
    await expect(page).toHaveURL(/\/(dashboard|courses)/);
    await expect(header(page).getByText('Студент')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Вийти' })).toBeVisible();
  });

  test('S02 Вхід з неправильним паролем', async ({ page }) => {
    await page.goto('/sign-in');
    await page.getByLabel('Email').fill(STUDENT.email);
    await page.getByLabel('Пароль').fill(`wrong-${Date.now()}`);
    await page.getByRole('button', { name: 'Увійти' }).click();

    await expect(page).toHaveURL(/\/sign-in/);
    await expect(page.getByRole('button', { name: 'Вийти' })).toHaveCount(0);
    // TODO(звірити): текст помилки, напр. await expect(page.getByRole('alert')).toBeVisible();
  });

  test('S03 Вхід з порожнім email (HTML5-валідація)', async ({ page }) => {
    await page.goto('/sign-in');
    await page.getByLabel('Пароль').fill('any-password');
    await page.getByRole('button', { name: 'Увійти' }).click();

    const email = page.getByLabel('Email');
    expect(await email.evaluate((e: HTMLInputElement) => e.validity.valueMissing)).toBe(true);
    await expect(page).toHaveURL(/\/sign-in/);
  });

  test('S04 Гість не має доступу до "Моє навчання"', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/sign-in/);
    await expect(page.getByRole('heading', { name: 'Увійти до навчання' })).toBeVisible();
  });

  test('S05 Вихід із системи', async ({ page }) => {
    await login(page, STUDENT);
    await page.getByRole('button', { name: 'Вийти' }).click();

    await expect(header(page).getByRole('link', { name: 'Увійти' })).toBeVisible();
    await expect(header(page).getByRole('link', { name: 'Зареєструватися' })).toBeVisible();
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/sign-in/);
  });
});

test.describe('Студент: каталог і курс', () => {
  test('S06 Картка курсу в каталозі', async ({ studentPage: page }) => {
    await page.goto('/courses');
    await expect(page.getByRole('heading', { name: 'Курси', level: 1 })).toBeVisible();

    const card = page.locator('article').filter({ hasText: DEMO.title });
    await expect(card).toBeVisible();
    await expect(card.getByText(DEMO.category, { exact: false })).toBeVisible();
    await expect(card.getByText('Розділів: 2')).toBeVisible();

    await card.getByRole('link', { name: 'Відкрити →' }).click();
    await expect(page).toHaveURL(`/courses/${DEMO.slug}`);
  });

  test('S07 Пошук курсу', async ({ studentPage: page }) => {
    await page.goto('/courses');
    const search = page.getByPlaceholder('Назва або опис курсу');

    await search.fill('автоматизації');
    await page.getByRole('button', { name: 'Знайти' }).click();
    await expect(page).toHaveURL(/q=/);
    await expect(page.getByRole('link', { name: DEMO.title })).toBeVisible();

    await search.fill(`nonexistent-${Date.now()}`);
    await page.getByRole('button', { name: 'Знайти' }).click();
    await expect(page.getByRole('link', { name: DEMO.title })).toHaveCount(0);
    // TODO(звірити): текст порожнього стану
  });

  test('S08 Фільтр за категорією і "Скинути"', async ({ studentPage: page }) => {
    await page.goto('/courses');
    const category = page.locator('select[name="category"]');

    await category.selectOption({ label: DEMO.category });
    await page.getByRole('button', { name: 'Знайти' }).click();
    await expect(page).toHaveURL(/category=/);
    await expect(page.getByRole('link', { name: DEMO.title })).toBeVisible();

    await page.getByRole('link', { name: 'Скинути' }).click();
    await expect(page).toHaveURL(/\/courses$/);
    await expect(page.getByPlaceholder('Назва або опис курсу')).toHaveValue('');
    await expect(category).toHaveValue('');
  });

  test('S09 Сторінка курсу: програма і старт навчання', async ({ studentPage: page }) => {
    await page.goto(`/courses/${DEMO.slug}`);
    await expect(page.getByRole('heading', { name: DEMO.title })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Тестування та перша перевірка' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Підсумок курсу' })).toBeVisible();

    await page.getByRole('link', { name: 'Перейти до навчання' }).click();
    await expect(page).toHaveURL(DEMO.chapter1);

    await page.goto(`/courses/${DEMO.slug}`);
    await page.getByRole('link', { name: '← Усі курси' }).click();
    await expect(page).toHaveURL('/courses');
  });

  test('S10 Навігація хедера', async ({ studentPage: page }) => {
    await page.goto('/courses');
    await header(page).getByRole('link', { name: 'Моє навчання' }).click();
    await expect(page).toHaveURL('/dashboard');
    await expect(page.getByRole('heading', { name: 'Моє навчання' })).toBeVisible();

    await header(page).getByRole('link', { name: 'Курси' }).click();
    await expect(page).toHaveURL('/courses');

    await page.goto('/dashboard');
    await header(page).getByRole('link', { name: /dojo/ }).click();
    await expect(page).toHaveURL('/courses');

    // У студента немає адмін-посилання
    await expect(header(page).getByRole('link', { name: 'Керування курсами' })).toHaveCount(0);
  });
});

test.describe.serial('Студент: навчання (змінює стан)', () => {
  test('S11 Вкладки розділу: Конспект / ДЗ / Вправи', async ({ studentPage: page }) => {
    await page.goto(DEMO.chapter1);
    const tab = (name: string) => page.getByRole('tab', { name });

    await expect(tab('Конспект')).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('heading', { name: 'Від вимоги до перевірки' })).toBeVisible();

    await tab('ДЗ').click();
    await expect(tab('ДЗ')).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByLabel('Відповідь або посилання')).toBeVisible();

    await tab('Вправи').click();
    await expect(page.getByText('Що перевіряє assert?', { exact: false })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Запустити тести' })).toBeVisible();
  });

  test('S12 Квіз: кнопка неактивна без вибору, правильна відповідь', async ({ studentPage: page }) => {
    await page.goto(DEMO.chapter1);
    await page.getByRole('tab', { name: 'Вправи' }).click();

    const check = page.getByRole('button', { name: 'Перевірити відповідь' });
    await expect(check).toBeDisabled();

    await page.getByLabel('Відповідність результату очікуванню').check();
    await expect(check).toBeEnabled();
    await check.click();
    // TODO(звірити): текст фідбеку, напр. /правильно/i
    // Негатив ("Колір редактора") — окремим тестом, якщо квіз дозволяє повторну спробу.
  });

  test('S13 JS-вправа solve(a, b)', async ({ studentPage: page }) => {
    await page.goto(DEMO.chapter1);
    await page.getByRole('tab', { name: 'Вправи' }).click();

    const editor = page.locator('textarea.code');
    const run = page.getByRole('button', { name: 'Запустити тести' });

    await editor.fill('function solve(a, b) {\n  return a - b;\n}');
    await run.click();
    // TODO(звірити): ознака провалу тестів

    await editor.fill('function solve(a, b) {\n  return a + b;\n}');
    await run.click();
    // TODO(звірити): ознака успіху, напр. await expect(page.getByText(/пройдено/i)).toBeVisible();
  });

  test('S14 Надсилання ДЗ', async ({ studentPage: page }) => {
    await page.goto(DEMO.chapter1);
    await page.getByRole('tab', { name: 'ДЗ' }).click();

    const answer = page.getByLabel('Відповідь або посилання');
    const submit = page.getByRole('button', { name: 'Надіслати роботу' });

    await answer.fill('');
    await submit.click();
    // TODO(звірити): порожню роботу не надіслано (валідація/повідомлення)

    await answer.fill(`Автотест ДЗ ${Date.now()}: успішний вхід, неправильний пароль, порожній email.`);
    await submit.click();
    // TODO(звірити): статус "надіслано / на перевірці"
  });

  test('S15 Прогрес: позначити розділ прочитаним', async ({ studentPage: page }) => {
    const progressRe = /Завершено розділів:\s*(\d+)\s*\/\s*2/;
    const readDone = async () => {
      await page.goto('/dashboard');
      const text = await page.getByText(progressRe).first().innerText();
      return Number(text.match(progressRe)![1]);
    };

    const before = await readDone();

    await page.goto(DEMO.chapter1);
    await page.getByRole('button', { name: 'Позначити як прочитане' }).click();
    await page.getByRole('link', { name: 'Наступний розділ →' }).click();
    await expect(page).toHaveURL(DEMO.chapter2);
    await expect(page.getByRole('link', { name: '← Попередній розділ' })).toBeVisible();
    await page.getByRole('link', { name: 'До результатів →' }).click();

    const after = await readDone();
    expect(after).toBeGreaterThanOrEqual(before);
    expect(after).toBeGreaterThanOrEqual(1);
    // Для детермінованої перевірки (0 → 1, 0% → 50%) потрібен скидання прогресу / свіжий студент.
  });
});

// ═════════════════════════ АДМІН ═════════════════════════

test.describe('Адмін: доступ', () => {
  test('A01 Вхід адміна', async ({ page }) => {
    await login(page, ADMIN);
    await expect(header(page).getByText('Адміністратор')).toBeVisible();
    await expect(header(page).getByRole('link', { name: 'Керування курсами' })).toBeVisible();

    await page.goto('/dashboard');
    // TODO(звірити): чи очікувано, що адмін бачить порожній студентський кабінет
    await expect(page.getByText('Ви ще не записані на курси')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Обрати курс →' })).toHaveAttribute('href', '/courses');
  });

  test('A02 Адмінка закрита для студента і гостя', async ({ studentPage, browser }) => {
    await studentPage.goto('/admin/courses');
    await expect(studentPage.getByRole('button', { name: 'Створити курс' })).toHaveCount(0);
    // TODO(звірити): яка саме реакція — 403 / 404 / редирект

    const guest = await newGuestPage(browser);
    await guest.goto('/admin/courses');
    await expect(guest).toHaveURL(/\/sign-in/);
    await guest.context().close();
  });

  test('A03 Список курсів в адмінці', async ({ adminPage: page }) => {
    await page.goto('/admin/courses');
    await expect(page.getByRole('heading', { name: 'Керування курсами' })).toBeVisible();
    const link = page.getByRole('link', { name: DEMO.title });
    await expect(link).toHaveAttribute('href', `/admin/courses/${DEMO.slug}`);
    await expect(page.getByText('Опубліковано', { exact: false }).first()).toBeVisible();
  });
});

test.describe.serial('Адмін: життєвий цикл тестового курсу', () => {
  // Демо-курс не змінюємо: все робимо на власному курсі AT-<timestamp>.
  const stamp = Date.now();
  let courseTitle = `AT-${stamp}`;
  const category = `AT-cat-${stamp}`;
  let slug = '';
  const ch1 = `AT Розділ 1 ${stamp}`;
  const ch2 = `AT Розділ 2 ${stamp}`;

  const newCourseForm = (page: Page) =>
    page.locator('form').filter({ has: page.getByRole('button', { name: 'Створити курс' }) });
  const settingsForm = (page: Page) =>
    page.locator('form').filter({ has: page.getByRole('button', { name: 'Зберегти курс' }) });
  const details = (page: Page, summary: string | RegExp) =>
    page.locator('details').filter({ has: page.locator('summary', { hasText: summary }) });

  test('A04 Валідація: курс без назви не створюється', async ({ adminPage: page }) => {
    await page.goto('/admin/courses');
    const form = newCourseForm(page);
    const before = await page.locator('a[href^="/admin/courses/"]').count();

    await form.getByRole('button', { name: 'Створити курс' }).click();

    const title = form.getByLabel('Назва курсу');
    expect(await title.evaluate((e: HTMLInputElement) => e.validity.valueMissing)).toBe(true);
    await expect(page.locator('a[href^="/admin/courses/"]')).toHaveCount(before);
  });

  test('A05 Створення неопублікованого курсу', async ({ adminPage: page }) => {
    await page.goto('/admin/courses');
    const form = newCourseForm(page);
    await form.getByLabel('Назва курсу').fill(courseTitle);
    await form.getByLabel('Опис курсу (Markdown)').fill('Курс створено автотестом.');
    await form.getByLabel('Категорія').fill(category);
    await expect(form.getByLabel('Опубліковано')).not.toBeChecked();
    await form.getByRole('button', { name: 'Створити курс' }).click();

    // TODO(звірити): куди веде після створення (список чи сторінка курсу)
    await page.goto('/admin/courses');
    const link = page.getByRole('link', { name: courseTitle });
    await expect(link).toBeVisible();
    slug = (await link.getAttribute('href'))!.split('/').pop()!;
    expect(slug).toBeTruthy();

    // Чернетка не видна в каталозі
    await page.goto('/courses');
    await expect(page.getByRole('link', { name: courseTitle })).toHaveCount(0);
  });

  test('A06 Публікація курсу', async ({ adminPage: page }) => {
    await page.goto(`/admin/courses/${slug}`);
    const form = settingsForm(page);
    await form.getByLabel('Опубліковано').check();
    await form.getByRole('button', { name: 'Зберегти курс' }).click();

    await page.goto('/courses');
    await expect(page.getByRole('link', { name: courseTitle }).first()).toBeVisible();
    await expect(page.locator('select[name="category"] option', { hasText: category })).toHaveCount(1);
  });

  test('A07 Редагування курсу і рендер Markdown', async ({ adminPage: page }) => {
    await page.goto(`/admin/courses/${slug}`);
    const form = settingsForm(page);
    courseTitle = `${courseTitle} (ред.)`;
    await form.getByLabel('Назва курсу').fill(courseTitle);
    await form.getByLabel('Опис курсу (Markdown)').fill(`## Заголовок AT ${stamp}\n\nОпис після редагування.`);
    await form.getByRole('button', { name: 'Зберегти курс' }).click();

    await page.goto(`/courses/${slug}`);
    await expect(page.getByRole('heading', { name: courseTitle })).toBeVisible();
    await expect(page.getByRole('heading', { name: `Заголовок AT ${stamp}` })).toBeVisible();
    await expect(page.getByText('## Заголовок')).toHaveCount(0);
  });

  test('A08 Розділи: опублікований видно, чернетку — ні', async ({ adminPage: page, studentPage }) => {
    await page.goto(`/admin/courses/${slug}`);

    for (const [title, published] of [[ch1, true], [ch2, false]] as const) {
      const box = details(page, 'Новий розділ');
      await box.locator('summary').click();
      await box.getByRole('textbox').first().fill(title); // name=title
      const pub = box.locator('input[name="published"]');
      published ? await pub.check() : await pub.uncheck();
      await box.locator('button[type="submit"]').click();
      await expect(page.getByRole('link', { name: title })).toBeVisible();
    }

    await studentPage.goto(`/courses/${slug}`);
    await expect(studentPage.getByText(ch1)).toBeVisible();
    await expect(studentPage.getByText(ch2)).toHaveCount(0);
  });

  test('A09 Зміна порядку розділів', async ({ adminPage: page }) => {
    await page.goto(`/admin/courses/${slug}`);
    const chapterLinks = page.locator('a[href*="/chapters/"]');
    await expect(chapterLinks).toHaveText([ch1, ch2]);

    await page.getByRole('button', { name: `↓ ${ch1}` }).click();
    await expect(chapterLinks).toHaveText([ch2, ch1]);

    // Повертаємо порядок, щоб наступні тести були передбачувані
    await page.getByRole('button', { name: `↓ ${ch2}` }).click();
    await expect(chapterLinks).toHaveText([ch1, ch2]);
  });

  test('A10 Редактор розділу: валідація відео, конспект, ДЗ', async ({ adminPage: page }) => {
    await page.goto(`/admin/courses/${slug}`);
    await page.getByRole('link', { name: ch1 }).click();
    await expect(page).toHaveURL(/\/chapters\//);

    const video = page.getByLabel('Посилання на відео');
    await video.fill('not-a-url');
    await page.getByRole('button', { name: 'Зберегти розділ' }).click();
    expect(await video.evaluate((e: HTMLInputElement) => e.validity.typeMismatch)).toBe(true);

    await video.fill('https://example.com/video');
    await page.getByLabel('Конспект (Markdown)').fill(`# Конспект AT ${stamp}\n\nТекст конспекту.`);
    await page.getByLabel('Домашнє завдання (Markdown)').fill(`ДЗ AT ${stamp}`);
    await page.getByRole('button', { name: 'Зберегти розділ' }).click();
    // TODO(звірити): повідомлення "Збережено"

    await page.getByRole('link', { name: 'Переглянути розділ' }).click();
    await expect(page.getByRole('heading', { name: `Конспект AT ${stamp}` })).toBeVisible();
    await page.getByRole('tab', { name: 'ДЗ' }).click();
    await expect(page.getByText(`ДЗ AT ${stamp}`)).toBeVisible();
  });

  test('A11 Вправа типу "Тест" (QUIZ)', async ({ adminPage: page }) => {
    await page.goto(`/admin/courses/${slug}`);
    await page.getByRole('link', { name: ch1 }).click();

    const box = details(page, 'Нова вправа');
    await box.locator('summary').click();
    await box.locator('input[name="title"]').fill(`AT Квіз ${stamp}`);
    await box.locator('select[name="kind"]').selectOption('QUIZ');
    await box.locator('textarea[name="prompt"]').fill('Скільки буде 2 + 2?');
    await box.locator('textarea[name="options"]').fill('3\n4\n5'); // TODO(звірити): формат варіантів
    await box.locator('input[name="answer"]').fill('1'); // TODO(звірити): індекс з 0 чи з 1
    await box.getByRole('button', { name: 'Додати вправу' }).click();

    await expect(page.getByText(/Вправи \(1\)/)).toBeVisible();

    await page.getByRole('link', { name: 'Переглянути розділ' }).click();
    await page.getByRole('tab', { name: 'Вправи' }).click();
    await expect(page.getByRole('radio')).toHaveCount(3);
    await expect(page.getByRole('button', { name: 'Перевірити відповідь' })).toBeDisabled();
  });

  test('A12 Вправа типу "JavaScript" (CODE)', async ({ adminPage: page }) => {
    await page.goto(`/admin/courses/${slug}`);
    await page.getByRole('link', { name: ch1 }).click();

    const starter = 'function solve(a, b) {\n  // AT starter\n}';
    const box = details(page, 'Нова вправа');
    await box.locator('summary').click();
    await box.locator('input[name="title"]').fill(`AT Код ${stamp}`);
    await box.locator('select[name="kind"]').selectOption('CODE');
    await box.locator('textarea[name="prompt"]').fill('Поверніть добуток a * b.');
    await box.locator('textarea[name="starter"]').fill(starter);
    await box.locator('textarea[name="tests"]').fill('// TODO(звірити): формат тестів');
    await box.getByRole('button', { name: 'Додати вправу' }).click();

    await expect(page.getByText(/Вправи \(2\)/)).toBeVisible();

    await page.getByRole('link', { name: 'Переглянути розділ' }).click();
    await page.getByRole('tab', { name: 'Вправи' }).click();
    await expect(page.locator('textarea.code').last()).toHaveValue(starter);
    await expect(page.getByRole('button', { name: 'Запустити тести' })).toBeVisible();
  });

  test('A13 Матеріали курсу: файли', async ({ adminPage: page }) => {
    await page.goto(`/admin/courses/${slug}`);
    const fileInput = page.locator('input[name="file"]');
    const addFile = page.getByRole('button', { name: 'Додати файл' });

    // Валідний файл
    const okName = `at-notes-${stamp}.txt`;
    await fileInput.setInputFiles({ name: okName, mimeType: 'text/plain', buffer: Buffer.from('AT file') });
    await addFile.click();
    await expect(page.getByText(okName)).toBeVisible();

    // > 5 MB
    const bigName = `at-big-${stamp}.txt`;
    await fileInput.setInputFiles({
      name: bigName,
      mimeType: 'text/plain',
      buffer: Buffer.alloc(5 * 1024 * 1024 + 1, 'a'),
    });
    await addFile.click();
    await expect(page.getByText(bigName)).toHaveCount(0);
    // TODO(звірити): текст помилки про розмір

    // Заборонене розширення (accept працює лише в діалозі — перевіряємо сервер)
    const exeName = `at-bad-${stamp}.exe`;
    await fileInput.setInputFiles({ name: exeName, mimeType: 'application/octet-stream', buffer: Buffer.from('MZ') });
    await addFile.click();
    await expect(page.getByText(exeName)).toHaveCount(0);
  });

  test('A14 Учасники: додати і відкликати доступ', async ({ adminPage: page }) => {
    await page.goto(`/admin/courses/${slug}`);
    const email = page.getByLabel('Email студента');
    const add = page.getByRole('button', { name: 'Додати учасника' });

    await email.fill('not-an-email');
    await add.click();
    expect(await email.evaluate((e: HTMLInputElement) => e.validity.typeMismatch)).toBe(true);

    await email.fill(STUDENT.email);
    await add.click();
    await expect(page.getByText(/Учасники \(1\)/)).toBeVisible();
    await expect(page.getByText(STUDENT.email)).toBeVisible();

    await page.getByRole('button', { name: 'Відкликати доступ' }).click();
    await expect(page.getByText(/Учасники \(0\)/)).toBeVisible();
    await expect(page.getByText(STUDENT.email)).toHaveCount(0);
  });

  test('A15 Видалення вправи, розділу і курсу (cleanup)', async ({ adminPage: page }) => {
    page.on('dialog', (d) => d.accept()); // на випадок confirm()

    // Вправа
    await page.goto(`/admin/courses/${slug}`);
    await page.getByRole('link', { name: ch1 }).click();
    const quiz = details(page, `AT Квіз ${stamp}`);
    await quiz.locator('summary').click();
    await quiz.getByRole('button', { name: 'Видалити вправу' }).click();
    await expect(page.getByText(/Вправи \(1\)/)).toBeVisible();

    // Розділ
    await page.getByRole('button', { name: 'Видалити розділ' }).click();
    await page.goto(`/admin/courses/${slug}`);
    await expect(page.getByRole('link', { name: ch1 })).toHaveCount(0);

    // Курс
    await page.getByRole('button', { name: 'Видалити курс' }).click();
    await page.goto('/admin/courses');
    await expect(page.getByRole('link', { name: courseTitle })).toHaveCount(0);

    const res = await page.goto(`/courses/${slug}`);
    expect(res?.status()).toBe(404);
  });
});
