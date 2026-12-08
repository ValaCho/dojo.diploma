import { test, expect } from '../../fixtures/course-fixtures';
import { CoursePage } from '../../pages/CoursePage';
import { ChapterPage } from '../../pages/ChapterPage';
import { buildChapterTitle, markdown, invalidVideoUrl, validVideoUrl } from './admin-test-data';

test.describe('Admin chapters', () => {
  test('published chapter is visible, draft is not; chapter order and content', async ({
    adminPage,
    studentPage,
    adminCourseEditPage,
    adminChapterEditPage,
    testCourse,
  }) => {
    const ch1 = buildChapterTitle('1');
    const ch2 = buildChapterTitle('2');
    const md = markdown(testCourse.stamp);

    // Додаємо опублікований розділ і чернетку
    await adminCourseEditPage.openCourse(testCourse.slug);
    await adminCourseEditPage.addChapter(ch1, true);
    await expect(adminCourseEditPage.chapterLink(ch1)).toBeVisible();
    await adminCourseEditPage.addChapter(ch2, false);
    await expect(adminCourseEditPage.chapterLink(ch2)).toBeVisible();

    // Студент: опублікований розділ видно, чернетку — ні
    // (курс має бути опублікований, інакше студент його не побачить)
    await adminCourseEditPage.saveSettings({ published: true });
    const studentCourse = new CoursePage(studentPage);
    await studentCourse.openCourse(testCourse.slug);
    await expect(studentCourse.text(ch1)).toBeVisible();
    await expect(studentCourse.text(ch2)).toHaveCount(0);

    // Зміна порядку
    await adminCourseEditPage.openCourse(testCourse.slug);
    await expect(adminCourseEditPage.chapterLinks).toHaveText([ch1, ch2]);
    await adminCourseEditPage.moveChapterDown(ch1);
    await expect(adminCourseEditPage.chapterLinks).toHaveText([ch2, ch1]);

    // Зміст розділу: валідація відео, конспект, ДЗ
    await adminCourseEditPage.openChapter(ch1);
    await expect(adminPage).toHaveURL(/\/chapters\//);

    await adminChapterEditPage.fillContent({ video: invalidVideoUrl });
    await adminChapterEditPage.save();
    await adminChapterEditPage.expectFieldInvalid(adminChapterEditPage.videoInput, 'typeMismatch');

    await adminChapterEditPage.fillContent({
      video: validVideoUrl,
      notes: md.notes,
      homework: md.homework,
    });
    await adminChapterEditPage.save();
    // TODO(звірити): повідомлення "Збережено"

    await adminChapterEditPage.preview();
    const chapter = new ChapterPage(adminPage);
    await expect(chapter.heading(md.notesHeading)).toBeVisible();
    await chapter.selectTab('ДЗ');
    await expect(chapter.text(md.homework)).toBeVisible();
  });
});
