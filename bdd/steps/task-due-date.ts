import { expect, type Page } from '@playwright/test';
import { createBdd, type DataTable } from 'playwright-bdd';

const { Given, When, Then } = createBdd();

// プロジェクトの実際の data-testid に合わせて調整してください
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

// 100文字・101文字のテスト用文字列
const TITLE_100 = 'あ'.repeat(100);
const TITLE_101 = 'あ'.repeat(101);

function resolveTitleInput(label: string): string {
  switch (label) {
    case '空文字':
      return '';
    case '半角スペース':
      return ' ';
    case '全角スペース':
      return ' ';
    case '100文字のタイトル':
      return TITLE_100;
    case '101文字のタイトル':
      return TITLE_101;
    default:
      return label;
  }
}

async function addTaskViaUI(page: Page, title: string, dueDate?: string) {
  await page.locator(SELECTORS.taskInput).fill(title);
  if (dueDate) {
    await page.locator(SELECTORS.dueDateInput).fill(dueDate);
  } else {
    await page.locator(SELECTORS.dueDateInput).fill('');
  }
  await page.locator(SELECTORS.addButton).click();
}

function getTaskItemByTitle(page: Page, title: string) {
  return page.locator(SELECTORS.taskItem).filter({
    has: page.locator(SELECTORS.taskTitle, { hasText: title }),
  });
}

// =========================================================================
// Given（前提）
// =========================================================================

Given('タスク管理ページを開いている', async ({ page }) => {
  await page.goto('/');
});

Given('タイトル {string} のタスクが登録されている', async ({ page }, title: string) => {
  await page.goto('/');
  await addTaskViaUI(page, title);
  await expect(getTaskItemByTitle(page, title)).toBeVisible();
});

Given(
  'タイトル {string} で締め切り日未設定のタスクが登録されている',
  async ({ page }, title: string) => {
    await page.goto('/');
    await addTaskViaUI(page, title);
    await expect(getTaskItemByTitle(page, title)).toBeVisible();
  },
);

Given(
  'タイトル {string} で締め切り日 {string} のタスクが登録されている',
  async ({ page }, title: string, dueDate: string) => {
    await page.goto('/');
    await addTaskViaUI(page, title, dueDate);
    await expect(getTaskItemByTitle(page, title)).toBeVisible();
  },
);

// =========================================================================
// When（操作）
// =========================================================================

When('タスク入力欄に {string} と入力する', async ({ page }, title: string) => {
  await page.locator(SELECTORS.taskInput).fill(title);
});

When(
  /^タスク入力欄に (空文字|半角スペース|全角スペース|100文字のタイトル|101文字のタイトル) を入力する$/,
  async ({ page }, label: string) => {
    await page.locator(SELECTORS.taskInput).fill(resolveTitleInput(label));
  },
);

When('締め切り日に {string} と入力する', async ({ page }, dueDate: string) => {
  await page.locator(SELECTORS.dueDateInput).fill(dueDate);
});

When('締め切り日は未入力のままにする', async ({ page }) => {
  await page.locator(SELECTORS.dueDateInput).fill('');
});

When('追加ボタンを押す', async ({ page }) => {
  await page.locator(SELECTORS.addButton).click();
});

When('タスク {string} の編集画面を開く', async ({ page }, title: string) => {
  const item = getTaskItemByTitle(page, title);
  await item.locator(SELECTORS.editButton).click();
  await expect(page.locator(SELECTORS.editModal)).toBeVisible();
});

When('編集画面のタイトルに {string} と入力する', async ({ page }, title: string) => {
  await page.locator(SELECTORS.editTitleInput).fill(title);
});

When(
  /^編集画面のタイトルに (空文字|半角スペース|全角スペース|100文字のタイトル|101文字のタイトル) を入力する$/,
  async ({ page }, label: string) => {
    await page.locator(SELECTORS.editTitleInput).fill(resolveTitleInput(label));
  },
);

When('編集画面の締め切り日に {string} と入力する', async ({ page }, dueDate: string) => {
  await page.locator(SELECTORS.editDueDateInput).fill(dueDate);
});

When('編集画面の締め切り日欄を空にする', async ({ page }) => {
  await page.locator(SELECTORS.editDueDateInput).fill('');
});

When('保存ボタンを押す', async ({ page }) => {
  await page.locator(SELECTORS.saveButton).click();
});

// ルール3：キャンセル操作
When('キャンセルボタンを押す', async ({ page }) => {
  await page.locator(SELECTORS.cancelButton).click();
});

When('モーダル外をクリックする', async ({ page }) => {
  await page.mouse.click(10, 10);
});

When('Escapeキーを押す', async ({ page }) => {
  await page.keyboard.press('Escape');
});

