import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export type ChapterContent = { video?: string; notes?: string; homework?: string };
export type QuizData = { title: string; prompt: string; options: string; answer: string };
export type CodeData = { title: string; prompt: string; starter: string; tests: string };

export class AdminChapterEditPage extends BasePage {
  protected readonly path = '/admin/courses';

  readonly videoInput: Locator;
  readonly notesInput: Locator;
  readonly homeworkInput: Locator;
  readonly saveButton: Locator;
  readonly previewLink: Locator;
  readonly deleteChapterButton: Locator;

  constructor(page: Page) {
    super(page);
    this.videoInput = page.getByLabel('Посилання на відео');
    this.notesInput = page.getByLabel('Конспект (Markdown)');
    this.homeworkInput = page.getByLabel('Домашнє завдання (Markdown)');
    this.saveButton = page.getByRole('button', { name: 'Зберегти розділ' });
    this.previewLink = page.getByRole('link', { name: 'Переглянути розділ' });
    this.deleteChapterButton = page.getByRole('button', { name: 'Видалити розділ' });
  }

  async fillContent(content: ChapterContent) {
    if (content.video !== undefined) await this.videoInput.fill(content.video);
    if (content.notes !== undefined) await this.notesInput.fill(content.notes);
    if (content.homework !== undefined) await this.homeworkInput.fill(content.homework);
  }

  async save() {
    await this.saveButton.click();
  }

  async preview() {
    await this.previewLink.click();
  }

  // Вправи
  exercisesHeading(count: number): Locator {
    return this.text(new RegExp(`Вправи \\(${count}\\)`));
  }

  async addQuiz(data: QuizData) {
    const exerciseForm = await this.expandSection('Нова вправа');

    await exerciseForm.locator('input[name="title"]').fill(data.title);
    await exerciseForm.locator('select[name="kind"]').selectOption('QUIZ');
    await exerciseForm.locator('textarea[name="prompt"]').fill(data.prompt);
    await exerciseForm.locator('textarea[name="options"]').fill(data.options); // TODO(звірити): формат варіантів
    await exerciseForm.locator('input[name="answer"]').fill(data.answer); // TODO(звірити): індекс з 0 чи з 1
    await exerciseForm.getByRole('button', { name: 'Додати вправу' }).click();
  }

  async addCode(data: CodeData) {
    const exerciseForm = await this.expandSection('Нова вправа');

    await exerciseForm.locator('input[name="title"]').fill(data.title);
    await exerciseForm.locator('select[name="kind"]').selectOption('CODE');
    await exerciseForm.locator('textarea[name="prompt"]').fill(data.prompt);
    await exerciseForm.locator('textarea[name="starter"]').fill(data.starter);
    await exerciseForm.locator('textarea[name="tests"]').fill(data.tests);
    await exerciseForm.getByRole('button', { name: 'Додати вправу' }).click();
  }

  async deleteExercise(title: string) {
    const exercise = await this.expandSection(title);
    
    await exercise.getByRole('button', { name: 'Видалити вправу' }).click();
  }

  async deleteChapter() {
    await this.deleteChapterButton.click();
  }
}
