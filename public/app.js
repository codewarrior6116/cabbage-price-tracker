const rowsEl = document.getElementById('rows');
const summaryEl = document.getElementById('summary');
const messageEl = document.getElementById('message');
document.getElementById('date').valueAsDate = new Date();

async function loadPrices(params = {}) {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString();
  const res = await fetch('/api/prices' + (qs ? '?' + qs : ''));
  const data = await res.json();
  render(data);
}

function render(data) {
  // 依商品分組、照日期由舊到新算出和前一筆的差
  const prev = {};
  const diff = {};
  [...data].reverse().forEach(r => {
    if (prev[r.item] !== undefined) diff[r.id] = r.price - prev[r.item];
    prev[r.item] = r.price;
  });
  rowsEl.innerHTML = '';
  data.forEach(r => {
    const tr = document.createElement('tr');
    const d = diff[r.id];
    const pct = d !== undefined && r.price - d !== 0 ? (d / (r.price - d) * 100).toFixed(1) : null;
    const change = d === undefined ? '—'
      : `<span class="${d > 0 ? 'up' : d < 0 ? 'down' : ''}">${d > 0 ? '+' : ''}${d.toFixed(1)}${pct !== null ? `（${d > 0 ? '+' : ''}${pct}%）` : ''}</span>`;
    tr.innerHTML = `<td>${r.date}</td><td></td><td>${r.price}</td><td>${change}</td><td><button data-id="${r.id}">刪除</button></td>`;
    tr.children[1].textContent = r.item; // 避免使用者輸入的文字被當成 HTML
    rowsEl.appendChild(tr);
  });
  if (data.length >= 2) {
    const newest = data[0], oldest = data[data.length - 1];
    const rate = oldest.price ? ((newest.price - oldest.price) / oldest.price * 100).toFixed(1) : '—';
    summaryEl.textContent = `共 ${data.length} 筆。從 ${oldest.date} 到 ${newest.date}，價格變化 ${rate}%（算法和 CPI 通膨率相同）。`;
  } else {
    summaryEl.textContent = `共 ${data.length} 筆。`;
  }
}

document.getElementById('price_form').addEventListener('submit', async e => {
  e.preventDefault();
  const body = {
    date: document.getElementById('date').value,
    item: document.getElementById('item').value,
    price: document.getElementById('price').value
  };
  const res = await fetch('/api/prices', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const result = await res.json();
  messageEl.textContent = res.ok ? `已新增 ${result.date} ${result.item} ${result.price} 元` : result.error;
  document.getElementById('price').value = '';
  loadPrices();
});

document.getElementById('search_form').addEventListener('submit', e => {
  e.preventDefault();
  loadPrices({ q: document.getElementById('q').value, from: document.getElementById('from').value, to: document.getElementById('to').value });
});

document.getElementById('reset').addEventListener('click', () => {
  document.getElementById('search_form').reset();
  loadPrices();
});

rowsEl.addEventListener('click', async e => {
  if (!e.target.dataset.id) return;
  await fetch('/api/prices/' + e.target.dataset.id, { method: 'DELETE' });
  loadPrices();
});

loadPrices();
