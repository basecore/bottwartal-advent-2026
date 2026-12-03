(() => {
  const supported = 'Notification' in window && 'serviceWorker' in navigator && 'caches' in window;
  const css = document.createElement('style');
  css.textContent = '.pushbox label{display:flex;align-items:center;gap:12px;margin:10px 0}.pushbox input[type=checkbox]{flex:none;width:24px;height:24px;min-width:24px;margin:0;padding:0;accent-color:#ffda8b}.pushbox select,.pushbox button{font-size:1rem;padding:10px 14px;margin:6px 6px 0 0}.pushbox .pstat{margin-top:10px}';
  document.head.append(css);
  const box = el('section', null, 'pushbox');
  $('todaybox').after(box);
  const saved = (() => { try { return JSON.parse(ls.get('notify') || 'null'); } catch { return null; } })();
  const state = { when: saved?.when || 'win', periodic: false };
  let on = !!saved?.on, sig = '';
  const own = Number(ls.get('own-ticket'));
  const sel = new Set(saved?.lose?.length ? saved.lose : (tickets.some(t => t.n === own) ? [own] : tickets.map(t => t.n)));
  if (saved && !saved.s42 && tickets.some(t => t.n === 4242)) sel.add(4242);
  const persist = () => ls.set('notify', JSON.stringify({ on, lose: [...sel], when: state.when, s42: true }));
  const active = () => on && supported && Notification.permission === 'granted';
  const show = async (title, opts) => { const reg = await navigator.serviceWorker.ready; await reg.showNotification(title, opts); };
  const cfgNow = () => ({ lose: tickets.filter(t => sel.has(t.n)).map(t => ({ n: t.n, name: t.name })), when: state.when });
  async function store(cfg) {
    const c = await caches.open('bottwartal-notify');
    if (cfg) await c.put('./__settings', new Response(JSON.stringify(cfg), { headers: { 'content-type': 'application/json' } }));
    else await c.delete('./__settings');
  }
  async function periodicTags() {
    try { const reg = await navigator.serviceWorker.ready; return 'periodicSync' in reg ? await reg.periodicSync.getTags() : null; } catch { return null; }
  }
  async function registerPeriodic() {
    try {
      const reg = await navigator.serviceWorker.ready;
      if (!('periodicSync' in reg)) return false;
      await reg.periodicSync.register('advent-evening', { minInterval: 12 * 3600 * 1000 });
      return true;
    } catch { return false; }
  }
  async function activate() {
    const cfg = cfgNow();
    if (!cfg.lose.length) throw Error('Bitte mindestens ein Los auswählen');
    await store(cfg);
    state.periodic = await registerPeriodic();
    on = true;
    persist();
    await adventEvening(show);
  }
  async function deactivate() {
    await store(null);
    try { const reg = await navigator.serviceWorker.ready; if ('periodicSync' in reg) await reg.periodicSync.unregister('advent-evening'); } catch {}
    on = false; state.periodic = false;
    persist();
  }
  function say(t) { const s = $('notify-status'); if (s) s.textContent = t; }
  function summary() {
    const names = tickets.filter(t => sel.has(t.n)).map(t => pad(t.n)).join(', ');
    return '✓ Aktiv für Los ' + names + '. Meldungen gibt es frühestens ab 18 Uhr. ' + (state.periodic
      ? 'Der Browser prüft im Hintergrund, ungefähr alle 12–24 Stunden; der Zeitpunkt ist nicht garantiert. Wenn du die App am Abend öffnest, wird sofort geprüft.'
      : 'Die Prüfung läuft, wenn du die App ab 18 Uhr öffnest.');
  }
  function draw() {
    sig = tickets.map(t => t.n + t.name).join('|');
    const k = [el('h2', 'Abend-Benachrichtigung (optional)')];
    k.push(el('p', 'Ab 18 Uhr melden, ob ein Los gewonnen hat – ohne dass du das Türchen öffnen musst. Standardmäßig ist das aus. Die Prüfung läuft auf deinem Gerät. Auf Android (installierte App) versucht der Browser sie im Hintergrund, ohne Garantie für die Uhrzeit. Auf dem iPhone kommt die Meldung nur, wenn du die App am Abend öffnest.'));
    if (!supported) {
      k.push(el('p', 'Dieses Gerät oder dieser Browser unterstützt hier keine Benachrichtigungen. Auf dem iPhone (iOS 16.4 oder neuer) zuerst die App über „Teilen → Zum Home-Bildschirm“ installieren und von dort öffnen.'));
      box.replaceChildren(...k);
      return;
    }
    for (const t of tickets) {
      const l = el('label'), c = el('input');
      c.type = 'checkbox'; c.checked = sel.has(t.n);
      c.onchange = () => { c.checked ? sel.add(t.n) : sel.delete(t.n); };
      l.append(c, el('span', pad(t.n) + (t.name ? ' · ' + t.name : '')));
      k.push(l);
    }
    const s = el('select');
    for (const [v, tx] of [['win', 'Nur bei Gewinn'], ['daily', 'Jeden Abend (auch ohne Gewinn)']]) {
      const o = el('option', tx); o.value = v; o.selected = state.when === v; s.append(o);
    }
    s.onchange = () => { state.when = s.value; };
    s.setAttribute('aria-label', 'Wann benachrichtigen');
    k.push(s);
    const row = el('p');
    const main = el('button', active() ? '💾 Änderungen speichern' : '🔔 Benachrichtigung aktivieren');
    main.type = 'button';
    main.onclick = async () => {
      try {
        say('Einen Moment …');
        if (Notification.permission !== 'granted') {
          const perm = await Notification.requestPermission();
          if (perm !== 'granted') { say('Ohne Erlaubnis geht es nicht. Falls blockiert: in den Browser- oder Systemeinstellungen für diese Seite erlauben.'); return; }
        }
        await activate();
        draw(); say(summary());
      } catch (e) { say('Das hat nicht geklappt: ' + e.message); }
    };
    row.append(main);
    if (active()) {
      const off = el('button', 'Ausschalten'); off.type = 'button';
      off.onclick = async () => { try { await deactivate(); draw(); say('Benachrichtigungen sind ausgeschaltet.'); } catch (e) { say('Das hat nicht geklappt: ' + e.message); } };
      const test = el('button', 'Test'); test.type = 'button';
      test.onclick = async () => { try { await show('Test: Bottwartaler Advent', { body: 'So sieht deine Abend-Mitteilung aus.', icon: 'icon-192.png' }); } catch (e) { say('Test nicht möglich: ' + e.message); } };
      row.append(off, test);
    }
    k.push(row);
    const st = el('p', Notification.permission === 'denied' ? 'Benachrichtigungen sind in den Einstellungen blockiert.' : (active() ? summary() : ''), 'pstat');
    st.id = 'notify-status'; st.setAttribute('role', 'status');
    k.push(st);
    box.replaceChildren(...k);
  }
  const baseRender = render;
  render = function () {
    baseRender();
    if (tickets.map(t => t.n + t.name).join('|') !== sig) { draw(); if (active()) store(cfgNow()).catch(() => {}); }
  };
  draw();
  if (active()) {
    persist();
    store(cfgNow()).catch(() => {});
    periodicTags().then(tags => { state.periodic = !!tags && tags.includes('advent-evening'); draw(); });
    adventEvening(show);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && active()) adventEvening(show); });
  setInterval(() => { if (!document.hidden && active()) adventEvening(show); }, 300000);
})();
