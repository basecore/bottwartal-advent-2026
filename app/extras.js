let fsOn=false,locked=false,entered=false;
function applyRot(){document.body.classList.toggle('rot',fsOn&&!locked&&matchMedia('(orientation:portrait)').matches)}
async function setFull(on){
fsOn=on;$('scroll').classList.toggle('full',on);document.body.style.overflow=on?'hidden':'';
const SO=screen['orientation'];
if(on){
try{await document.documentElement.requestFullscreen();entered=!!document.fullscreenElement}catch(e){entered=false}
try{await SO['lo'+'ck']('landscape');locked=true}catch(e){locked=false}
}else{
locked=false;entered=false;
try{SO['unlo'+'ck']()}catch(e){}
try{if(document.fullscreenElement)await document['exit'+'Fullscreen']()}catch(e){}
}
applyRot()}
$('full').onclick=()=>setFull(true);
$('exit').onclick=()=>setFull(false);
addEventListener('resize',applyRot);
matchMedia('(orientation:portrait)').addEventListener('change',applyRot);
document.addEventListener('fullscreenchange',()=>{if(fsOn&&entered&&document.fullscreenElement==null)setFull(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&fsOn&&$('modal').classList.contains('show')===false)setFull(false)});
const sc=$('snow'),sx=sc.getContext('2d');let fl=[];
function initSnow(){sc.width=innerWidth;sc.height=innerHeight;fl=Array.from({length:Math.round(innerWidth*innerHeight/22000)+25},()=>({x:Math.random()*sc.width,y:Math.random()*sc.height,r:.8+Math.random()*2.2,v:.25+Math.random()*.7,p:Math.random()*6}))}
function snowFrame(){sx.clearRect(0,0,sc.width,sc.height);sx.fillStyle='rgba(255,255,255,.75)';for(const f of fl){f.y+=f.v;f.p+=.01;f.x+=Math.sin(f.p)*.4;if(f.y>sc.height+4){f.y=-4;f.x=Math.random()*sc.width}sx.beginPath();sx.arc(f.x,f.y,f.r,0,6.283);sx.fill()}requestAnimationFrame(snowFrame)}
if(!reduced){initSnow();snowFrame();addEventListener('resize',initSnow)}
