(() => {
const C = { gold: '#ffda8b', warm: '#e5be59', ice: '#a2aae0', blue: '#8186b2', deep: '#424158', txt: '#e4e3ed', mute: '#a8acd0', grid: 'rgba(255,255,255,.12)', rose: '#ff9a8a', mint: '#8fd9b6' };
const NMAX = 6000, DAYS = 24, W = 640;
const st = { w: 500, day: 0, open: false };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = (x, d = 1) => Number(x).toLocaleString('de-DE', { maximumFractionDigits: d, minimumFractionDigits: 0 });
const pct = (x, d = 1) => nf(x * 100, d) + ' %';
const sum = a => a.reduce((x, y) => x + y, 0);
const mean = a => a.length ? sum(a) / a.length : 0;
const median = a => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2 };
const sd = a => { if (a.length < 2) return 0; const m = mean(a); return Math.sqrt(sum(a.map(x => (x - m) ** 2)) / (a.length - 1)) };
const eur = v => { const m = String(v || '').replace(/\./g, '').match(/(\d+)(?:,(\d+))?\s*(€|EUR|Euro)/i); return m ? parseFloat(m[1] + (m[2] ? '.' + m[2] : '')) : null };
const WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const wday = d => new Date(Date.UTC(2026, 11, d)).getUTCDay();

function lgamma(z) { const g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let y = z, t = z + 5.5; t -= (z + .5) * Math.log(t); let s = 1.000000000190015; for (const c of g) s += c / ++y; return -t + Math.log(2.5066282746310005 * s / z) }
function gammaQ(a, x) {
  if (x <= 0) return 1;
  const gln = lgamma(a);
  if (x < a + 1) { let ap = a, s = 1 / a, del = s; for (let n = 0; n < 300; n++) { ap++; del *= x / ap; s += del; if (Math.abs(del) < Math.abs(s) * 1e-13) break } return 1 - s * Math.exp(-x + a * Math.log(x) - gln) }
  let b = x + 1 - a, c = 1e300, d = 1 / b, h = d;
  for (let i = 1; i < 300; i++) { const an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300; c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-13) break }
  return Math.exp(-x + a * Math.log(x) - gln) * h;
}

function gather() {
  const days = (typeof data !== 'undefined' && data && data.days) || {};
  const rows = [], pub = [];
  for (const k of Object.keys(days).sort()) {
    const d = +k.slice(-2), rr = days[k] || [];
    if (!rr.length || !(d >= 1 && d <= DAYS)) continue;
    pub.push(d);
    for (const r of rr) rows.push({ d, n: r.n, prize: String(r.prize || '').trim(), value: String(r.value || '').trim(), eur: eur(r.value) });
  }
  return { rows, pub };
}

function scale(max) {
  const r = (max || 1) / 4, p = 10 ** Math.floor(Math.log10(r));
  const s = [1, 2, 5, 10].find(k => k * p >= r) * p;
  return { s, top: Math.max(s, Math.ceil(max / s - 1e-9) * s) };
}
function yAxis(o, m, ih, top, s, fmt) {
  let g = '';
  const steps = Math.round(top / s);
  for (let k = 0; k <= steps; k++) { const v = k * s, y = m.t + ih - v / top * ih; g += `<line x1="${m.l}" x2="${W - m.r}" y1="${y}" y2="${y}" stroke="${C.grid}"/><text x="${m.l - 6}" y="${y + 4}" text-anchor="end" class="ax">${fmt ? fmt(v) : nf(v)}</text>` }
  return g;
}
function svgWrap(h, inner, aria) { return `<svg viewBox="0 0 ${W} ${h}" class="sx-svg" role="img" aria-label="${esc(aria || 'Diagramm')}">${inner}</svg>` }

function bars(o) {
  const h = o.h || 240, m = { l: o.ml || 40, r: 10, t: 20, b: o.rot ? 62 : 26 }, iw = W - m.l - m.r, ih = h - m.t - m.b, n = o.vals.length;
  const { s, top } = scale(Math.max(1, ...o.vals, o.exp || 0));
  let g = yAxis(o, m, ih, top, s, o.fmt);
  const step = iw / n, bw = step * .78;
  o.vals.forEach((v, i) => {
    const x = m.l + i * step + (step - bw) / 2, bh = v / top * ih, y = m.t + ih - bh;
    const hi = o.hi && o.hi.includes(i);
    g += `<rect x="${x}" y="${y}" width="${bw}" height="${Math.max(bh, v > 0 ? 1 : 0)}" rx="3" fill="${o.colors ? o.colors[i] : C.ice}" ${hi ? `stroke="${C.gold}" stroke-width="2.5"` : ''}><title>${esc(o.labels[i])}: ${nf(v, 2)}</title></rect>`;
    if (n <= 16 && v > 0) g += `<text x="${x + bw / 2}" y="${y - 4}" text-anchor="middle" class="val">${nf(v, 1)}</text>`;
    if (i % (o.every || 1) === 0) { const lx = x + bw / 2, ly = m.t + ih + 14; g += o.rot ? `<text x="${lx}" y="${ly}" transform="rotate(-50 ${lx} ${ly})" text-anchor="end" class="ax">${esc(o.labels[i])}</text>` : `<text x="${lx}" y="${ly}" text-anchor="middle" class="ax">${esc(o.labels[i])}</text>` }
  });
  if (o.exp != null) { const y = m.t + ih - o.exp / top * ih; g += `<line x1="${m.l}" x2="${W - m.r}" y1="${y}" y2="${y}" stroke="${C.gold}" stroke-dasharray="6 4" stroke-width="1.8"/><text x="${W - m.r}" y="${y - 5}" text-anchor="end" class="exp">${esc(o.expLabel || 'Erwartung')} ${nf(o.exp, 1)}</text>` }
  return svgWrap(h, g, o.aria);
}

function lineChart(o) {
  const h = o.h || 220, m = { l: o.ml || 44, r: 14, t: 16, b: 28 }, iw = W - m.l - m.r, ih = h - m.t - m.b;
  const { s, top } = scale(Math.max(1, ...o.ys));
  const X = d => m.l + (d - 1) / (DAYS - 1) * iw, Y = v => m.t + ih - v / top * ih;
  let g = yAxis(o, m, ih, top, s, o.fmt);
  for (let d = 1; d <= DAYS; d += 1) if (d % 2 === 1 || d === DAYS) g += `<text x="${X(d)}" y="${h - 8}" text-anchor="middle" class="ax">${d}</text>`;
  const pts = o.xs.map((d, i) => [X(d), Y(o.ys[i])]);
  if (pts.length) {
    g += `<path d="M${pts[0][0]},${m.t + ih} ${pts.map(p => 'L' + p[0] + ',' + p[1]).join(' ')} L${pts[pts.length - 1][0]},${m.t + ih} Z" fill="${C.ice}" opacity=".18"/>`;
    g += `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="${C.gold}" stroke-width="2.5" stroke-linejoin="round"/>`;
    pts.forEach((p, i) => g += `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="${C.gold}"><title>${o.xs[i]}. Dezember: ${nf(o.ys[i], 0)}</title></circle>`);
  }
  return svgWrap(h, g, o.aria);
}

