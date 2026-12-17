// Book diorama: each book's concept scene (the house and its scenery from dream.js RECIPES) set on a
// raised base whose ground, sides and signs follow the concept, after the three.js
// webgl_animation_keyframes diorama: a castle stands in a stone courtyard with a moat, a small planet
// on a starry disc, a watermill on a meadow with a stream, a city block on asphalt with a crosswalk.
// The book's own object stands at the front with the reader's sentences shown as matching objects,
// and each finished reading quest adds a piece to the scene.
;(function(){
const W=window.__wild,D=window.__dream,THREE=window.THREE
if(!W||!D)return
const {put,drift,seeded}=D
const KR='"Pretendard Variable",Pretendard,"Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif'
const lin=c=>new THREE.Color(c).convertSRGBToLinear()
const toon=(c,o={})=>{const m=new THREE.MeshToonMaterial({color:lin(c),gradientMap:W.toonRamp||null,...o});return W.styleToon?W.styleToon(m,false,true):m}
const mesh=(geo,mat,cast=true)=>{const m=new THREE.Mesh(geo,mat);m.castShadow=cast;m.receiveShadow=true;return m}
const lighten=(hex,k)=>'#'+new THREE.Color(hex).lerp(new THREE.Color('#ffffff'),k).getHexString()
const darken=(hex,k)=>'#'+new THREE.Color(hex).lerp(new THREE.Color('#000000'),k).getHexString()
const canvasTex=(cv,srgb=true)=>{const t=new THREE.CanvasTexture(cv);if(srgb)t.encoding=THREE.sRGBEncoding;t.anisotropy=Math.min(8,W.renderer.capabilities.getMaxAnisotropy());return t}

// ── rounded slab (shape in x/z, extruded up)
function roundRect(w,d,r){const s=new THREE.Shape(),x=-w/2,y=-d/2
 s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+d-r);s.quadraticCurveTo(x+w,y+d,x+w-r,y+d);s.lineTo(x+r,y+d);s.quadraticCurveTo(x,y+d,x,y+d-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s}
function slab(w,d,h,r,col,bottom=0){const g=new THREE.ExtrudeGeometry(roundRect(w,d,r),{depth:h,bevelEnabled:true,bevelThickness:.12,bevelSize:.12,bevelSegments:2,curveSegments:8})
 g.rotateX(-Math.PI/2);g.translate(0,bottom,0);const m=mesh(g,toon(col));m.userData.plinth=true;return m}
// a flat top drawn on a canvas, clipped to the same rounded rectangle
function decal(w,d,r,y,draw,px=40){const cv=document.createElement('canvas');cv.width=Math.round(w*px);cv.height=Math.round(d*px);const x=cv.getContext('2d')
 x.beginPath();const R=r*px;x.moveTo(R,0);x.arcTo(cv.width,0,cv.width,cv.height,R);x.arcTo(cv.width,cv.height,0,cv.height,R);x.arcTo(0,cv.height,0,0,R);x.arcTo(0,0,cv.width,0,R);x.closePath();x.clip()
 draw(x,px,cv.width,cv.height)
 const t=canvasTex(cv),m=new THREE.Mesh(new THREE.PlaneGeometry(w,d).rotateX(-Math.PI/2),new THREE.MeshToonMaterial({map:t,gradientMap:W.toonRamp||null,transparent:true,alphaTest:.5}))
 if(W.styleToon)W.styleToon(m.material,false,false);m.position.y=y;m.receiveShadow=true;m.userData.plinth=true;return m}

// ── facade texture for the annex: tiled wall, window rows, a shop band with the title
function facade(book,col,floors,cols,w,h){const cv=document.createElement('canvas'),px=48;cv.width=Math.round(w*px);cv.height=Math.round(h*px);const x=cv.getContext('2d'),r=seeded(book.t+'#facade')
 const wall=lighten(col,.72);x.fillStyle=wall;x.fillRect(0,0,cv.width,cv.height)
 x.strokeStyle=darken(wall,.08);x.lineWidth=1;for(let y=0;y<cv.height;y+=14){x.beginPath();x.moveTo(0,y);x.lineTo(cv.width,y);x.stroke()}
 const band=px*1.6,fh=(cv.height-band*1.7)/floors
 // shop band and shutter at street level
 x.fillStyle=darken(col,.15);x.fillRect(0,cv.height-band*1.7,cv.width,band*.75)
 x.fillStyle='#fdf7ea';x.font=`800 ${Math.round(band*.46)}px ${KR}`;x.textAlign='center';x.textBaseline='middle';x.fillText(book.t.slice(0,12),cv.width/2,cv.height-band*1.32)
 x.fillStyle='#8d8a86';x.fillRect(cv.width*.12,cv.height-band*.95,cv.width*.5,band*.95);x.strokeStyle='#6f6c69';for(let y=cv.height-band*.95;y<cv.height;y+=6){x.beginPath();x.moveTo(cv.width*.12,y);x.lineTo(cv.width*.62,y);x.stroke()}
 x.fillStyle='#4a3b32';x.fillRect(cv.width*.7,cv.height-band*.95,cv.width*.18,band*.95)
 // windows, some lit
 const cw=cv.width/cols
 for(let f=0;f<floors;f++)for(let c=0;c<cols;c++){const wx=c*cw+cw*.18,wy=f*fh+fh*.2,ww=cw*.64,wh=fh*.56,lit=r()<.45
  x.fillStyle=darken(col,.45);x.fillRect(wx-3,wy-3,ww+6,wh+6)
  const gr=x.createLinearGradient(0,wy,0,wy+wh);gr.addColorStop(0,lit?'#ffe3a6':'#9fb7c4');gr.addColorStop(1,lit?'#f6b25c':'#5f7a8a');x.fillStyle=gr;x.fillRect(wx,wy,ww,wh)
  x.fillStyle=darken(col,.45);x.fillRect(wx+ww/2-1.5,wy,3,wh);x.fillRect(wx,wy+wh*.45,ww,3)
  if(r()<.35){x.fillStyle=lighten(col,.2);x.fillRect(wx,wy,ww,wh*.22)}// curtain
  x.fillStyle=darken(wall,.18);x.fillRect(wx-6,wy+wh+3,ww+12,5)}
 return canvasTex(cv)
}
// ── signboards
function vSign(text,bg,fg,h){const chars=Array.from(text.replace(/\s/g,'')).slice(0,6),cv=document.createElement('canvas');cv.width=128;cv.height=128*chars.length+40;const x=cv.getContext('2d')
 x.fillStyle=bg;x.fillRect(0,0,cv.width,cv.height);x.strokeStyle=fg;x.lineWidth=6;x.strokeRect(8,8,cv.width-16,cv.height-16)
 x.fillStyle=fg;x.font=`800 84px ${KR}`;x.textAlign='center';x.textBaseline='middle';chars.forEach((ch,i)=>x.fillText(ch,64,20+64+i*128))
 const t=canvasTex(cv),k=h/cv.height,w=cv.width*k
 const face=new THREE.MeshBasicMaterial({map:t,toneMapped:false}),side=toon(bg)
 const m=mesh(new THREE.BoxGeometry(w,h,.5),[side,side,side,side,face,face])
 const g=new THREE.Group();g.add(m);m.position.x=w/2;g.userData.glow=face;return g}
function hSign(text,bg,fg,w,h){const cv=document.createElement('canvas');cv.width=512;cv.height=Math.round(512*h/w);const x=cv.getContext('2d')
 x.fillStyle=bg;x.fillRect(0,0,cv.width,cv.height);x.strokeStyle=fg;x.globalAlpha=.6;x.lineWidth=5;x.strokeRect(10,10,cv.width-20,cv.height-20);x.globalAlpha=1
 x.fillStyle=fg;let size=Math.min(cv.height*.5,72);x.font=`800 ${size}px ${KR}`;while(x.measureText(text).width>cv.width-50&&size>18){size-=2;x.font=`800 ${size}px ${KR}`}
 x.textAlign='center';x.textBaseline='middle';x.fillText(text,cv.width/2,cv.height/2)
 const face=new THREE.MeshBasicMaterial({map:canvasTex(cv),toneMapped:false}),side=toon(darken(bg,.3))
 return mesh(new THREE.BoxGeometry(w,h,.35),[side,side,side,side,face,face])}
function plaque(text,w){const cv=document.createElement('canvas');cv.width=256;cv.height=96;const x=cv.getContext('2d');x.fillStyle='#2f3a34';x.fillRect(0,0,256,96)
 x.fillStyle='#f4efe2';let s=40;x.font=`700 ${s}px ${KR}`;while(x.measureText(text).width>230&&s>16){s-=2;x.font=`700 ${s}px ${KR}`}x.textAlign='center';x.textBaseline='middle';x.fillText(text,128,50)
 return new THREE.Mesh(new THREE.PlaneGeometry(w,w*96/256),new THREE.MeshBasicMaterial({map:canvasTex(cv),toneMapped:false}))}

// ── utility pole and sagging wires
function pole(h){const g=new THREE.Group(),wood=toon('#6b4a35'),metal=toon('#3a3c40')
 const p=mesh(new THREE.CylinderGeometry(.16,.24,h,8),wood);p.position.y=h/2;g.add(p)
 for(const [y,w] of [[h-.6,3.2],[h-1.6,2.4]]){const bar=mesh(new THREE.BoxGeometry(w,.18,.18),wood);bar.position.y=y;g.add(bar)
  for(const s of [-1,1]){const ins=mesh(new THREE.CylinderGeometry(.09,.12,.35,6),toon('#e8e4dc'));ins.position.set(s*w*.42,y+.25,0);g.add(ins)}}
 const tr=mesh(new THREE.CylinderGeometry(.45,.45,1.2,10),metal);tr.position.set(0,h-3.2,.5);g.add(tr)
 const lamp=mesh(new THREE.BoxGeometry(.25,.25,1.6),metal);lamp.position.set(0,h-4.6,.8);g.add(lamp)
 return g}
const wireMat=new THREE.MeshBasicMaterial({color:0x1d1b1a})
function wire(a,b,sag){const m=a.clone().lerp(b,.5);m.y-=sag;const c=new THREE.QuadraticBezierCurve3(a,m,b);return {mesh:new THREE.Mesh(new THREE.TubeGeometry(c,18,.045,4,false),wireMat),curve:c}}
function lanterns(curve,n,col,root){const lit=[]
 for(let i=1;i<n;i++){const p=curve.getPoint(i/n),g=new THREE.Group();g.position.copy(p)
  const mat=new THREE.MeshToonMaterial({color:lin(col),emissive:lin(col),emissiveIntensity:.55,gradientMap:W.toonRamp||null})
  const body=mesh(new THREE.SphereGeometry(.42,12,10),mat,false);body.scale.y=1.35;body.position.y=-.75;g.add(body)
  const cap=mesh(new THREE.CylinderGeometry(.22,.22,.14,10),toon('#2b2523'),false);cap.position.y=-.16;g.add(cap)
  const st=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,.3,4),wireMat);st.position.y=-.05;g.add(st)
  g.userData.anim=(dt,t)=>{g.rotation.z=Math.sin(t*1.3+i)*.06}
  root.add(g);lit.push(mat)}
 return lit}

