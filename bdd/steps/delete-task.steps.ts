import { expect, type Page } from '@playwright/test';
import { Given, When, Then } from './fixtures.js';

// 画面要素のロケータ（UI変更時の修正箇所をここに集約）
const getTaskItems = (page: Page) =>
  page.getByRole('list', { name: 'タスク一覧' }).getByRole('listitem');
const getTaskItemsByTitle = (page: Page, taskTitle: string) =>
  getTaskItems(page).filter({
    has: page.getByTestId('task-title').getByText(taskTitle, { exact: true }),
  });
const getDeleteButtonForTask = (page: Page, taskTitle: string) =>
  getTaskItemsByTitle(page, taskTitle).getByRole('button', { name: '削除' });

const getDeleteModal = (page: Page) =>
  page.getByRole('dialog', { name: 'タスクの削除' });

const getConfirmButton = (page: Page) =>
  getDeleteModal(page).getByRole('button', { name: '確定' });

const getCancelButton = (page: Page) =>
  getDeleteModal(page).getByRole('button', { name: 'キャンセル' });
const getTaskInput = (page: Page) => page.getByPlaceholder('タスクを入力');

// 前提データ作成用ヘルパー（アプリのタスク追加UIに合わせて調整してください）
const addTask = async (page: Page, taskTitle: string) => {
  await getTaskInput(page).fill(taskTitle);
  await page.getByRole('button', { name: '追加' }).click();
};

// --- Given ---
Given(
  'タスク一覧に {string} と {string} が表示されている',
  async ({ page }, taskTitle1: string, taskTitle2: string) => {
    await addTask(page, taskTitle1);
    await addTask(page, taskTitle2);
    await expect(getTaskItemsByTitle(page, taskTitle1)).toHaveCount(1);
    await expect(getTaskItemsByTitle(page, taskTitle2)).toHaveCount(1);
  }
);

Given(
  'タスク一覧に {string} のみが表示されている',
  async ({ page }, taskTitle: string) => {
    await addTask(page, taskTitle);
    await expect(getTaskItems(page)).toHaveCount(1);
    await expect(getTaskItemsByTitle(page, taskTitle)).toHaveCount(1);
  }
);

Given(
  'タスク一覧に {string} が 2 件表示されている',
  async ({ page }, taskTitle: string) => {
    await addTask(page, taskTitle);
    await addTask(page, taskTitle);
    await expect(getTaskItemsByTitle(page, taskTitle)).toHaveCount(2);
  }
);

Given(
  '{string} の削除確認モーダルが表示されている',
  async ({ page }, taskTitle: string) => {
    await getDeleteButtonForTask(page, taskTitle).click();
    await expect(getDeleteModal(page)).toBeVisible();
    await expect(getDeleteModal(page)).toContainText(taskTitle);
  }
);

Given(
  '1 件目の {string} の削除確認モーダルが表示されている',
  async ({ page }, taskTitle: string) => {
    await getDeleteButtonForTask(page, taskTitle).first().click();
    await expect(getDeleteModal(page)).toBeVisible();
    await expect(getDeleteModal(page)).toContainText(taskTitle);
  }
);

// --- When ---

When('{string} の削除ボタンを押す', async ({ page }, taskTitle: string) => {
  await getDeleteButtonForTask(page, taskTitle).click();
});

When('確認モーダルで確定ボタンを押す', async ({ page }) => {
  await getConfirmButton(page).click();
});

When(
  /^(キャンセルボタンの押下|確認モーダル外側のクリック|Esc キーの押下) を行う$/,
  async ({ page }, action: string) => {
    switch (action) {
      case 'キャンセルボタンの押下':
        await getCancelButton(page).click();
        break;
      case '確認モーダル外側のクリック':
        // モーダル本体を避けて画面端（バックドロップ領域）をクリック
        await page.mouse.click(10, 10);
        break;
      case 'Esc キーの押下':
        await page.keyboard.press('Escape');
        break;
    }
  }
);

// --- Then ---

Then(
  '{string} の確認モーダルが表示される',
  async ({ page }, taskTitle: string) => {
    await expect(getDeleteModal(page)).toBeVisible();
    await expect(getDeleteModal(page)).toContainText(taskTitle);
  }
);

Then(
  'タスク一覧から {string} が削除されている',
  async ({ page }, taskTitle: string) => {
    await expect(getTaskItemsByTitle(page, taskTitle)).toHaveCount(0);
  }
);

Then(
  'タスク一覧に {string} が表示されている',
  async ({ page }, taskTitle: string) => {
    await expect(getTaskItemsByTitle(page, taskTitle)).toHaveCount(1);
  }
);

Then('確認モーダルが閉じている', async ({ page }) => {
  await expect(getDeleteModal(page)).not.toBeVisible();
});

Then(
  'タスク一覧に {string} が 1 件表示されている',
  async ({ page }, taskTitle: string) => {
    await expect(getTaskItemsByTitle(page, taskTitle)).toHaveCount(1);
  }
);