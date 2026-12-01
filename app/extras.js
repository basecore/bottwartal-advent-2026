async function setFull(on){
fsOn=on;
try{await document.documentElement.requestFullscreen();entered=!!document.fullscreenElement}catch(e){entered=false}
}
