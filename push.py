import json, os, sys
from datetime import datetime
from urllib.request import Request, urlopen
from zoneinfo import ZoneInfo
from pywebpush import webpush, WebPushException

WORKER = os.environ.get('PUSH_WORKER_URL', '').rstrip('/')
ADMIN = os.environ.get('PUSH_ADMIN_TOKEN', '')
PRIV = os.environ.get('VAPID_PRIVATE_KEY', '')
SITE = 'https://basecore.github.io/bottwartal-advent-2026'
UA = {'User-Agent': 'bottwartal-advent-push/1.0'}

if not (WORKER and ADMIN and PRIV):
    print('Push ist noch nicht eingerichtet (PUSH_WORKER_URL, PUSH_ADMIN_TOKEN, VAPID_PRIVATE_KEY).')
    sys.exit(0)

def call(path, data=None):
    headers = {**UA, 'Authorization': 'Bearer ' + ADMIN}
    body = None
    if data is not None:
        body = json.dumps(data).encode()
        headers['Content-Type'] = 'application/json'
    with urlopen(Request(WORKER + path, data=body, headers=headers), timeout=20) as r:
        return json.loads(r.read())

today = datetime.now(ZoneInfo('Europe/Berlin')).date().isoformat()
if not '2026-12-01' <= today <= '2026-12-24':
    print('Außerhalb des Ziehungszeitraums.')
    sys.exit(0)

with urlopen(Request(SITE + '/results.json', headers=UA), timeout=20) as r:
    results = json.loads(r.read())
rows = results.get('days', {}).get(today, [])
if results.get('state') != 'ok' or not rows:
    print('Heutige Gewinnzahlen noch nicht verlässlich verfügbar.')
    sys.exit(0)

sent = skipped = removed = 0
for s in call('/export'):
    if s.get('last') == today:
        continue
    names = {l['n']: l.get('name', '') for l in s['lose']}
    wins = [r for r in rows if r['n'] in names]
    if wins:
        lines = [f"{r['n']:04d}" + (f" ({names[r['n']]})" if names[r['n']] else '') + f": {r['prize']}" for r in wins]
        payload = {'title': '🎉 Gewinn beim Bottwartaler Advent!', 'body': '; '.join(lines)}
    elif s.get('when') == 'daily':
        payload = {'title': 'Bottwartaler Advent', 'body': 'Heute leider kein Gewinn für deine ausgewählten Lose.'}
    else:
        call('/sent', {'id': s['id'], 'day': today})
        skipped += 1
        continue
    payload['tag'] = 'advent-' + today
    try:
        webpush(subscription_info=s['subscription'], data=json.dumps(payload), vapid_private_key=PRIV, vapid_claims={'sub': SITE})
        call('/sent', {'id': s['id'], 'day': today})
        sent += 1
    except WebPushException as e:
        code = getattr(e.response, 'status_code', None)
        print('Push fehlgeschlagen:', code)
        if code in (404, 410):
            call('/remove', {'id': s['id']})
            removed += 1
print(f'Gesendet: {sent}, ohne Gewinn übersprungen: {skipped}, abgelaufen entfernt: {removed}')
