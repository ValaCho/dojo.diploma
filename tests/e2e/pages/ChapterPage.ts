import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export type ChapterTab = 'Конспект' | 'ДЗ' | 'Вправи';

/** Сторінка навчання /learn/:slug/:chapterId — вкладки, вправи, ДЗ, прогрес. */
export class ChapterPage extends BasePage {
  protected readonly path = '/learn';

  readonly quizOptions: Locator;
  readonly checkAnswerButton: Locator;
  readonly codeEditors: Locator;
  readonly runTestsButton: Locator;
  readonly homeworkAnswerInput: Locator;
  readonly submitHomeworkButton: Locator;
  readonly markAsReadButton: Locator;
  readonly nextChapterLink: Locator;
  readonly prevChapterLink: Locator;
  readonly toResultsLink: Locator;

  constructor(page: Page) {
    super(page);
    this.quizOptions = page.getByRole('radio');
    this.checkAnswerButton = page.getByRole('button', { name: 'Перевірити відповідь' });
    this.codeEditors = page.locator('textarea.code');
    this.runTestsButton = page.getByRole('button', { name: 'Запустити тести' });
    this.homeworkAnswerInput = page.getByLabel('Відповідь або посилання');
    this.submitHomeworkButton = page.getByRole('button', { name: 'Надіслати роботу' });
    this.markAsReadButton = page.getByRole('button', { name: 'Позначити як прочитане' });
    this.nextChapterLink = page.getByRole('link', { name: 'Наступний розділ →' });
    this.prevChapterLink = page.getByRole('link', { name: '← Попередній розділ' });
    this.toResultsLink = page.getByRole('link', { name: 'До результатів →' });
  }

  async openChapter(url: string) {
    await this.page.goto(url);
  }

  tab(name: ChapterTab): Locator {
    return this.page.getByRole('tab', { name });
  }

  async selectTab(name: ChapterTab) {
    await this.tab(name).click();
  }

  async chooseQuizAnswer(label: string) {
    await this.page.getByLabel(label).check();
  }

  async checkQuizAnswer() {
    await this.checkAnswerButton.click();
  }

  async runCode(code: string) {
    await this.codeEditors.first().fill(code);
    await this.runTestsButton.click();
  }

  async submitHomework(answer: string) {
    await this.homeworkAnswerInput.fill(answer);
    await this.submitHomeworkButton.click();
  }

  async markAsRead() {
    await this.markAsReadButton.click();
  }

  async goToNextChapter() {
    await this.nextChapterLink.click();
  }

  async goToResults() {
    await this.toResultsLink.click();
  }
}