// ── what each saved sentence puts in the shop window (Poly Haven CC0 objects and KayKit props)
const SENTENCE_PROPS=[
 [/별|우주|하늘|은하|행성|먼 곳|멀리/,'ph/vintage_binocular','별'],[/우물|물을|샘|목마/,'medieval/bucket_water','우물'],
 [/바다|파도|고래|물고기|항해|노인/,'ph/bronze_whale_statue','바다'],[/조개|해변|섬|모래/,'ph/lambis_shell','해변'],
 [/꽃|장미|정원|가꾸|씨앗|물을 주/,'ph/watering_can_metal_01','정원'],[/나무|숲|식물|자라|뿌리/,'ph/potted_plant_04','숲'],
 [/시간|세월|오래|늙|기다/,'ph/vintage_grandfather_clock_01','시간'],[/아침|깨어|알람|일어나/,'ph/alarm_clock_01','아침'],
 [/떠나|여행|낯선|길 위|이유|공항|기차/,'ph/vintage_suitcase','여행'],[/길|방향|모험|헤매|찾아가/,'ph/seadogs_compass','길'],
 [/편지|그리|보고 싶|엽서|안부/,'ph/postcard_set_01','편지'],[/사진|순간|찍|보이지|눈에/,'ph/Camera_01','순간'],
 [/기억|추억|영화|장면|과거/,'ph/filmstrip_projector_8mm','기억'],[/음악|노래|소리|리듬|춤/,'ph/Ukulele_01','노래'],
 [/어둠|밤|빛|등불|희망|촛불/,'ph/vintage_oil_lamp','등불'],[/생각|깨달|알게|아이디어|진리/,'ph/lightbulb_01','깨달음'],
 [/비밀|진실|질문|왜|의문|탐정/,'ph/magnifying_glass_01','질문'],[/실험|세포|유전자|과학|분자|원자/,'ph/chemistry_set','실험'],
 [/나는|자아|영혼|인간|마음|새는|알을/,'ph/marble_bust_01','나'],[/고양이|친구|길들|외로/,'ph/concrete_cat_statue','친구'],
 [/용기|싸우|지키|두려/,'ph/kite_shield','용기'],[/왕|사자|힘|권력/,'ph/lion_head','힘'],
 [/행복|축하|생일|달콤|기쁨/,'ph/strawberry_chocolate_cake','기쁨'],[/차를|대화|오후|쉬|함께/,'ph/tea_set_01','대화'],
 [/아이|어린|놀이|장난|웃/,'ph/rubber_duck_toy','어린 날'],[/코끼리|보아뱀|동물/,'ph/carved_wooden_elephant','코끼리'],
 [/말을|달리|자유|초원/,'ph/horse_statue_01','달리기'],[/운명|실|삶|일상|반복/,'ph/spinning_wheel_01','일상'],
 [/책|읽|글|문장|공부|배우/,'ph/book_encyclopedia_set_01','책'],[/일|회사|도시|컴퓨터|쓰다/,'ph/classic_laptop','일']]
