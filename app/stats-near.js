(() => {
const NMAX = 6000, DAYS = 24, W = 640;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = (x, d = 1) => Number(x).toLocaleString('de-DE', { maximumFractionDigits: d, minimumFractionDigits: 0 });
const pad4 = n => String(n).padStart(4, '0');
const sgn = v => (v > 0 ? '+' : v < 0 ? '\u2212' : '\u00b1') + Math.abs(v);
const eurTxt = v => v ? ' \u00b7 ' + esc(v) : '';
const label = t => pad4(t.n) + (t.name ? ' \u00b7 ' + esc(t.name) : '');

function collect() {
  const days = (typeof data !== 'undefined' && data && data.days) || {};
  const rows = [];
  for (const k of Object.keys(days).sort()) {
    const d = +k.slice(-2);
    if (!(d >= 1 && d <= DAYS)) continue;
    for (const r of days[k] || []) rows.push({ d, n: r.n, prize: String(r.prize || '').trim(), value: String(r.value || '').trim() });
  }
  return rows;
}

function numberLine(t, others, R) {
  const h = 110, m = { l: 16, r: 16 }, iw = W - m.l - m.r, cy = 62;
  const X = n => m.l + (n - (t.n - R)) / (2 * R) * iw;
  let g = `<line x1="${m.l}" x2="${W - m.r}" y1="${cy}" y2="${cy}" stroke="rgba(255,255,255,.35)" stroke-width="2"/>`;
  [-R, -R / 2, R / 2, R].forEach(o => g += `<line x1="${X(t.n + o)}" x2="${X(t.n + o)}" y1="${cy - 5}" y2="${cy + 5}" stroke="rgba(255,255,255,.35)"/><text x="${X(t.n + o)}" y="${cy + 22}" text-anchor="middle" class="ax">${nf(o > 0 ? '+' + o : o, 0).replace('-', '\u2212')}</text>`);
  g += `<polygon points="${X(t.n) - 9},${cy + 30} ${X(t.n) + 9},${cy + 30} ${X(t.n)},${cy + 12}" fill="#ffda8b"/><text x="${X(t.n)}" y="${cy + 44}" text-anchor="middle" class="exp">Dein Los ${pad4(t.n)}</text>`;
  others.filter(r => Math.abs(r.n - t.n) <= R).sort((a, b) => a.n - b.n).forEach((r, i) => {
    const x = X(r.n), up = i % 2 === 0, ty = up ? cy - 24 : cy - 40;
    g += `<line x1="${x}" x2="${x}" y1="${cy}" y2="${ty + 3}" stroke="#a2aae0" stroke-opacity=".6"/><circle cx="${x}" cy="${cy}" r="5" fill="#a2aae0" stroke="#1b1d3a"><title>${pad4(r.n)} \u00b7 ${r.d}. Dez \u00b7 ${esc(r.prize)}</title></circle><text x="${Math.min(W - 22, Math.max(22, x))}" y="${ty}" text-anchor="middle" class="val">${pad4(r.n)}</text>`;
  });
  return `<svg viewBox="0 0 ${W} ${h}" class="sx-svg" role="img" aria-label="Gezogene Nummern in der N\u00e4he von Los ${pad4(t.n)}">${g}</svg>`;
}

function build(mine, rows) {
  const op = typeof opened !== 'undefined' ? opened : new Set();
  const own = new Set(mine.map(t => t.n));
  const vis = rows.filter(r => !(own.has(r.n) && !op.has(r.d)));
  const hiddenHits = rows.length - vis.length;
  const N = vis.length;
  let h = '<section id="sx-h" class="sc"><h3>Knapp vorbei</h3>';
  if (!mine.length) return h + '<p class="note">Trage oben Lose ein, dann zeigt dieser Bereich, wie nah die Ziehungen an deinen Losen lagen.</p></section>';
  if (!N) return h + '<p class="note">Sobald Gewinnzahlen ver\u00f6ffentlicht sind, siehst du hier, wie knapp sie an deinen Losen vorbeigingen.</p></section>';
  const info = mine.map(t => {
    const others = vis.filter(r => r.n !== t.n);
    const below = others.filter(r => r.n < t.n).sort((a, b) => b.n - a.n || a.d - b.d)[0];
    const above = others.filter(r => r.n > t.n).sort((a, b) => a.n - b.n || a.d - b.d)[0];
    const hits = vis.filter(r => r.n === t.n);
    return { t, others, below, above, hits };
  });
  const pairs = [];
  info.forEach(i => i.others.forEach(r => pairs.push({ t: i.t, r, diff: r.n - i.t.n })));
  pairs.sort((a, b) => Math.abs(a.diff) - Math.abs(b.diff) || a.r.d - b.r.d || a.t.n - b.t.n);
  const best = pairs[0], typical = NMAX / (2 * Math.max(1, N));
  const within = (r) => pairs.filter(p => Math.abs(p.diff) <= r).length;
  h += `<p class="note">Wie nah lagen die gezogenen Gewinnzahlen an deinen eingetragenen Losen? Ein Abstand von \u00b13 hei\u00dft: Die Nummer lag drei Zahlen dar\u00fcber oder darunter.</p>`;
  if (best) h += `<div class="kpis"><div class="kpi"><b>${sgn(best.diff)}</b><span>knappster Beinahe-Treffer</span><small>Los ${pad4(best.t.n)} \u2194 gezogen ${pad4(best.r.n)} am ${best.r.d}. Dez</small></div><div class="kpi"><b>${within(10)}</b><span>Ziehungen im Umkreis \u00b110</span><small>bei allen ${mine.length} Losen zusammen</small></div><div class="kpi"><b>\u2248 ${nf(typical, 0)}</b><span>typischer Abstand</span><small>so nah liegt zuf\u00e4llig die n\u00e4chste Ziehung zu einem Los</small></div></div>`;
  if (pairs.length) {
    h += `<h4>Die 10 knappsten Beinahe-Treffer</h4><div class="tbl"><table><thead><tr><th>Abstand</th><th>Dein Los</th><th>Gezogen</th><th>Tag</th><th>Preis</th></tr></thead><tbody>${pairs.slice(0, 10).map(p => `<tr><td>${sgn(p.diff)}</td><td>${label(p.t)}</td><td>${pad4(p.r.n)}</td><td>${p.r.d}. Dez</td><td>${esc(p.r.prize)}${eurTxt(p.r.value)}</td></tr>`).join('')}</tbody></table></div>`;
  }
  const radii = [10, 25, 50, 100, 250, 500];
  h += `<h4>Wie viele Ziehungen lagen in der N\u00e4he?</h4><div class="tbl"><table><thead><tr><th>Umkreis</th><th>Erwartet je Los</th>${info.map(i => `<th>${pad4(i.t.n)}</th>`).join('')}</tr></thead><tbody>${radii.map(r => `<tr><td>\u00b1${r}</td><td>${nf(N * 2 * r / NMAX, 1)}</td>${info.map(i => `<td>${i.others.filter(x => Math.abs(x.n - i.t.n) <= r).length}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="note">Erwartet ist der Wert, der bei rein zuf\u00e4lliger Verteilung der ${N} bisher gezogenen Nummern auf 6.000 Lose zu erwarten w\u00e4re.</p>`;
  info.forEach(i => {
    const t = i.t, line = (r, word) => r ? `${word}: <b>${pad4(r.n)}</b> (${sgn(r.n - t.n)}) \u00b7 ${r.d}. Dez \u00b7 ${esc(r.prize)}${eurTxt(r.value)}` : `${word}: bisher keine`;
    const cand = [10, 25, 50, 100, 250, 500].find(R => i.others.filter(x => Math.abs(x.n - t.n) <= R).length >= 2) || 500;
    const dig = pad4(t.n), sortedDig = dig.split('').sort().join('');
    const rel = i.others.filter(r => { const s = pad4(r.n); let same = 0; for (let k = 0; k < 4; k++) if (s[k] === dig[k]) same++; return same >= 3 || s.split('').sort().join('') === sortedDig }).filter(r => Math.abs(r.n - t.n) > 25).sort((a, b) => a.d - b.d).slice(0, 8);
    h += `<h4>Los ${label(t)}</h4><ul class="facts"><li>${line(i.below, 'N\u00e4chste kleinere Nummer')}</li><li>${line(i.above, 'N\u00e4chste gr\u00f6\u00dfere Nummer')}</li>${i.hits.length ? `<li>\ud83c\udf89 Treffer an ge\u00f6ffneten T\u00fcrchen: ${i.hits.map(r => r.d + '. Dez').join(', ')}</li>` : ''}</ul>${numberLine(t, i.others, cand)}<p class="note">Umkreis \u00b1${cand}. Blaue Punkte sind gezogene Nummern, tippen zeigt Tag und Preis.</p>`;
    if (rel.length) h += `<div class="nums">${rel.map(r => `<span title="${r.d}. Dez \u00b7 ${esc(r.prize)}">${pad4(r.n)} \u00b7 ${r.d}.</span>`).join('')}</div><p class="note">\u00c4hnliche Zahlen: drei gleiche Ziffern an gleicher Stelle oder dieselben Ziffern in anderer Reihenfolge.</p>`;
  });
  if (hiddenHits) h += `<p class="note">Treffer an noch ungeöffneten Türchen sind ausgeblendet, damit nichts verraten wird.</p>`;
  return h + '</section>';
}

function inject() {
  const body = document.getElementById('stats-body');
  if (!body || body.querySelector('#sx-h')) return;
  const anchor = body.querySelector('#sx-g');
  if (!anchor) return;
  const mine = typeof tickets !== 'undefined' ? tickets : [];
  const tpl = document.createElement('div');
  tpl.innerHTML = build(mine, collect());
  anchor.before(tpl.firstElementChild);
  const nav = body.querySelector('.jump'), b = nav && nav.querySelector('[data-jump="sx-g"]');
  if (b && !nav.querySelector('[data-jump="sx-h"]')) { const nb = document.createElement('button'); nb.type = 'button'; nb.dataset.jump = 'sx-h'; nb.textContent = 'Knapp vorbei'; b.before(nb) }
}

function start() {
  const body = document.getElementById('stats-body');
  if (!body) return;
  new MutationObserver(() => inject()).observe(body, { childList: true });
  inject();
}
if (typeof document !== 'undefined' && document.getElementById) start();
if (typeof window !== 'undefined') window.__nearBuild = (mine, rows) => build(mine, rows);
})();