function rangeChart(stats, cfg) {
  const c = Object.assign({ top: NMAX, step: 1000, exp: 3000.5, expLabel: 'Erwartungswert 3.000,5', fmt: v => v, ml: 44, aria: 'Spannweite, Median und Mittelwert der gezogenen Losnummern pro Tag' }, cfg || {});
  const h = 260, m = { l: c.ml, r: 14, t: 16, b: 28 }, iw = W - m.l - m.r, ih = h - m.t - m.b;
  const X = d => m.l + (d - .5) / DAYS * iw, Y = v => m.t + ih - v / c.top * ih;
  let g = '';
  for (let k = 0; k <= Math.round(c.top / c.step); k++) { const v = k * c.step; g += `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="${C.grid}"/><text x="${m.l - 6}" y="${Y(v) + 4}" text-anchor="end" class="ax">${c.fmt(v)}</text>` }
  g += `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(c.exp)}" y2="${Y(c.exp)}" stroke="${C.gold}" stroke-dasharray="6 4"/><text x="${W - m.r}" y="${Y(c.exp) - 5}" text-anchor="end" class="exp">${esc(c.expLabel)}</text>`;
  for (let d = 1; d <= DAYS; d++) if (d % 2 === 1 || d === DAYS) g += `<text x="${X(d)}" y="${h - 8}" text-anchor="middle" class="ax">${d}</text>`;
  for (const s of stats) {
    g += `<rect x="${X(s.d) - 5}" y="${Y(s.max)}" width="10" height="${Math.max(2, Y(s.min) - Y(s.max))}" rx="5" fill="${C.ice}" opacity=".55"><title>${s.d}. Dez: ${c.fmt(s.min)}–${c.fmt(s.max)}</title></rect>`;
    g += `<rect x="${X(s.d) - 7}" y="${Y(s.med) - 1.5}" width="14" height="3" fill="#fff"><title>Median ${c.fmt(Math.round(s.med * 100) / 100)}</title></rect><circle cx="${X(s.d)}" cy="${Y(s.mean)}" r="3.5" fill="${C.gold}"><title>Mittelwert ${c.fmt(Math.round(s.mean * 100) / 100)}</title></circle>`;
  }
  return svgWrap(h, g, c.aria);
}

function heat(rows, pub, w, nb, ownBins) {
  const m = { l: 34, r: 10, t: 40, b: 8 }, rh = 22, h = m.t + pub.length * rh + m.b, iw = W - m.l - m.r, cw = iw / nb;
  const grid = pub.map(d => { const a = Array(nb).fill(0); rows.filter(r => r.d === d).forEach(r => a[Math.min(nb - 1, Math.floor((r.n - 1) / w))]++); return a });
  const max = Math.max(1, ...grid.flat());
  const mix = (a, b, t) => a.map((x, i) => Math.round(x + (b[i] - x) * t));
  const c0 = [38, 42, 82], c1 = [255, 218, 139];
  let g = '';
  for (let i = 0; i < nb; i++) { const lx = m.l + i * cw + cw / 2; if (i % evr(nb) === 0) g += `<text x="${lx}" y="${m.t - 6}" transform="rotate(-50 ${lx} ${m.t - 6})" class="ax">${i * w + 1}</text>`; if (ownBins.includes(i)) g += `<rect x="${m.l + i * cw}" y="${m.t - 2}" width="${cw}" height="${pub.length * rh + 4}" fill="none" stroke="${C.gold}" stroke-width="1.5" stroke-dasharray="3 3" rx="3"/>` }
  pub.forEach((d, ri) => {
    g += `<text x="${m.l - 6}" y="${m.t + ri * rh + 15}" text-anchor="end" class="ax">${d}.</text>`;
    grid[ri].forEach((v, i) => {
      const col = mix(c0, c1, v / max);
      g += `<rect x="${m.l + i * cw + 1}" y="${m.t + ri * rh + 1}" width="${Math.max(1, cw - 2)}" height="${rh - 2}" rx="3" fill="rgb(${col})">${v > 0 ? `<title>${d}. Dez · ${i * w + 1}–${(i + 1) * w}: ${v}</title>` : ''}</rect>`;
      if (v > 0 && cw >= 16) g += `<text x="${m.l + i * cw + cw / 2}" y="${m.t + ri * rh + 15}" text-anchor="middle" class="cell" fill="${v / max > .55 ? '#1b1d3a' : '#fff'}">${v}</text>`;
    });
  });
  return svgWrap(h, g, 'Heatmap: Gewinne je Tag und Nummernkreis');
}

function scatter(rows, pub, w, nb, ownBins) {
  const m = { l: 34, r: 10, t: 12, b: 28 }, rh = 15, h = m.t + DAYS * rh + m.b, iw = W - m.l - m.r;
  const X = n => m.l + (n - 1) / (NMAX - 1) * iw, Y = d => m.t + (d - .5) * rh;
  let g = '';
  ownBins.forEach(i => g += `<rect x="${X(i * w + 1)}" y="${m.t}" width="${iw * w / NMAX}" height="${DAYS * rh}" fill="${C.gold}" opacity=".16"/>`);
  for (let v = 0; v <= NMAX; v += 1000) g += `<line x1="${X(Math.max(1, v))}" x2="${X(Math.max(1, v))}" y1="${m.t}" y2="${m.t + DAYS * rh}" stroke="${C.grid}"/><text x="${X(Math.max(1, v))}" y="${h - 10}" text-anchor="middle" class="ax">${v}</text>`;
  for (let d = 1; d <= DAYS; d++) g += `<text x="${m.l - 6}" y="${Y(d) + 4}" text-anchor="end" class="ax">${d}.</text><line x1="${m.l}" x2="${W - m.r}" y1="${Y(d)}" y2="${Y(d)}" stroke="${pub.includes(d) ? C.grid : 'rgba(255,255,255,.04)'}"/>`;
  rows.forEach(r => g += `<circle cx="${X(r.n)}" cy="${Y(r.d)}" r="4" fill="hsl(${200 + r.d * 6} 80% 72%)" fill-opacity=".85" stroke="#1b1d3a" stroke-width=".8"><title>${r.d}. Dez · Los ${String(r.n).padStart(4, '0')} · ${esc(r.prize)}</title></circle>`);
  return svgWrap(h, g, 'Streudiagramm: gezogene Losnummern je Tag');
}

function donut(parts, aria) {
  const total = sum(parts.map(p => p.v)) || 1, cx = 100, cy = 100, R = 86, r = 52;
  let a0 = -Math.PI / 2, g = '';
  parts.forEach(p => {
    if (p.v <= 0) return;
    const a1 = a0 + p.v / total * Math.PI * 2, big = a1 - a0 > Math.PI ? 1 : 0;
    const P = (a, rr) => [cx + rr * Math.cos(a), cy + rr * Math.sin(a)];
    const full = p.v === total;
    const e1 = P(full ? a1 - .001 : a1, R), s1 = P(a0, R), e2 = P(full ? a1 - .001 : a1, r), s2 = P(a0, r);
    g += `<path d="M${s1} A${R},${R} 0 ${big} 1 ${e1} L${e2} A${r},${r} 0 ${big} 0 ${s2} Z" fill="${p.c}" stroke="#14172f" stroke-width="2"><title>${esc(p.l)}: ${p.v} (${pct(p.v / total)})</title></path>`;
    a0 = a1;
  });
  g += `<text x="100" y="104" text-anchor="middle" class="big">${total}</text>`;
  const legend = parts.map(p => `<li><i style="background:${p.c}"></i>${esc(p.l)} <b>${p.v}</b> <small>${pct(p.v / total, 0)}</small></li>`).join('');
  return `<div class="donut"><svg viewBox="0 0 200 200" role="img" aria-label="${esc(aria)}">${g}</svg><ul>${legend}</ul></div>`;
}