function propFor(q,taken){for(const [re,model,word] of SENTENCE_PROPS)if(re.test(q)&&!taken.has(model)){taken.add(model);return {model,word}}return null}

// ── quest rewards placed on the corner
const REWARDS={first:'종이 등불 줄',person:'인물 조각상',question:'물음표 네온',against:'반대편 현수막',life:'창가 화분',catch:'지붕 위 금빛 등'}
window.questReward=id=>REWARDS[id]

// ── each concept gets its own ground: what the base is made of, how its top is painted, how its signs look
const STYLE={
 planet:{ground:'night',side:'#232a4a',sign:'neon',round:true},
 observatory:{ground:'night',side:'#232a4a',sign:'neon'},
 spacebase:{ground:'metal',side:'#3d4452',sign:'neon'},
 inn:{ground:'cobble',side:'#6b5340',sign:'wood'},
 windmill:{ground:'meadow',side:'#7a5a3c',sign:'wood',round:true},
 castle:{ground:'courtyard',side:'#6e6a66',sign:'stone'},
 crypt:{ground:'soil',side:'#2f2a26',sign:'stone'},
 watchtower:{ground:'fogcobble',side:'#4a4540',sign:'wood'},
 city:{ground:'asphalt',side:'#3b3638',sign:'neon'},
 kitchen:{ground:'cobble',side:'#6b5340',sign:'wood'},
 watermill:{ground:'river',side:'#6a5038',sign:'wood'},
 lumbermill:{ground:'forest',side:'#5c4330',sign:'wood'},
 fortress:{ground:'courtyard',side:'#6e6a66',sign:'stone'},
 church:{ground:'stone',side:'#8a847a',sign:'stone'},
 workshop:{ground:'dirt',side:'#6a5038',sign:'wood'},
 cottage:{ground:'garden',side:'#7a5a3c',sign:'wood',round:true},
 farmhouse:{ground:'meadow',side:'#7a5a3c',sign:'wood'},
 market:{ground:'cobble',side:'#6b5340',sign:'wood'}}
