import { test, expect } from '../../fixtures/fixtures';
import { learningData } from './learning-test-data';

// Тести змінюють стан студента (відповіді, ДЗ, прогрес) — виконуємо по черзі.
test.describe.serial('Навчання студента', () => {
  test('chapter tabs, quiz and JS exercise', async ({ chapterPage }) => {
    await chapterPage.openChapter(learningData.chapter1Url);

    // Вкладки
    await expect(chapterPage.tab('Конспект')).toHaveAttribute('aria-selected', 'true');
    await expect(chapterPage.heading(learningData.notesHeading)).toBeVisible();

    await chapterPage.selectTab('ДЗ');
    await expect(chapterPage.tab('ДЗ')).toHaveAttribute('aria-selected', 'true');
    await expect(chapterPage.homeworkAnswerInput).toBeVisible();

    await chapterPage.selectTab('Вправи');
    await expect(chapterPage.text(learningData.quizQuestion)).toBeVisible();
    await expect(chapterPage.runTestsButton).toBeVisible();

    // Квіз: кнопка неактивна без вибору
    await expect(chapterPage.checkAnswerButton).toBeDisabled();
    await chapterPage.chooseQuizAnswer(learningData.correctQuizAnswer);
    await expect(chapterPage.checkAnswerButton).toBeEnabled();
    await chapterPage.checkQuizAnswer();
    // TODO(звірити): текст фідбеку, напр. /правильно/i

    // JS-вправа
    await chapterPage.runCode(learningData.wrongSolution);
    // TODO(звірити): ознака провалу тестів
    await chapterPage.runCode(learningData.correctSolution);
    // TODO(звірити): ознака успіху, напр. /пройдено/i
  });

  test('submit homework', async ({ chapterPage }) => {
    await chapterPage.openChapter(learningData.chapter1Url);
    await chapterPage.selectTab('ДЗ');

    await chapterPage.submitHomework('');
    // TODO(звірити): порожню роботу не надіслано (валідація/повідомлення)

    await chapterPage.submitHomework(learningData.homework());
    // TODO(звірити): статус "надіслано / на перевірці"
  });

  test('progress: chapter is marked as read', async ({ studentPage, chapterPage, dashboardPage }) => {
    const before = await dashboardPage.readCompletedChapters();

    await chapterPage.openChapter(learningData.chapter1Url);
    await chapterPage.markAsRead();
    await chapterPage.goToNextChapter();
    await expect(studentPage).toHaveURL(learningData.chapter2Url);
    await expect(chapterPage.prevChapterLink).toBeVisible();
    await chapterPage.goToResults();

    const after = await dashboardPage.readCompletedChapters();
    expect(after).toBeGreaterThanOrEqual(before);
    expect(after).toBeGreaterThanOrEqual(1);
    // Для детермінованої перевірки (0 → 1) потрібен скидання прогресу / свіжий студент.
  });
});
