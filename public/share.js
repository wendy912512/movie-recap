// 把一張回顧卡片畫成 1080×1920 的圖片
const Share = (() => {
  const W = 1080, H = 1920, F = 'Lato,"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
  const load = (src) => new Promise((r) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  async function draw(card, src) {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d'), dark = !!card.n, ink = dark ? '#f4f4f1' : '#151515', soft = dark ? '#b4b4af' : '#6d6d6a', d = card.d;
    try { await Promise.all([document.fonts.load(`300 40px Lato`), document.fonts.load(`400 40px "Noto Sans TC"`, '電影回顧')]); } catch {}
    x.fillStyle = card.bg; x.fillRect(0, 0, W, H);
    const T = (s, y, size, col = ink, o = {}) => { s = String(s); let z = size; const mw = o.w || 900; do { x.font = `${o.b || 400} ${z}px ${F}`; if (x.measureText(s).width <= mw) break; z -= 2; } while (z > (o.min || size * 0.6)); while (x.measureText(s).width > mw && s.length > 1) s = s.replace(/…?$/, '').slice(0, -1) + '…'; x.textAlign = o.a || 'center'; x.fillStyle = col; x.fillText(s, o.x ?? W / 2, y); };
    const L = (s, y, size, col, max) => { x.font = `400 ${size}px ${F}`; const out = []; let l = ''; for (const ch of s) { if (x.measureText(l + ch).width > 860) { out.push(l); l = ''; } l += ch; } out.push(l); out.slice(0, max).forEach((v, i) => T(v, y + i * size * 1.6, size, col)); };
    const P = async (f, px, py, w) => { const h = w * 1.5, i = f && f.img ? await load(src(f.img)) : null; if (i) { const k = Math.max(w / i.width, h / i.height), sw = w / k, sh = h / k; x.drawImage(i, (i.width - sw) / 2, (i.height - sh) / 2, sw, sh, px, py, w, h); } else { x.fillStyle = f ? '#f0f0ed' : (dark ? '#1c1c1b' : '#fff'); x.fillRect(px, py, w, h); x.strokeStyle = '#dededa'; x.strokeRect(px + 1, py + 1, w - 2, h - 2); if (f) T(f.title, py + h / 2, Math.min(40, w / 6), '#151515', { x: px + w / 2, w: w * 0.86 }); } };
    const grid = async (l, cols, top, width, gap) => { const w = (width - gap * (cols - 1)) / cols; await Promise.all(l.map((f, i) => P(f, (W - width) / 2 + (i % cols) * (w + gap), top + Math.floor(i / cols) * (w * 1.5 + gap), w))); };
    if (card.k === 'cover') { T('2026', 230, 58); const wd = d.cols === 1 ? 640 : 780, rows = Math.ceil(d.U.length / d.cols), w = (wd - 16 * (d.cols - 1)) / d.cols; await grid(d.U, d.cols, 960 - (rows * (w * 1.5 + 16)) / 2, wd, 16); T('movie recap', 1690, 54); T(`${d.total} 部電影`, 1765, 42, soft); }
    if (card.k === 'count') { T('這一年看了', 260, 54); T(d.total, 860, 520, ink, { b: 300 }); T('部電影', 980, 54); await grid(d.U, 5, 1120, 900, 16); d.s.forEach((s, i) => T(s, 1590 + i * 72, 42, soft)); }
    if (card.k === 'month') { T('month by month', 210, 54); const w = 200, g = 34; await Promise.all(d.m.map((r, i) => P(r.f, 90 + (i % 4) * (w + g), 380 + Math.floor(i / 4) * 440, w))); d.m.forEach((r, i) => T(`${i + 1} 月・${r.n}`, 380 + Math.floor(i / 4) * 440 + 352, 36, soft, { x: 90 + (i % 4) * (w + g) + w / 2, w })); }
    if (card.k === 'top') { T('今年最愛', 190, 54); await P(d.t[0], 240, 260, 600); T(d.t[0].title, 1235, 52); T(`${d.t[0].rating} 分`, 1300, 40, soft); const r = d.t.slice(1), w = 200, g = 34, left = (W - r.length * w - (r.length - 1) * g) / 2; await Promise.all(r.map((f, i) => P(f, left + i * (w + g), 1390, w))); r.forEach((f, i) => { T(f.title, 1745, 34, ink, { x: left + i * (w + g) + w / 2, w, min: 26 }); T(`${f.rating} 分`, 1795, 32, soft, { x: left + i * (w + g) + w / 2, w }); }); }
    if (card.k === 'genre') { T('都看些什麼', 260, 54); d.g.forEach(([a, n], i) => { const y = 470 + i * 120; T(a, y, 46, ink, { x: 100, a: 'left', w: 170 }); x.fillStyle = ink; x.fillRect(290, y - 28, (580 * n) / d.g[0][1], 24); T(n, y, 46, ink, { x: 980, a: 'right', w: 100 }); }); d.l.forEach((s, i) => T(s, 1620 + i * 80, 46)); }
    if (card.k === 'little') { T('一些小事', 240, 54); d.x.forEach(([a, b], i) => { T(a, 450 + i * 215, 40, soft); T(b, 525 + i * 215, 58); }); }
    if (card.k === 'awards') { x.fillStyle = '#fff'; x.fillRect(180, 700, 720, 520); T('2026 awards', 950, 64); T(d.n ? `${d.n} 個獎` : '', 1030, 44, soft); }
    if (card.k === 'award') { T(d.name, 260, 60); await P(d.f, 230, 360, 620); T(d.who, 1420, 76); if (d.sub) T(`《${d.sub}》`, 1500, 44, soft); if (d.why) L(d.why, 1590, 42, soft, 4); }
    if (card.k === 'fin') { T('2026 得獎名單', 230, 58); const st = Math.min(130, 1450 / d.S.length); d.S.forEach(([a, b], i) => { const y = 380 + i * st; T(a, y, 42, soft, { x: 90, a: 'left', w: 400 }); T(b, y, 46, ink, { x: 990, a: 'right', w: 470 }); x.fillStyle = '#ffffff2e'; x.fillRect(90, y + st * 0.36, 900, 2); }); }
    return new Promise((r, j) => c.toBlob((b) => (b ? r(b) : j(Error('empty'))), 'image/png'));
  }
  return { draw };
})();
