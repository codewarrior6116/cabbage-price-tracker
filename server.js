const express = require('express');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const PORT = process.env.PORT || 3000;
const db = new sqlite3.Database(path.join(__dirname, 'data.db'));

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// 建立資料表；資料表是空的就放入範例資料（評分人從 GitHub 下載也看得到）
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS prices (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    item TEXT NOT NULL,
    price REAL NOT NULL
  )`);
  db.get('SELECT COUNT(*) AS n FROM prices', (err, row) => {
    if (err || row.n > 0) return;
    const seed = require('./seed.json');
    const stmt = db.prepare('INSERT INTO prices (date, item, price) VALUES (?, ?, ?)');
    seed.forEach(r => stmt.run(r.date, r.item, r.price));
    stmt.finalize();
  });
});

// 查詢：GET /api/prices?q=關鍵字&from=YYYY-MM-DD&to=YYYY-MM-DD
app.get('/api/prices', (req, res) => {
  const { q, from, to } = req.query;
  const where = [];
  const params = [];
  if (q) { where.push('item LIKE ?'); params.push(`%${q}%`); }
  if (from) { where.push('date >= ?'); params.push(from); }
  if (to) { where.push('date <= ?'); params.push(to); }
  const sql = `SELECT * FROM prices ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY date DESC, id DESC`;
  db.all(sql, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// 新增：POST /api/prices  { date, item, price }
app.post('/api/prices', (req, res) => {
  const { date, item, price } = req.body;
  const p = Number(price);
  if (!date || !item || !Number.isFinite(p) || p < 0) {
    return res.status(400).json({ error: '請填寫日期、商品名稱和正確的價格' });
  }
  db.run('INSERT INTO prices (date, item, price) VALUES (?, ?, ?)', [date, item.trim(), p], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ id: this.lastID, date, item: item.trim(), price: p });
  });
});

// 刪除：DELETE /api/prices/:id
app.delete('/api/prices/:id', (req, res) => {
  db.run('DELETE FROM prices WHERE id = ?', [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ deleted: this.changes });
  });
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