const rnd=Math.random
let SEA_W=10
function speckle(x,cw,ch,n,cols,sz){for(let i=0;i<n;i++){x.fillStyle=cols[i%cols.length];const s=sz[0]+rnd()*(sz[1]-sz[0]);x.fillRect(rnd()*cw,rnd()*ch,s,s)}}
function stones(x,cw,ch,px,size,cols,gap){for(let y=0;y<ch;y+=size*px*.8)for(let i=0,xo=(Math.floor(y/(size*px*.8))%2)*size*px*.5;i<cw+size*px;i+=size*px){x.fillStyle=cols[Math.floor(rnd()*cols.length)];const w=size*px*(.75+rnd()*.2),h=size*px*.62;x.beginPath();x.roundRect?x.roundRect(i-xo,y,w,h,px*.18):x.rect(i-xo,y,w,h);x.fill()}}
// paint the top of the base. front = canvas y where the display strip starts (sign, object, sentence shelf)
function paintGround(kind,x,px,cw,ch,front,col){
 const path=(c,w)=>{x.fillStyle=c;x.beginPath();x.moveTo(cw/2-w*px,ch);x.quadraticCurveTo(cw/2-w*.6*px,ch*.6,cw/2-w*.45*px,ch*.32);x.lineTo(cw/2+w*.45*px,ch*.32);x.quadraticCurveTo(cw/2+w*.6*px,ch*.6,cw/2+w*px,ch);x.fill()}
 switch(kind){
 case 'meadow':case 'garden':x.fillStyle=kind==='garden'?'#9bcf7c':'#8cc46a';x.fillRect(0,0,cw,ch);speckle(x,cw,ch,cw*ch/220,['#7db45c','#a6d887','#79ad57'],[2,5])
  if(kind==='garden')speckle(x,cw,ch,cw*ch/2600,['#ff9fbf','#fff1a8','#ffffff','#f7b6d2'],[4,7]);path('#d9b98a',2.2);speckle(x,cw,ch,0,[],[1,1]);break
 case 'forest':x.fillStyle='#6f8f4a';x.fillRect(0,0,cw,ch);speckle(x,cw,ch,cw*ch/160,['#5e7c3d','#7f9e55','#8a6a42','#56713a'],[2,6]);path('#9a7a52',2);speckle(x,cw,ch,cw*ch/900,['#b08a5a','#c79f6b'],[3,6]);break
 case 'river':x.fillStyle='#8cc46a';x.fillRect(0,0,cw,ch);speckle(x,cw,ch,cw*ch/220,['#7db45c','#a6d887'],[2,5])
  x.fillStyle='#5fa9c9';x.beginPath();x.moveTo(0,ch*.18);x.bezierCurveTo(cw*.3,ch*.08,cw*.25,ch*.62,cw*.05,ch*.95);x.lineTo(0,ch);x.lineTo(0,ch*.18);x.fill();x.strokeStyle='#bfe6f2';x.lineWidth=px*.15;x.stroke();path('#d9b98a',2);break
 case 'cobble':x.fillStyle='#b9a58c';x.fillRect(0,0,cw,ch);stones(x,cw,ch,px,1.1,['#c9b59a','#b59f84','#d4c2a8','#a89279'],0);break
 case 'fogcobble':x.fillStyle='#7d7a74';x.fillRect(0,0,cw,ch);stones(x,cw,ch,px,1.1,['#8a8680','#77736d','#95918a','#6c6862'],0);x.fillStyle='rgba(235,235,240,.18)';x.fillRect(0,0,cw,ch);break
 case 'courtyard':x.fillStyle='#a9a39a';x.fillRect(0,0,cw,ch);stones(x,cw,ch,px,2,['#b5afa5','#a29c92','#bfb9ae','#99938a'],0)
  x.strokeStyle='#4f8fb5';x.lineWidth=px*1.4;x.strokeRect(px*.9,px*.9,cw-px*1.8,ch-px*1.8);x.strokeStyle='#8cc4dd';x.lineWidth=px*.15;x.strokeRect(px*.4,px*.4,cw-px*.8,ch-px*.8)
  x.fillStyle='#8a6a48';x.fillRect(cw/2-px*1.6,ch-px*2,px*3.2,px*2);break
 case 'stone':x.fillStyle='#d8d2c6';x.fillRect(0,0,cw,ch);stones(x,cw,ch,px,2.4,['#e2dcd0','#d0c9bc','#e8e3d8'],0);x.fillStyle='rgba(176,140,90,.25)';x.fillRect(cw/2-px*1.6,0,px*3.2,ch);break
 case 'soil':x.fillStyle='#4a4234';x.fillRect(0,0,cw,ch);speckle(x,cw,ch,cw*ch/200,['#3d362b','#5a5040','#4f6b3c','#3f5a32'],[2,7]);path('#6b604c',1.8);break
 case 'dirt':x.fillStyle='#b08e66';x.fillRect(0,0,cw,ch);speckle(x,cw,ch,cw*ch/200,['#9f7d57','#c29f74','#8e6e4c','#d1b089'],[2,6]);break
 case 'metal':x.fillStyle='#5d636c';x.fillRect(0,0,cw,ch);x.strokeStyle='#787f89';x.lineWidth=2;for(let i=0;i<cw;i+=px*2.4){x.beginPath();x.moveTo(i,0);x.lineTo(i,ch);x.stroke()}for(let j=0;j<ch;j+=px*2.4){x.beginPath();x.moveTo(0,j);x.lineTo(cw,j);x.stroke()}
  speckle(x,cw,ch,cw*ch/1400,['#8a929c'],[2,3]);x.strokeStyle='#f2c230';x.lineWidth=px*.3;x.beginPath();x.arc(cw*.8,ch*.25,px*3,0,7);x.stroke();x.fillStyle='#f2c230';x.font=`900 ${px*2.6}px ${KR}`;x.textAlign='center';x.textBaseline='middle';x.fillText('H',cw*.8,ch*.25);for(let i=0;i<cw;i+=px*.9){x.fillStyle=(i/(px*.9))%2<1?'#f2c230':'#2b2b2b';x.fillRect(i,front-px*.5,px*.9,px*.5)}break
 case 'night':{const g=x.createRadialGradient(cw/2,ch/2,10,cw/2,ch/2,Math.max(cw,ch)*.6);g.addColorStop(0,'#3f4f8f');g.addColorStop(1,'#1e2650');x.fillStyle=g;x.fillRect(0,0,cw,ch)
  speckle(x,cw,ch,cw*ch/700,['#fff6c8','#ffffff','#bcd2ff'],[1.5,3.5]);x.fillStyle='rgba(255,255,255,.08)';for(let i=0;i<7;i++){x.beginPath();x.arc(rnd()*cw,rnd()*ch,px*(.6+rnd()*1.4),0,7);x.fill()}
  x.fillStyle='#86c46a';x.beginPath();x.ellipse(cw/2,ch*.42,cw*.3,ch*.27,0,0,7);x.fill();speckle(x,cw,ch,0,[],[1,1]);break}
 case 'sea':{x.fillStyle='#e8d6a6';x.fillRect(0,0,cw,ch);speckle(x,cw,ch,cw*ch/300,['#dcc893','#f1e2b8','#d2bd88'],[2,4])
  const sw=SEA_W*px;const g=x.createLinearGradient(0,0,sw,0);g.addColorStop(0,'#2f7fa8');g.addColorStop(.8,'#4fa3c4');g.addColorStop(1,'#7cc4d8');x.fillStyle=g;x.beginPath();x.moveTo(0,0);x.lineTo(sw*.85,0);for(let y=0;y<=ch;y+=px)x.lineTo(sw*.85+Math.sin(y/px*.9)*px*.6,y);x.lineTo(0,ch);x.fill()
  x.strokeStyle='rgba(255,255,255,.75)';x.lineWidth=px*.18;x.beginPath();for(let y=0;y<=ch;y+=px)x.lineTo(sw*.85+Math.sin(y/px*.9)*px*.6,y);x.stroke();break}
 case 'asphalt':{x.fillStyle='#3d3839';x.fillRect(0,0,cw,ch);speckle(x,cw,ch,cw*ch/600,['rgba(255,255,255,.05)'],[2,3])
  x.fillStyle='#cfc6b8';x.fillRect(0,0,cw,front);const mid=(front+ch)/2;x.strokeStyle='#efe9dc';x.lineWidth=px*.16;x.setLineDash([px*1.4,px*1.1]);x.beginPath();x.moveTo(px*2,mid);x.lineTo(cw-px*2,mid);x.stroke();x.setLineDash([])
  x.fillStyle='#f1ece0';for(let i=0;i<6;i++)x.fillRect(px*(1.4+i*1.05),front+px*.6,px*.6,ch-front-px*1.2);break}
 }
 // a soft edge in the book's colour so each corner still reads as that book
 x.strokeStyle=col;x.globalAlpha=.55;x.lineWidth=px*.35;x.strokeRect(px*.18,px*.18,cw-px*.36,ch-px*.36);x.globalAlpha=1
}
// title and sentence boards in the concept's material
function themedSign(kind,text,sub,col,w,h){const cv=document.createElement('canvas');cv.width=512;cv.height=Math.round(512*h/w);const x=cv.getContext('2d')
 const bg={wood:'#8a5e3c',stone:'#c9c3b8',neon:'#1d2433'}[kind],fg={wood:'#fff2d8',stone:'#3d3933',neon:col}[kind]
 x.fillStyle=bg;x.fillRect(0,0,cv.width,cv.height)
 if(kind==='wood'){x.strokeStyle='rgba(60,35,20,.35)';x.lineWidth=3;for(let y=12;y<cv.height;y+=22){x.beginPath();x.moveTo(0,y+Math.sin(y)*3);x.bezierCurveTo(cv.width*.3,y+6,cv.width*.7,y-6,cv.width,y);x.stroke()}}
 if(kind==='stone'){speckle(x,cv.width,cv.height,500,['#bdb7ab','#d4cec3'],[2,4])}
 x.strokeStyle=kind==='neon'?col:'rgba(0,0,0,.25)';x.lineWidth=kind==='neon'?6:8;x.strokeRect(10,10,cv.width-20,cv.height-20)
 if(kind==='neon'){x.shadowColor=col;x.shadowBlur=18}
 x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';let s=Math.min(cv.height*(sub?.36:.5),76);x.font=`800 ${s}px ${KR}`;while(x.measureText(text).width>cv.width-50&&s>18){s-=2;x.font=`800 ${s}px ${KR}`}
 x.fillText(text,cv.width/2,sub?cv.height*.4:cv.height/2)
 if(sub){x.shadowBlur=0;x.globalAlpha=.85;let t=Math.min(cv.height*.2,40);x.font=`600 ${t}px ${KR}`;while(x.measureText(sub).width>cv.width-50&&t>14){t-=2;x.font=`600 ${t}px ${KR}`}x.fillText(sub,cv.width/2,cv.height*.76);x.globalAlpha=1}
 const face=new THREE.MeshBasicMaterial({map:canvasTex(cv),toneMapped:false}),side=toon(darken(bg,.2))
 const m=mesh(new THREE.BoxGeometry(w,h,.3),[side,side,side,side,face,face]);m.userData.face=face;return m}
