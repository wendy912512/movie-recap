// 影片用的替身：資料只在記憶體裡，不會動到真正的片單
const MEM = { d: { 'movie-recap-2026': JSON.stringify(parent.FILM.seed[location.hash.slice(1)]) }, getItem(k) { return this.d[k] ?? null; }, setItem(k, v) { this.d[k] = v; }, removeItem(k) { delete this.d[k]; } };
window.fetch = async (u) => { await new Promise((r) => setTimeout(r, 160)); return new Response(JSON.stringify(parent.FILM.tm)); };
// 片單只存在這台裝置的瀏覽器裡，不會送到任何伺服器
const Store = (() => {
  const KEY = 'movie-recap-2026';
  const read = () => { const s = MEM.getItem(KEY); const d = s ? JSON.parse(s) : {}; return { films: d.films || {}, awards: d.awards || {} }; };
  const write = (d) => MEM.setItem(KEY, JSON.stringify(d));
  const str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
  const num = (v, a, b) => Math.min(b, Math.max(a, Number(v) || 0));
  const IMG = /^(\/[\w-]+\.(jpg|jpeg|png|webp)|data:image\/(jpeg|png|webp);base64,[\w+/=]+)$/;
  const film = (f) => {
    const o = { title: str(f.title, 120).trim(), date: /^2026-\d\d-\d\d$/.test(f.date) ? f.date : '', mon: !!f.mon, rating: num(f.rating, 0, 5), mins: num(f.mins, 0, 900), times: Math.max(1, Math.round(num(f.times, 1, 99))), again: !!f.again };
    for (const k of ['genre', 'place', 'director', 'who']) o[k] = str(f[k], 80);
    o.note = str(f.note, 300);
    if (typeof f.img === 'string' && IMG.test(f.img)) o.img = f.img;
    return o;
  };
  const award = (a) => ({ name: str(a.name, 40), kind: a.kind === 'person' ? 'person' : 'film', noms: (Array.isArray(a.noms) ? a.noms : []).slice(0, 30).map((x) => ({ n: str(x?.n, 120), f: str(x?.f, 120) })).filter((x) => x.n), win: Number.isInteger(a.win) ? a.win : -1, why: str(a.why, 300), o: Number(a.o) || 99, ...(a.hidden ? { hidden: true } : {}) });
  return {
    read, IMG,
    set(col, id, v) { const d = read(); if (v) d[col][id] = v; else delete d[col][id]; write(d);  },
    clear() { MEM.removeItem(KEY); },
    merge(raw) {
      const d = read(); let n = 0;
      const ok = (id) => /^[\w-]{1,60}$/.test(id) && !['__proto__', 'constructor', 'prototype'].includes(id);
      for (const [id, f] of Object.entries(raw?.films || {})) if (ok(id) && f && film(f).title) { d.films[id] = film(f); n++; }
      for (const [id, a] of Object.entries(raw?.awards || {})) if (ok(id) && a) d.awards[id] = award(a);
      write(d); return n;
    },
  };
})();
