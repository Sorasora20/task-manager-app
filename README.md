```
cd client
npm ci
cd ../bdd
npm ci
npx playwright install --with-deps chromium
cd ../client
npm run dev # フロントを起動
cd ../bdd
npm run test # シナリオの実行
```