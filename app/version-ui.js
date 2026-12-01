(function(){const f=document.querySelector('footer');const p=el('p',null,'ver');p.style.marginTop='8px';f.append(p);const btn=el('button','Neue Version laden');btn.style.display='none';btn.onclick=()=>location.reload();f.append(btn);
const cur=typeof APP_VERSION==='undefined'?null:APP_VERSION;
function txt(x){p.textContent='Version '+(cur?cur.sha:'unbekannt')+(cur?' · gebaut '+fmt(cur.built):'')+(x?' · '+x:'')}
txt('prüfe …');
async function chk(){try{const r=await fetch('./version.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw Error(r.status);const j=await r.json();if(!cur){txt('');return}if(j.sha===cur.sha){txt('✓ aktuell');btn.style.display='none'}else{txt('⚠ neuere Version '+j.sha+' verfügbar');btn.style.display=''}}catch(e){txt('Prüfung nicht möglich')}}
chk();document.addEventListener('visibilitychange',()=>{if(!document.hidden)chk()})})();
