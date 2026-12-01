let fsOn=false,locked=false,entered=false;
function applyRot(){document.body.classList.toggle('rot',fsOn&&!locked&&matchMedia('(orientation:portrait)').matches)}
