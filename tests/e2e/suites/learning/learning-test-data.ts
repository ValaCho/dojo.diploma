import { DEMO_COURSE } from '../catalog/catalog-test-data';

export const learningData = {
  chapter1Url: DEMO_COURSE.chapter1Url,
  chapter2Url: DEMO_COURSE.chapter2Url,
  notesHeading: 'Від вимоги до перевірки',
  quizQuestion: 'Що перевіряє assert?',
  correctQuizAnswer: 'Відповідність результату очікуванню',
  wrongSolution: 'function solve(a, b) {\n  return a - b;\n}',
  correctSolution: 'function solve(a, b) {\n  return a + b;\n}',
  homework: () =>
    `Автотест ДЗ ${Date.now()}: успішний вхід, неправильний пароль, порожній email.`
};
