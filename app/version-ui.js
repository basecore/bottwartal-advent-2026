(function(){
const f=document.querySelector('footer');if(!f)return;
const p=el('p',null,'ver');p.style.marginTop='8px';f.append(p);
const btn=el('button','Neue Version laden');btn.style.display='none';
btn.onclick=async()=>{btn.disabled=true;btn.textContent='Lade neu …';try{if(window.caches){const ks=await caches.keys();await Promise.all(ks.map(k=>caches.delete(k)))}if(navigator.serviceWorker){const rs=await navigator.serviceWorker.getRegistrations();await Promise.all(rs.map(r=>r.update()))}}catch(e){}
const u=new URL(location.href);u.searchParams.set('v',Date.now());location.replace(u.toString())};
f.append(btn);
const cur=typeof APP_VERSION==='undefined'?null:APP_VERSION;
function txt(x){if(x==='clean'){p.style.display='none';return}p.style.display='';p.textContent='Version '+(cur?cur.sha:'unbekannt')+(cur&&cur.built?' · gebaut '+fmt(cur.built):'')+(x?' · '+x:'')}
txt('prüfe …');
async function fresh(){try{const r=await fetch('./version.js?t='+Date.now(),{cache:'no-store'});if(!r.ok)return null;const t=await r.text();const m=t.match(/sha\s*:\s*['"]([0-9a-f]+)['"]/i);return m?m[1]:null}catch(e){return null}}
async function chk(){
  try{
    const r=await fetch('./version.json?t='+Date.now(),{cache:'no-store'});
    if(!r.ok)throw Error(r.status);
    const j=await r.json();
    if(!cur){txt('');return}
    let mine=cur.sha;
    if(j.sha!==mine){const fs=await fresh();if(fs)mine=fs}
    if(j.sha===mine){txt('✓ aktuell');btn.style.display='none';btn.disabled=false;btn.textContent='Neue Version laden'}
    else{txt('⚠ neuere Version '+j.sha+' verfügbar');btn.style.display='';btn.disabled=false;btn.textContent='Neue Version laden'}
  }catch(e){txt('Prüfung nicht möglich')}
}
chk();
document.addEventListener('visibilitychange',()=>{if(!document.hidden)chk()});
window.addEventListener('online',()=>chk());
})();
