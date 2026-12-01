// YouTube без ключа: находим канал по ссылке/@имени и читаем его RSS-ленту (последние видео)
const UA = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36', 'Accept-Language': 'en-US,en;q=0.9' };
const F = (...a) => (module.exports._fetch || fetch)(...a);
const dec = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

async function resolve(input) {
  input = String(input || '').trim();
  let m = input.match(/(UC[\w-]{22})/);
  if (m) return { id: m[1], title: await feedTitle(m[1]) };
  let url = input;
  if (/^@/.test(input)) url = 'https://www.youtube.com/' + input;
  else if (!/^https?:/.test(input)) url = 'https://www.youtube.com/@' + input.replace(/\s+/g, '');
  const r = await F(url, { headers: UA });
  const html = await r.text();
  m = html.match(/"channelId":"(UC[\w-]{22})"/) || html.match(/channel\/(UC[\w-]{22})/) || html.match(/"externalId":"(UC[\w-]{22})"/);
  if (!m) throw new Error('Канал не найден');
  return { id: m[1], title: await feedTitle(m[1]) };
}
async function feedTitle(id) { try { const x = await feedXml(id); const t = x.match(/<title>([^<]*)<\/title>/); return t ? dec(t[1]) : id; } catch { return id; } }
async function feedXml(id) {
  const r = await F('https://www.youtube.com/feeds/videos.xml?channel_id=' + id, { headers: UA });
  if (!r.ok) throw new Error('YouTube: ' + r.status);
  return r.text();
}
async function feed(id) {
  const x = await feedXml(id);
  return [...x.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => ({
    id: (e.match(/<yt:videoId>([^<]+)/) || [])[1],
    title: dec((e.match(/<title>([^<]*)<\/title>/) || [])[1] || ''),
    published: (e.match(/<published>([^<]+)/) || [])[1] || '',
    views: +((e.match(/views="(\d+)"/) || [])[1] || 0)
  })).filter((v) => v.id);
}
module.exports = { resolve, feed };
