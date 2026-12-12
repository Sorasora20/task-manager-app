import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';

const { Given, When, Then } = createBdd();

Given('タスク管理ページを開いている', async ({ page }) => {
    await page.goto('/');
});

When('タスク入力欄に {string} と入力して追加ボタンを押す', async ({ page }, taskTitle: string) => {
    await page.getByPlaceholder('タスクを入力').fill(taskTitle);
    await page.getByRole('button', { name: '追加' }).click();
});

Then('タスク一覧に {string} が表示される', async ({ page }, taskTitle: string) => {
    await expect(page.getByText(taskTitle)).toBeVisible();
});