function signPost(kind,h){const g=new THREE.Group(),mat=toon(kind==='wood'?'#6b4a35':kind==='stone'?'#9a948a':'#3a3c40')
 for(const s of [-1,1]){const p=mesh(kind==='stone'?new THREE.BoxGeometry(.35,h,.35):new THREE.CylinderGeometry(.12,.15,h,8),mat);p.position.set(s*1.5,h/2,0);g.add(p)}return g}

// ── what the book is about, read from its title, summary, tags and the reader's sentences
const THEMES=[
 {id:'sea',re:/바다|섬|항해|어부|고래|파도|해변|노인과 바다|물고기|청새치/},
 {id:'desert',re:/사막|모래|오아시스|낙타/},
 {id:'forest',re:/숲|나무|산속|오두막/},
 {id:'flower',re:/꽃|장미|정원|봄/},
 {id:'star',re:/별|우주|은하|행성|코스모스|하늘/}]
function themesOf(book){const tags=Array.isArray(book.tags)?book.tags.join(' '):String(book.tags||''),t=[book.t,book.summary||'',tags,...(book.q||[])].join(' ');return THEMES.filter(x=>x.re.test(t)).map(x=>x.id)}
const GENERIC=new Set(['meadow','cobble','fogcobble','dirt','stone'])
function boat(col){const g=new THREE.Group(),sh=new THREE.Shape();sh.moveTo(-2.2,.7);sh.lineTo(2.4,.7);sh.quadraticCurveTo(2.2,-.1,1.4,-.45);sh.lineTo(-1.6,-.45);sh.quadraticCurveTo(-2.1,-.1,-2.2,.7)
 const hull=new THREE.ExtrudeGeometry(sh,{depth:1.5,bevelEnabled:true,bevelSize:.12,bevelThickness:.12,bevelSegments:2});hull.translate(0,0,-.75)
 g.add(mesh(hull,toon('#f4efe2')));const st=mesh(new THREE.BoxGeometry(4.3,.22,1.75),toon(col));st.position.y=.35;g.add(st)
 const seat=mesh(new THREE.BoxGeometry(.5,.12,1.4),toon('#8a5e3c'));seat.position.set(.3,.6,0);g.add(seat)
 const mast=mesh(new THREE.CylinderGeometry(.06,.08,4.2,6),toon('#8a5e3c'));mast.position.set(.2,2.6,0);g.add(mast)
 const sl=new THREE.Shape();sl.moveTo(0,0);sl.lineTo(0,3.4);sl.lineTo(2,.2);sl.lineTo(0,0)
 const sail=mesh(new THREE.ShapeGeometry(sl),toon('#efe6d0',{side:THREE.DoubleSide}));sail.position.set(.28,.9,0);g.add(sail)
 g.userData.anim=(dt,t)=>{g.position.y=g.userData.y0+Math.sin(t*1.4)*.12;g.rotation.z=Math.sin(t*1.1)*.05;g.rotation.x=Math.sin(t*.9)*.03}
 return g}
