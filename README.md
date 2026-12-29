# 高麗菜物價觀測站

這是我 web 程式設計課的期末作品。我用 Express.js + SQLite 做了一個物價追蹤網站：輸入日期、商品名稱、每公斤價格，存進資料庫，再用表格看高麗菜的價格怎麼變。

## 執行方式

```bash
npm install
npm start
```

瀏覽器打開 http://localhost:3000 。第一次啟動時，程式會自動建立 `data.db`，並放入我從新聞查到的 4 筆高麗菜批發價當範例資料。

## 功能

- 新增一筆價格（日期、商品名稱、元/公斤）
- 表格列出所有紀錄，顯示和前一筆相比漲跌多少、幾 %
- 依商品關鍵字、日期區間查詢
- 刪除紀錄

## API

| 方法 | 路徑 | 說明 |
| --- | --- | --- |
| GET | /api/prices?q=&from=&to= | 查詢紀錄，可用關鍵字與日期區間篩選 |
| POST | /api/prices | 新增一筆，body 為 `{ date, item, price }` |
| DELETE | /api/prices/:id | 刪除一筆 |

## 範例資料來源（我查到的台北批發市場價格，元/公斤）

| 日期 | 價格 | 來源 |
| --- | --- | --- |
| 2025-03-04 | 6.8 | [中央社：高麗菜供應量增價跌](https://www.cna.com.tw/news/ahel/202503040105.aspx) |
| 2026-10-24 | 37.7 | [聯合新聞網：薔琵颱風遠離 高麗菜價格大漲1倍](https://udn.com/news/story/7266/9836310) |
| 2026-10-25 | 84.3 | 同上 |
| 2026-12-13 | 18.9 | [華視：高麗菜價跌 菜農開放自採](https://news.cts.com.tw/cts/general/202612/202612133111602.html) |

商品價格的資料來源網站：農業部農產品批發市場交易行情站 https://amis.afa.gov.tw/

## 技術

- 前端：HTML / CSS / JavaScript（fetch 呼叫 API，不用框架）
- 後端：Express.js
- 資料庫：SQLite（sqlite3 套件）
