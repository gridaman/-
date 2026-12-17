// The village's look: a choice of ground (town square, pastel garden or meadow), clean image-based
// lighting in the manner of three.js' RoomEnvironment examples, districts painted crisply into the
// ground, and a banner when you walk into a district.
(function(){
const W=window.__wild
if(!W||!window.THREE)return
const THREE=window.THREE,P=W.parts||{}

const THEMES={
 town:{lum:.5,name:'마을 광장',bg:0xdfe7ea,fog:0xdfe7ea,density:.0013,ground:'#c9c4ba',path:'#efe6d6',zone:.62,paving:true,plants:'trees',bloom:.08,water:'#3f97b8'},
 pastel:{lum:.5,name:'파스텔 정원',bg:0xbfe3dd,fog:0xbfe3dd,density:.0009,ground:'#cfe5c4',path:'#f6efe0',zone:.55,paving:false,plants:'trees',bloom:.07,water:'#3aa6a0'},
 meadow:{name:'풀밭',bg:null,fog:null,density:null,ground:null,path:null,zone:.3,paving:false,plants:'all',bloom:null}
}
let key=localStorage['grove-theme']
if(!THEMES[key])key='town'

// a pale paving-stone texture, drawn once
function paving(){
 const cv=document.createElement('canvas');cv.width=cv.height=256;const x=cv.getContext('2d')
 x.fillStyle='#ffffff';x.fillRect(0,0,256,256)
 const rows=8,h=256/rows
 for(let r=0;r<rows;r++){const off=r%2?h*.75:0;for(let c=-1;c<6;c++){const w=256/5,px=c*w+off
  const t=236+Math.floor(Math.random()*14);x.fillStyle=`rgb(${t},${t-2},${t-6})`;x.fillRect(px+2,r*h+2,w-4,h-4)}}
 x.strokeStyle='rgba(120,105,85,.28)';x.lineWidth=2
 for(let r=0;r<=rows;r++){x.beginPath();x.moveTo(0,r*h);x.lineTo(256,r*h);x.stroke()}
 for(let r=0;r<rows;r++){const off=r%2?h*.75:0;for(let c=0;c<7;c++){const px=c*256/5+off;x.beginPath();x.moveTo(px,r*h);x.lineTo(px,r*h+h);x.stroke()}}
 const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(150,150);t.anisotropy=8
 return t
}
let pave=null

// terrain recoloured per theme, with each district painted in and its edge drawn darker
const terrain=P.terrain,geo=terrain?.geometry,orig=terrain?{mat:terrain.material,col:geo.attributes.color.array.slice()}:null
function paint(){
 if(!terrain)return
 const T=THEMES[key],pos=geo.attributes.position,col=geo.attributes.color,c=new THREE.Color(),zc=new THREE.Color()
 const D=W.districts?.()||[]
 for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i);let inside=false
  if(T.ground){const path=Math.exp(-Math.pow((x-W.pathX(z))/5.5,2));c.set(T.ground).lerp(new THREE.Color(T.path),Math.min(1,path*1.4))}
  else c.setRGB(orig.col[i*3],orig.col[i*3+1],orig.col[i*3+2])
  for(const d of D){if(z>d.z0+1||z<d.z1-1)continue;const cx=W.pathX(z),u=x-cx;if(u<-59||u>65)continue
   const edge=Math.min(u+59,65-u,d.z0+1-z,z-d.z1+1),onPath=Math.abs(u)<6.5
   zc.set(window.genreInfo?.(d.g).color||'#888')
   // each district is its own colour field with a dark border line, so the neighbourhoods read apart at a glance
   if(!onPath){if(edge<2.6)c.copy(zc).multiplyScalar(.55);else c.lerp(zc,T.zone)}
   else if(z>d.z0-2.5)c.copy(zc).multiplyScalar(.7)
   inside=true;break}
  // outside the districts the ground stays a quiet grey so the coloured fields and plots stand out
  if(!inside&&T.ground)c.lerp(new THREE.Color('#b9b8b2'),.45)
  if(T.ground)c.convertSRGBToLinear().multiplyScalar(T.lum)
  col.setXYZ(i,c.r,c.g,c.b)}
 col.needsUpdate=true
 // the ground keeps the village's toon shading (it is lit for toon ramps); only its colours and paving change
 if(T.paving&&!pave)pave=paving()
 orig.mat.map=T.paving?pave:null;orig.mat.needsUpdate=true;terrain.material=orig.mat
}

// only trees stay in the tidy themes, so the books' buildings read clearly
const SMALL=/Grass|Flower|Clover|Fern|Plant|Petal|Mushroom|Bush/
// the shader water reads as a milky haze next to the plinths; the tidy themes use flat clean water instead
const waterOrig=new Map()
function water(){const c=THEMES[key].water
 ;[P.lake,P.stream].forEach(m=>{if(!m)return;if(!waterOrig.has(m))waterOrig.set(m,m.material)
  if(!c){m.material=waterOrig.get(m);return}
  if(!m.userData.flat){m.userData.flat=W.styleToon&&W.toonRamp?W.styleToon(new THREE.MeshToonMaterial({gradientMap:W.toonRamp,transparent:true,opacity:.92}),false,true):new THREE.MeshLambertMaterial({transparent:true,opacity:.92})}
  m.userData.flat.color.set(c).convertSRGBToLinear().multiplyScalar(.55);m.material=m.userData.flat})
}
function plants(){water()
 const all=THEMES[key].plants==='all'
 if(P.grassNear)P.grassNear.visible=all
 if(P.grassFar)P.grassFar.visible=all
 P.assetForest?.children.forEach(o=>{if(SMALL.test(o.name||''))o.visible=all})
}