window.dressBuilding=async function(g,book,c,main,s,scene,key){
 const L=c.level,r=seeded(book.t+'#diorama'),col=book.c||'#e08a52',jobs=[],quests=book.quests||{}
 const ST=STYLE[key]||STYLE.farmhouse,E=window.emblemOf?window.emblemOf(book):{model:'vintage_oil_lamp',label:'등불'}
 const B=2.2,hx=s.x/2,hz=s.z/2,LM=!!main?.userData.concept
 // footprint of the concept scene (ignore particles and orbiting things)
 const bb=new THREE.Box3();scene.updateMatrixWorld(true)
 scene.traverse(o=>{if(!o.isMesh)return;let p=o,fly=false;while(p&&p!==scene){const a=p.userData.anim;if(a&&(a.orbit||a.bob))fly=true;p=p.parent}if(fly)return;const b=new THREE.Box3().setFromObject(o);bb.union(b)})
 if(bb.isEmpty())bb.set(new THREE.Vector3(-hx,0,-hz),new THREE.Vector3(hx,1,hz))
 const sx0=Math.max(-17,Math.min(bb.min.x,-hx,-(hx+8.2))),sx1=Math.min(17,Math.max(bb.max.x,hx)),sz0=Math.max(-15,Math.min(bb.min.z,-hz)),sz1=Math.min(13,Math.max(bb.max.z,hz))
 const TH=themesOf(book),sea=TH.includes('sea')
 let ground=ST.ground
 if(GENERIC.has(ground)){if(sea)ground='sea';else if(TH.includes('forest'))ground='forest';else if(TH.includes('flower'))ground='garden';else if(TH.includes('desert'))ground='dirt'}
 if(LM&&ground==='sea')ground='cobble'
 const seaStrip=ground==='sea'?11:0
 const front=sz1+1.2,x0=sx0-2-seaStrip,x1=sx1+2,z0=sz0-2,z1=front+6.5
 let Wd=x1-x0,Dd=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2,rad=Math.min(Wd,Dd)*.18
 if(ST.round&&!seaStrip){const d=Math.max(Wd,Dd);Wd=Dd=d;rad=d/2-.01}
 scene.position.y=B;g.add(scene)
 // base: concept material on the sides, a painted top
 // the plot is framed: sides in its district's colour and a bright off-white lip, so it reads apart from the ground
 const zcol=window.genreInfo?.(book.g)?.color||ST.side,side=new THREE.Color(zcol).lerp(new THREE.Color(0x15161a),.35).getStyle()
 const base=slab(Wd,Dd,B+5.5,rad,side,-5.5);base.position.set(cx,0,cz);g.add(base)
 const lip=slab(Wd+1.1,Dd+1.1,.42,Math.min(rad+.55,(Math.min(Wd,Dd)+1.1)/2-.01),zcol,B-.5);lip.userData.plinth=false;lip.position.set(cx,0,cz);lip.material=new THREE.MeshStandardMaterial({color:new THREE.Color('#f4f1ea').convertSRGBToLinear(),roughness:.4,emissive:new THREE.Color('#f4f1ea').convertSRGBToLinear(),emissiveIntensity:.18});g.add(lip)
 const fy=(front-(cz-Dd/2))
 SEA_W=seaStrip;const top=decal(Wd,Dd,rad,B+.17,(x,px,cw,ch)=>paintGround(ground,x,px,cw,ch,fy*px,col),ST.round?28:36);top.position.set(cx,top.position.y,cz);g.add(top)
 if(L===0&&!LM)jobs.push(put(scene,'medieval/building_scaffolding',0,-1,{w:s.x*1.15,h:s.y*1.05}))
 const glowMats=[]
 // what the book is about adds its own scenery
 const edgeL=cx-Wd/2,edgeR=cx+Wd/2,edgeB=cz-Dd/2
 if(seaStrip){const bt=boat(col);bt.userData.y0=B+.3;bt.position.set(edgeL+seaStrip*.42,B+.3,cz-Dd*.12);bt.rotation.y=.5;g.add(bt)
  const pier=new THREE.Group();for(let i=0;i<6;i++){const pl=mesh(new THREE.BoxGeometry(1.1,.18,2.6),toon(i%2?'#9a6e48':'#8a5e3c'));pl.position.set(i*1.15,0,0);pier.add(pl)}
  for(const [px,pz] of [[0,1.2],[0,-1.2],[5.7,1.2],[5.7,-1.2]]){const po=mesh(new THREE.CylinderGeometry(.14,.14,1.6,6),toon('#6b4a35'));po.position.set(px,-.5,pz);pier.add(po)}
  pier.position.set(edgeL+seaStrip-6.2,B+.45,cz+Dd*.12);g.add(pier)
  jobs.push(put(g,'space/rocks_A',edgeL+2.4,edgeB+3,{w:3.4,y:B}),put(g,'medieval/rock_single_B',edgeL+seaStrip*.7,z1-3.5,{w:1.8,y:B}),put(g,'ph/lambis_shell',edgeL+seaStrip+1.5,z1-2.5,{h:.8,y:B+.2}))}
 if(TH.includes('desert'))for(let i=0;i<3;i++)jobs.push(put(g,'furniture/cactus_medium_'+(i%2?'A':'B'),edgeR-2.2-i*1.6,edgeB+2.5+i*2.4,{h:2.4+r()*1.2,y:B}))
 if(TH.includes('forest')&&ground!=='forest')for(let i=0;i<3;i++)jobs.push(put(g,'q/Pine_'+(i%2?3:4),edgeR-2.5,edgeB+2.5+i*3.2,{h:7+r()*3,y:B}))
 if(TH.includes('flower'))for(let i=0;i<4;i++)jobs.push(put(g,'q/'+(i%2?'Flower_4_Group':'Flower_3_Group'),edgeL+2+(i%2)*1.8,edgeB+3+i*1.4,{w:1.8,y:B}))
 // display strip along the front: title sign, the reader's sentences, and the book's own object
 const zf=front+2.6,left=cx-Wd/2+2.2,right=cx+Wd/2-2.2
 const sp=signPost(ST.sign,3.6);sp.position.set(left+1.2,B,zf+1.2);sp.rotation.y=.18;g.add(sp)
 const ts=themedSign(ST.sign,book.t,'Lv.'+L+'  '+'●'.repeat(L)+'○'.repeat(5-L),col,3.4,1.9);ts.position.set(0,3.4,0);sp.add(ts);glowMats.push(ts.userData.face)
 const q0=(book.q||[])[0]
 if(q0){const ss=themedSign(ST.sign,q0.length>16?q0.slice(0,16)+'…':q0,'',col,3.2,.9);ss.position.set(0,2,0);sp.add(ss);glowMats.push(ss.userData.face)}
 // the book's object, big, on its own pedestal at the front-right
 const eh=Math.max(4.5,Math.min(s.y*.62,9))*[.75,.82,.88,.93,.97,1][L]
 const pedC=ST.sign==='stone'?'#d6d0c4':ST.sign==='neon'?'#4a5060':lighten(col,.35)
 // a hand-modelled landmark already carries the book's object, so it gets no separate emblem pedestal
 let em=null
 if(!LM){const ped=mesh(new THREE.CylinderGeometry(2.1,2.4,1,24),toon(pedC));ped.position.set(right-1.6,B+.5,zf);g.add(ped)
 em=await put(g,'ph/'+E.model,right-1.6,zf,{h:eh,ry:-.5+(r()-.5)*.3,y:B+1})}
 if(em){const es=em.userData.size,cap=5.2;if(Math.max(es.x,es.z)>cap)em.scale.multiplyScalar(cap/Math.max(es.x,es.z))
  window.lightEmblem?.(em);if(L>=5)em.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.emissive=new THREE.Color(0xffb84a);m.material.emissiveIntensity=.18}})}
 // one object per saved sentence, on small pedestals in the concept's material
 const taken=new Set(['ph/'+E.model]),shown=[]
 for(const q of book.q||[]){if(shown.length>=3)break;const p=propFor(q,taken);if(p)shown.push(p)}
 const span=(right-4.2)-(left+3.4),step=Math.min(2.6,span/Math.max(1,shown.length))
 shown.forEach((p,i)=>{const x=left+3.6+i*step+step/2-1.3,z=zf+.6
  const pd=mesh(new THREE.BoxGeometry(1.7,1,1.7),toon(pedC));pd.position.set(x,B+.5,z);g.add(pd)
  const pt=plaque(p.word,1.5);pt.position.set(x,B+.5,z+.86);g.add(pt)
  jobs.push(put(g,p.model,x,z,{h:1.8,y:B+1,ry:(r()-.5)*.8}).then(o=>{if(o){const sz=o.userData.size;if(Math.max(sz.x,sz.z)>2)o.scale.multiplyScalar(2/Math.max(sz.x,sz.z));window.lightEmblem?.(o)}}))})
 // quest rewards, in the concept's style
 const postKind=ST.sign
 if(quests.first){const a=new THREE.Vector3(cx-Wd/2+1,B+6,z1-1),b=new THREE.Vector3(cx+Wd/2-1,B+6,z1-1)
  for(const p of [a,b]){const pp=signPost(postKind,6);pp.children[1].visible=false;pp.position.set(p.x+1.5,B,p.z);g.add(pp)}
  const w=wire(a,b,1.3);g.add(w.mesh);glowMats.push(...lanterns(w.curve,9,col,g))}
 if(quests.person){const chars=['Knight','Rogue','Barbarian','Mage','Rogue_Hooded'];jobs.push(put(g,'chars/'+chars[Math.floor(r()*chars.length)],cx+1.5,zf+.8,{h:3.2,y:B,ry:-.3}).catch(()=>null))}
 if(quests.question){const qs=themedSign(postKind,'?','',col,1.4,1.4);qs.position.set(-hx-.3,B+s.y*.35,hz*.3);qs.rotation.y=-Math.PI/2;g.add(qs);glowMats.push(qs.userData.face)}
 if(quests.against){const bn=themedSign(postKind,'반대편에서 읽기','',col,3.2,.8);bn.position.set(0,.9,0);sp.add(bn)}
 if(quests.life)for(let i=0;i<4;i++)jobs.push(put(g,'q/'+(i%2?'Flower_3_Group':'Bush_Common_Flowers'),(i<2?-1:1)*(hx*.6+i%2*1.6),hz+1,{w:1.6,y:B}))
 if(quests.catch||L>=5){const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:D.spriteTex('spark1'),color:0xffc84a,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));halo.scale.set(eh*1.4,eh*1.4,1);halo.position.set(right-1.6,B+1+eh*.55,zf);g.add(halo)
  drift(g,{count:W.weakGPU?24:60,w:6,d:6,h:eh+4,y0:B,x:right-1.6,z:zf,sprite:'spark1',size:.9,color:'#ffd56a',add:true,vy:1,sway:.4,twinkle:true,rand:r})}
 // growth by level: everything around the house comes from the book itself (window.bookProps, chosen by its
 // signature). The concept's stock scenery is put away; a new book's plot is bare and every level adds more of its props.
 {const BP=window.bookProps,SET=BP?BP.set(window.signatureOf?window.signatureOf(book):'books'):null
  const props=scene.children.filter(ch=>ch!==main)
  const mp=main?main.position:new THREE.Vector3()
  props.sort((a,b)=>b.position.distanceTo(mp)-a.position.distanceTo(mp))
  props.forEach(ch=>{ch.visible=false})
  g.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(g.matrixWorld).invert(),boxes=[]
  // solid things only: particles, sprites and wide ground decals would otherwise cover the whole plot
  scene.children.forEach(ch=>{if(!ch.visible)return;const b=new THREE.Box3();ch.updateMatrixWorld(true);ch.traverse(o=>{if(o.isMesh&&!o.isPoints&&!o.isSprite&&o.visible)b.union(new THREE.Box3().setFromObject(o))})
   if(b.isEmpty())return;b.applyMatrix4(inv);const sz=b.getSize(new THREE.Vector3());if((sz.x*sz.z>110&&ch!==main)||sz.y<.25)return;b.expandByScalar(.9);boxes.push(b)})
  const sigSpot=window.bookSignature?new THREE.Vector2(-(hx+5.2),-Math.min(hz*.4,3)):null
  const lo=edgeL+(seaStrip?seaStrip+1:0)+1.6,hi=edgeR-1.6,zb=edgeB+1.6,zfr=front-.8,slots=[]
  for(let x=lo;x<=hi;x+=2.3){slots.push([x,zb]);slots.push([x,zb+2.4])}
  for(let z=zb+4.6;z<=zfr;z+=2.3){slots.push([lo,z]);slots.push([hi,z]);slots.push([lo+2.4,z]);slots.push([hi-2.4,z])}
  const free=slots.filter(([x,z])=>!boxes.some(b=>x>b.min.x&&x<b.max.x&&z>b.min.z&&z<b.max.z)&&!(sigSpot&&Math.hypot(x-sigSpot.x,z-sigSpot.y)<4.6))
  for(let i=free.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[free[i],free[j]]=[free[j],free[i]]}
  const used=[],take=need=>{const k=free.findIndex(([x,z])=>used.every(([u,v])=>Math.hypot(x-u,z-v)>need));if(k<0)return null;const p=free.splice(k,1)[0];used.push(p);return p}
  // props are modelled in true metres; the village is drawn at about 1.8x (the avatar is 4.6 m)
  const K=1.8,plan=[['tall',[0,0,1,2,2,3][L],3.4],['mid',[0,1,1,2,3,3][L],3],['light',[0,1,2,2,3,4][L],2.2],['small',[1,2,4,5,6,8][L],1.9]]
  // a book with a three.js showcase model gets it as the plot's centrepiece from the first level
  if(SET?.hero&&!LM){const p=take(4.2);if(p)jobs.push(Promise.resolve(BP.make(SET.hero)).then(o=>{if(!o)return;o.position.set(p[0],B,p[1]);o.rotation.y=Math.atan2(-p[0],8-p[1]);g.add(o)}).catch(()=>null))}
  if(SET)for(const [kind,n,gap] of plan)for(let i=0;i<n;i++){const p=take(gap),list=SET[kind]||SET.small;if(!p)break;const spec=list[(i+Math.floor(r()*list.length))%list.length]
   jobs.push(Promise.resolve(BP.make(spec)).then(o=>{if(!o)return;o.scale.multiplyScalar(spec.model?1:K);o.position.set(p[0],B,p[1]);o.rotation.y=r()*Math.PI*2;o.userData.anim=(dt,t)=>BP.animate(o,t);g.add(o)}).catch(e=>console.warn('prop',e)))}}
 // the book's own signature piece, chosen from what it is about; clear the concept props from its spot first
 if(window.bookSignature&&!LM){const o={B,cx,cz,top:s.y,sideX:-(hx+5.2),backZ:-Math.min(hz*.4,3),seaX:seaStrip?edgeL+seaStrip*.42:null}
  const id=window.signatureOf(book),spot=new THREE.Vector3(o.sideX,0,o.backZ),local=['dna','egg','rose','books'].includes(id)
  if(local){scene.updateMatrixWorld(true);[...scene.children].forEach(ch=>{if(ch===main)return;const b=new THREE.Box3().setFromObject(ch);if(b.isEmpty())return;const c=b.getCenter(new THREE.Vector3());if(Math.hypot(c.x-spot.x,c.z-spot.z)<4.2)scene.remove(ch)})}
  // the book's piece is the hero of the plot: drawn larger than the house beside it
  const before=g.children.length;window.bookSignature(g,book,o);if(local)g.children.slice(before).forEach(ch=>{ch.scale.multiplyScalar(1.35)})}
 g.userData.anim=(dt,t)=>{const n=W.env?.night?.value||0;glowMats.forEach(m=>{if(m.emissive)m.emissiveIntensity=.45+n*1.2;else if(m.color)m.color.setScalar(.85+n*.3)})}
 await Promise.all(jobs.map(j=>Promise.resolve(j).catch(()=>null)))
 // physically based finish: the house and props pick up soft reflections from the sky instead of reading as clay
 const env=await window.__dream?.env?.().catch(()=>null)
 if(env)g.traverse(o=>{if(!o.isMesh)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(!m.isMeshStandardMaterial||m.userData.pbr)return;m.userData.pbr=1;m.envMap=env;m.envMapIntensity=m.metalness>.5?1:.55;if(m.roughness>=.95)m.roughness=.62;m.needsUpdate=true})})
 ;(window.__dressed||(window.__dressed=[])).push({g,em,book,col,h:s.y,x0:cx-Wd/2+1.5,x1,z0:cz-Dd/2+1.5,z1,flagY:B})
 return {plinth:base,emblem:E.label,front:z1-1.5,side:Math.max(-(cx-Wd/2),cx+Wd/2)}
}
})();
