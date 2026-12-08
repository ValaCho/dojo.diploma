import { test, expect } from '../../fixtures/course-fixtures';
import { ChapterPage } from '../../pages/ChapterPage';
import { exerciseData } from './admin-test-data';

test.describe('Admin exercises', () => {
  test('add, display and delete QUIZ and CODE exercises', async ({
    adminPage,
    adminCourseEditPage,
    adminChapterEditPage,
    testCourse,
    testChapter,
  }) => {
    const data = exerciseData(testCourse.stamp);
    const chapter = new ChapterPage(adminPage);

    await adminCourseEditPage.openCourse(testCourse.slug);
    await adminCourseEditPage.openChapter(testChapter);

    // QUIZ
    await adminChapterEditPage.addQuiz(data.quiz);
    await expect(adminChapterEditPage.exercisesHeading(1)).toBeVisible();

    await adminChapterEditPage.preview();
    await chapter.selectTab('Вправи');
    await expect(chapter.quizOptions).toHaveCount(3);
    await expect(chapter.checkAnswerButton).toBeDisabled();

    // CODE
    await adminCourseEditPage.openCourse(testCourse.slug);
    await adminCourseEditPage.openChapter(testChapter);
    await adminChapterEditPage.addCode(data.code);
    await expect(adminChapterEditPage.exercisesHeading(2)).toBeVisible();

    await adminChapterEditPage.preview();
    await chapter.selectTab('Вправи');
    await expect(chapter.codeEditors.last()).toHaveValue(data.code.starter);
    await expect(chapter.runTestsButton).toBeVisible();

    // Видалення вправи (розділ і курс прибере фікстура)
    adminPage.on('dialog', (d) => d.accept());
    await adminCourseEditPage.openCourse(testCourse.slug);
    await adminCourseEditPage.openChapter(testChapter);
    await adminChapterEditPage.deleteExercise(data.quiz.title);
    await expect(adminChapterEditPage.exercisesHeading(1)).toBeVisible();
  });
});
