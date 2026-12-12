cd client
npm ci
cd ../bdd
npm ci
npx playwright install chromium
npx playwright install-deps # 必要に応じて
cd ../client
npm run dev # フロントを起動
cd ../bdd
npm run test # シナリオの実行