// =========================================================================
// Then（検証）
// =========================================================================

Then('タスク一覧の先頭に {string} が表示される', async ({ page }, title: string) => {
  const firstTitle = page.locator(SELECTORS.taskItem).first().locator(SELECTORS.taskTitle);
  await expect(firstTitle).toHaveText(title);
});

Then('タスク一覧の先頭に 100文字のタイトル が表示される', async ({ page }) => {
  const firstTitle = page.locator(SELECTORS.taskItem).first().locator(SELECTORS.taskTitle);
  await expect(firstTitle).toHaveText(TITLE_100);
});

Then('先頭のタスクの締め切り日に {string} が表示される', async ({ page }, expectedDate: string) => {
  const firstDueDate = page.locator(SELECTORS.taskItem).first().locator(SELECTORS.taskDueDate);
  await expect(firstDueDate).toBeVisible();
  await expect(firstDueDate).toHaveText(expectedDate);
});

Then('先頭のタスクに締め切り日は表示されない', async ({ page }) => {
  const firstDueDate = page.locator(SELECTORS.taskItem).first().locator(SELECTORS.taskDueDate);
  await expect(firstDueDate).toBeHidden();
});

Then('タイトル入力欄が空になっている', async ({ page }) => {
  await expect(page.locator(SELECTORS.taskInput)).toHaveValue('');
});

Then('締め切り日入力欄が空になっている', async ({ page }) => {
  await expect(page.locator(SELECTORS.dueDateInput)).toHaveValue('');
});

Then('タスク一覧が次の順番で表示される:', async ({ page }, dataTable: DataTable) => {
  const rows = dataTable.hashes();
  const items = page.locator(SELECTORS.taskItem);
  await expect(items).toHaveCount(rows.length);

  for (const [i, row] of rows.entries()) {
    const expectedTitle = row['タイトル'];
    if (expectedTitle === undefined) {
      throw new Error('DataTable に "タイトル" カラムが見つかりません');
    }

    const expectedDueDate = (row['締め切り日'] ?? '').trim();
    const item = items.nth(i);
    await expect(item.locator(SELECTORS.taskTitle)).toHaveText(expectedTitle);

    const dueDateLocator = item.locator(SELECTORS.taskDueDate);
    if (expectedDueDate) {
      await expect(dueDateLocator).toBeVisible();
      await expect(dueDateLocator).toHaveText(expectedDueDate);
    } else {
      await expect(dueDateLocator).toBeHidden();
    }
  }
});

Then('編集画面の締め切り日欄が空になっている', async ({ page }) => {
  await expect(page.locator(SELECTORS.editDueDateInput)).toHaveValue('');
});

Then(
  '編集画面の締め切り日欄に {string} が表示されている',
  async ({ page }, dueDate: string) => {
    await expect(page.locator(SELECTORS.editDueDateInput)).toHaveValue(dueDate);
  },
);

Then('編集画面が閉じている', async ({ page }) => {
  await expect(page.locator(SELECTORS.editModal)).toBeHidden();
});

Then(
  'タスク {string} の締め切り日に {string} が表示される',
  async ({ page }, title: string, expectedDate: string) => {
    const dueDateLocator = getTaskItemByTitle(page, title).locator(SELECTORS.taskDueDate);
    await expect(dueDateLocator).toBeVisible();
    await expect(dueDateLocator).toHaveText(expectedDate);
  },
);

Then(
  'タスク {string} の締め切り日は {string} のままである',
  async ({ page }, title: string, expectedDate: string) => {
    const dueDateLocator = getTaskItemByTitle(page, title).locator(SELECTORS.taskDueDate);
    await expect(dueDateLocator).toBeVisible();
    await expect(dueDateLocator).toHaveText(expectedDate);
  },
);

Then('タスク {string} に締め切り日は表示されない', async ({ page }, title: string) => {
  const dueDateLocator = getTaskItemByTitle(page, title).locator(SELECTORS.taskDueDate);
  await expect(dueDateLocator).toBeHidden();
});

Then('エラーメッセージ {string} が表示される', async ({ page }, message: string) => {
  const errorLocator = page.locator(SELECTORS.formError);
  await expect(errorLocator).toBeVisible();
  await expect(errorLocator).toHaveText(message);
});

Then('編集画面にエラーメッセージ {string} が表示される', async ({ page }, message: string) => {
  const errorLocator = page.locator(SELECTORS.editError);
  await expect(errorLocator).toBeVisible();
  await expect(errorLocator).toHaveText(message);
});

Then('タスクは追加されない', async ({ page }) => {
  await expect(page.locator(SELECTORS.taskItem)).toHaveCount(0);
});