const SEMI={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const SONGS=[{u:.17,n:'G4:3 A4:1 G4:2 E4:6 G4:3 A4:1 G4:2 E4:6 D5:3 D5:3 B4:6 C5:3 C5:3 G4:6 A4:3 A4:3 C5:2 B4:2 A4:2 G4:3 A4:1 G4:2 E4:6 A4:3 A4:3 C5:2 B4:2 A4:2 G4:3 A4:1 G4:2 E4:6 D5:3 D5:3 F5:2 D5:2 B4:2 C5:6 E5:6 C5:3 G4:3 E4:2 G4:2 F4:1 D4:1 C4:12'},{u:.3,n:'E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:.5 E4:4 F4:1 F4:1 F4:1.5 F4:.5 F4:1 E4:1 E4:1 E4:.5 E4:.5 E4:1 D4:1 D4:1 E4:1 D4:2 G4:2'},{u:.42,n:'D4:1 G4:1 G4:.5 A4:.5 G4:.5 F#4:.5 E4:1 E4:1 E4:1 A4:1 A4:.5 B4:.5 A4:.5 G4:.5 F#4:1 D4:1 D4:1 B4:1 B4:.5 C5:.5 B4:.5 A4:.5 G4:1 E4:1 D4:.5 D4:.5 E4:1 A4:1 F#4:1 G4:3'}];
let ac,master,songIdx=0,songEnd=0,musicOn=ls.get('sound')!=='0';
function note(f,t,d){const L=Math.max(d*1.6,.6);for(const[m,g]of[[1,1],[2,.3],[3,.1]]){const o=ac.createOscillator(),e=ac.createGain();o.type='sine';o.frequency.value=f*m;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g*.5,t+.01);e.gain.exponentialRampToValueAtTime(.0001,t+L);o.connect(e);e.connect(master);o.start(t);o.stop(t+L+.05)}}
function playSong(){const s=SONGS[songIdx++%SONGS.length];let t=ac.currentTime+.3;for(const k of s.n.split(' ')){const m=/^([A-G])([#b]?)([0-9]):([0-9.]+)$/.exec(k);if(!m)continue;const d=+m[4]*s.u;note(261.63*2**((SEMI[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)+12*(m[3]-4))/12),t,d);t+=d}songEnd=t+1.5}
function startMusic(){if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=.08;master.connect(ac.destination);playSong();setInterval(()=>{if(ac.state==='running'&&ac.currentTime>songEnd-.2)playSong()},400)}else ac.resume()}
const ICON=on=>String.fromCodePoint(on?0x1F50A:0x1F507);
function setSound(on){musicOn=on;ls.set('sound',on?'1':'0');$('snd').textContent=ICON(on);$('snd').setAttribute('aria-label',on?'Musik ausschalten':'Musik einschalten');if(on)startMusic();else if(ac)ac.suspend()}
$('snd').onclick=()=>setSound(!musicOn);
$('snd').textContent=ICON(musicOn);
document.addEventListener('pointerdown',()=>{if(musicOn&&!ac)startMusic()},{once:true});
document.addEventListener('visibilitychange',()=>{if(!ac||!musicOn)return;document.hidden?ac.suspend():ac.resume()});
