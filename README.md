# dojo.diploma

Репозиторій з автотестами (E2E) для навчальної платформи. Тести написані на [Playwright](https://playwright.dev/) + TypeScript з використанням патерну Page Object.

## Структура

```
.
├── .env                    # змінні оточення (не комітиться)
└── tests/                  # проєкт з автотестами
    ├── package.json
    ├── playwright.config.ts
    ├── tsconfig.json
    └── e2e/
        ├── fixtures/       # кастомні фікстури Playwright
        ├── pages/          # Page Objects
        └── suites/         # тести, згруповані за функціоналом
            ├── admin/
            ├── auth/
            ├── catalog/
            ├── course/
            └── learning/
```

## Вимоги

- Node.js 18+ (рекомендовано LTS)
- npm

## Встановлення

```bash
cd tests
npm install
npx playwright install
```

## Налаштування

Створіть файл `.env` у **корені репозиторію** (на рівень вище за `tests/`):

```env
BASE_URL=https://your-app-url
adminPassword=...
studentPassword=...
```

## Запуск тестів

Усі команди виконуються з папки `tests/`:

| Команда | Опис |
|---|---|
| `npm test` | запустити всі тести (headless) |
| `npm run test:headed` | запустити з видимим браузером |
| `npm run test:ui` | інтерактивний UI-режим Playwright |
| `npm run report` | відкрити HTML-звіт останнього запуску |
| `npm run typecheck` | перевірити типи TypeScript |

Корисні приклади:

```bash
npx playwright test e2e/suites/auth            # лише одна папка
npx playwright test -g "submit homework"       # за назвою тесту
npx playwright test --list                     # показати список тестів
```

Трейси зберігаються для впалих тестів (`trace: 'retain-on-failure'`) і доступні у звіті.
