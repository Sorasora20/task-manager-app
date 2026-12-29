import { expect, type Page } from '@playwright/test';
import { When, Then } from './fixtures.js';

const BLANK_INPUT_MAP: Record<string, string> = {
  空文字: '',
  半角スペース: ' ',
  全角スペース: ' ',
};

const SELECTORS = {
  // 追加フォーム
  taskInput: '[data-testid="task-input"]',
  dueDateInput: '[data-testid="due-date-input"]',
  addButton: '[data-testid="add-task-button"]',
  formError: '[data-testid="error-message"]',

  // タスク一覧
  taskItem: '[data-testid="task-item"]',
  taskTitle: '[data-testid="task-title"]',
  taskDueDate: '[data-testid="task-due-date"]',
  editButton: '[data-testid="edit-task-button"]',

  // 編集モーダル
  editModal: '[data-testid="edit-task-modal"]',
  editTitleInput: '[data-testid="edit-task-title-input"]',
  editDueDateInput: '[data-testid="edit-task-due-date-input"]',
  saveButton: '[data-testid="save-task-button"]',
  cancelButton: '[data-testid="cancel-edit-button"]',
  editError: '[data-testid="edit-error-message"]',
};

// 画面要素のロケータ（UI変更時の修正箇所をここに集約）
const getTaskItems = (page: Page) =>
  page.getByRole('list', { name: 'タスク一覧' }).getByRole('listitem');
const getTaskTitles = (page: Page) =>
  getTaskItems(page).getByTestId('task-title');
const getEditButtonForTask = (page: Page, taskTitle: string) =>
  getTaskItems(page)
    .filter({
      has: page.getByTestId('task-title').getByText(taskTitle, { exact: true }),
    })
    .getByRole('button', { name: '編集' });
const getEditModal = (page: Page) => page.getByRole('dialog');
const getEditTitleInput = (page: Page) => getEditModal(page).getByTestId('edit-task-title-input');
const getEditDueDateInput = (page: Page) => getEditModal(page).getByTestId('edit-task-due-date-input');
const getSaveButton = (page: Page) => getEditModal(page).getByRole('button', { name: '保存' });
const getCancelButton = (page: Page) =>
  getEditModal(page).getByRole('button', { name: 'キャンセル' });
const getEditErrorAlert = (page: Page) => getEditModal(page).getByRole('alert');

// --- Given ---
// ※「タスク管理ページを開いている」「タスク一覧に {string} が表示されている」は既存ファイルの定義を使用

// --- When ---

When('{string} というタイトルのタスクの編集ボタンを押す', async ({ page }, taskTitle: string) => {
  await getEditButtonForTask(page, taskTitle).click();
});

When(
  '編集モーダルのタイトル入力欄に {string} と入力して保存ボタンを押す',
  async ({ page }, newTitle: string) => {
    await getEditTitleInput(page).fill(newTitle);
    await getSaveButton(page).click();
  }
);

When(
  '編集モーダルのタイトル入力欄に {string} と入力して Enter キーを押す',
  async ({ page }, newTitle: string) => {
    const input = getEditTitleInput(page);
    await input.fill(newTitle);
    await input.press('Enter');
  }
);

When(
  '編集モーダルのタイトル入力欄に {string} と入力してキャンセルボタンを押す',
  async ({ page }, newTitle: string) => {
    await getEditTitleInput(page).fill(newTitle);
    await getCancelButton(page).click();
  }
);

When(
  '編集モーダルのタイトル入力欄に {word} を入力して保存ボタンを押す',
  async ({ page }, inputType: string) => {
    const value = BLANK_INPUT_MAP[inputType];
    if (value === undefined) {
      throw new Error(`未定義の入力内容です: ${inputType}`);
    }
    await getEditTitleInput(page).fill(value);
    await getSaveButton(page).click();
  }
);

When(
  '編集モーダルのタイトル入力欄に {int} 文字のタイトルを入力して保存ボタンを押す',
  async ({ page, ctx }, length: number) => {
    const title = 'あ'.repeat(length);
    ctx.lastGeneratedTitle = title;
    await getEditTitleInput(page).fill(title);
    await getSaveButton(page).click();
  }
);

// --- Then ---

Then('編集モーダルが閉じる', async ({ page }) => {
  await expect(getEditModal(page)).toBeHidden();
});

Then('編集モーダルは閉じられない', async ({ page }) => {
  await expect(getEditModal(page)).toBeVisible();
});

Then(
  /^タスク一覧のタイトルが "([^"]+)" (?:に変更されている|のまま表示されている)$/,
  async ({ page }, expectedTitle: string) => {
    await expect(getTaskTitles(page).filter({ hasText: expectedTitle })).toHaveText(expectedTitle);
  }
);

Then(
  'タスク一覧のタイトルが入力した {int} 文字のタイトルに変更されている',
  async ({ page, ctx }, length: number) => {
    if (!ctx.lastGeneratedTitle) {
      throw new Error('直前に生成されたタイトルが ctx に保存されていません');
    }
    expect(ctx.lastGeneratedTitle).toHaveLength(length);
    await expect(
      getTaskTitles(page).filter({ hasText: ctx.lastGeneratedTitle })
    ).toHaveText(ctx.lastGeneratedTitle);
  }
);

Then(
  '編集モーダルにエラーメッセージ {string} が表示される',
  async ({ page }, message: string) => {
    await expect(getEditErrorAlert(page)).toHaveText(message);
  }
);
// ※「エラーメッセージ {string} が表示される」は既存ファイルの定義を使用