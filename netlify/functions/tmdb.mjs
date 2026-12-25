// 替網頁去問 TMDB。金鑰放在 Netlify 的環境變數 TMDB_KEY，不會送到瀏覽器。
const API = 'https://api.themoviedb.org/3/';
const GENRES = [[16, '動畫'], [99, '紀錄片'], [27, '恐怖'], [878, '科幻'], [14, '奇幻'], [28, '動作'], [9648, '懸疑'], [53, '懸疑'], [80, '懸疑'], [10749, '愛情'], [35, '喜劇'], [18, '劇情']];

async function tmdb(path, params) {
  const key = process.env.TMDB_KEY;
  const url = new URL(API + path);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const headers = { accept: 'application/json' };
  // 兩種金鑰都可以：短的 API Key，或長的 Read Access Token
  if (key.length > 60) headers.authorization = `Bearer ${key}`;
  else url.searchParams.set('api_key', key);
  const r = await fetch(url, { headers, signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error(`TMDB ${r.status}`);
  return r.json();
}

const reply = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': status === 200 ? 'public, max-age=3600' : 'no-store',
    ...(status === 200 ? { 'netlify-cdn-cache-control': 'public, durable, max-age=86400', 'netlify-vary': 'query=q|id' } : {}),
  },
});

export default async (req) => {
  if (req.method !== 'GET') return reply({ error: '只接受 GET' }, 405);
  if (!process.env.TMDB_KEY) return reply({ error: '網站還沒設定 TMDB 金鑰' }, 503);
  const p = new URL(req.url).searchParams;
  const q = (p.get('q') || '').trim().slice(0, 120);
  const id = p.get('id') || '';
  try {
    if (/^\d{1,9}$/.test(id)) {
      const m = await tmdb(`movie/${id}`, { language: 'zh-TW', append_to_response: 'credits,images', include_image_language: 'zh,en,ja,ko,null' });
      const ids = (m.genres || []).map((g) => g.id);
      return reply({
        title: m.title,
        mins: m.runtime || 0,
        director: (m.credits?.crew || []).filter((c) => c.job === 'Director').map((c) => c.name).slice(0, 3).join('、'),
        genre: GENRES.find(([g]) => ids.includes(g))?.[1] || '',
        posters: [...new Set([m.poster_path, ...(m.images?.posters || []).map((i) => i.file_path)].filter(Boolean))].slice(0, 18),
      });
    }
    if (q) {
      // 片名完全一樣的排前面，其中 2025 年以後的更前面
      const same = (m) => (m.title === q || m.original_title === q ? 1 + ((m.release_date || '') >= '2025') : 0);
      const r = await tmdb('search/movie', { query: q, language: 'zh-TW', region: 'TW', include_adult: 'false' });
      return reply({
        results: (r.results || []).filter((m) => m.poster_path)
          .sort((a, b) => same(b) - same(a)).slice(0, 12)
          .map((m) => ({ id: m.id, title: m.title, year: (m.release_date || '').slice(0, 4), poster: m.poster_path })),
      });
    }
    return reply({ error: '缺少片名' }, 400);
  } catch (e) {
    console.error(e.message);
    return reply({ error: '暫時連不上電影資料庫，稍後再試' }, 502);
  }
};

export const config = { path: '/api/tmdb', rateLimit: { windowLimit: 120, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
