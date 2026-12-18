// 책마을 sound: generated background music and effects, no audio files.
// Music changes with the place (village, a book's room, a sentence world); effects follow clicks,
// dialogs, footsteps and arrivals. The button cycles 소리 → 효과음만 → 소리 끔, kept in localStorage.
import {Volume2,Volume1,VolumeX,createElement} from 'lucide'

const KEY='grove-sound',MODES=['all','sfx','off']
let mode=MODES.includes(localStorage[KEY])?localStorage[KEY]:'all'
let gestured=false,an=null,ac=null,master,musicBus,sfxBus,verb,started=false,scene='village',nextT=0,step=0,timer=0,crackle=null,lastStep=0,walked=0

const mf=m=>440*Math.pow(2,(m-69)/12)
const SCENES={
 // root midi + chord intervals per bar, melody scale (pentatonic) and its base
 village:{bpm:76,chords:[[48,[0,4,7,11]],[45,[0,3,7,10]],[41,[0,4,7,11]],[43,[0,4,7,9]]],base:72,scale:[0,2,4,7,9],mel:.36,pad:.05,cut:1700,birds:1},
 room:{bpm:62,chords:[[41,[0,4,7,11]],[40,[0,3,7,10]],[38,[0,3,7,10]],[36,[0,4,7,11]]],base:67,scale:[0,2,4,7,9],mel:.26,pad:.045,cut:1000,crackle:1},
 world:{bpm:68,chords:[[50,[0,4,7,11,14]],[47,[0,3,7,10]],[43,[0,4,7,11]],[45,[0,5,7,10]]],base:74,scale:[0,2,4,7,9],mel:.44,pad:.05,cut:2600,shimmer:1}
}

function ctx(){
 if(ac)return ac
 try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch{return null}
 const comp=ac.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=3
 master=ac.createGain();master.gain.value=.9;an=ac.createAnalyser();an.fftSize=1024;master.connect(comp).connect(an).connect(ac.destination)
 musicBus=ac.createGain();musicBus.gain.value=0;musicBus.connect(master)
 sfxBus=ac.createGain();sfxBus.gain.value=mode==='off'?0:.85;sfxBus.connect(master)
 // generated hall reverb shared by music and effects
 verb=ac.createConvolver();const n=ac.sampleRate*2.8|0,ir=ac.createBuffer(2,n,ac.sampleRate)
 for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3)}
 verb.buffer=ir;const wet=ac.createGain();wet.gain.value=.32;verb.connect(wet).connect(master)
 return ac
}
const now=()=>ac.currentTime

// ── voices
function env(g,t,a,peak,dur){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+dur)}
function osc(f,type,t,dur,peak,out,a=.01,send=0){
 const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;env(g,t,a,peak,dur);o.connect(g);g.connect(out)
 if(send){const s=ac.createGain();s.gain.value=send;g.connect(s).connect(verb)}
 o.start(t);o.stop(t+dur+.05);return o
}
let noiseBuf=null
function noise(){if(noiseBuf)return noiseBuf;const n=ac.sampleRate,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return noiseBuf=b}
function hiss(t,dur,peak,type,f0,f1,q=1,out=sfxBus,send=.2){
 const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise();s.loop=true
 f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur)
 env(g,t,Math.min(.02,dur/4),peak,dur);s.connect(f).connect(g).connect(out)
 if(send){const v=ac.createGain();v.gain.value=send;g.connect(v).connect(verb)}
 s.start(t,Math.random()*.8);s.stop(t+dur+.05)
}
// music box: sine with soft inharmonic partials
function bell(f,t,vol,out=musicBus,send=.5,dur=1.6){osc(f,'sine',t,dur,vol,out,.006,send);osc(f*2,'sine',t,dur*.5,vol*.28,out,.004,send);osc(f*3.01,'sine',t,dur*.25,vol*.08,out,.003,send)}
function pad(midis,t,dur,vol,cut){
 const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=cut;f.Q.value=.4;const g=ac.createGain()
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+1.2);g.gain.setValueAtTime(vol,t+dur-.4);g.gain.linearRampToValueAtTime(0,t+dur+1.6)
 f.connect(g);g.connect(musicBus);const v=ac.createGain();v.gain.value=.6;g.connect(v).connect(verb)
 for(const m of midis)for(const d of[-6,6]){const o=ac.createOscillator();o.type='triangle';o.frequency.value=mf(m);o.detune.value=d;o.connect(f);o.start(t);o.stop(t+dur+1.8)}
}

