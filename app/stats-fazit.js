(() => {
const NMAX = 6000, DAYS = 24;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = (x, d = 1) => Number(x).toLocaleString('de-DE', { maximumFractionDigits: d, minimumFractionDigits: 0 });
const pct = (x, d = 1) => nf(x * 100, d) + '\u00a0%';
const sum = a => a.reduce((x, y) => x + y, 0);
const mean = a => a.length ? sum(a) / a.length : 0;
const sdv = a => { if (a.length < 2) return 0; const m = mean(a); return Math.sqrt(sum(a.map(x => (x - m) ** 2)) / (a.length - 1)) };
const eurF = v => Number(v).toLocaleString('de-DE', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }) + '\u00a0\u20ac';
const eur = v => { const m = String(v || '').replace(/\./g, '').match(/(\d+)(?:,(\d+))?\s*(\u20ac|EUR|Euro)/i); return m ? parseFloat(m[1] + (m[2] ? '.' + m[2] : '')) : null };
const pf = p => p < 0.001 ? '< 0,001' : nf(p, 3);
function lgamma(z) { const g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let y = z, t = z + 5.5; t -= (z + .5) * Math.log(t); let s = 1.000000000190015; for (const c of g) s += c / ++y; return -t + Math.log(2.5066282746310005 * s / z) }
function gammaQ(a, x) {
  if (x <= 0) return 1;
  const gln = lgamma(a);
  if (x < a + 1) { let ap = a, s = 1 / a, del = s; for (let n = 0; n < 300; n++) { ap++; del *= x / ap; s += del; if (Math.abs(del) < Math.abs(s) * 1e-13) break } return 1 - s * Math.exp(-x + a * Math.log(x) - gln) }
  let b = x + 1 - a, c = 1e300, d = 1 / b, h = d;
  for (let i = 1; i < 300; i++) { const an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300; c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-13) break }
  return Math.exp(-x + a * Math.log(x) - gln) * h;
}
const chiP = (chi, df) => gammaQ(df / 2, chi / 2);
function erf(x) { const s = x < 0 ? -1 : 1; x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x); const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return s * y }
const phi = z => 0.5 * (1 + erf(z / Math.SQRT2));
const pz = z => Math.min(1, 2 * (1 - phi(Math.abs(z))));
function mulberry(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
function poissonTail(lam, k, upper) {
  let term = Math.exp(-lam), cdf = term;
  for (let i = 1; i <= k; i++) { term *= lam / i; cdf += term }
  if (!upper) return Math.min(1, cdf);
  let cm = Math.exp(-lam), c2 = cm;
  for (let i = 1; i < k; i++) { cm *= lam / i; c2 += cm }
  return Math.max(0, 1 - c2);
}
function ranks(a) { const idx = a.map((v, i) => [v, i]).sort((x, y) => x[0] - y[0]), r = Array(a.length); let i = 0; while (i < idx.length) { let j = i; while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++; const rk = (i + j) / 2 + 1; for (let k = i; k <= j; k++) r[idx[k][1]] = rk; i = j + 1 } return r }
function pearson(x, y) { const mx = mean(x), my = mean(y); let sxy = 0, sxx = 0, syy = 0; for (let i = 0; i < x.length; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2 } return sxx && syy ? sxy / Math.sqrt(sxx * syy) : 0 }
const spearman = (x, y) => pearson(ranks(x), ranks(y));
let resCnt = null, dsInfo = null;
function residueExp(k) { if (!resCnt) resCnt = {}; if (!resCnt[k]) { const a = Array(k).fill(0); for (let n = 1; n <= NMAX; n++) a[n % k]++; resCnt[k] = a } return resCnt[k] }
function digitBins(N) {
  if (!dsInfo) { const c = Array(40).fill(0); for (let n = 1; n <= NMAX; n++) c[String(n).split('').reduce((a, d) => a + +d, 0)]++; dsInfo = c }
  const bins = []; let acc = 0, cur = [];
  for (let s = 0; s < 40; s++) { if (!dsInfo[s]) continue; cur.push(s); acc += dsInfo[s] / NMAX * N; if (acc >= 5) { bins.push({ s: cur, share: sum(cur.map(x => dsInfo[x])) / NMAX }); cur = []; acc = 0 } }
  if (cur.length) { if (bins.length) { bins[bins.length - 1].s.push(...cur); bins[bins.length - 1].share += sum(cur.map(x => dsInfo[x])) / NMAX } else bins.push({ s: cur, share: 1 }) }
  return bins;
}
function collect() {
  const days = (typeof data !== 'undefined' && data && data.days) || {};
  const rows = [], pub = [];
  for (const k of Object.keys(days).sort()) {
    const d = +k.slice(-2), rr = days[k] || [];
    if (!rr.length || !(d >= 1 && d <= DAYS)) continue;
    pub.push(d);
    for (const r of rr) rows.push({ d, n: r.n, prize: String(r.prize || '').trim(), eur: eur(r.value) });
  }
  return { rows, pub };
}
function gapsCV(nums) { const u = [...new Set(nums)].sort((a, b) => a - b), g = []; for (let i = 1; i < u.length; i++) g.push(u[i] - u[i - 1]); return g.length > 2 ? sdv(g) / mean(g) : NaN }
function minResidueP(nums) { let mp = 1, arg = 2; const N = nums.length; for (let k = 2; k <= 20; k++) { const o = Array(k).fill(0); nums.forEach(n => o[n % k]++); const ex = residueExp(k); let chi = 0; for (let r = 0; r < k; r++) { const e = N * ex[r] / NMAX; if (e > 0) chi += (o[r] - e) ** 2 / e } const p = chiP(chi, k - 1); if (p < mp) { mp = p; arg = k } } return { p: mp, k: arg } }
const cache = { key: '', val: null };
function runTests(rows, pub) {
  const N = rows.length, nums = rows.map(r => r.n);
  const key = N + ':' + sum(nums) + ':' + pub.length;
  if (cache.key === key) return cache.val;
  const T = [];
  const sorted = [...nums].sort((a, b) => a - b);
  let D = 0; sorted.forEach((x, i) => { const F = (x - 0.5) / NMAX; D = Math.max(D, (i + 1) / N - F, F - i / N) });
  const lam = (Math.sqrt(N) + 0.12 + 0.11 / Math.sqrt(N)) * D; let pk = 0; for (let k = 1; k <= 100; k++) pk += 2 * (k % 2 ? 1 : -1) * Math.exp(-2 * k * k * lam * lam); pk = Math.min(1, Math.max(0, pk));
  T.push({ n: 'Gleichmaessige Verteilung 1-6000', d: 'Kolmogorov-Smirnov: Liegen die Nummern gleichmaessig im ganzen Bereich?', s: 'D = ' + nf(D, 3), p: pk });
  const b12 = Array(12).fill(0); nums.forEach(n => b12[Math.min(11, Math.floor((n - 1) / 500))]++);
  const e12 = N / 12, chi12 = sum(b12.map(c => (c - e12) ** 2 / e12));
  T.push({ n: 'Nummernkreise (12 x 500)', d: 'Chi-Quadrat: Wird ein Nummernkreis auffaellig oft oder selten gezogen?', s: 'chi2 = ' + nf(chi12, 1), p: chiP(chi12, 11) });
  const en = Array(10).fill(0); nums.forEach(n => en[n % 10]++);
  const e10 = N / 10, chi10 = sum(en.map(c => (c - e10) ** 2 / e10));
  T.push({ n: 'Endziffern 0-9', d: 'Chi-Quadrat: Werden manche Endziffern bevorzugt?', s: 'chi2 = ' + nf(chi10, 1), p: chiP(chi10, 9) });
  const ev = nums.filter(n => n % 2 === 0).length, zEv = (ev - N / 2) / Math.sqrt(N / 4);
  T.push({ n: 'Gerade und ungerade', d: 'Binomial-Test: Halten sich gerade und ungerade die Waage?', s: ev + ' gerade von ' + N, p: pz(zEv) });
  const cnt = {}; nums.forEach(n => cnt[n] = (cnt[n] || 0) + 1);
  const pairs = sum(Object.values(cnt).map(c => c * (c - 1) / 2)), lamP = N * (N - 1) / (2 * NMAX);
  const pRep = Math.min(1, 2 * (pairs <= lamP ? poissonTail(lamP, pairs, false) : poissonTail(lamP, pairs, true)));
  T.push({ n: 'Wiederholte Nummern', d: 'Poisson-Test: Kam dieselbe Nummer mehrfach? Zeigt, ob mit Zuruecklegen gezogen wird.', s: pairs + ' Paare, erwartet ' + nf(lamP, 1), p: pRep });
  const sims = 1200, rnd = mulberry(20261224), distinct = pairs === 0;
  const draw = () => { if (distinct) { const s = new Set(); while (s.size < N) s.add(1 + Math.floor(rnd() * NMAX)); return [...s] } return Array.from({ length: N }, () => 1 + Math.floor(rnd() * NMAX)) };
  const cvObs = gapsCV(nums), minObs = minResidueP(nums);
  let cLo = 0, cHi = 0, mLo = 0;
  for (let i = 0; i < sims; i++) { const a = draw(); const cv = gapsCV(a); if (cv <= cvObs) cLo++; if (cv >= cvObs) cHi++; if (minResidueP(a).p <= minObs.p) mLo++ }
  T.push({ n: 'Abstaende der Nummern', d: 'Simulation: Zu gleichmaessig verteilt (festes Raster) oder zu gehaeuft?', s: 'Variationskoeffizient ' + nf(cvObs, 2) + ' (Zufall ca. 1)', p: Math.min(1, 2 * (Math.min(cLo, cHi) + 1) / (sims + 1)) });
  T.push({ n: 'Rest-Muster (Teiler 2-20)', d: 'Simulation: Verdaechtige Rest-Muster bei Division, wie sie eine einfache Formel erzeugt.', s: 'auffaelligster Teiler: ' + minObs.k, p: (mLo + 1) / (sims + 1) });
  const bins = digitBins(N);
  if (bins.length > 2) { const dsum = nums.map(n => String(n).split('').reduce((a, d) => a + +d, 0)); let chiD = 0; bins.forEach(b => { const o = dsum.filter(s => b.s.includes(s)).length, e = N * b.share; chiD += (o - e) ** 2 / e }); T.push({ n: 'Quersumme', d: 'Chi-Quadrat: Passt die Verteilung der Quersummen zur Gleichverteilung?', s: 'chi2 = ' + nf(chiD, 1), p: chiP(chiD, bins.length - 1) }) }
  if (pub.length >= 6) {
    const rs = spearman(rows.map(r => r.d), nums); T.push({ n: 'Tag gegen Losnummer', d: 'Spearman: Werden die Nummern im Lauf des Dezembers hoeher oder niedriger?', s: 'rho = ' + nf(rs, 3), p: pz(rs * Math.sqrt(N - 1)) });
    const dm = pub.map(d => mean(rows.filter(r => r.d === d).map(r => r.n))), mm = mean(dm); let a1 = 0, a0 = 0; for (let i = 0; i < dm.length; i++) { a0 += (dm[i] - mm) ** 2; if (i < dm.length - 1) a1 += (dm[i] - mm) * (dm[i + 1] - mm) }
    const r1 = a0 ? a1 / a0 : 0; T.push({ n: 'Folgt ein Tag dem anderen?', d: 'Autokorrelation: Beeinflusst der Vortag den naechsten Tag?', s: 'r1 = ' + nf(r1, 2), p: pz((r1 + 1 / pub.length) * Math.sqrt(pub.length)) });
  }
  const val = rows.filter(r => r.eur != null);
  if (val.length >= 30) { const rv = spearman(val.map(r => r.n), val.map(r => r.eur)); T.push({ n: 'Losnummer gegen Wert', d: 'Spearman: Bekommen hohe oder niedrige Nummern wertvollere Preise?', s: 'rho = ' + nf(rv, 3), p: pz(rv * Math.sqrt(val.length - 1)) }) }
  if (pub.length >= 12) {
    const half = Math.floor(pub.length / 2), h1 = pub.slice(0, half), h2 = pub.slice(half);
    const c1 = Array(12).fill(0), c2 = Array(12).fill(0); rows.forEach(r => { const b = Math.min(11, Math.floor((r.n - 1) / 500)); if (h1.includes(r.d)) c1[b]++; else if (h2.includes(r.d)) c2[b]++ });
    const rr = pearson(c1, c2), zr = Math.atanh(Math.max(-0.999, Math.min(0.999, rr))) * Math.sqrt(12 - 3);
    T.push({ n: 'Bleiben heisse Zahlen heiss?', d: 'Korrelation der Nummernkreis-Haeufigkeiten zwischen erster und zweiter Haelfte.', s: 'r = ' + nf(rr, 2), p: pz(zr) });
  }
  const m = T.length, alpha = 0.05 / m;
  T.forEach(t => { t.lvl = t.p < alpha ? 2 : t.p < 0.05 ? 1 : 0 });
  const rep = nums.filter(n => /^(\d)\1{3}$/.test(String(n))).length, repE = N * 5 / NMAX;
  const pal = nums.filter(n => n >= 1000 && String(n)[0] === String(n)[3] && String(n)[1] === String(n)[2]).length, palE = N * 50 / NMAX;
  const out = { T, alpha, N, pairs, lamP, rep, repE, pal, palE, uniq: new Set(nums).size };
  cache.key = key; cache.val = out;
  return out;
}
function strategy(rows, pub, res) {
  const N = rows.length, pubN = pub.length, full = pubN >= DAYS;
  const val = rows.filter(r => r.eur != null), V = sum(val.map(r => r.eur));
  const Ntot = full ? N : N / pubN * DAYS, Vtot = full ? V : V / pubN * DAYS;
  const uniqTot = full ? res.uniq : (res.pairs === 0 ? Ntot : NMAX * (1 - Math.exp(-Ntot / NMAX)));
  const p1 = uniqTot / NMAX, evT = Vtot / NMAX, wins = Ntot / NMAX;
  let price = NaN; try { price = parseFloat(String(ls.get('kalenderpreis') || '').replace(',', '.')) } catch (e) {}
  const hasP = isFinite(price) && price > 0;
  const k50 = Math.ceil(Math.log(0.5) / Math.log(1 - p1)), k90 = Math.ceil(Math.log(0.1) / Math.log(1 - p1));
  const ks = [1, 2, 3, 5, 10, 20], ok = res.T.every(t => t.lvl < 2);
  const top5 = [...val].sort((a, b) => b.eur - a.eur).slice(0, 5), top5s = V ? sum(top5.map(r => r.eur)) / V : 0;
  const sorted = val.map(r => r.eur).sort((a, b) => a - b); const medV = sorted.length ? sorted[sorted.length >> 1] : 0;
  const types = {}; rows.forEach(r => { const k = r.prize.replace(/\s+/g, ' '); types[k] = (types[k] || 0) + 1 });
  const rec = Object.entries(types).filter(e => e[1] >= 2).sort((a, b) => b[1] - a[1]).slice(0, 6);
  let h = '<h4>Was bringt ein Kalender? (' + (full ? 'ganzer Zeitraum' : 'Hochrechnung auf 24 Tage') + ')</h4><div class=kpis>';
  h += '<div class=kpi><b>' + pct(p1, 2) + '</b><span>Chance je Kalender auf mindestens einen Gewinn</span><small>' + nf(uniqTot, 0) + ' von 6.000 Losen gewinnen</small></div>';
  h += '<div class=kpi><b>' + eurF(evT) + '</b><span>Erwarteter Gewinn je Kalender</span><small>Wert aller Preise geteilt durch 6.000</small></div>';
  h += '<div class=kpi><b>' + nf(k50, 0) + '</b><span>Kalender fuer 50 % Chance</span><small>auf mindestens einen Gewinn</small></div>';
  h += '<div class=kpi><b>' + nf(k90, 0) + '</b><span>Kalender fuer 90 % Chance</span><small>auf mindestens einen Gewinn</small></div></div>';
  h += '<p class=note><label>Preis je Kalender in Euro: <input id=sx-price type=text inputmode=decimal value="' + (hasP ? esc(String(price).replace('.', ',')) : '') + '" placeholder="z. B. 5" style="width:5.5em;padding:6px;border-radius:8px;border:1px solid #a2aae066;background:#ffffff0d;color:#e4e3ed"></label> (bleibt nur auf deinem Geraet gespeichert)</p>';
  h += '<div class=tbl><table><thead><tr><th>Kalender</th><th>Chance auf mind. 1 Gewinn</th><th>Erwartete Gewinne</th><th>Erwarteter Wert</th>' + (hasP ? '<th>Kosten</th><th>Saldo (Erwartung)</th>' : '') + '</tr></thead><tbody>';
  h += ks.map(k => '<tr><td>' + k + '</td><td>' + pct(1 - (1 - p1) ** k, 1) + '</td><td>' + nf(k * wins, 2) + '</td><td>' + eurF(k * evT) + '</td>' + (hasP ? '<td>' + eurF(k * price) + '</td><td>' + (k * evT - k * price >= 0 ? '+' : '-') + eurF(Math.abs(k * evT - k * price)) + '</td>' : '') + '</tr>').join('');
  h += '</tbody></table></div><p class=note>Annahme: Jede Losnummer hat dieselbe Chance. Die Rechnung gilt je Kalender mit eigener Nummer.' + (hasP ? ' Ein Kalender lohnt sich rechnerisch ab einem Preis unter ' + eurF(evT) + '.' : '') + '</p>';
  h += '<h4>Fazit und Strategie fuer 2027</h4><ul class=facts>';
  h += '<li><b>Die Zahl der Kalender entscheidet, nicht die Nummer.</b> Die Chance steigt mit jedem weiteren Kalender um etwa ' + pct(p1, 1) + '. ' + (ok ? 'In den Daten wird keine Nummer bevorzugt gezogen.' : 'Ob sich eine Nummer klug waehlen laesst, bleibt offen: Einige Pruefungen sind auffaellig.') + '</li>';
  h += '<li><b>' + (ok ? 'Frueh oder spaet kaufen ist egal.' : 'Frueh oder spaet kaufen: vorsichtig.') + '</b> ' + (ok ? 'Die Nummern decken den ganzen Bereich 1-6000 gleichmaessig ab, ohne Trend im Dezember.' : 'Ein Vorteil durch den Kaufzeitpunkt laesst sich aus einem Jahr nicht belegen.') + '</li>';
  h += '<li><b>Heisse Nummernkreise helfen nach den Daten nicht.</b> Wer 2026 oft gezogen wurde, wird 2027 nicht wahrscheinlicher.</li>';
  h += '<li><b>Der Wert steckt in wenigen Preisen.</b> Die fuenf teuersten Gewinne machen ' + pct(top5s, 0) + ' des Gesamtwerts aus, der mittlere Preis liegt bei ' + eurF(medV) + '.</li>';
  h += '<li><b>Gewinne unbedingt einloesen.</b> Originalkalender noetig, Frist laut Lions bis 31.01. des Folgejahres.</li>';
  h += '<li><b>Vorhersagbar ist die Struktur, nicht die Nummer.</b> Fuer 2027 sind etwa ' + nf(Ntot / DAYS, 1) + ' Preise pro Tag und ' + eurF(Vtot / DAYS) + ' Tageswert realistisch.' + (rec.length ? ' Haeufige Preise: ' + rec.map(e => esc(e[0]) + ' (' + e[1] + 'x)').join('; ') + '.' : '') + '</li></ul>';
  return h;
}
function build() {
  const c = collect(), rows = c.rows, pub = c.pub, N = rows.length;
  let h = '<section id=sx-j class=sc><h3>Fazit und Strategie</h3>';
  if (N < 30) return h + '<p class=note>Fuer eine aussagekraeftige Analyse braucht es mehr Gewinnzahlen (mindestens etwa 30).</p></section>';
  const res = runTests(rows, pub), T = res.T, bad = T.filter(t => t.lvl === 2), warn = T.filter(t => t.lvl === 1);
  const col = ['#8fd9b6', '#ffda8b', '#ff9a8a'], lab = ['unauffaellig', 'leicht auffaellig', 'auffaellig'];
  h += '<p class=note>Datenstand: ' + N + ' Gewinne an ' + pub.length + ' von ' + DAYS + ' Tagen.</p>';
  h += '<div class=kpis><div class=kpi><b>' + (bad.length ? bad.length + ' Hinweis' + (bad.length > 1 ? 'e' : '') : 'keine') + '</b><span>Hinweise auf Formel oder System</span><small>' + T.length + ' Pruefungen, Schwelle p &lt; ' + pf(res.alpha) + '</small></div>';
  h += '<div class=kpi><b>' + warn.length + '</b><span>leichte Auffaelligkeiten</span><small>' + nf(T.length * 0.05, 1) + ' waeren allein durch Zufall zu erwarten</small></div>';
  h += '<div class=kpi><b>' + (res.pairs ? res.pairs : 'keine') + '</b><span>doppelt gezogene Nummern</span><small>bei Zuruecklegen erwartet: ' + nf(res.lamP, 1) + '</small></div></div>';
  h += '<p class=note><b>' + (bad.length ? 'Auffaellig: ' + bad.map(t => esc(t.n)).join(', ') + '. Vorsichtig zu deuten.' : 'Kein Test liefert einen belastbaren Hinweis auf eine Formel, ein Raster oder eine bevorzugte Zahlengruppe.') + '</b></p>';
  h += '<div class=tbl><table><thead><tr><th>Pruefung</th><th>Ergebnis</th><th>p-Wert</th><th>Urteil</th></tr></thead><tbody>';
  h += T.map(t => '<tr><td>' + esc(t.n) + '<br><small style="color:#a8acd0">' + esc(t.d) + '</small></td><td>' + esc(t.s) + '</td><td>' + pf(t.p) + '</td><td style="white-space:nowrap"><span style="color:' + col[t.lvl] + '">&#9679;</span> ' + lab[t.lvl] + '</td></tr>').join('');
  h += '</tbody></table></div>';
  h += '<p class=note>Der p-Wert sagt, wie wahrscheinlich ein so ungewoehnliches Ergebnis bei reinem Zufall waere. Erst unter ' + pf(res.alpha) + ' zaehlt es als echter Hinweis (Korrektur fuer ' + T.length + ' Pruefungen).</p>';
  h += '<h4>Kann man die Ziehung zurueckrechnen?</h4><p class=note>Nein, mit diesen Daten nicht. Die Pruefungen suchen Spuren einer einfachen Formel (feste Abstaende, Rest-Muster, Trends, Zusammenhang mit Preis oder Tag). Ein guter Zufallsgenerator laesst sich aus rund ' + N + ' Zahlen nicht rekonstruieren. Das Ergebnis ist ein Beleg fuer Fairness, kein Beweis.</p>';
  h += '<div class=kpis><div class=kpi><b>' + res.rep + '</b><span>Schnapszahlen</span><small>erwartet ca. ' + nf(res.repE, 1) + '</small></div><div class=kpi><b>' + res.pal + '</b><span>Spiegelzahlen (z. B. 2442)</span><small>erwartet ca. ' + nf(res.palE, 1) + '</small></div></div>';
  h += strategy(rows, pub, res);
  h += '<p class=note>Diese Auswertung ist eine Statistik zur Unterhaltung und kein Anlagetipp. Gespielt wird fuer den guten Zweck der Lions.</p></section>';
  return h;
}
function inject() {
  const body = document.getElementById('stats-body');
  if (!body || body.querySelector('#sx-j')) return;
  const anchor = body.querySelector('#sx-g');
  if (!anchor) return;
  const tpl = document.createElement('div');
  tpl.innerHTML = build();
  anchor.before(tpl.firstElementChild);
  const nav = body.querySelector('.jump'), b = nav && nav.querySelector('[data-jump="sx-g"]');
  if (b && !nav.querySelector('[data-jump="sx-j"]')) { const nb = document.createElement('button'); nb.type = 'button'; nb.dataset.jump = 'sx-j'; nb.textContent = 'Fazit 2027'; b.before(nb) }
}
function start() {
  const body = document.getElementById('stats-body');
  if (!body) return;
  new MutationObserver(() => inject()).observe(body, { childList: true });
  body.addEventListener('change', e => {
    if (!e.target || e.target.id !== 'sx-price') return;
    try { ls.set('kalenderpreis', e.target.value.trim()) } catch (x) {}
    const old = body.querySelector('#sx-j'); if (!old) return;
    const tpl = document.createElement('div'); tpl.innerHTML = build(); old.replaceWith(tpl.firstElementChild);
  });
  inject();
}
if (typeof document !== 'undefined' && document.getElementById) start();
if (typeof window !== 'undefined') window.__fazitHtml = build;
})();
