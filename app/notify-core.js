async function adventEvening(show) {
  try {
    const c = await caches.open('bottwartal-notify');
    const read = async k => { const r = await c.match(k); return r ? r.json() : null; };
    const cfg = await read('./__settings');
    if (!cfg || !cfg.lose || !cfg.lose.length) return false;
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
    const today = p.year + '-' + p.month + '-' + p.day;
    const yesterday = new Date(Date.parse(today + 'T12:00:00Z') - 86400000).toISOString().slice(0, 10);
    const day = Number(p.hour) >= 18 ? today : yesterday;
    if (day < '2026-12-01' || day > '2026-12-24') return false;
    const st = await read('./__state');
    if (st && st.last >= day) return false;
    const r = await fetch('./results.json?t=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) return false;
    const res = await r.json();
    const rows = (res.days || {})[day] || [];
    if (res.year !== 2026 || res.state !== 'ok' || !rows.length) return false;
    const names = new Map(cfg.lose.map(l => [l.n, l.name || '']));
    const wins = rows.filter(x => names.has(x.n));
    let title = '', body = '';
    if (wins.length) {
      title = '🎉 Gewinn beim Bottwartaler Advent!';
      body = wins.map(x => String(x.n).padStart(4, '0') + (names.get(x.n) ? ' (' + names.get(x.n) + ')' : '') + ': ' + x.prize).join('; ');
    } else if (cfg.when === 'daily') {
      title = 'Bottwartaler Advent';
      body = 'Leider kein Gewinn für deine ausgewählten Lose.';
    }
    if (title) {
      if (day !== today) body = 'Gestern: ' + body;
      await show(title, { body, icon: 'icon-192.png', badge: 'favicon.png', tag: 'advent-' + day });
    }
    await c.put('./__state', new Response(JSON.stringify({ last: day }), { headers: { 'content-type': 'application/json' } }));
    return !!title;
  } catch (e) { return false; }
}
