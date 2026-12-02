# ParkFlow｜周邊停車場及空位查詢引導系統

React + TypeScript + Vite 的手機優先互動原型，使用 Mock 停車場與車位資料，並以 LocalStorage 保存使用者設定與停車紀錄。

## 線上部署
本專案已附 GitHub Actions 工作流程 `.github/workflows/deploy.yml`。推送至 `main` 後會自動安裝依賴、建置並部署 GitHub Pages。
第一次啟用時，請到 Repository **Settings → Pages → Build and deployment → Source** 選擇 **GitHub Actions**。部署完成後，網址通常為 `https://5670102liu-ux.github.io/smart-parking-app/`。

## 本機啟動
需要 Node.js 20 與 npm：
```bash
npm install
npm run dev
```
正式建置：
```bash
npm run build
npm run preview
```

## 操作流程
1. 在「探索」查看四個模擬停車場，可搜尋、篩選類型及只看有空位。
2. 選擇「市民大道立體停車場」，查看費率、空位、限高、EV 與無障礙資訊。
3. 點選「智慧派位並導航」，依車輛條件過濾空位並評分，暫時保留車位。
4. 查看虛擬室內平面圖與路線，按「下一步」模擬導航進度。
5. 按「我已停妥」建立停車紀錄；到「我的停車」查看車位並完成離場。
6. 在「車輛設定」修改車高、車寬、車長、EV、無障礙及靠近電梯偏好。

## 派位演算法
`src/algorithm.ts` 的 `allocateSpace()` 分成硬性條件過濾及加權評分：
- 車位必須為 available。
- 車位寬度至少大於車寬 0.2 m、長度大於車長 0.3 m、淨高大於車高 0.1 m。
- EV、無障礙需求必須符合。
- 評分：`Score = 0.40 × D + 0.25 × N + 0.20 × P + 0.15 × C`，依距離近似值、樓層便利性、使用偏好及其他便利性排序。
- 權重為原型假設，需透過使用者測試與場域資料校正。

## 室內導航與限制
`buildRoute()` 使用簡化無向圖及 Dijkstra 最短路徑搜尋。地圖、GPS、道路導航、空位與室內定位均為模擬，不可作為實際行車依據。正式版需串接營運商 API／車位感測器，並取得實際 CAD/BIM 圖資及定位設備資料。

## 專案結構
- `src/App.tsx`：頁面、互動流程與狀態
- `src/algorithm.ts`：智慧派位與室內路徑
- `src/data.ts`：Mock 停車場與車位
- `src/style.css`：RWD、淺色／深色主題
- `src/types.ts`：TypeScript 型別