// ── music scheduler (look-ahead, so timing holds while the 3D scene is busy)
let melIdx=2
function tick(){
 if(!ac||mode!=='all')return
 const S=SCENES[scene],eighth=60/S.bpm/2
 while(nextT<now()+.35){
  const t=nextT,bar=(step>>3)%4,pos=step&7,[root,iv]=S.chords[bar]
  if(pos===0){
   pad(iv.slice(0,4).map(i=>root+12+i),t,eighth*8,S.pad,S.cut)
   osc(mf(root-12),'sine',t,eighth*7.5,.11,musicBus,.08)
   if(S.shimmer&&bar%2===0)[0,7,12,16].forEach((i,k)=>bell(mf(root+36+i),t+k*eighth*.5,.018,musicBus,.9,2.4))
  }
  const breath=(step>>3)%8===7?.35:1,p=S.mel*breath*(pos%2?.7:1.25)
  if(Math.random()<p){
   melIdx=Math.max(0,Math.min(9,melIdx+[-2,-1,-1,0,1,1,2][Math.random()*7|0]))
   // land on a chord tone on the downbeat
   let m=S.base+S.scale[melIdx%5]+12*Math.floor(melIdx/5)
   if(pos===0){const pcs=iv.map(i=>(root+i)%12);while(!pcs.includes(m%12)&&m>S.base)m--}
   bell(mf(m),t,pos===0?.06:.045)
  }
  if(S.birds&&Math.random()<.012)chirp(t)
  nextT+=eighth;step++
 }
}
function chirp(t){const n=2+(Math.random()*2|0),f=2600+Math.random()*900;for(let i=0;i<n;i++){const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(f,t+i*.11);o.frequency.exponentialRampToValueAtTime(f*1.45,t+i*.11+.07);env(g,t+i*.11,.008,.014,.09);o.connect(g).connect(musicBus);o.start(t+i*.11);o.stop(t+i*.11+.12)}}
function setCrackle(on){
 if(on&&!crackle&&ac){const n=ac.sampleRate*3,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()<.0007?(Math.random()*2-1)*.9:(Math.random()*2-1)*.012
  const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;s.loop=true;f.type='highpass';f.frequency.value=1200;g.gain.value=.22;s.connect(f).connect(g).connect(musicBus);s.start();crackle=s}
 if(!on&&crackle){crackle.stop();crackle=null}
}
function musicLevel(){if(!ac)return;const v=mode==='all'?1.4:0;musicBus.gain.cancelScheduledValues(now());musicBus.gain.setTargetAtTime(v,now(),.6)}

function start(){
 if(started||mode==='off'&&!ac)return;if(!ctx())return;started=true
 if(ac.state==='suspended')ac.resume()
 nextT=now()+.1;timer=setInterval(tick,90);musicLevel();setCrackle(SCENES[scene].crackle&&mode==='all')
 requestAnimationFrame(feet)
}

// ── footsteps from the player's movement
let lp=null
function feet(){
 requestAnimationFrame(feet)
 const p=window.__wild?.player;if(!p||!ac||mode==='off')return
 const x=p.position.x,z=p.position.z
 if(lp){const d=Math.hypot(x-lp[0],z-lp[1]);if(d<1.5){walked+=d;if(walked>1.25&&performance.now()-lastStep>230){walked=0;lastStep=performance.now();fx.step()}}}
 lp=[x,z]
}

// ── effects
const fx={
 hover(){const t=now();if(t-(fx._h||0)<.06)return;fx._h=t;osc(2400,'sine',t,.035,.012,sfxBus,.003,0)},
 click(){const t=now();osc(1500,'sine',t,.05,.05,sfxBus,.002,0);osc(900,'sine',t+.012,.06,.03,sfxBus,.002,0)},
 open(){const t=now();bell(mf(79),t,.07,sfxBus,.35,.9);bell(mf(84),t+.07,.06,sfxBus,.35,1)},
 close(){const t=now();bell(mf(81),t,.045,sfxBus,.3,.6);bell(mf(76),t+.06,.04,sfxBus,.3,.7)},
 step(){const t=now(),wood=scene==='room';hiss(t,.07,wood?.05:.035,'bandpass',wood?520:900+Math.random()*500,wood?380:500,wood?3:1.4,sfxBus,0)},
 door(){const t=now();osc(110,'sine',t,.25,.12,sfxBus,.004,.1);osc(82,'sine',t+.12,.25,.1,sfxBus,.004,.1);[72,76,79].forEach((m,i)=>bell(mf(m),t+.2+i*.08,.05,sfxBus,.5,1.2))},
 room(){const t=now();hiss(t,.5,.05,'lowpass',2500,300,.7,sfxBus,.3);[60,67,72,76].forEach((m,i)=>bell(mf(m),t+.15+i*.1,.05,sfxBus,.6,1.6))},
 world(){const t=now();hiss(t,1.6,.09,'bandpass',260,3800,1.2,sfxBus,.6);[74,78,81,86,90,93].forEach((m,i)=>bell(mf(m),t+.5+i*.09,.045,sfxBus,.8,2.2))},
 home(){const t=now();hiss(t,.9,.06,'bandpass',3000,400,1,sfxBus,.4);[79,76,72].forEach((m,i)=>bell(mf(m),t+.2+i*.1,.045,sfxBus,.5,1.4))},
 save(){const t=now();[72,76,79,84].forEach((m,i)=>bell(mf(m),t+i*.07,.06,sfxBus,.5,1.4))},
 page(){const t=now();hiss(t,.18,.05,'highpass',1800,5000,.7,sfxBus,.1)}
}
function play(n){if(mode==='off'||!gestured)return;if(!ac&&!ctx())return;if(ac.state!=='running')ac.resume();fx[n]?.()}

