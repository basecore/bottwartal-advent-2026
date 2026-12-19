(() => {
const DAYS = 24, W = 640;
const PLACES = [
  { n: 'Großbottwar', a: ['Großbottwar', 'Grossbottwar'], lat: 49.0014, lon: 9.2927 },
  { n: 'Kleinbottwar', a: ['Kleinbottwar'], lat: 48.9792, lon: 9.2894 },
  { n: 'Steinheim an der Murr', a: ['Steinheim an der Murr', 'Steinheim a. d. Murr', 'Steinheim'], lat: 48.9692, lon: 9.2762 },
  { n: 'Oberstenfeld', a: ['Oberstenfeld'], lat: 49.0238, lon: 9.3194 },
  { n: 'Gronau (Oberstenfeld)', a: ['Gronau'], lat: 49.0341, lon: 9.3379 },
  { n: 'Beilstein', a: ['Beilstein'], lat: 49.0417, lon: 9.3130 },
  { n: 'Ilsfeld', a: ['Ilsfeld'], lat: 49.0553, lon: 9.2491 },
  { n: 'Marbach am Neckar', a: ['Marbach am Neckar', 'Marbach a. N.', 'Marbach'], lat: 48.9407, lon: 9.2610 },
  { n: 'Murr', a: ['Murr'], lat: 48.9621, lon: 9.2588 },
  { n: 'Pleidelsheim', a: ['Pleidelsheim'], lat: 48.9589, lon: 9.2052 },
  { n: 'Poppenweiler (Ludwigsburg)', a: ['Ludwigsburg-Poppenweiler', 'Poppenweiler'], lat: 48.9086, lon: 9.2672 },
  { n: 'Ludwigsburg', a: ['Ludwigsburg'], lat: 48.8941, lon: 9.1955 },
  { n: 'Lauffen am Neckar', a: ['Lauffen am Neckar', 'Lauffen'], lat: 49.0720, lon: 9.1460 },
  { n: 'Heilbronn', a: ['Heilbronn'], lat: 49.1427, lon: 9.2109 }
];
const HOME = { n: 'Großbottwar', lat: 49.0014, lon: 9.2927 };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = (x, d = 1) => Number(x).toLocaleString('de-DE', { maximumFractionDigits: d, minimumFractionDigits: 0 });
const sum = a => a.reduce((x, y) => x + y, 0);
const eurF = v => Number(v).toLocaleString('de-DE', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €';
const eur = v => { const m = String(v || '').replace(/\./g, '').match(/(\d+)(?:,(\d+))?\s*(€|EUR|Euro)/i); return m ? parseFloat(m[1] + (m[2] ? '.' + m[2] : '')) : null };
const rx = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ALIASES = PLACES.flatMap(p => p.a.map(a => ({ a, p, re: new RegExp((a === 'Murr' ? '(?<!an der )(?<!a\\. d\\. )' : '') + '(?<![\\p{L}])' + rx(a) + '(?![\\p{L}])', 'iu') }))).sort((x, y) => y.a.length - x.a.length);
const metric = { m: 'n' };

function findPlace(text) { for (const al of ALIASES) if (al.re.test(text)) return al.p; return null }
function km(a, b) {
  const R = 6371, t = x => x * Math.PI / 180, dLa = t(b.lat - a.lat), dLo = t(b.lon - a.lon);
  const h = Math.sin(dLa / 2) ** 2 + Math.cos(t(a.lat)) * Math.cos(t(b.lat)) * Math.sin(dLo / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
function proj(lat, lon, z) { const s = 256 * 2 ** z, sn = Math.sin(lat * Math.PI / 180); return [(lon + 180) / 360 * s, (0.5 - Math.log((1 + sn) / (1 - sn)) / (4 * Math.PI)) * s] }

function collect() {
  const days = (typeof data !== 'undefined' && data && data.days) || {};
  const rows = [];
  for (const k of Object.keys(days).sort()) {
    const d = +k.slice(-2);
    if (!(d >= 1 && d <= DAYS)) continue;
    for (const r of days[k] || []) rows.push({ d, n: r.n, prize: String(r.prize || '').trim(), eur: eur(r.value) });
  }
  return rows;
}

function mapSvg(list, key) {
  const pts = list.map(x => x.p);
  const pad = { la: 0.03, lo: 0.045 };
  const minLa = Math.min(...pts.map(p => p.lat)) - pad.la, maxLa = Math.max(...pts.map(p => p.lat)) + pad.la;
  const minLo = Math.min(...pts.map(p => p.lon)) - pad.lo, maxLo = Math.max(...pts.map(p => p.lon)) + pad.lo;
  let z = 8;
  for (let t = 13; t >= 8; t--) { const a = proj(maxLa, minLo, t), b = proj(minLa, maxLo, t); if (b[0] - a[0] <= 900 && b[1] - a[1] <= 1000) { z = t; break } }
  const [x0, y0] = proj(maxLa, minLo, z), [x1, y1] = proj(minLa, maxLo, z);
  const w = x1 - x0, h = y1 - y0, base = Math.min(w, h) * 0.07;
  let g = `<defs><radialGradient id="sxheat"><stop offset="0" stop-color="#ffda8b" stop-opacity=".95"/><stop offset=".4" stop-color="#ff9a5a" stop-opacity=".55"/><stop offset="1" stop-color="#ff5a3c" stop-opacity="0"/></radialGradient></defs><rect width="${w}" height="${h}" fill="#1b1d3a"/>`;
  const n = 2 ** z;
  for (let ty = Math.floor(y0 / 256); ty <= Math.floor(y1 / 256); ty++) for (let tx = Math.floor(x0 / 256); tx <= Math.floor(x1 / 256); tx++) {
    if (ty < 0 || ty >= n) continue;
    const txx = ((tx % n) + n) % n;
    g += `<image href="https://tile.openstreetmap.org/${z}/${txx}/${ty}.png" x="${tx * 256 - x0}" y="${ty * 256 - y0}" width="256" height="256" style="filter:invert(1) hue-rotate(180deg) brightness(.82) saturate(.75)" opacity=".9"/>`;
  }
  g += `<rect width="${w}" height="${h}" fill="#1b1d3a" opacity=".25"/>`;
  const vmax = Math.max(...list.map(x => x[key]));
  const P = x => { const [px, py] = proj(x.p.lat, x.p.lon, z); return [px - x0, py - y0] };
  list.forEach(x => { const [cx, cy] = P(x), f = Math.sqrt(x[key] / vmax), r = base * (1.3 + 2.4 * f); g += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#sxheat)" style="mix-blend-mode:screen"/>` });
  const hp = P({ p: HOME });
  g += `<g><circle cx="${hp[0]}" cy="${hp[1]}" r="${base * .16}" fill="none" stroke="#fff" stroke-width="${base * .06}" stroke-dasharray="${base * .1} ${base * .1}"/></g>`;
  list.forEach(x => {
    const [cx, cy] = P(x), f = Math.sqrt(x[key] / vmax), r = base * (.38 + .5 * f), val = key === 'cnt' ? x.cnt : nf(x.sum, 0) + '\u00a0\u20ac';
    g += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffda8b" stroke="#1b1d3a" stroke-width="${base * .06}"><title>${esc(x.p.n)}: ${x.cnt} Preise, ${eurF(x.sum)}</title></circle>`;
    g += `<text x="${cx}" y="${cy + base * .14}" text-anchor="middle" font-size="${base * (key === 'cnt' ? .42 : .3)}" font-weight="700" fill="#1b1d3a">${key === 'cnt' ? x.cnt : nf(x.sum, 0)}</text>`;
    g += `<text x="${cx}" y="${cy + r + base * .45}" text-anchor="middle" font-size="${base * .4}" font-weight="600" fill="#fff" stroke="#14172f" stroke-width="${base * .12}" paint-order="stroke">${esc(x.p.n.replace(/ \(.*\)/, ''))}</text>`;
  });
  g += `<text x="${w - 4}" y="${h - 4}" text-anchor="end" font-size="${Math.max(9, base * .3)}" fill="#e4e3ed" stroke="#14172f" stroke-width="2" paint-order="stroke">\u00a9 OpenStreetMap-Mitwirkende</text>`;
  return `<svg viewBox="0 0 ${w} ${h}" class="sx-svg sx-map" role="img" aria-label="Karte der Orte der Preise">${g}</svg>`;
}

function heatGrid(places, pub, rows) {
  const m = { l: 140, r: 10, t: 24, b: 8 }, rh = 22, h = m.t + places.length * rh + m.b, iw = W - m.l - m.r, cw = iw / pub.length;
  const grid = places.map(x => pub.map(d => x.rows.filter(r => r.d === d).length));
  const max = Math.max(1, ...grid.flat());
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  let g = pub.map((d, i) => `<text x="${m.l + i * cw + cw / 2}" y="${m.t - 8}" text-anchor="middle" class="ax">${d}</text>`).join('');
  places.forEach((x, ri) => {
    g += `<text x="${m.l - 6}" y="${m.t + ri * rh + 15}" text-anchor="end" class="ax">${esc(x.p.n.length > 22 ? x.p.n.slice(0, 21) + '\u2026' : x.p.n)}</text>`;
    grid[ri].forEach((v, i) => {
      g += `<rect x="${m.l + i * cw + 1}" y="${m.t + ri * rh + 1}" width="${Math.max(1, cw - 2)}" height="${rh - 2}" rx="3" fill="rgb(${mix([38, 42, 82], [255, 218, 139], v / max)})"><title>${esc(x.p.n)} \u00b7 ${pub[i]}. Dez: ${v}</title></rect>`;
      if (v > 0 && cw >= 14) g += `<text x="${m.l + i * cw + cw / 2}" y="${m.t + ri * rh + 15}" text-anchor="middle" class="cell" fill="${v / max > .55 ? '#1b1d3a' : '#fff'}">${v}</text>`;
    });
  });
  return `<svg viewBox="0 0 ${W} ${h}" class="sx-svg" role="img" aria-label="Heatmap: Preise je Ort und Tag">${g}</svg>`;
}

function hb(items, fmt) {
  const max = Math.max(1, ...items.map(i => i.v));
  return '<div class="hb">' + items.map(i => `<div><span>${esc(i.l)}</span><em><i style="width:${i.v / max * 100}%"></i></em><b>${fmt ? fmt(i.v) : i.v}</b></div>`).join('') + '</div>';
}

function build(rows) {
  const pub = [...new Set(rows.map(r => r.d))].sort((a, b) => a - b);
  const byPlace = new Map(), rest = [];
  rows.forEach(r => { const p = findPlace(r.prize); if (p) { if (!byPlace.has(p.n)) byPlace.set(p.n, { p, rows: [] }); byPlace.get(p.n).rows.push(r) } else rest.push(r) });
  let h = '<section id="sx-i" class="sc"><h3>Orte und Karte</h3>';
  if (!byPlace.size) return h + '<p class="note">In den bisherigen Preisbeschreibungen wurde noch kein Ort aus der Umgebung erkannt.</p></section>';
  const list = [...byPlace.values()].map(x => ({ p: x.p, rows: x.rows, cnt: x.rows.length, sum: sum(x.rows.map(r => r.eur || 0)), max: Math.max(0, ...x.rows.map(r => r.eur || 0)), dist: km(x.p, HOME) }));
  list.forEach(x => { x.avg = x.sum / x.cnt; const f = {}; x.rows.forEach(r => f[r.prize] = (f[r.prize] || 0) + 1); x.top = Object.entries(f).sort((a, b) => b[1] - a[1])[0]; x.days = new Set(x.rows.map(r => r.d)).size });
  const withPlace = list.reduce((a, x) => a + x.cnt, 0), totalVal = sum(list.map(x => x.sum)), N = rows.length;
  const key = metric.m === 'v' ? 'sum' : 'cnt';
  const byCnt = [...list].sort((a, b) => b.cnt - a.cnt || b.sum - a.sum), byVal = [...list].sort((a, b) => b.sum - a.sum);
  const byAvg = [...list].filter(x => x.cnt >= 1).sort((a, b) => b.avg - a.avg);
  const far = [...list].sort((a, b) => b.dist - a.dist)[0], near = [...list].filter(x => x.dist > 0.5).sort((a, b) => a.dist - b.dist)[0] || far;
  const wAvgDist = sum(list.map(x => x.dist * x.cnt)) / withPlace;
  const kp = (v, l, s) => `<div class="kpi"><b>${v}</b><span>${l}</span>${s ? `<small>${s}</small>` : ''}</div>`;
  h += `<div class="kpis">${kp(withPlace + ' von ' + N, 'Preise mit Ort', nf(withPlace / N * 100, 0) + ' % der Gewinne')}${kp(list.length, 'verschiedene Orte', 'Karte unten')}${kp(esc(byCnt[0].p.n), 'meiste Preise', byCnt[0].cnt + ' Preise')}${kp(esc(byVal[0].p.n), 'höchster Wert', eurF(byVal[0].sum))}${kp(esc(byAvg[0].p.n), 'höchster Ø Wert', eurF(byAvg[0].avg) + ' je Preis')}${kp(nf(wAvgDist, 1) + ' km', 'Ø Entfernung', 'zu Großbottwar, nach Anzahl gewichtet')}${kp(eurF(totalVal), 'Wert der Preise mit Ort', 'Mittel ' + eurF(totalVal / withPlace))}${kp(esc(far.p.n), 'am weitesten entfernt', nf(far.dist, 1) + ' km')}</div>`;
  h += `<div class="seg"><span>Karte zeigt</span><button type="button" data-pm="n" class="${metric.m === 'n' ? 'on' : ''}">Anzahl</button><button type="button" data-pm="v" class="${metric.m === 'v' ? 'on' : ''}">Wert in €</button></div>`;
  h += `<div class="mapbox">${mapSvg(list, key)}</div><p class="note">Heatmap: Je größer und heller ein Ort leuchtet, desto ${key === 'cnt' ? 'mehr Preise' : 'höher der Gesamtwert'} stammen von dort. Die Zahl im Kreis ist ${key === 'cnt' ? 'die Anzahl der Preise' : 'der Wert in Euro'}; der gestrichelte Ring markiert Großbottwar. Kartenkacheln lade ich von OpenStreetMap (dabei sieht OpenStreetMap deine IP-Adresse); ohne Internet bleibt die Karte dunkel, die Kreise bleiben.</p>`;
  h += `<h4>Preise je Ort</h4>${hb(byCnt.map(x => ({ l: x.p.n, v: x.cnt })))}<h4>Wert je Ort</h4>${hb(byVal.map(x => ({ l: x.p.n, v: x.sum })), eurF)}`;
  const bands = [[5, 'bis 5 km'], [10, '5–10 km'], [15, '10–15 km'], [Infinity, 'über 15 km']];
  const bandCnt = bands.map(() => 0), bandVal = bands.map(() => 0);
  list.forEach(x => { const i = bands.findIndex(b => x.dist <= b[0]); bandCnt[i] += x.cnt; bandVal[i] += x.sum });
  h += `<h4>Preise nach Entfernung zu Großbottwar</h4>${hb(bands.map((b, i) => ({ l: b[1], v: bandCnt[i] })))}<p class="note">Wert je Entfernungsband: ${bands.map((b, i) => b[1] + ' ' + eurF(bandVal[i])).join(' · ')}. Luftlinie zwischen den Ortsmitten.</p>`;
  h += `<h4>Welche Orte an welchem Tag?</h4>${heatGrid(byCnt, pub, rows)}`;
  h += `<div class="tbl"><table><thead><tr><th>Ort</th><th>Preise</th><th>Wert</th><th>Ø</th><th>Teuerster</th><th>km</th><th>Häufigster Preis</th></tr></thead><tbody>${byCnt.map(x => `<tr><td>${esc(x.p.n)}</td><td>${x.cnt}</td><td>${eurF(x.sum)}</td><td>${eurF(x.avg)}</td><td>${eurF(x.max)}</td><td>${nf(x.dist, 1)}</td><td>${esc(x.top[0])} (${x.top[1]}×)</td></tr>`).join('')}</tbody></table></div>`;
  h += `<p class="note">${near.p.n === far.p.n ? '' : `Am nächsten an Großbottwar (außer dem Ort selbst): ${esc(near.p.n)} (${nf(near.dist, 1)} km). Am weitesten: ${esc(far.p.n)} (${nf(far.dist, 1)} km). `}Ein Ort wird erkannt, wenn sein Name in der Preisbezeichnung steht, z. B. „Gutschein …, Beilstein“. Preise ohne Ortsnamen erscheinen nicht auf der Karte.</p>`;
  const cand = {};
  rest.forEach(r => { const i = r.prize.lastIndexOf(','); if (i > 0) { const t = r.prize.slice(i + 1).trim(); if (t && t.length <= 32 && /^\p{Lu}/u.test(t) && !/\d/.test(t)) cand[t] = (cand[t] || 0) + 1 } });
  const cl = Object.entries(cand).sort((a, b) => b[1] - a[1]);
  if (cl.length) h += `<p class="note">Mögliche weitere Orte ohne Koordinaten (noch nicht auf der Karte): ${cl.slice(0, 8).map(e => esc(e[0]) + ' (' + e[1] + ')').join(', ')}.</p>`;
  return h + '</section>';
}

function inject() {
  const body = document.getElementById('stats-body');
  if (!body || body.querySelector('#sx-i')) return;
  const anchor = body.querySelector('#sx-g');
  if (!anchor) return;
  const tpl = document.createElement('div');
  tpl.innerHTML = build(collect());
  anchor.before(tpl.firstElementChild);
  const nav = body.querySelector('.jump'), b = nav && nav.querySelector('[data-jump="sx-g"]');
  if (b && !nav.querySelector('[data-jump="sx-i"]')) { const nb = document.createElement('button'); nb.type = 'button'; nb.dataset.jump = 'sx-i'; nb.textContent = 'Orte & Karte'; b.before(nb) }
}

function start() {
  const body = document.getElementById('stats-body');
  if (!body) return;
  new MutationObserver(() => inject()).observe(body, { childList: true });
  body.addEventListener('click', e => {
    const t = e.target.closest('button[data-pm]'); if (!t) return;
    metric.m = t.dataset.pm;
    const old = body.querySelector('#sx-i'); if (!old) return;
    const tpl = document.createElement('div'); tpl.innerHTML = build(collect());
    old.replaceWith(tpl.firstElementChild);
  });
  inject();
}
if (typeof document !== 'undefined' && document.getElementById) start();
if (typeof window !== 'undefined') window.__placesBuild = (rows, m) => { if (m) metric.m = m; return build(rows) };
})();
