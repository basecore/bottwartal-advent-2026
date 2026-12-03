(() => {
  const groups = {4231:'Charlotte, Lisa und Sebi',4233:'Hannes',4238:'Friedel und Willi',4242:'Familie Luiz'};
  let changed = false;
  if (!ls.get('seed-4242')) {
    if (!tickets.some(t => t.n === 4242)) tickets.push({ n: 4242, name: groups[4242] });
    ls.set('seed-4242', '1');
    changed = true;
  }
  for (const t of tickets) {
    if (t.name === 'Familie Louiz') { t.name = groups[4242]; changed = true; }
    if (!t.name && groups[t.n]) { t.name = groups[t.n]; changed = true; }
  }
  if (changed) saveT();
  const style = document.createElement('style');
  style.textContent = '.card.own-ticket{border:2px solid #ffda8b;box-shadow:0 0 0 2px #ffda8b66,0 0 18px 4px #ffda8bcc;animation:ownglow 2.4s ease-in-out infinite alternate}@keyframes ownglow{from{box-shadow:0 0 0 2px #ffda8b44,0 0 8px 2px #ffda8b88}to{box-shadow:0 0 0 2px #ffda8b88,0 0 22px 6px #ffda8bee}}@media (prefers-reduced-motion:reduce){.card.own-ticket{animation:none}}';
  document.head.append(style);
  const own = () => tickets.find(t => t.n === Number(ls.get('own-ticket')));
  const groupLabel = t => pad(t.n) + ((groups[t.n] || t.name) ? ' · ' + (groups[t.n] || t.name) : '');
  const noWinText = selected => {
    const total = tickets.length, others = total - (selected ? 1 : 0);
    if (selected) return others === 0 ? 'Heute leider kein Gewinn für dein Los.' : 'Heute leider kein Gewinn – weder für dein Los noch für ' + (others === 1 ? 'das andere eingetragene Los.' : 'die anderen ' + others + ' eingetragenen Lose.');
    return 'Heute leider kein Gewinn für ' + (total === 1 ? 'das eingetragene Los.' : 'die ' + total + ' eingetragenen Lose.');
  };
  const baseRender = render;
  render = function () {
    baseRender();
    const selected = own(), cards = $('cards');
    let hint = $('own-ticket-hint');
    if (!hint) { hint = el('p'); hint.id = 'own-ticket-hint'; cards.before(hint); }
    hint.textContent = selected ? 'Dein Los: ' + groupLabel(selected) + '. Zum Wechseln ein anderes Los antippen.' : 'Welches Los gehört dir? Tippe auf deine Losnummer oder Gruppe.';
    tickets.forEach((t, i) => {
      const card = cards.children[i];
      const heading = card?.querySelector('h3');
      if (!heading) return;
      const active = selected?.n === t.n;
      card.classList.toggle('own-ticket', active);
      const button = el('button', groupLabel(t));
      button.type = 'button';
      button.id = 'choose-ticket-' + t.n;
      button.setAttribute('aria-pressed', String(active));
      if (active) button.append(el('small', ' · Dein Los'));
      button.onclick = () => { ls.set('own-ticket', String(t.n)); render(); $(button.id)?.focus(); };
      heading.replaceChildren(button);
    });
    const banner = $('banner');
    if (selected && opened.has(Number(iso().slice(-2))) && banner.classList.contains('win')) {
      const winning = tickets.filter(t => (data?.days?.[iso()] || []).some(r => r.n === t.n));
      if (winning.length) banner.textContent = (winning.some(t => t.n === selected.n) ? 'Dein Los hat heute gewonnen: ' : 'Heute hat ein anderes Familienlos gewonnen: ') + winning.map(groupLabel).join('; ');
    } else if (banner.classList.contains('no')) {
      banner.textContent = noWinText(selected);
    }
  };
  const baseFill = fillModal;
  fillModal = function () {
    baseFill();
    const title = document.querySelector('#sheet .big');
    if (!title || !opened.has(modalDay)) return;
    const selected = own();
    if (title.classList.contains('win')) {
      if (!selected) title.textContent = 'Ein Familienlos hat gewonnen!';
      else title.textContent = wins(modalDay).some(r => r.n === selected.n) ? 'Dein Los hat gewonnen!' : 'Ein anderes Familienlos hat gewonnen!';
    } else if (title.classList.contains('no')) title.textContent = 'Keines der eingetragenen Lose hat gewonnen.';
  };
  render();
})();