// RoomEnvironment lighting for the village's PBR models; the room and worlds bring their own
let env=null
function makeEnv(){if(env||!THREE.RoomEnvironment)return env;const pm=new THREE.PMREMGenerator(W.renderer);env=pm.fromScene(new THREE.RoomEnvironment(),.04).texture;pm.dispose();return env}
function tuneMaterials(){W.scene.traverse(o=>{if(!o.isMesh)return;[].concat(o.material).forEach(m=>{if(m&&m.isMeshStandardMaterial&&m.userData.envTuned!==key){m.envMapIntensity=o.userData.plinth?0:key==='meadow'?.2:.28;m.userData.envTuned=key;m.needsUpdate=true}})})}

const bg=new THREE.Color(),fog=new THREE.Color()
let clock=0,where=null,lastD=null
W.hooks.push(dt=>{
 const T=THEMES[key],out=!W.excursion()
 if(out){
  if(makeEnv()&&W.scene.environment!==env)W.scene.environment=env
  if(T.bg!=null&&!(W.env?.night?.value>.5)){bg.set(T.bg);fog.set(T.fog);W.scene.background.lerp(bg,Math.min(1,dt*4));if(W.scene.fog){W.scene.fog.color.lerp(fog,Math.min(1,dt*4));W.scene.fog.density=T.density}}
  if(T.bloom!=null&&P.bloom)P.bloom.uniforms.uBloomStrength.value=T.bloom
  if(W.lightShafts)W.lightShafts.visible=T.bg==null
 }
 // district banner, checked every frame
 const D=W.districts?.()||[],z=W.player.position.z,d=out?D.find(d=>z<=d.z0&&z>=d.z1):null
 if(d!==where){where=d;if(d)banner(d)}
 clock+=dt;if(clock<1.5)return;clock=0
 // quest badge on each building's name tag
 W.labels?.().forEach(el=>{const n=(window.questState?.(el.book)||[]).filter(q=>q.open&&!q.done).length;if(n)el.dataset.q='퀘스트 '+n;else delete el.dataset.q})
 if(out){tuneMaterials();plants();const DD=W.districts?.();if(DD!==lastD&&DD?.length&&DD[0].z0!=null){lastD=DD;paint();clearPlots()}}
})

function banner(d){
 const info=window.genreInfo?.(d.g)||{name:d.g,color:'#888'}
 let b=document.getElementById('zoneBanner')
 if(!b){b=document.createElement('div');b.id='zoneBanner';b.setAttribute('role','status');document.body.append(b)}
 // corner counter (01 / 05 · district) and a tick ruler on the left, one tick per district
 const D=W.districts?.()||[],k=Math.max(0,D.indexOf(d)),pad=n=>String(n).padStart(2,'0')
 b.innerHTML='<i></i><small></small><b></b><span></span>'
 b.querySelector('i').style.background=info.color;b.querySelector('small').textContent=pad(k+1)+' / '+pad(D.length);b.querySelector('b').textContent=info.name
 b.querySelector('span').textContent=d.books.length+'권 · '+d.books.map(x=>x.t).slice(0,3).join(', ')+(d.books.length>3?' 외':'')
 b.classList.remove('show');void b.offsetWidth;b.classList.add('show')
 clearTimeout(banner.t);banner.t=setTimeout(()=>b.classList.remove('show'),2800)
 let r=document.getElementById('ruler');if(!r){r=document.createElement('div');r.id='ruler';r.setAttribute('aria-hidden','true');document.body.append(r)}
 const ticks=[];D.forEach((x,j)=>{for(let t=0;t<4;t++){const e=document.createElement('i');if(j===k&&t===0)e.className='on';ticks.push(e)}})
 const lab=document.createElement('span');lab.textContent=info.name;r.replaceChildren(...ticks,lab);lab.style.top=(k*4*6)+'px'
}

function clearPlots(){(W.labels?.()||[]).forEach(el=>{const p=el.holder?.position;if(p&&!el.cleared){el.cleared=true;W.clearZone?.(p.x,p.z,30)}})}
function apply(k){if(!THEMES[k])return;key=k;localStorage['grove-theme']=k;paint();plants();tuneMaterials()}
window.villageThemes=Object.entries(THEMES).map(([k,t])=>({key:k,name:t.name}))
window.villageTheme=k=>{if(k)apply(k);return key}
// paint once the districts exist
const wait=setInterval(()=>{if((W.districts?.()||[]).length&&(W.districts()[0].z0!=null)){clearInterval(wait);paint();plants();clearPlots()}},300)
})()
