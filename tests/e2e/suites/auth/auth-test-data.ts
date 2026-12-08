export const users = {
  adminUser: {
    email: 'admin@dojo.test',
    password: process.env.adminPassword ?? ''
  },

  studentUser: {
    email: 'student@dojo.test',
    password: process.env.studentPassword ?? ''
  },

  invalidUser: {
    email: 'locked_out_user',
    password: 'Admin123!'
  }
};

export const authTexts = {
  studentRole: 'Студент',
  invalidCredentialsError: 'Неправильний email або пароль',
  duplicateEmailError: 'Цей email уже зареєстровано',
  welcome: (name: string) => `Вітаємо, ${name}`,
};

export const buildNewUser = () => {
  const stamp = `${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  return {
    name: `E2E User ${stamp}`,
    email: `e2e-signup-${stamp}@dojo.test`,
    password: `Test-${stamp}!`,
  };
};

export const wrongPassword = () => `wrong-${Date.now()}`;
