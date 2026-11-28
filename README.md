# Taiwan Vote Live｜2026 台灣開票戰情室

純靜態 HTML/CSS/JavaScript，無後端、無套件安裝、無 Actions 排程。22 縣市長選舉地圖、候選人票數、票差、政黨領先與官方標示當選席次。

## GitHub Pages

Settings → Pages → Deploy from a branch → main / (root) → Save。使用 Pages 顯示的實際網址。可在本機用 `python3 -m http.server 8000` 預覽。

## 資料來源與限制

- 中選會：https://vote.cec.gov.tw/home/zh-TW/ 。直接請求 `https://vote.cec.gov.tw/2026-local/zh-TW/TC/{縣市代碼}000000000000.html`，路徑規則參考 https://github.com/hopehhchen/twn-watch-party-2026/blob/main/scripts/live/poll.py ，HTML 欄位參考該專案公開歷史 fixture；2026 實際回應與 CORS 尚未驗證。
- 台灣時間 2026-11-28 16:00 起讀取。每輪完成後約 60 秒重試；無任何成功資料時退避至 120 秒；背景分頁不輪詢。最多四個並行請求。未取得資料保持灰色，不使用模擬票數。
- 驗收：開票後在 Pages 網址開啟 DevTools Network，確認官方 TC 頁面 HTTP 200、CORS 允許讀取、22 縣市解析成功、候選人與中選會一致、進度及官方時間正確。若 CORS 不允許，方案 A 不能提供即時數字，需另行決定方案 B。不使用公開 CORS proxy。
- 當選僅依官方 ◎ 註記；不預測當選。前次有效資料保留於當次頁面記憶體，失敗或過期標示延遲。第二版包含本機快照重播、2022 比較、鄉鎮地圖、公投第 22 案、激戰排行、關注縣市、領先交替、分享 PNG、電視模式、22 縣市靜態 SEO 頁。公投 F1 路徑依歷史頁面格式推定，尚待實際端點驗證。鄉鎮資料只在使用者開啟鄉鎮區塊時讀取；代碼來自 2022 中選會選單並與 368 個圖資行政區代碼比對。回放使用本裝置 localStorage，有容量上限，非完整官方歷史。
- 圖資：內政部國土測繪中心，經 https://github.com/plotdb/pdmaptw 的縣市 TopoJSON 轉換為 SVG；政府資料開放授權條款第 1 版。離島以獨立示意框顯示，省略兩個遠海島礁輪廓，不影響縣市統計。
