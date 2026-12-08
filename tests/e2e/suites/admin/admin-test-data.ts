import { users } from '../auth/auth-test-data';

/** Унікальне ім'я для тестових сутностей: AT-<prefix>-<timestamp>-<rand>. */
export const uniqueName = (prefix = 'AT') =>
  `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

export const buildTestCourse = () => {
  const stamp = uniqueName('course');
  return {
    stamp,
    title: `AT-${stamp}`,
    description: 'Курс створено автотестом.',
    category: `AT-cat-${stamp}`
  };
};

export const buildChapterTitle = (suffix: string) => uniqueName(`AT Розділ ${suffix}`);

export const markdown = (stamp: string) => ({
  heading: `Заголовок AT ${stamp}`,
  description: `## Заголовок AT ${stamp}\n\nОпис після редагування.`,
  notesHeading: `Конспект AT ${stamp}`,
  notes: `# Конспект AT ${stamp}\n\nТекст конспекту.`,
  homework: `ДЗ AT ${stamp}`
});

export const exerciseData = (stamp: string) => ({
  quiz: {
    title: `AT Квіз ${stamp}`,
    prompt: 'Скільки буде 2 + 2?',
    options: '3\n4\n5', // TODO(звірити): формат варіантів
    answer: '1' // TODO(звірити): індекс з 0 чи з 1
  },
  code: {
    title: `AT Код ${stamp}`,
    prompt: 'Поверніть добуток a * b.',
    starter: 'function solve(a, b) {\n  // AT starter\n}',
    tests: '// TODO(звірити): формат тестів'
  }
});

export const memberData = {
  invalidEmail: 'not-an-email',
  studentEmail: users.studentUser.email
};

export const invalidVideoUrl = 'not-a-url';
export const validVideoUrl = 'https://example.com/video';
