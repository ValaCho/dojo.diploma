import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

/** Кабінет студента «Моє навчання». */
export class DashboardPage extends BasePage {
  protected readonly path = '/dashboard';

  private static readonly PROGRESS_RE = /Завершено розділів:\s*(\d+)\s*\/\s*\d+/;

  readonly progress: Locator;

  constructor(page: Page) {
    super(page);
    this.progress = page.getByText(DashboardPage.PROGRESS_RE).first();
  }

  async open() {
    await this.page.goto(this.path);
  }

  async readCompletedChapters(): Promise<number> {
    const text = await this.progress.innerText();
    
    await this.open();
    return Number(text.match(DashboardPage.PROGRESS_RE)![1]);
  }
}
