const ORIGIN = 'https://basecore.github.io';
const CORS = {
  'Access-Control-Allow-Origin': ORIGIN,
  'Access-Control-Allow-Headers': 'content-type,authorization',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Vary': 'Origin'
};
const reply = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { ...CORS, 'content-type': 'application/json' } });
const sha = async text => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))].map(b => b.toString(16).padStart(2, '0')).join('');

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    const path = new URL(req.url).pathname;
    const admin = !!env.ADMIN_TOKEN && req.headers.get('authorization') === 'Bearer ' + env.ADMIN_TOKEN;
    try {
      if (req.method === 'GET' && path === '/export') {
        if (!admin) return reply({ error: 'forbidden' }, 403);
        const out = [];
        let cursor;
        do {
          const page = await env.SUBS.list({ cursor });
          for (const k of page.keys) {
            const v = await env.SUBS.get(k.name, 'json');
            if (v) out.push({ id: k.name, ...v });
          }
          cursor = page.list_complete ? undefined : page.cursor;
        } while (cursor);
        return reply(out);
      }
      if (req.method !== 'POST') return reply({ ok: true });
      const text = await req.text();
      if (text.length > 4000) return reply({ error: 'too large' }, 413);
      const body = JSON.parse(text);
      if (path === '/subscribe') {
        const sub = body.subscription;
        if (!sub || typeof sub.endpoint !== 'string' || !sub.endpoint.startsWith('https://') || !sub.keys || !sub.keys.p256dh || !sub.keys.auth) return reply({ error: 'bad subscription' }, 400);
        const lose = (Array.isArray(body.lose) ? body.lose : []).slice(0, 8)
          .map(x => ({ n: Number(x.n), name: String(x.name || '').slice(0, 40) }))
          .filter(x => Number.isInteger(x.n) && x.n > 0 && x.n <= 6000);
        if (!lose.length) return reply({ error: 'no tickets' }, 400);
        const id = await sha(sub.endpoint);
        const old = await env.SUBS.get(id, 'json');
        await env.SUBS.put(id, JSON.stringify({
          subscription: { endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth } },
          lose,
          when: body.when === 'daily' ? 'daily' : 'win',
          last: old?.last || '',
          created: old?.created || new Date().toISOString()
        }));
        return reply({ ok: true });
      }
      if (path === '/unsubscribe') {
        if (typeof body.endpoint !== 'string') return reply({ error: 'bad request' }, 400);
        await env.SUBS.delete(await sha(body.endpoint));
        return reply({ ok: true });
      }
      if (path === '/sent' || path === '/remove') {
        if (!admin) return reply({ error: 'forbidden' }, 403);
        if (path === '/remove') { await env.SUBS.delete(body.id); return reply({ ok: true }); }
        const v = await env.SUBS.get(body.id, 'json');
        if (v) { v.last = String(body.day || ''); await env.SUBS.put(body.id, JSON.stringify(v)); }
        return reply({ ok: true });
      }
      return reply({ error: 'not found' }, 404);
    } catch (e) {
      return reply({ error: 'server error' }, 500);
    }
  }
};
