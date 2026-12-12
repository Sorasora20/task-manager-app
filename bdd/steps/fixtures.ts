// bdd/steps/fixtures.ts
import { test as base, createBdd } from 'playwright-bdd';

// シナリオごとに共有したい状態の型を定義
type ScenarioContext = {
  lastGeneratedTitle?: string;
};

export const test = base.extend<{ ctx: ScenarioContext }>({
  ctx: async ({}, use) => {
    // シナリオ開始時に新しい空オブジェクトを渡す
    await use({});
    // シナリオ終了時に自動で破棄される
  },
});

export const { Given, When, Then } = createBdd(test);