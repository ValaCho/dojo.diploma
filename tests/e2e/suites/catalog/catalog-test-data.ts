/** Демо-курс, який уже є на сайті (лише читання — не змінюємо). */
export const DEMO_COURSE = {
  title: 'Перші кроки в автоматизації',
  category: 'Автоматизація',
  chapter1Url: '/learn/demo-playwright/0f9272e3-5bee-4542-84f6-a06ca375cf74',
  chapter2Url: '/learn/demo-playwright/12b4d51e-a1a1-4b68-b7bd-d93fff13aa66'
};

export const searchData = {
  existingQuery: 'автоматизації',
  missingQuery: () => `nonexistent-${Date.now()}`
};
