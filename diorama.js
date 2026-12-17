// Book diorama: each book's building is a small, dense street corner, after the three.js
// webgl_animation_keyframes scene (Littlest Tokyo): a rounded asphalt slab with a street and a
// crosswalk, a raised sidewalk, the book's house beside a taller annex, signboards that carry the
// title and the reader's own sentences, utility poles with sagging wires, rooftop clutter, and the
// book's object standing on the annex roof. Each saved sentence puts a matching object in the shop
// window, and each finished reading quest adds a piece to the corner.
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

window.dressBuilding=async function(g,book,c,main,s){
 const L=c.level,r=seeded(book.t+'#diorama'),col=book.c||'#e08a52',jobs=[],quests=book.quests||{}
 const E=window.emblemOf?window.emblemOf(book):{model:'vintage_oil_lamp',label:'등불'}
 const hx=s.x/2,hz=s.z/2,B=2.2,SW=B+.45 // road top, sidewalk top (high enough to clear the lake)
 // layout: house at origin, annex to its right, street along the front
 const aw=Math.max(7,Math.min(12,s.x*.62)),ad=Math.max(7,Math.min(11,s.z*.85)),ah=Math.max(9,Math.min(17,s.y*.62))
 const ax=hx+aw/2+.8,az=-hz*.1
 const x0=-hx-3.2,x1=ax+aw/2+3,zb=-Math.max(hz,ad/2)-2.6,zs=hz+3.2,z1=zs+7.5
 const Wd=x1-x0,Dd=z1-zb,cx=(x0+x1)/2,cz=(zb+z1)/2
 if(main)main.position.y=SW-.15
 // slab, sidewalk, road paint
 const base=slab(Wd,Dd,B+5.5,3.2,'#3b3638',-5.5);base.position.set(cx,0,cz);g.add(base)
 const road=decal(Wd,Dd,3.2,B+.17,(x,px,cw,ch)=>{x.fillStyle='#3d3839';x.fillRect(0,0,cw,ch)
  for(let i=0;i<900;i++){x.fillStyle=`rgba(255,255,255,${Math.random()*.04})`;x.fillRect(Math.random()*cw,Math.random()*ch,2,2)}
  const sy=(zs-zb)*px,ey=ch,mid=(sy+ey)/2
  x.strokeStyle='#efe9dc';x.lineWidth=px*.16;x.setLineDash([px*1.4,px*1.1]);x.beginPath();x.moveTo(px*2,mid);x.lineTo(cw-px*2,mid);x.stroke();x.setLineDash([])
  x.fillStyle='#f1ece0';for(let i=0;i<6;i++)x.fillRect(px*(1.4+i*1.05),sy+px*.6,px*.6,ey-sy-px*1.2)
  x.fillStyle='rgba(241,236,224,.9)';x.font=`800 ${px*1.3}px ${KR}`;x.textAlign='center';x.textBaseline='middle';x.fillText('천천히',cw*.62,mid+px*1.7)
  x.strokeStyle='#d8c06a';x.lineWidth=px*.12;x.beginPath();x.moveTo(px*.8,sy+px*.25);x.lineTo(cw-px*.8,sy+px*.25);x.stroke()})
 road.position.set(cx,road.position.y,cz);g.add(road)
 const swD=zs-zb,swc=(zb+zs)/2
 const walk=slab(Wd-1.2,swD-.6,SW-B,2.4,'#cfc6b8',B);walk.position.set(cx,0,swc);g.add(walk)
 const tiles=decal(Wd-1.2,swD-.6,2.4,SW+.17,(x,px,cw,ch)=>{x.fillStyle='#d6cdbf';x.fillRect(0,0,cw,ch);x.strokeStyle='#bdb3a4';x.lineWidth=2
  for(let i=0;i<cw;i+=px*1.2){x.beginPath();x.moveTo(i,0);x.lineTo(i,ch);x.stroke()}for(let j=0;j<ch;j+=px*1.2){x.beginPath();x.moveTo(0,j);x.lineTo(cw,j);x.stroke()}
  x.strokeStyle='#e9e2d6';x.lineWidth=px*.3;x.strokeRect(px*.15,px*.15,cw-px*.3,ch-px*.3)})
 tiles.position.set(cx,tiles.position.y,swc);g.add(tiles)

 // annex: tiled tower with windows, shop band, parapet, rooftop clutter
 const floors=Math.max(2,Math.round((ah-2.6)/3.2)),cols=Math.max(2,Math.round(aw/2.6))
 const fT=facade(book,col,floors,cols,aw,ah),fS=facade(book,col,floors,Math.max(2,Math.round(ad/2.6)),ad,ah),roofM=toon('#5d5a57')
 const fM=new THREE.MeshToonMaterial({map:fT,gradientMap:W.toonRamp||null}),sM=new THREE.MeshToonMaterial({map:fS,gradientMap:W.toonRamp||null});if(W.styleToon){W.styleToon(fM,false,true);W.styleToon(sM,false,true)}
 const glowMats=[]
 const annex=new THREE.Group();annex.position.set(ax,SW,az);g.add(annex)
 const box=mesh(new THREE.BoxGeometry(aw,ah,ad),[sM,sM,roofM,roofM,fM,fM]);box.position.y=ah/2;annex.add(box)
 const trim=toon(darken(col,.25))
 for(const [w,d,x,z] of [[aw+.3,.35,0,ad/2],[aw+.3,.35,0,-ad/2],[.35,ad+.3,aw/2,0],[.35,ad+.3,-aw/2,0]]){const p=mesh(new THREE.BoxGeometry(w,.9,d),trim);p.position.set(x,ah+.45,z);annex.add(p)}
 const fh=(ah-2.72)/floors
 for(let f=1;f<=floors;f++){const ledge=mesh(new THREE.BoxGeometry(aw+.25,.18,.5),trim);ledge.position.set(0,ah-f*fh,ad/2+.1);annex.add(ledge)}
 const awning=mesh(new THREE.BoxGeometry(aw*.62,.16,1.6),toon(col));awning.position.set(-aw*.06,2.55,ad/2+.75);awning.rotation.x=.22;annex.add(awning)
 // rooftop: AC units, water tank, antenna
 const ac=toon('#e9e6df');for(let i=0;i<2;i++){const u=mesh(new THREE.BoxGeometry(1.4,.9,.9),ac);u.position.set(-aw/2+1.2+i*1.7,ah+.45,-ad/2+1);annex.add(u);const fan=mesh(new THREE.CylinderGeometry(.32,.32,.05,12),toon('#6b6a66'));fan.rotation.x=Math.PI/2;fan.position.set(u.position.x,u.position.y,u.position.z+.46);annex.add(fan)}
 jobs.push(put(annex,'city/watertower',aw/2-1.8,-ad/2+1.8,{h:4.2,y:ah}))
 // facade clutter: wall AC units, a drainpipe, a vending machine at the shop front
 for(let f=0;f<Math.min(floors,3);f++){const u=mesh(new THREE.BoxGeometry(1.1,.75,.6),ac);u.position.set(aw/2+.32,ah-(f*fh+fh*.55),-ad*.15+(f%2)*1.4);u.rotation.y=Math.PI/2;annex.add(u)}
 const pipe=mesh(new THREE.CylinderGeometry(.13,.13,ah,8),toon('#5b6268'));pipe.position.set(-aw/2+.25,ah/2,ad/2+.2);annex.add(pipe)
 {const cv=document.createElement('canvas');cv.width=128;cv.height=256;const x=cv.getContext('2d');x.fillStyle=col;x.fillRect(0,0,128,256);x.fillStyle='#f8f4ea';x.fillRect(10,14,108,120)
  const cans=['#e4574a','#3d7fd0','#f2b134','#47a36b','#8a5bd1','#e88b3a'];for(let i=0;i<12;i++){x.fillStyle=cans[i%6];x.fillRect(18+(i%4)*25,22+Math.floor(i/4)*38,16,30)}
  x.fillStyle='#2b2523';x.fillRect(14,150,100,26);x.fillRect(30,200,68,30);x.fillStyle='#fff';x.font='700 18px '+KR;x.textAlign='center';x.fillText('책 음료',64,169)
  const fm=new THREE.MeshBasicMaterial({map:canvasTex(cv),toneMapped:false}),sm=toon(darken(col,.2)),vm=mesh(new THREE.BoxGeometry(1.4,2.6,1),[sm,sm,sm,sm,fm,sm]);vm.position.set(aw/2-1,1.3,ad/2+.55);annex.add(vm);glowMats.push(fm)}
 const ant=mesh(new THREE.CylinderGeometry(.05,.05,3.4,4),toon('#3a3c40'));ant.position.set(aw/2-.6,ah+1.7,ad/2-.6);annex.add(ant)
 // the book's object on the annex roof
 const eh=Math.max(5,Math.min(ah*.95,aw*1.2))*[.72,.8,.86,.92,.96,1][L]
 let em=await put(annex,'ph/'+E.model,0,.3,{h:eh,ry:-.4+(r()-.5)*.3,y:ah+.9})
 if(em){const es=em.userData.size,cap=aw*1.45;if(Math.max(es.x,es.z)>cap){em.scale.multiplyScalar(cap/Math.max(es.x,es.z))}
  window.lightEmblem?.(em);if(L>=5)em.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.emissive=new THREE.Color(0xffb84a);m.material.emissiveIntensity=.18}})
  const ped=mesh(new THREE.CylinderGeometry(Math.min(aw,ad)*.36,Math.min(aw,ad)*.4,.9,24),toon(lighten(col,.35)));ped.position.y=ah+.45;annex.add(ped)}
 // vertical title sign on the annex corner, horizontal sentence sign over the house door
 const vs=vSign(book.t,'#fbf6ea',col,Math.min(ah*.6,7));vs.position.set(aw/2+.35,ah*.55,ad/2-.6);annex.add(vs)
 for(const dy of [-1,1]){const brk=mesh(new THREE.BoxGeometry(.7,.12,.12),toon('#3a3c40'));brk.position.set(aw/2+.3,ah*.55+dy*Math.min(ah*.6,7)*.38,ad/2-.6);annex.add(brk)}
 glowMats.push(vs.userData.glow)
 const q0=(book.q||[])[0]
 const hs=hSign(q0?(q0.length>14?q0.slice(0,14)+'…':q0):'『'+book.t+'』',darken(col,.1),'#fff8ea',Math.min(9,s.x*.9),1.5);hs.position.set(-hx*.1,Math.min(s.y*.42,7.5)+SW,hz+1.6);g.add(hs);glowMats.push(...[].concat(hs.material).filter(m=>m.map))
 const sp=mesh(new THREE.BoxGeometry(.12,.12,1.9),toon('#3a3c40'));sp.position.set(-hx*.1,hs.position.y+.8,hz+.8);g.add(sp)

 // level plate on a post at the street corner
 const lv=hSign('Lv.'+L+'  '+'●'.repeat(L)+'○'.repeat(5-L),'#fdfbf7',L>=5?'#c27a0c':'#b0492a',3.6,1.1);lv.position.set(x0+2.2,SW+3.4,zs-.6);lv.rotation.y=.25;g.add(lv)
 const lp=mesh(new THREE.CylinderGeometry(.08,.08,3.4,6),toon('#3a3c40'));lp.position.set(x0+2.2,SW+1.7,zs-.6);g.add(lp)

 // poles, wires, street furniture
 const P1=pole(13.5),P2=pole(13.5);P1.position.set(x0+1.2,B,z1-1.4);P2.position.set(x1-1.2,B,z1-1.4);g.add(P1,P2)
 const top1=new THREE.Vector3(x0+1.2,B+13.5-.4,z1-1.4),top2=new THREE.Vector3(x1-1.2,B+13.5-.4,z1-1.4)
 const roofA=new THREE.Vector3(ax-aw/2,SW+ah-.5,az+ad/2),roofB=new THREE.Vector3(ax+aw/2,SW+ah-.8,az+ad/2)
 const ws=[[top1,top2,1.4],[top1.clone().add(new THREE.Vector3(.6,0,0)),top2.clone().add(new THREE.Vector3(-.6,0,0)),1.9],[top1,roofA,1.2],[top2,roofB,.9],[top1.clone().setY(top1.y-1),new THREE.Vector3(-hx,SW+s.y*.5,0),1.4]]
 ws.forEach(([a,b,sg])=>g.add(wire(a,b,sg).mesh))
 jobs.push(put(g,'city/streetlight',x1-3,zs-.8,{h:7.5,ry:Math.PI,y:SW}),put(g,'city/firehydrant',x1-1.5,zs-.8,{h:1.1,y:SW}),
  put(g,'city/trash_A',ax+aw/2+1.6,zb+1.8,{h:1.5,y:SW}),put(g,'city/box_A',ax+aw/2+1.5,zs-1.6,{h:1,y:SW,ry:.4}),put(g,'city/box_B',ax+aw/2+1.9,zs-2.6,{h:.9,y:SW,ry:-.3}),
  put(g,'restaurant/crate_tomatoes',ax-aw*.3,az+ad/2+1.6,{w:1.5,y:SW}),put(g,'restaurant/crate_carrots',ax+aw*.05,az+ad/2+1.6,{w:1.5,y:SW,ry:.1}))
 // planters along the house front
 for(const k of [-1,1]){const px=k*hx*.78,pz=hz+.6;const pl=mesh(new THREE.BoxGeometry(2,.8,.9),toon('#7a5236'));pl.position.set(px,SW+.4,pz);g.add(pl);jobs.push(put(g,k<0?'q/Bush_Common_Flowers':'q/Bush_Common',px,pz,{w:2.1,y:SW+.7}))}
 if(L===0)jobs.push(put(g,'medieval/building_scaffolding',0,-1,{w:s.x*1.15,h:s.y*1.05,y:SW-.15}))

 // shop window: one object per saved sentence, on small pedestals along the sidewalk with a word plaque
 const taken=new Set(['ph/'+E.model]),shown=[]
 for(const q of book.q||[]){if(shown.length>=4)break;const p=propFor(q,taken);if(p)shown.push(p)}
 const slotX=i=>-hx+1.2+i*2.6
 shown.forEach((p,i)=>{const x=slotX(i),z=zs-1.05
  const ped=mesh(new THREE.BoxGeometry(1.8,1.1,1.8),toon('#efe7da'));ped.position.set(x,SW+.55,z);g.add(ped)
  const pt=plaque(p.word,1.6);pt.position.set(x,SW+.55,z+.91);g.add(pt)
  jobs.push(put(g,p.model,x,z,{h:1.9,y:SW+1.1,ry:(r()-.5)*.8}).then(o=>{if(o){const sz=o.userData.size;if(Math.max(sz.x,sz.z)>2.2)o.scale.multiplyScalar(2.2/Math.max(sz.x,sz.z));window.lightEmblem?.(o)}}))})

 // quest rewards
 if(quests.first){const w=wire(new THREE.Vector3(x0+1.2,B+9.5,z1-1.4),new THREE.Vector3(x1-1.2,B+9.5,z1-1.4),1.6);g.add(w.mesh);glowMats.push(...lanterns(w.curve,10,col,g))
  const w2=wire(new THREE.Vector3(x0+1.2,B+9.5,z1-1.4),new THREE.Vector3(ax-aw/2,SW+ah*.7,az+ad/2),1.1);g.add(w2.mesh);glowMats.push(...lanterns(w2.curve,6,lighten(col,.25),g))}
 if(quests.person){const chars=['Knight','Rogue','Barbarian','Mage','Rogue_Hooded'],who=chars[Math.floor(r()*chars.length)]
  jobs.push(put(g,'chars/'+who,x1-4.4,zs-1.6,{h:3.2,y:SW,ry:-.5}).catch(()=>null))
  const ped=mesh(new THREE.CylinderGeometry(.9,1,.4,16),toon('#efe7da'));ped.position.set(x1-4.4,SW+.2,zs-1.6);g.add(ped)}
 if(quests.question){const qs=hSign('?','#1f2a36','#7fe0ff',1.6,1.6);qs.position.set(ax-aw/2-.2,SW+ah*.4,az+ad/2-1.2);qs.rotation.y=-Math.PI/2;g.add(qs);glowMats.push(...[].concat(qs.material).filter(m=>m.map))}
 if(quests.against){const ban=hSign('반대편에서 읽기','#fff3d6',darken(col,.2),aw*.8,1.3);ban.position.set(0,ah*.82,ad/2+.2);annex.add(ban)}
 if(quests.life)for(let f=0;f<Math.min(floors,2);f++)for(const k of [-1,1]){const y=ah-(f*fh+fh*.76)-.3,bx=mesh(new THREE.BoxGeometry(aw*.3,.45,.6),toon('#7a5236'));bx.position.set(k*aw*.25,y,ad/2+.32);annex.add(bx);jobs.push(put(annex,'q/Flower_3_Group',k*aw*.25,ad/2+.32,{w:aw*.28,y:y+.2}))}
 if(quests.catch||L>=5){const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:D.spriteTex('spark1'),color:0xffc84a,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));halo.scale.set(eh*1.3,eh*1.3,1);halo.position.set(0,ah+eh*.55,0);annex.add(halo)
  drift(annex,{count:W.weakGPU?24:60,w:aw*1.4,d:ad*1.4,h:eh+4,y0:ah,sprite:'spark1',size:.9,color:'#ffd56a',add:true,vy:1,sway:.4,twinkle:true,rand:r,z:0})}

 // signs and lanterns glow brighter at night
 g.userData.anim=(dt,t)=>{const n=W.env?.night?.value||0;glowMats.forEach(m=>{if(m.emissive)m.emissiveIntensity=.45+n*1.2;else if(m.color)m.color.setScalar(.82+n*.35)})}
 await Promise.all(jobs.map(j=>Promise.resolve(j).catch(()=>null)))
 ;(window.__dressed||(window.__dressed=[])).push({g,em,book,col,h:ah,x0:ax-aw/2+.4,x1,z0:az-ad/2+.4,z1,flagY:SW+ah+.9})
 return {plinth:base,emblem:E.label,front:z1-1.5,side:Math.max(-x0,x1)}
}
})();
