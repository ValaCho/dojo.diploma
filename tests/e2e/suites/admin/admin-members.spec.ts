import { test, expect } from '../../fixtures/course-fixtures';
import { memberData } from './admin-test-data';

test.describe('Course members', () => {
  test('email validation, granting and revoking access', async ({
    adminCourseEditPage: course,
    testCourse,
  }) => {
    await course.openCourse(testCourse.slug);

    // Невалідний email — нативна валідація
    await course.memberEmailInput.fill(memberData.invalidEmail);
    await course.addMemberButton.click();
    await course.expectFieldInvalid(course.memberEmailInput, 'typeMismatch');

    // Додавання студента
    await course.addMember(memberData.studentEmail);
    await expect(course.membersHeading(1)).toBeVisible();
    await expect(course.text(memberData.studentEmail)).toBeVisible();

    // Відкликання доступу
    await course.revokeAccess();
    await expect(course.membersHeading(0)).toBeVisible();
    await expect(course.text(memberData.studentEmail)).toHaveCount(0);
  });
});