function hbars(items, fmt) {
  const max = Math.max(1, ...items.map(i => i.v));
  return '<div class="hb">' + items.map(i => `<div><span>${esc(i.l)}</span><em><i style="width:${i.v / max * 100}%"></i></em><b>${fmt ? fmt(i.v) : i.v}</b></div>`).join('') + '</div>';
}

const eurF = v => Number(v).toLocaleString('de-DE', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' \u20ac';
const eAx = v => nf(v, 0) + ' \u20ac';
const evr = nb => nb > 60 ? 4 : nb > 12 ? 2 : 1;
const pad4 = n => String(n).padStart(4, '0');
const kpiBox = (v, l, s) => `<div class="kpi"><b>${v}</b><span>${l}</span>${s ? `<small>${s}</small>` : ''}</div>`;

function listTable(list) {
  return `<div class="tbl"><table><thead><tr><th>#</th><th>Wert</th><th>Preis</th><th>Los</th><th>Tag</th></tr></thead><tbody>${list.map((r, i) => `<tr><td>${i + 1}</td><td>${eurF(r.eur)}</td><td>${esc(r.prize)}</td><td>${pad4(r.n)}</td><td>${r.d}. Dez</td></tr>`).join('')}</tbody></table></div>`;
}

function scatterVal(val, w, ownBins, top) {
  const m = { l: 56, r: 10, t: 14, b: 30 }, h = 290, iw = W - m.l - m.r, ih = h - m.t - m.b;
  const X = n => m.l + (n - 1) / (NMAX - 1) * iw, Y = v => m.t + ih - Math.sqrt(v / top) * ih;
  let g = '';
  ownBins.forEach(i => g += `<rect x="${X(i * w + 1)}" y="${m.t}" width="${iw * w / NMAX}" height="${ih}" fill="${C.gold}" opacity=".16"/>`);
  [0, 10, 25, 50, 100, 250, 500, 1000, 2000].filter(t => t <= top).forEach(t => g += `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(t)}" y2="${Y(t)}" stroke="${C.grid}"/><text x="${m.l - 6}" y="${Y(t) + 4}" text-anchor="end" class="ax">${eAx(t)}</text>`);
  for (let v = 0; v <= NMAX; v += 1000) g += `<line x1="${X(Math.max(1, v))}" x2="${X(Math.max(1, v))}" y1="${m.t}" y2="${m.t + ih}" stroke="${C.grid}"/><text x="${X(Math.max(1, v))}" y="${h - 10}" text-anchor="middle" class="ax">${v}</text>`;
  val.forEach(r => g += `<circle cx="${X(r.n)}" cy="${Y(r.eur)}" r="4" fill="hsl(${200 + r.d * 6} 80% 72%)" fill-opacity=".85" stroke="#1b1d3a" stroke-width=".8"><title>${r.d}. Dez \u00b7 Los ${pad4(r.n)} \u00b7 ${eurF(r.eur)} \u00b7 ${esc(r.prize)}</title></circle>`);
  return svgWrap(h, g, 'Streudiagramm: Wert der Gewinne je Losnummer');
}

function valueSection(c) {
  const { rows, pub, N, nb, w, bin, lab, ownBins, prTop, pr } = c;
  const val = rows.filter(r => r.eur != null), paid = val.filter(r => r.eur > 0);
  let h = '<section id="sx-f" class="sc"><h3>Preise und Werte</h3>';
  if (!paid.length) return { html: h + hbars(prTop) + `<p class="note">${pr.length} verschiedene Preisbezeichnungen in ${N} Gewinnen. Geldwerte sind noch nicht verf\u00fcgbar.</p></section>`, hasVal: false };
  const vs = val.map(r => r.eur), total = sum(vs), avgV = mean(vs), medV = median(vs), zero = val.length - paid.length;
  const desc = [...paid].sort((a, b) => b.eur - a.eur || a.d - b.d || a.n - b.n), asc = [...paid].sort((a, b) => a.eur - b.eur || a.d - b.d || a.n - b.n);
  const mx = desc[0], mn = asc[0], tieMax = paid.filter(r => r.eur === mx.eur).length - 1, tieMin = paid.filter(r => r.eur === mn.eur).length - 1;
  const dv = pub.map(d => { const v = val.filter(r => r.d === d).map(r => r.eur); return { d, cnt: v.length, sum: sum(v), avg: mean(v), min: v.length ? Math.min(...v) : 0, max: v.length ? Math.max(...v) : 0, med: median(v), mean: mean(v) } });
  const dayHi = [...dv].sort((a, b) => b.sum - a.sum || a.d - b.d)[0], dayLo = [...dv].sort((a, b) => a.sum - b.sum || a.d - b.d)[0];
  const avgDay = mean(dv.map(x => x.sum)), proj = avgDay * DAYS, perTicket = total / NMAX;
  const cov = val.length < N ? ` F\u00fcr ${N - val.length} von ${N} Gewinnen liegt kein erkennbarer Betrag vor.` : '';
  h += `<div class="kpis">${kpiBox(eurF(total), 'Gesamtwert bisher', pub.length + ' von ' + DAYS + ' Tagen')}${kpiBox(eurF(avgDay), '\u00d8 Wert pro Tag', 'Hochrechnung bis 24.12.: \u2248 ' + eurF(Math.round(proj)))}${kpiBox(eurF(avgV), '\u00d8 Wert je Gewinn', 'Median ' + eurF(medV))}${kpiBox(eurF(perTicket), 'Wert pro Los im Topf', 'Gesamtwert / 6.000 Lose')}${kpiBox(eurF(mx.eur), 'Teuerster Gewinn', esc(mx.prize) + ' \u00b7 Los ' + pad4(mx.n) + ' \u00b7 ' + mx.d + '. Dez' + (tieMax ? ' (+' + tieMax + ' weitere mit gleichem Wert)' : ''))}${kpiBox(eurF(mn.eur), 'G\u00fcnstigster Gewinn', esc(mn.prize) + ' \u00b7 Los ' + pad4(mn.n) + ' \u00b7 ' + mn.d + '. Dez' + (tieMin ? ' (+' + tieMin + ' weitere mit gleichem Wert)' : ''))}${kpiBox(eurF(dayHi.sum), 'Teuerster Tag', dayHi.d + '. Dezember \u00b7 ' + dayHi.cnt + ' Gewinne')}${kpiBox(eurF(dayLo.sum), 'G\u00fcnstigster Tag', dayLo.d + '. Dezember \u00b7 ' + dayLo.cnt + ' Gewinne')}${zero ? kpiBox(zero, 'Preise ohne Geldwert', '0-\u20ac-Betrag, z. B. F\u00fchrungen') : ''}</div>`;
  h += `<p class="note">Die Betr\u00e4ge stammen aus der Spalte \u201eBetrag\u201c der offiziellen Gewinnliste.${zero ? ' Der g\u00fcnstigste Gewinn z\u00e4hlt nur Preise mit Geldwert.' : ''}${cov}</p>`;
  h += `<h4>Die 5 teuersten Gewinne</h4>${listTable(desc.slice(0, 5))}<h4>Die 5 g\u00fcnstigsten Gewinne</h4>${listTable(asc.slice(0, 5))}`;
  const cls = v => v === 0 ? 0 : v <= 20 ? 1 : v <= 30 ? 2 : v <= 50 ? 3 : v <= 100 ? 4 : v <= 200 ? 5 : 6;
  const clsN = Array(7).fill(0); val.forEach(r => clsN[cls(r.eur)]++);
  h += `<h4>Verteilung der Gewinnwerte</h4>${bars({ vals: clsN, labels: ['0 \u20ac', 'bis 20 \u20ac', '21\u201330 \u20ac', '31\u201350 \u20ac', '51\u2013100 \u20ac', '101\u2013200 \u20ac', '\u00fcber 200 \u20ac'], rot: true, colors: ['#8186b2', '#a2aae0', '#8fd9b6', '#e5be59', '#ffda8b', '#ff9a8a', '#c9a6ff'], aria: 'Anzahl der Gewinne je Wertklasse' })}`;
  h += `<h4>Gesamtwert pro Tag</h4>${bars({ vals: dv.map(x => x.sum), labels: dv.map(x => x.d + '.'), exp: avgDay, expLabel: '\u00d8', ml: 58, fmt: eAx, rot: false, color: C.mint, aria: 'Gesamtwert der Gewinne pro Tag' })}`;
  let acc = 0; const cumV = dv.map(x => acc += x.sum);
  h += `<h4>Gesamtwert kumuliert</h4>${lineChart({ xs: pub, ys: cumV, ml: 62, fmt: eAx, aria: 'Kumulierter Gesamtwert' })}`;
  h += `<h4>\u00d8 Wert je Gewinn pro Tag</h4>${bars({ vals: dv.map(x => x.avg), labels: dv.map(x => x.d + '.'), exp: avgV, expLabel: '\u00d8 gesamt', ml: 52, fmt: eAx, rot: false, color: C.blue, aria: 'Durchschnittlicher Gewinnwert pro Tag' })}`;
  const sc2 = scale(mx.eur);
  h += `<h4>Spannweite der Gewinnwerte je Tag</h4>${rangeChart(dv.filter(x => x.cnt), { top: sc2.top, step: sc2.s, exp: avgV, expLabel: '\u00d8 ' + eurF(avgV), fmt: eAx, ml: 58, aria: 'Kleinster bis gr\u00f6\u00dfter Gewinnwert, Median und Mittelwert pro Tag' })}<p class="note">Blauer Balken: g\u00fcnstigster bis teuerster Gewinn des Tages. Wei\u00dfer Strich: Median. Goldener Punkt: Mittelwert.</p>`;
  const wdS = Array(7).fill(0), wdD = Array(7).fill(0); dv.forEach(x => { wdS[wday(x.d)] += x.sum; wdD[wday(x.d)]++ });
  h += `<h4>\u00d8 Tageswert je Wochentag</h4>${bars({ vals: [1, 2, 3, 4, 5, 6, 0].map(i => wdD[i] ? wdS[i] / wdD[i] : 0), labels: [1, 2, 3, 4, 5, 6, 0].map(i => WD[i]), exp: avgDay, expLabel: '\u00d8', ml: 58, fmt: eAx, rot: false, colors: [1, 2, 3, 4, 5, 6, 0].map(i => i === 6 || i === 0 ? C.gold : C.ice), aria: 'Durchschnittlicher Tageswert je Wochentag' })}`;
  const bs = Array.from({ length: nb }, (_, i) => { const a = val.filter(r => bin(r.n) === i).map(r => r.eur); return { i, cnt: a.length, sum: sum(a), avg: a.length ? mean(a) : 0, max: a.length ? Math.max(...a) : 0, min: a.length ? Math.min(...a) : 0 } });
  const ne = bs.filter(b => b.cnt > 0);
  const pick = (arr, key, dir) => { const best = (dir > 0 ? Math.max : Math.min)(...arr.map(b => b[key])); return arr.filter(b => b[key] === best) };
  const nm = arr => arr.slice(0, 3).map(b => lab(b.i)).join(', ') + (arr.length > 3 ? ' u. a.' : '');
  const fHi = pick(bs, 'sum', 1), aHi = pick(ne, 'avg', 1), mHi = pick(ne, 'max', 1), fLo = pick(ne, 'sum', -1), aLo = pick(ne, 'avg', -1), mLo = pick(ne, 'min', -1);
  h += `<h4>Welcher Nummernkreis hat die teuersten und g\u00fcnstigsten Gewinne?</h4><ul class="facts"><li>H\u00f6chster Gesamtwert: <b>${nm(fHi)}</b> mit ${eurF(fHi[0].sum)} (${fHi[0].cnt} Gewinne).</li><li>H\u00f6chster \u00d8 Wert je Gewinn: <b>${nm(aHi)}</b> mit ${eurF(aHi[0].avg)}.</li><li>Teuerster Einzelgewinn: <b>${nm(mHi)}</b> mit ${eurF(mHi[0].max)}.</li><li>Niedrigster Gesamtwert (mit Gewinnen): <b>${nm(fLo)}</b> mit ${eurF(fLo[0].sum)}.</li><li>Niedrigster \u00d8 Wert je Gewinn: <b>${nm(aLo)}</b> mit ${eurF(aLo[0].avg)}.</li><li>G\u00fcnstigster Einzelgewinn: <b>${nm(mLo)}</b> mit ${eurF(mLo[0].min)}.</li>${ne.length < nb ? `<li>Ohne Gewinn bisher: ${nb - ne.length} von ${nb} Nummernkreisen.</li>` : ''}</ul>`;
  const lbl = Array.from({ length: nb }, (_, i) => lab(i)), every = evr(nb);
  h += `<h4>Gesamtwert je Nummernkreis</h4>${bars({ vals: bs.map(b => b.sum), labels: lbl, hi: ownBins, rot: true, every, ml: 58, fmt: eAx, color: C.mint, aria: 'Gesamtwert der Gewinne je Nummernkreis' })}`;
  h += `<h4>\u00d8 Wert je Gewinn und Nummernkreis</h4>${bars({ vals: bs.map(b => b.avg), labels: lbl, hi: ownBins, rot: true, every, ml: 58, fmt: eAx, exp: avgV, expLabel: '\u00d8 gesamt', color: C.warm, aria: 'Durchschnittlicher Gewinnwert je Nummernkreis' })}`;
  h += `<h4>Jeder Gewinn nach Losnummer und Wert</h4>${scatterVal(val, w, ownBins, mx.eur)}<p class="note">Ein Punkt ist ein Gewinn: waagerecht die Losnummer, senkrecht der Wert (Wurzelskala, damit auch kleine Betr\u00e4ge sichtbar bleiben). Tippen zeigt Preis und Wert.</p>`;
  h += `<div class="tbl"><table><thead><tr><th>Kreis</th><th>Gewinne</th><th>Summe</th><th>\u00d8</th><th>Teuerster</th><th>G\u00fcnstigster</th></tr></thead><tbody>${bs.filter(b => nb <= 24 || b.cnt > 0 || ownBins.includes(b.i)).map(b => `<tr class="${ownBins.includes(b.i) ? 'own' : ''}"><td>${lab(b.i)}</td><td>${b.cnt}</td><td>${b.cnt ? eurF(b.sum) : '\u2013'}</td><td>${b.cnt ? eurF(b.avg) : '\u2013'}</td><td>${b.cnt ? eurF(b.max) : '\u2013'}</td><td>${b.cnt ? eurF(b.min) : '\u2013'}</td></tr>`).join('')}</tbody></table></div><p class="note">Gold: Nummernkreise deiner eingetragenen Lose. Die Klassenbreite stellst du oben bei den Nummernkreisen ein.</p>`;
  const grp = {}; val.forEach(r => { const k = r.prize || 'ohne Angabe'; const g = grp[k] || (grp[k] = { k, cnt: 0, sum: 0, min: Infinity, max: 0 }); g.cnt++; g.sum += r.eur; g.min = Math.min(g.min, r.eur); g.max = Math.max(g.max, r.eur) });
  const gl = Object.values(grp).sort((a, b) => b.sum - a.sum);
  h += `<h4>Wertvollste Preisarten (Summe)</h4>${hbars(gl.slice(0, 8).map(g => ({ l: g.k, v: g.sum })), eurF)}`;
  h += `<h4>H\u00e4ufigste Preisarten (Anzahl)</h4>${hbars(prTop)}<p class="note">${pr.length} verschiedene Preisbezeichnungen in ${N} Gewinnen.</p>`;
  h += `<div class="tbl"><table><thead><tr><th>Preisart</th><th>Anzahl</th><th>Einzelwert</th><th>Summe</th><th>Anteil</th></tr></thead><tbody>${gl.slice(0, 10).map(g => `<tr><td>${esc(g.k)}</td><td>${g.cnt}</td><td>${g.min === g.max ? eurF(g.min) : eurF(g.min) + '\u2013' + eurF(g.max)}</td><td>${eurF(g.sum)}</td><td>${pct(g.sum / total)}</td></tr>`).join('')}</tbody></table></div>`;
  const isG = r => /gutschein/i.test(r.prize), gv = val.filter(isG), ov = val.filter(r => !isG(r));
  const rowG = (n, a) => `<tr><td>${n}</td><td>${a.length}</td><td>${eurF(sum(a.map(r => r.eur)))}</td><td>${a.length ? eurF(mean(a.map(r => r.eur))) : '\u2013'}</td></tr>`;
  h += `<h4>Gutscheine und andere Preise</h4><div class="tbl"><table><thead><tr><th>Art</th><th>Anzahl</th><th>Summe</th><th>\u00d8</th></tr></thead><tbody>${rowG('Gutscheine', gv)}${rowG('Sachpreise und sonstige', ov)}</tbody></table></div>`;
  return { html: h + '</section>', hasVal: true, bs, avgV, total };
}

function heatPrize(rows, pub, types) {
  const m = { l: 150, r: 10, t: 24, b: 8 }, rh = 22, h = m.t + types.length * rh + m.b, iw = W - m.l - m.r, cw = iw / pub.length;
  const grid = types.map(t => pub.map(d => rows.filter(r => r.d === d && (r.prize || 'ohne Angabe') === t).length));
  const max = Math.max(1, ...grid.flat());
  const mix = (a, b, t) => a.map((x, i) => Math.round(x + (b[i] - x) * t));
  const c0 = [38, 42, 82], c1 = [255, 218, 139];
  let g = pub.map((d, i) => `<text x="${m.l + i * cw + cw / 2}" y="${m.t - 8}" text-anchor="middle" class="ax">${d}</text>`).join('');
  types.forEach((t, ri) => {
    const nm = t.length > 24 ? t.slice(0, 23) + '\u2026' : t;
    g += `<text x="${m.l - 6}" y="${m.t + ri * rh + 15}" text-anchor="end" class="ax"><title>${esc(t)}</title>${esc(nm)}</text>`;
    grid[ri].forEach((v, i) => {
      g += `<rect x="${m.l + i * cw + 1}" y="${m.t + ri * rh + 1}" width="${Math.max(1, cw - 2)}" height="${rh - 2}" rx="3" fill="rgb(${mix(c0, c1, v / max)})"><title>${esc(t)} \u00b7 ${pub[i]}. Dez: ${v}</title></rect>`;
      if (v > 0 && cw >= 14) g += `<text x="${m.l + i * cw + cw / 2}" y="${m.t + ri * rh + 15}" text-anchor="middle" class="cell" fill="${v / max > .55 ? '#1b1d3a' : '#fff'}">${v}</text>`;
    });
  });
  return svgWrap(h, g, 'Heatmap: Preisarten je Tag');
}

function dailyPrizes(rows, pub, perDay, pr) {
  const per = pub.map(d => rows.filter(r => r.d === d)), c = per.map(a => a.length);
  const mxC = Math.max(...c), mnC = Math.min(...c);
  const dHi = pub.filter((d, i) => c[i] === mxC), dLo = pub.filter((d, i) => c[i] === mnC);
  const freq = {}; c.forEach(v => freq[v] = (freq[v] || 0) + 1);
  const modeV = Object.entries(freq).sort((a, b) => b[1] - a[1] || a[0] - b[0])[0];
  const dl = arr => arr.slice(0, 4).map(d => d + '.').join(', ') + (arr.length > 4 ? ' u. a.' : '') + ' Dez';
  let h = `<h4>Anzahl der Preise pro Tag</h4><div class="kpis">${kpiBox(mxC, 'meiste Preise an einem Tag', dl(dHi))}${kpiBox(mnC, 'wenigste Preise an einem Tag', dl(dLo))}${kpiBox(nf(perDay), '\u00d8 Preise pro Tag', 'Median ' + nf(median(c), 1))}${kpiBox(modeV[0], 'h\u00e4ufigste Tagesanzahl', modeV[1] + ' von ' + pub.length + ' Tagen')}${kpiBox(nf(sd(c), 1), 'Streuung pro Tag', 'Standardabweichung')}</div>`;
  const ks = []; for (let k = mnC; k <= mxC && ks.length < 40; k++) ks.push(k);
  h += `<h4>Wie oft gab es wie viele Preise an einem Tag?</h4>${bars({ vals: ks.map(k => freq[k] || 0), labels: ks.map(String), rot: false, color: C.warm, aria: 'Verteilung der Anzahl der Preise pro Tag' })}<p class="note">Waagerecht die Anzahl der Preise an einem Tag, senkrecht die Zahl der Tage mit dieser Anzahl.</p>`;
  const types = pr.slice(0, 10).map(e => e[0]);
  h += `<h4>Welche Preise an welchem Tag?</h4>${heatPrize(rows, pub, types)}<p class="note">Die zehn h\u00e4ufigsten Preisarten, je Tag gez\u00e4hlt. Je heller, desto mehr davon an diesem Tag.</p>`;
  const money = rows.some(r => r.eur != null);
  h += `<div class="tbl"><table><thead><tr><th>Tag</th><th>Preise</th><th>Preisarten</th>${money ? '<th>Wert</th>' : ''}<th>H\u00e4ufigster Preis</th></tr></thead><tbody>${pub.map((d, i) => { const a = per[i], f = {}; a.forEach(r => { const k = r.prize || 'ohne Angabe'; f[k] = (f[k] || 0) + 1 }); const top = Object.entries(f).sort((x, y) => y[1] - x[1])[0]; return `<tr><td>${d}. Dez (${WD[wday(d)]})</td><td>${a.length}</td><td>${Object.keys(f).length}</td>${money ? `<td>${eurF(sum(a.filter(r => r.eur != null).map(r => r.eur)))}</td>` : ''}<td>${esc(top[0])} (${top[1]}\u00d7)</td></tr>` }).join('')}</tbody></table></div>`;
  return h;
}

function build() {
  const { rows, pub } = gather(), N = rows.length;
  if (!N) return '<p class="sx-empty">Noch keine Gewinnzahlen veröffentlicht. Die Statistik füllt sich ab dem ersten Ziehungstag.</p>';
  const w = st.w, nb = NMAX / w, bin = n => Math.min(nb - 1, Math.floor((n - 1) / w)), lab = i => (i * w + 1) + '–' + ((i + 1) * w);
  const labels = Array.from({ length: nb }, (_, i) => lab(i));
  const counts = Array(nb).fill(0); rows.forEach(r => counts[bin(r.n)]++);
  const exp = N / nb, max = Math.max(...counts), min = Math.min(...counts);
  const top = counts.map((c, i) => c === max ? i : -1).filter(i => i >= 0), low = counts.map((c, i) => c === min ? i : -1).filter(i => i >= 0);
  const ownBins = [...new Set((typeof tickets !== 'undefined' ? tickets : []).map(t => bin(t.n)))];
  const nums = rows.map(r => r.n), uniq = [...new Set(nums)].sort((a, b) => a - b);
  const dup = {}; nums.forEach(n => dup[n] = (dup[n] || 0) + 1);
  const dups = Object.entries(dup).filter(e => e[1] > 1).sort((a, b) => b[1] - a[1] || a[0] - b[0]);
  let gapMax = { g: 0, a: 0, b: 0 }, gapMin = { g: Infinity, a: 0, b: 0 };
  for (let i = 1; i < uniq.length; i++) { const g = uniq[i] - uniq[i - 1]; if (g > gapMax.g) gapMax = { g, a: uniq[i - 1], b: uniq[i] }; if (g < gapMin.g) gapMin = { g, a: uniq[i - 1], b: uniq[i] } }
  const chi = sum(counts.map(c => (c - exp) ** 2 / exp)), df = nb - 1, p = gammaQ(df / 2, chi / 2);
  const dayStats = pub.map(d => { const a = rows.filter(r => r.d === d).map(r => r.n); return { d, cnt: a.length, min: Math.min(...a), max: Math.max(...a), med: median(a), mean: mean(a) } });
  const perDay = N / pub.length, avg = mean(nums), even = nums.filter(n => n % 2 === 0).length;
  const day = pub.includes(st.day) ? st.day : 0;
  const sel = day ? rows.filter(r => r.d === day) : rows;
  const selCounts = Array(nb).fill(0); sel.forEach(r => selCounts[bin(r.n)]++);
  const money = rows.filter(r => r.eur != null), hasMoney = money.length > 0;
  const cum = []; let acc = 0; pub.forEach(d => { acc += rows.filter(r => r.d === d).length; cum.push(acc) });
  const wdSum = Array(7).fill(0), wdDays = Array(7).fill(0);
  dayStats.forEach(s => { wdSum[wday(s.d)] += s.cnt; wdDays[wday(s.d)]++ });
  const wdOrder = [1, 2, 3, 4, 5, 6, 0];
  const end = Array(10).fill(0); nums.forEach(n => end[n % 10]++);
  const thou = Array(6).fill(0); nums.forEach(n => thou[Math.min(5, Math.floor((n - 1) / 1000))]++);
  const prizes = {}; rows.forEach(r => { const k = r.prize || 'ohne Angabe'; prizes[k] = (prizes[k] || 0) + 1 });
  const pr = Object.entries(prizes).sort((a, b) => b[1] - a[1]);
  const prTop = pr.slice(0, 9).map(e => ({ l: e[0], v: e[1] })); if (pr.length > 9) prTop.push({ l: 'weitere (' + (pr.length - 9) + ')', v: sum(pr.slice(9).map(e => e[1])) });
  const remDays = Math.max(0, DAYS - pub.length), R = perDay * remDays, pOne = 1 - (1 - 1 / NMAX) ** R;
  const mine = (typeof tickets !== 'undefined' ? tickets : []);
  const verdict = p > .05 ? `Die Verteilung weicht nicht auffällig von einer Gleichverteilung ab (p = ${nf(p, 2)}). Das passt zu einer fairen Ziehung.` : `Die Verteilung weicht auffällig von einer Gleichverteilung ab (p = ${nf(p, 3)}). Bei vielen Tests kommt das auch zufällig vor.`;
  const small = exp < 5 ? ' Bei so wenigen Gewinnen pro Klasse ist der Test noch wenig aussagekräftig.' : '';
  const segBtn = v => `<button type="button" data-w="${v}" class="${w === v ? 'on' : ''}">${v} Lose</button>`;
  const dayBtns = `<button type="button" data-day="0" class="${day === 0 ? 'on' : ''}">Gesamt</button>` + pub.map(d => `<button type="button" data-day="${d}" class="${day === d ? 'on' : ''}">${d}.</button>`).join('');
  const kpi = (v, l, s) => `<div class="kpi"><b>${v}</b><span>${l}</span>${s ? `<small>${s}</small>` : ''}</div>`;
  const selNums = sel.map(r => r.n);
  const selInfo = selNums.length ? `Kleinste ${Math.min(...selNums)} · Größte ${Math.max(...selNums)} · Median ${nf(median(selNums), 0)} · Mittelwert ${nf(mean(selNums), 0)}` : '';
  let h = '';
  h += `<nav class="jump">${[['sx-a', 'Überblick'], ['sx-b', 'Nummernkreise'], ['sx-c', 'Tagesansicht'], ['sx-d', 'Verlauf'], ['sx-e', 'Ziffern'], ['sx-f', 'Preise & Werte'], ['sx-g', 'Meine Lose']].map(x => `<button type="button" data-jump="${x[0]}">${x[1]}</button>`).join('')}</nav>`;
  h += `<section id="sx-a" class="sc"><h3>Überblick</h3><div class="kpis">${kpi(pub.length + ' / ' + DAYS, 'Ziehungstage', 'mit veröffentlichten Gewinnen')}${kpi(N, 'Gewinne gesamt', '≈ ' + nf(perDay) + ' pro Tag')}${kpi(uniq.length, 'verschiedene Lose', pct(uniq.length / NMAX, 2) + ' aller 6.000')}${kpi(dups.length, 'mehrfach gezogen', dups.length ? 'z. B. ' + String(dups[0][0]).padStart(4, '0') + ' (' + dups[0][1] + '×)' : 'bisher keine Dopplung')}${kpi(nf(avg, 0), 'Ø Losnummer', 'Erwartung 3.000,5')}${kpi(nf(median(nums), 0), 'Median', 'Spanne ' + Math.min(...nums) + '–' + Math.max(...nums))}${hasMoney ? kpi(nf(sum(money.map(r => r.eur)), 0) + ' €', 'Gesamtwert', 'Ø ' + nf(mean(money.map(r => r.eur)), 0) + ' € je Gewinn') : ''}${kpi(pct(even / N, 0), 'gerade Nummern', 'Erwartung 50 %')}</div>`;
  h += `<ul class="facts"><li>Am häufigsten gezogen: Nummernkreis <b>${top.slice(0, 3).map(lab).join(' und ')}${top.length > 3 ? ' u. a.' : ''}</b> mit ${max} von ${N} Gewinnen (${pct(max / N)}). Erwartet wären ${nf(exp)}.</li><li>${min === 0 ? `Noch ohne Gewinn: <b>${low.length} von ${nb}</b> Nummernkreisen.` : `Am seltensten: <b>${low.slice(0, 3).map(lab).join(', ')}${low.length > 3 ? ' u. a.' : ''}</b> mit ${min} Gewinnen.`}</li><li>${verdict}${small}</li><li>Größte Lücke zwischen zwei gezogenen Losen: ${gapMax.g} (${String(gapMax.a).padStart(4, '0')} bis ${String(gapMax.b).padStart(4, '0')}). Kleinster Abstand: ${gapMin.g === Infinity ? '–' : gapMin.g}.</li></ul></section>`;
  h += `<section id="sx-b" class="sc"><h3>Welcher Nummernkreis wird am häufigsten gezogen?</h3><div class="seg"><span>Klassenbreite</span>${[50, 250, 500, 1000].map(segBtn).join('')}</div>`;
  h += bars({ vals: counts, labels, exp, hi: ownBins, rot: true, every: evr(nb), aria: 'Gewinne je Nummernkreis, gesamter Zeitraum' });
  h += `<p class="note">Gold umrandet: Nummernkreise deiner eingetragenen Lose. Die gestrichelte Linie ist die Anzahl, die bei völlig gleichmäßiger Verteilung pro Kreis zu erwarten wäre.</p>`;
  h += `<h4>Statistischer Test (Chi-Quadrat)</h4><div class="kpis"><div class="kpi"><b>${nf(chi, 1)}</b><span>χ² bei ${df} Freiheitsgraden</span></div><div class="kpi"><b>${nf(p, 3)}</b><span>p-Wert</span><small>${p > .05 ? 'unauffällig' : 'auffällig'}</small></div><div class="kpi"><b>${nf(sd(counts), 1)}</b><span>Streuung der Klassen</span><small>Erwartung ≈ ${nf(Math.sqrt(exp * (1 - 1 / nb)), 1)}</small></div></div><p class="note">${verdict}${small}</p></section>`;
  h += `<section id="sx-c" class="sc"><h3>Tagesansicht</h3><div class="chips">${dayBtns}</div><p class="note">${day ? day + '. Dezember: ' + sel.length + ' Gewinne. ' + selInfo : 'Alle ' + N + ' Gewinne im Überblick. ' + selInfo}</p>`;
  h += bars({ vals: selCounts, labels, hi: ownBins, rot: true, every: evr(nb), color: C.blue, aria: 'Gewinne je Nummernkreis, ausgewählter Tag' });
  if (day) h += `<div class="nums">${sel.slice().sort((a, b) => a.n - b.n).map(r => `<span title="${esc(r.prize + (r.value ? ' · ' + r.value : ''))}">${String(r.n).padStart(4, '0')}</span>`).join('')}</div>`;
  h += `<h4>Heatmap: Tage und Nummernkreise</h4>${heat(rows, pub, w, nb, ownBins)}<p class="note">Je heller ein Feld, desto mehr Gewinne fielen an diesem Tag in den Nummernkreis.</p>`;
  h += `<h4>Jede gezogene Nummer auf einen Blick</h4>${scatter(rows, pub, w, nb, ownBins)}<p class="note">Ein Punkt ist ein Gewinn. Die Farbe wechselt mit dem Tag. Tippen zeigt Los und Preis.</p></section>`;
  h += `<section id="sx-d" class="sc"><h3>Verlauf</h3><h4>Gewinne pro Tag</h4>${bars({ vals: dayStats.map(s => s.cnt), labels: dayStats.map(s => s.d + '.'), exp: perDay, expLabel: 'Ø', every: 1, rot: false, aria: 'Gewinne pro Tag' })}${dailyPrizes(rows, pub, perDay, pr)}`;
  h += `<h4>Gewinne kumuliert</h4>${lineChart({ xs: pub, ys: cum, aria: 'Kumulierte Gewinne' })}`;
  h += `<h4>Spannweite der Losnummern je Tag</h4>${rangeChart(dayStats)}<p class="note">Blauer Balken: kleinste bis größte Nummer. Weißer Strich: Median. Goldener Punkt: Mittelwert.</p>`;
  h += `<h4>Gewinne je Wochentag (Ø pro Tag)</h4>${bars({ vals: wdOrder.map(i => wdDays[i] ? wdSum[i] / wdDays[i] : 0), labels: wdOrder.map(i => WD[i]), exp: perDay, expLabel: 'Ø', rot: false, colors: wdOrder.map(i => i === 6 || i === 0 ? C.gold : C.ice), aria: 'Durchschnittliche Gewinne je Wochentag' })}`;
  h += `</section>`;
  h += `<section id="sx-e" class="sc"><h3>Ziffern und Muster</h3><h4>Endziffer der Losnummer</h4>${bars({ vals: end, labels: end.map((_, i) => String(i)), exp: N / 10, rot: false, aria: 'Häufigkeit der Endziffern' })}`;
  h += `<h4>Tausenderblock</h4>${donut(thou.map((v, i) => ({ l: (i * 1000 + 1) + '–' + ((i + 1) * 1000), v, c: ['#a2aae0', '#8186b2', '#e5be59', '#8fd9b6', '#ff9a8a', '#c9a6ff'][i] })), 'Anteile der Tausenderblöcke')}`;
  h += `<h4>Gerade und ungerade</h4>${donut([{ l: 'gerade', v: even, c: C.ice }, { l: 'ungerade', v: N - even, c: C.gold }], 'Gerade und ungerade Losnummern')}`;
  if (dups.length) h += `<h4>Mehrfach gezogene Lose</h4><div class="nums">${dups.slice(0, 20).map(e => `<span>${String(e[0]).padStart(4, '0')} · ${e[1]}×</span>`).join('')}</div>`;
  h += `</section>`;
  const V = valueSection({ rows, pub, N, nb, w, bin, lab, ownBins, prTop, pr });
  h += V.html;
  h += `<section id="sx-g" class="sc"><h3>Meine Lose</h3>`;
  if (mine.length) {
    h += `<div class="tbl"><table><thead><tr><th>Los</th><th>Nummernkreis</th><th>Ziehungen dort</th>${V.hasVal ? '<th>Ø Wert dort</th><th>Teuerster dort</th>' : ''}<th>Chance bis 24.12.</th></tr></thead><tbody>${mine.map(t => `<tr><td>${String(t.n).padStart(4, '0')}${t.name ? '<small> ' + esc(t.name) + '</small>' : ''}</td><td>${lab(bin(t.n))}</td><td>${counts[bin(t.n)]}</td>${V.hasVal ? (V.bs[bin(t.n)].cnt ? `<td>${eurF(V.bs[bin(t.n)].avg)}</td><td>${eurF(V.bs[bin(t.n)].max)}</td>` : '<td>–</td><td>–</td>') : ''}<td>≈ ${pct(pOne, 2)}</td></tr>`).join('')}</tbody></table></div>`;
    h += `<p class="note">${remDays ? `Bis zum 24. Dezember folgen voraussichtlich noch rund ${nf(R, 0)} Gewinne (Hochrechnung aus dem Schnitt von ${nf(perDay)} pro Tag). Für ein einzelnes Los ergibt das ≈ ${pct(pOne, 2)}; für alle ${mine.length} eingetragenen zusammen ≈ ${pct(1 - (1 - pOne) ** mine.length, 2)}.${V.hasVal ? ` Der Erwartungswert liegt bei rund ${eurF(Math.round(V.avgV * pOne * 100) / 100)} pro Los (Chance × Ø Wert je Gewinn von ${eurF(V.avgV)}).` : ''}` : 'Alle Ziehungstage sind abgeschlossen.'} Das ist eine Schätzung unter der Annahme, dass jedes Los gleich wahrscheinlich ist. Wer in früheren Türchen gewonnen hat, steht bewusst nicht hier, damit nichts verraten wird.</p>`;
  } else h += '<p class="note">Trage oben Lose ein, dann erscheint hier die Auswertung für sie.</p>';
  h += `</section><p class="note foot">Datenquelle: offizielle Gewinnzahlen des Lions Club Bottwartal, Stand ${esc(typeof fmt === 'function' && data ? fmt(data.checked) : '')}. Die Auswertung ist inoffiziell.</p>`;
  return h;
}

const CSS = `#statsec{margin-top:8px}#stats{position:fixed;inset:0;z-index:2000;display:none;flex-direction:column;background:#14172f;color:#e4e3ed;font:15px/1.45 system-ui,sans-serif}#stats.show{display:flex}#stats header.sxh{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:max(10px,env(safe-area-inset-top)) 14px 10px;background:#1c2757;border-bottom:1px solid #ffffff22}#stats header.sxh h2{margin:0;font-size:1.15rem;color:#ffda8b}#stats header.sxh button{font-size:1rem;padding:8px 14px}#stats-body{flex:1;overflow:auto;padding:12px 12px 40px;max-width:760px;width:100%;margin:0 auto;box-sizing:border-box;-webkit-overflow-scrolling:touch}#stats .sc{background:#1b1d3a;border:1px solid #ffffff1c;border-radius:16px;padding:14px;margin:0 0 14px}#stats h3{margin:0 0 10px;font-size:1.1rem;color:#ffda8b}#stats h4{margin:18px 0 6px;font-size:.98rem;color:#a2aae0}#stats .sx-svg{width:100%;height:auto;display:block}#stats .ax{fill:#a8acd0;font-size:10.5px}#stats .val{fill:#e4e3ed;font-size:10.5px}#stats .exp{fill:#ffda8b;font-size:11px}#stats .cell{font-size:10.5px;font-weight:700}#stats .big{fill:#ffda8b;font-size:30px;font-weight:700}#stats .note{margin:8px 0 0;color:#a8acd0;font-size:.88rem}#stats .note.foot{text-align:center}#stats .kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}#stats .kpi{background:#ffffff0d;border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:2px}#stats .kpi b{font-size:1.4rem;color:#fff}#stats .kpi span{font-size:.85rem;color:#e4e3ed}#stats .kpi small{color:#a8acd0}#stats .facts{margin:12px 0 0;padding-left:18px}#stats .facts li{margin:6px 0}#stats .seg,#stats .chips,#stats .jump{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 8px}#stats .seg span{color:#a8acd0;font-size:.88rem;margin-right:4px}#stats .jump{position:sticky;top:-12px;z-index:2;background:#14172fee;padding:8px 0;margin:-12px 0 8px}#stats .seg button,#stats .chips button,#stats .jump button{border:1px solid #a2aae066;background:#ffffff0d;color:#e4e3ed;border-radius:999px;padding:6px 12px;font-size:.88rem}#stats .seg button.on,#stats .chips button.on{background:#ffda8b;color:#1b1d3a;border-color:#ffda8b;font-weight:700}#stats .nums{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}#stats .nums span{background:#ffffff14;border-radius:8px;padding:3px 8px;font-variant-numeric:tabular-nums}#stats .donut{display:flex;flex-wrap:wrap;gap:14px;align-items:center}#stats .donut svg{width:180px;height:180px;flex:none}#stats .donut ul{list-style:none;margin:0;padding:0;flex:1;min-width:160px}#stats .donut li{margin:4px 0}#stats .donut i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:8px;vertical-align:-1px}#stats .hb>div{display:grid;grid-template-columns:minmax(90px,38%) 1fr auto;gap:8px;align-items:center;margin:6px 0;font-size:.9rem}#stats .hb em{display:block;background:#ffffff12;border-radius:6px;height:14px;overflow:hidden}#stats .hb em i{display:block;height:100%;background:linear-gradient(90deg,#8186b2,#ffda8b)}#stats .tbl{overflow:auto}#stats table{width:100%;border-collapse:collapse;font-size:.92rem}#stats th,#stats td{text-align:left;padding:7px 6px;border-bottom:1px solid #ffffff18}#stats th{color:#a2aae0;font-weight:600}#stats tr.own td{color:#ffda8b}#stats .sx-empty{padding:24px;text-align:center;color:#a8acd0}`;

function paint() { const b = document.getElementById('stats-body'); if (!b) return; const y = b.scrollTop; b.innerHTML = build(); b.scrollTop = y }
function openStats() { const o = document.getElementById('stats'); st.open = true; o.classList.add('show'); document.body.style.overflow = 'hidden'; paint(); document.getElementById('stats-close').focus() }
function closeStats() { st.open = false; document.getElementById('stats').classList.remove('show'); document.body.style.overflow = ''; document.getElementById('stats-open').focus() }

function mount() {
  const style = document.createElement('style'); style.textContent = CSS; document.head.append(style);
  const sec = document.createElement('section'); sec.id = 'statsec';
  sec.innerHTML = '<h2>Statistik</h2><p>Diagramme zu allen bisher gezogenen Losnummern: Nummernkreise, Tagesverteilung, Heatmap, Ziffern, Preise und mehr.</p><p><button id="stats-open" type="button">📊 Statistik öffnen</button></p>';
  const foot = document.querySelector('footer'); foot.parentNode.insertBefore(sec, foot);
  const o = document.createElement('div'); o.id = 'stats'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Statistik');
  o.innerHTML = '<header class="sxh"><h2>📊 Statistik</h2><button id="stats-close" type="button">✕ Schließen</button></header><div id="stats-body"></div>';
  document.body.append(o);
  document.getElementById('stats-open').onclick = openStats;
  document.getElementById('stats-close').onclick = closeStats;
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && st.open) closeStats() });
  o.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.w) { st.w = +t.dataset.w; paint() }
    else if (t.dataset.day != null) { st.day = +t.dataset.day; paint() }
    else if (t.dataset.jump) { const s = document.getElementById(t.dataset.jump); if (s) s.scrollIntoView({ behavior: 'smooth', block: 'start' }) }
  });
  const base = render; render = function () { base(); if (st.open) paint() };
}
if (typeof document !== 'undefined' && document.querySelector && document.querySelector('footer')) mount();
if (typeof window !== 'undefined') window.__statsBuild = w => { if (w) st.w = w; return build() };
})();