function setScene(s){
 if(!SCENES[s]||s===scene)return;scene=s
 if(!ac)return
 // dip the music, restart the progression in the new place's key
 musicBus.gain.cancelScheduledValues(now());musicBus.gain.setTargetAtTime(0,now(),.25)
 setTimeout(()=>{step=0;melIdx=2;nextT=now()+.05;setCrackle(SCENES[s].crackle&&mode==='all');musicLevel()},900)
}

// ── toggle button
const LABEL={all:'소리',sfx:'효과음만',off:'소리 끔'},ICON={all:Volume2,sfx:Volume1,off:VolumeX}
function draw(b){const eq=document.createElement('span');eq.className='eq';eq.innerHTML='<i></i><i></i><i></i>';b.replaceChildren(createElement(ICON[mode]),LABEL[mode],eq);b.setAttribute('aria-label','소리 설정: '+LABEL[mode]);b.setAttribute('aria-pressed',mode!=='off')}
function cycle(){
 mode=MODES[(MODES.indexOf(mode)+1)%3];localStorage[KEY]=mode;draw(document.getElementById('sound'))
 if(mode!=='off'){start();sfxBus&&sfxBus.gain.setTargetAtTime(.85,now(),.05)}else if(sfxBus)sfxBus.gain.setTargetAtTime(0,now(),.05)
 musicLevel();setCrackle(SCENES[scene].crackle&&mode==='all');if(mode!=='off')fx.click()
}

export function initSound(){
 const b=document.createElement('button');b.id='sound';b.type='button';draw(b);document.body.append(b)
 // when the browser holds the sound back, this button unlocks it instead of changing the mode
 b.onclick=e=>{e.stopPropagation()
  if(b.classList.contains('blocked')){gestured=true;start();ac?.resume().then(()=>{fx.save();watch()}).catch(()=>watch());return}
  cycle()}
 const watch=()=>{
  const blocked=gestured&&mode!=='off'&&(!ac||ac.state!=='running')
  b.classList.toggle('blocked',blocked);b.classList.toggle('live',!blocked&&mode!=='off'&&!!an&&window.__snd.level()>.002)
  const lab=blocked?'눌러서 소리 켜기':LABEL[mode];if(b.childNodes[1]?.textContent!==lab){b.childNodes[1].textContent=lab;b.setAttribute('aria-label','소리 설정: '+lab)}
  b.title=blocked?'브라우저가 소리를 막고 있어요. 눌러서 켜 주세요':(ac?'소리 상태: '+ac.state:'')}
 setInterval(watch,400)
 // browsers allow audio only after a gesture
 // Safari counts only some events as a gesture, so keep trying on each until the context runs.
 const EV=['pointerdown','pointerup','mousedown','click','touchend','keydown']
 const go=()=>{gestured=true;if(mode==='off')return;start();if(!ac)return
  if(ac.state!=='running')ac.resume().catch(()=>{})
  try{const s=ac.createBufferSource();s.buffer=ac.createBuffer(1,1,22050);s.connect(ac.destination);s.start()}catch{}
  }
 EV.forEach(e=>addEventListener(e,go,true))
 addEventListener('click',e=>{const t=e.target.closest?.('button,.bld,.bkhit,.rcard,a,[role=button]');if(t&&t.id!=='sound')play('click')},true)
 const m=document.getElementById('modal');if(m)new MutationObserver(()=>play(m.open?'open':'close')).observe(m,{attributes:true,attributeFilter:['open']})
 document.addEventListener('visibilitychange',()=>{if(!ac||!started)return;document.hidden?ac.suspend():ac.resume()})
 window.__snd={play,scene:setScene,ctx:()=>gestured?ctx():null,bus:()=>gestured?(ctx(),sfxBus):null,mode:()=>mode,
  state:()=>ac?.state||'none',level(){if(!an)return 0;const d=new Float32Array(an.fftSize);an.getFloatTimeDomainData(d);let q=0;for(const v of d)q+=v*v;return Math.sqrt(q/d.length)}}
}
export const sound={play,scene:setScene}
