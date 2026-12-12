import { defineConfig } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';

const testDir = defineBddConfig({
    features: 'features/**/*.feature',
    steps: 'steps/**/*.ts',
});

export default defineConfig({
    testDir,
    retries: process.env.CI ? 1 : 0, // CI時のみ1回リトライ
    reporter: [['html', { open: 'never' }]], // CIでブラウザを自動で開こうとしない設定
    use: {
        baseURL: 'http://localhost:5173',
        screenshot: 'only-on-failure', // 失敗時のみスクショを保存
        trace: 'on-first-retry',       // リトライ時に操作履歴を記録
    },
    webServer: {
        command: 'npm --prefix ../client run dev',
        url: 'http://localhost:5173',
        reuseExistingServer: !process.env.CI,
    },
});