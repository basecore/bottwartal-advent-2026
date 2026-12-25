(function(){
const f=document.querySelector('footer');if(!f)return;
const p=el('p',null,'ver');p.style.marginTop='8px';f.append(p);
const btn=el('button','Neue Version laden');btn.style.display='none';
btn.onclick=async()=>{btn.disabled=true;btn.textContent='Lade neu …';try{localStorage.setItem('ver-reload-at',String(Date.now()))}catch(e){}
try{if(window.caches){const ks=await caches.keys();await Promise.all(ks.map(k=>caches.delete(k)))}if(navigator.serviceWorker){const rs=await navigator.serviceWorker.getRegistrations();await Promise.all(rs.map(r=>r.update()))}}catch(e){}
const u=new URL(location.href);u.searchParams.set('v',Date.now());location.replace(u.toString())};
f.append(btn);
const cur=typeof APP_VERSION==='undefined'?null:APP_VERSION;
let timer=null;
function txt(x){if(x==='clean'){p.style.display='none';return}p.style.display='';p.textContent='Version '+(cur?cur.sha:'unbekannt')+(cur&&cur.built?' · gebaut '+fmt(cur.built):'')+(x?' · '+x:'')}
txt('prüfe …');
async function fresh(){try{const r=await fetch('./version.js?t='+Date.now(),{cache:'no-store'});if(!r.ok)return null;const t=await r.text();const m=t.match(/sha\s*:\s*['"]([0-9a-f]+)['"]/i);return m?m[1]:null}catch(e){return null}}
function ago(ms){const m=Math.round(ms/60000);return m<1?'gerade eben':(m===1?'vor 1 Minute':'vor '+m+' Minuten')}
async function chk(){
  try{
    const r=await fetch('./version.json?t='+Date.now(),{cache:'no-store'});
    if(!r.ok)throw Error(r.status);
    const j=await r.json();
    if(!cur){txt('');return}
    let mine=cur.sha;
    if(j.sha!==mine){const fs=await fresh();if(fs)mine=fs}
    if(j.sha===mine){
      txt('✓ aktuell');btn.style.display='none';btn.disabled=false;btn.textContent='Neue Version laden';
      if(timer){clearInterval(timer);timer=null}
      try{localStorage.removeItem('ver-reload-at')}catch(e){}
      return
    }
    let rel=0;try{rel=+localStorage.getItem('ver-reload-at')||0}catch(e){}
    const wait=rel&&Date.now()-rel<15*60000;
    if(wait){
      const left=Math.max(1,Math.ceil((15*60000-(Date.now()-rel))/60000));
      txt('neuere Version '+j.sha+' wird noch ausgeliefert (geladen '+ago(Date.now()-rel)+', GitHub Pages braucht meist bis 10 Minuten)');
      btn.style.display='none';
      if(!timer)timer=setInterval(chk,60000);
    }else{
      txt('⚠ neuere Version '+j.sha+' verfügbar');
      btn.style.display='';btn.disabled=false;btn.textContent='Neue Version laden';
      if(!timer)timer=setInterval(chk,60000);
    }
  }catch(e){txt('Prüfung nicht möglich')}
}
chk();
document.addEventListener('visibilitychange',()=>{if(!document.hidden)chk()});
window.addEventListener('online',()=>chk());
})();
