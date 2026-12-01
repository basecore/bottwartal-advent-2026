import json, re
from datetime import datetime
from pathlib import Path
from urllib.request import Request, urlopen
from zoneinfo import ZoneInfo
from bs4 import BeautifulSoup
from PIL import Image, ImageDraw

SOURCE='https://bottwartal.lions.de/gewinnzahlen'
DEPLOYED='https://basecore.github.io/bottwartal-advent-2026/results.json'

def fetch(url):
    req=Request(url,headers={'User-Agent':'Bottwartal-Advent-Gewinncheck/1.0','Cache-Control':'no-cache'})
    with urlopen(req,timeout=18) as res:
        return res.read(4_000_000)

def parse(html,today):
    soup=BeautifulSoup(html,'html.parser')
    days={}
    recognized=False
    for table in soup.find_all('table'):
        rows=[[c.get_text(' ',strip=True) for c in tr.find_all(['td','th'],recursive=False)] for tr in table.find_all('tr') if tr.find_parent('table') is table]
        if not any(len(r)>=3 and 'datum' in r[0].lower() and 'gewinn' in r[1].lower() and 'preis' in r[2].lower() for r in rows):
            continue
        recognized=True
        last=None
        for r in rows:
            if len(r)==4 and re.fullmatch(r'\d{1,2}\.\d{1,2}\.20\d{2}',r[0]):
                last=datetime.strptime(r[0],'%d.%m.%Y').date().isoformat()
            elif len(r)==4 and r[0]:
                last=None
            if not last or not last.startswith('2026-12-') or last>'2026-12-24' or last>today:
                continue
            if len(r)!=4 or not re.fullmatch(r'\d{1,4}',r[1]) or not 1<=int(r[1])<=6000 or not r[2]:
                raise ValueError(f'Ungültige Gewinnzeile für {last}')
            n=int(r[1])
            items=days.setdefault(last,{})
            row={'n':n,'prize':r[2],'value':r[3]}
            if n in items and items[n]!=row:
                raise ValueError(f'Widersprüchliche Gewinnzeilen für {last}')
            items[n]=row
    if not recognized:
        raise ValueError('Keine bekannte Gewinnzahlentabelle gefunden')
    return {d:sorted(rows.values(),key=lambda x:x['n']) for d,rows in sorted(days.items())}

def icons():
    for size in (192,512):
        im=Image.new('RGB',(size,size),'#102332')
        d=ImageDraw.Draw(im)
        def pts(coords): return [(round(x*size/100),round(y*size/100)) for x,y in coords]
        d.ellipse(pts([(16,16),(84,84)]),fill='#244757')
        d.polygon(pts([(50,25),(67,52),(60,52),(73,68),(27,68),(40,52),(33,52)]),fill='#ffda8b')
        d.rectangle(pts([(47,66),(53,76)]),fill='#ffda8b')
        im.save(f'app/icon-{size}.png')

if __name__=='__main__':
    now=datetime.now(ZoneInfo('Europe/Berlin'))
    old={}
    try:
        prior=json.loads(fetch(DEPLOYED))
        if prior.get('year')==2026 and isinstance(prior.get('days'),dict): old=prior
    except Exception as e:
        print('Kein vorheriger Stand:',e)
    try:
        days=parse(fetch(SOURCE),now.date().isoformat())
        if not set(old.get('days',{})).issubset(days):
            raise ValueError('Bereits veröffentlichte Tage fehlen in der Quelle')
        state='ok'
        changed=now.isoformat() if days!=old.get('days',{}) else old.get('changed')
    except Exception as e:
        print('Quellenprüfung fehlgeschlagen:',e)
        days=old.get('days',{}); changed=old.get('changed'); state='error'
    Path('app/results.json').write_text(json.dumps(dict(year=2026,checked=now.isoformat(),changed=changed,days=days,state=state),ensure_ascii=False),encoding='utf-8')
    icons()
