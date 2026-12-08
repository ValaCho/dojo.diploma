import { test, expect } from '../../fixtures/fixtures';
import { users, authTexts, wrongPassword, buildNewUser } from './auth-test-data';

test.describe('Authorization', () => {
  test.beforeEach(async ({ authPage }) => {
    await authPage.open();
  });

  test('successful login as a student', async ({ page, authPage }) => {
    await authPage.login(users.studentUser.email, users.studentUser.password);
    await expect(page).not.toHaveURL(/\/sign-in/);
    await expect(page).toHaveURL(/\/dashboard/);
    await expect(authPage.header.roleLabel(authTexts.studentRole)).toBeVisible();
    await expect(authPage.header.logoutButton).toBeVisible();
  });

  test('login with wrong password and empty email', async ({ page, authPage }) => {
    // Wrong password
    await authPage.login(users.studentUser.email, wrongPassword());
    await expect(page).toHaveURL(/\/sign-in/);
    await expect(authPage.header.logoutButton).toHaveCount(0);
    await expect(authPage.errorMessage).toBeVisible();
    await expect(authPage.errorMessage).toHaveText(authTexts.invalidCredentialsError);

    // Empty email — HTML5 validation
    await authPage.open();
    await authPage.header.signInLink.click();
    await authPage.passwordInput.fill('any-password');
    await authPage.submitButton.click();
    await authPage.expectFieldInvalid(authPage.emailInput, 'valueMissing');
    await expect(page).toHaveURL(/\/sign-in/);
  });

  test('logout', async ({ page, authPage }) => {
    await authPage.login(users.studentUser.email, users.studentUser.password);
    await expect(page).not.toHaveURL(/\/sign-in/);
    await authPage.header.logout();
    await expect(authPage.header.signInLink).toBeVisible();
  });

  test('sign up: new user can log in, duplicate email is rejected', async ({ page, authPage }) => {
    const user = buildNewUser();

    // Sign up
    await authPage.header.signUpLink.click();
    await authPage.signUp(user.name, user);
    await expect(page).toHaveURL(/\/dashboard/);
    await expect(authPage.text(authTexts.welcome(user.name))).toBeVisible();

    // The new account works: log out and log back in
    await authPage.header.logout();
    await authPage.login(user.email, user.password);
    await expect(page).toHaveURL(/\/dashboard/);

    // Signing up again with the same email
    await authPage.header.logout();
    await authPage.header.signUpLink.click();
    await authPage.signUp(user.name, user);
    await expect(page).toHaveURL(/\/sign-up/);
    await expect(authPage.duplicateEmailError).toHaveText(authTexts.duplicateEmailError);
  });
});
