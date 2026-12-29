import { expect, type Page } from '@playwright/test';
import { Given, When, Then } from './fixtures.js';

const BLANK_INPUT_MAP: Record<string, string> = {
  空文字: '',
  半角スペース: ' ',
  全角スペース: '　',
};

// 画面要素のロケータ（UI変更時の修正箇所をここに集約）
const getTaskInput = (page: Page) => page.getByPlaceholder('タスクを入力');
const getAddButton = (page: Page) => page.getByRole('button', { name: '追加' });
const getTaskItems = (page: Page) =>
  page.getByRole('list', { name: 'タスク一覧' }).getByRole('listitem');
const getTaskTitles = (page: Page) =>
  getTaskItems(page).getByTestId('task-title');
const getErrorAlert = (page: Page) => page.getByRole('alert');

// --- Given ---

Given('タスク管理ページを開いている', async ({ page }) => {
  await page.goto('/');
});

Given('タスク一覧に {string} が登録されている', async ({ page }, taskTitle: string) => {
  await getTaskInput(page).fill(taskTitle);
  await getAddButton(page).click();
  await expect(getTaskTitles(page).filter({ hasText: taskTitle })).toHaveText(taskTitle);
});

// --- When ---

When('タスク入力欄に {string} と入力して追加ボタンを押す', async ({ page }, taskTitle: string) => {
  await getTaskInput(page).fill(taskTitle);
  await getAddButton(page).click();
});

When('タスク入力欄に {string} と入力して Enter キーを押す', async ({ page }, taskTitle: string) => {
  const input = getTaskInput(page);
  await input.fill(taskTitle);
  await input.press('Enter');
});

When('タスク入力欄に {word} を入力して追加ボタンを押す', async ({ page }, inputType: string) => {
  const value = BLANK_INPUT_MAP[inputType];
  if (value === undefined) {
    throw new Error(`未定義の入力内容です: ${inputType}`);
  }
  await getTaskInput(page).fill(value);
  await getAddButton(page).click();
});

When(
  'タスク入力欄に {int} 文字のタイトルを入力して追加ボタンを押す',
  async ({ page, ctx }, length: number) => {
    const title = 'あ'.repeat(length);
    ctx.lastGeneratedTitle = title;
    await getTaskInput(page).fill(title);
    await getAddButton(page).click();
  }
);

// --- Then ---

Then('タスク一覧に {string} が1件表示される', async ({ page }, taskTitle: string) => {
  const matchedTitles = getTaskTitles(page).filter({ hasText: taskTitle });
  await expect(matchedTitles).toHaveCount(1);
  await expect(matchedTitles).toHaveText(taskTitle);
});

Then('タスク一覧の先頭に {string} が表示される', async ({ page }, taskTitle: string) => {
  await expect(getTaskTitles(page).first()).toHaveText(taskTitle);
});

Then('タスク一覧にそのタスクが表示される', async ({ page, ctx }) => {
  if (!ctx.lastGeneratedTitle) {
    throw new Error('直前に生成されたタイトルが ctx に保存されていません');
  }
  await expect(getTaskTitles(page).filter({ hasText: ctx.lastGeneratedTitle })).toHaveText(ctx.lastGeneratedTitle);
});

Then('エラーメッセージ {string} が表示される', async ({ page }, message: string) => {
  await expect(getErrorAlert(page)).toHaveText(message);
});

Then('タスク一覧は空のままである', async ({ page }) => {
  await expect(getTaskItems(page)).toHaveCount(0);
});