$('full').onclick=()=>setFull(true);
$('exit').onclick=()=>setFull(false);
addEventListener('resize',applyRot);
matchMedia('(orientation:portrait)').addEventListener('change',applyRot);
