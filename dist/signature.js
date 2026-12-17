// Book signatures: one large, animated, hand-built piece per book, chosen from what the book is about
// (title, summary, tags and the reader's sentences), so every building reads as its own book from afar.
// 코스모스 gets a ringed planet and constellations over a real observatory, 이기적 유전자 a DNA helix,
// 데미안 a bird breaking out of its egg, 노인과 바다 a leaping marlin, 여행의 이유 a hot-air balloon,
// 어린 왕자 a rose under a glass bell, 서시 wind ribbons and stars. Anything else gets a stack of giant books.
;(function(){
const W=window.__wild,THREE=window.THREE
if(!W||!THREE)return
const lin=c=>new THREE.Color(c).convertSRGBToLinear()
// physically based, not toon: crisp highlights and reflections instead of a clay look
const toon=(c,o={})=>new THREE.MeshStandardMaterial({color:lin(c),roughness:.5,metalness:0,...o})
const glow=(c,i=1)=>new THREE.MeshBasicMaterial({color:lin(c).multiplyScalar(i),toneMapped:false})
const mesh=(g,m,cast=true)=>{const o=new THREE.Mesh(g,m);o.castShadow=cast;o.receiveShadow=true;return o}
const KR='"Pretendard Variable",Pretendard,"Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif'
const night=()=>W.env?.night?.value||0

// ── the observatory itself (main building of the 'observatory' concept)
window.buildObservatory=function(parent,c){
 const g=new THREE.Group(),white=toon('#f1ede4'),stone=toon('#c9c1b3'),dark=toon('#2b3142'),brass=toon('#c79a4a')
 const base=mesh(new THREE.CylinderGeometry(3.4,3.8,1.2,28),stone);base.position.y=.6;g.add(base)
 const tower=mesh(new THREE.CylinderGeometry(2.9,3.1,4.6,28),white);tower.position.y=3.5;g.add(tower)
 for(let i=0;i<6;i++){const a=i/6*Math.PI*2+.3,w=mesh(new THREE.BoxGeometry(.7,1.1,.2),dark);w.position.set(Math.sin(a)*2.95,3.6,Math.cos(a)*2.95);w.rotation.y=a;g.add(w)}
 const door=mesh(new THREE.BoxGeometry(1.3,2.2,.3),toon('#5a3d2b'));door.position.set(0,2.3,3.0);g.add(door)
 const band=mesh(new THREE.TorusGeometry(3.0,.14,8,40),brass);band.rotation.x=Math.PI/2;band.position.y=5.8;g.add(band)
 // the dome turns slowly; the slit and the telescope turn with it
 const dome=new THREE.Group();dome.position.y=5.8;g.add(dome)
 const shell=mesh(new THREE.SphereGeometry(3.0,32,16,0,Math.PI*2,0,Math.PI/2),toon('#dfe5ee'));dome.add(shell)
 const slit=mesh(new THREE.BoxGeometry(1.0,3.3,3.4),dark);slit.position.set(0,1.4,1.2);slit.rotation.x=-.5;dome.add(slit)
 const tube=new THREE.Group();tube.position.set(0,1.1,.3);tube.rotation.x=-.75;dome.add(tube)
 const t1=mesh(new THREE.CylinderGeometry(.42,.55,5.2,18),toon('#3a4258'));t1.position.y=2.2;tube.add(t1)
 const lens=mesh(new THREE.CylinderGeometry(.5,.5,.25,18),glow('#bfe3ff',1.4));lens.position.y=4.85;tube.add(lens)
 const ring2=mesh(new THREE.TorusGeometry(.5,.09,8,20),brass);ring2.rotation.x=Math.PI/2;ring2.position.y=3.9;tube.add(ring2)
 dome.userData.anim=(dt,t)=>{dome.rotation.y=Math.sin(t*.12)*1.2;tube.rotation.x=-.75+Math.sin(t*.21)*.12;lens.material.color.copy(lin('#bfe3ff')).multiplyScalar(1+night()*1.6)}
 const k=(c?.grow||1)*1.05;g.scale.setScalar(k)
 g.position.set(0,0,-1);g.userData.size=new THREE.Vector3(7.6*k,8.8*k,7.6*k)
 parent.add(g);return g
}

// ── signatures
function constellation(n,r,y,col='#fff3c4'){
 const g=new THREE.Group(),pts=[],mat=glow(col,1.6),geo=new THREE.OctahedronGeometry(.32,0)
 let x=-r,z=0
 for(let i=0;i<n;i++){x+=r*2/n*(.7+Math.random()*.6);z=(Math.random()-.5)*r*.6;const yy=y+(Math.random()-.5)*3;const s=new THREE.Mesh(geo,mat);s.position.set(x,yy,z);s.userData.ph=Math.random()*6;g.add(s);pts.push(s.position.clone())}
 const lines=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:lin(col),transparent:true,opacity:.55,toneMapped:false}));g.add(lines)
 g.userData.anim=(dt,t)=>{g.children.forEach(s=>{if(s.isMesh){const k=.8+.35*Math.sin(t*2+s.userData.ph);s.scale.setScalar(k);s.rotation.y+=dt}});lines.material.opacity=.35+.4*night()+.1*Math.sin(t)}
 return g
}
const SIG={
 // 별, 우주: a ringed planet circling over the observatory, and constellations
 cosmos(g,o){
  const p=new THREE.Group();g.add(p)
  const planet=mesh(new THREE.SphereGeometry(2.1,32,20),toon('#e8a86a'));p.add(planet)
  const band=mesh(new THREE.SphereGeometry(2.13,32,6,0,Math.PI*2,1.2,.35),toon('#c9744a'));p.add(band)
  const ring=mesh(new THREE.RingGeometry(2.9,4.4,48),toon('#f1dcae',{side:THREE.DoubleSide,transparent:true,opacity:.9}));ring.rotation.x=Math.PI/2.4;p.add(ring)
  const moon=mesh(new THREE.SphereGeometry(.55,16,12),toon('#d9dde6'));p.add(moon)
  p.userData.anim=(dt,t)=>{const a=t*.18;p.position.set(o.cx+Math.cos(a)*6,o.B+o.top+6+Math.sin(t*.6)*.6,o.cz-2+Math.sin(a)*4);planet.rotation.y+=dt*.3;ring.rotation.z+=dt*.05;moon.position.set(Math.cos(t*.9)*3.6,Math.sin(t*.9)*1.2,Math.sin(t*.9)*3.6)}
  const c1=constellation(7,7,o.B+o.top+11);c1.position.set(o.cx,0,o.cz-6);g.add(c1)
  const c2=constellation(5,4,o.B+o.top+8,'#cfe0ff');c2.position.set(o.cx-9,0,o.cz-2);c2.rotation.y=.7;g.add(c2)
 },
 // 유전자: a slowly turning double helix
 dna(g,o){
  const h=new THREE.Group(),n=22,H=7,R=1.4,a=toon('#6fb6ff'),b=toon('#ff8a7a'),rung=toon('#efe7d6'),ball=new THREE.SphereGeometry(.42,14,10)
  for(let i=0;i<n;i++){const t=i/n*Math.PI*4,y=i/n*H
   const p1=mesh(ball,a);p1.position.set(Math.cos(t)*R,y,Math.sin(t)*R);h.add(p1)
   const p2=mesh(ball,b);p2.position.set(Math.cos(t+Math.PI)*R,y,Math.sin(t+Math.PI)*R);h.add(p2)
   if(i%2===0){const r=mesh(new THREE.CylinderGeometry(.11,.11,R*2,6),rung);r.position.set(0,y,0);r.rotation.z=Math.PI/2;r.rotation.y=-t;h.add(r)}}
  const ped=mesh(new THREE.CylinderGeometry(2.2,2.6,.8,24),toon('#e9e4da'));ped.position.y=.4;h.add(ped);h.children.forEach(m=>{if(m!==ped)m.position.y+=1})
  h.position.set(o.sideX,o.B,o.backZ);h.userData.anim=(dt)=>{h.rotation.y+=dt*.45};g.add(h)
 },
 // 알에서 나오려고 투쟁한다: a cracked egg, a bird half out of it beating its wings
 egg(g,o){
  const e=new THREE.Group(),shell=toon('#f4efe4'),inner=toon('#d8cdb8')
  const low=mesh(new THREE.SphereGeometry(2.6,32,20,0,Math.PI*2,Math.PI*.42,Math.PI*.58),shell);low.scale.y=1.35;low.position.y=2.6*1.35;e.add(low)
  const cap=mesh(new THREE.SphereGeometry(2.6,32,12,0,Math.PI*2,0,Math.PI*.34),shell);cap.scale.y=1.35;e.add(cap)
  // jagged crack along the cut
  for(let i=0;i<14;i++){const a=i/14*Math.PI*2,sh=mesh(new THREE.ConeGeometry(.35,.9,3),shell);sh.position.set(Math.cos(a)*2.45,low.position.y+2.6*1.35*Math.cos(Math.PI*.42)+.3,Math.sin(a)*2.45);sh.rotation.y=-a;e.add(sh)}
  const bird=new THREE.Group(),body=toon('#2f3d5c'),wingM=toon('#4a6a9a',{side:THREE.DoubleSide})
  const torso=mesh(new THREE.SphereGeometry(1.0,18,12),body);torso.scale.set(.9,1.25,.9);bird.add(torso)
  const head=mesh(new THREE.SphereGeometry(.62,16,12),body);head.position.y=1.45;bird.add(head)
  const beak=mesh(new THREE.ConeGeometry(.2,.7,10),toon('#f2b43a'));beak.rotation.x=Math.PI/2;beak.position.set(0,1.42,.7);bird.add(beak)
  const eye=mesh(new THREE.SphereGeometry(.1,8,6),glow('#ffffff'));eye.position.set(.32,1.6,.45);bird.add(eye);const eye2=eye.clone();eye2.position.x=-.32;bird.add(eye2)
  const wing=s=>{const sh=new THREE.Shape();sh.moveTo(0,0);sh.quadraticCurveTo(1.6*s,1.4,3.4*s,.6);sh.quadraticCurveTo(2.2*s,-.2,0,-.5);const w=mesh(new THREE.ShapeGeometry(sh),wingM);w.position.set(.5*s,.4,0);return w}
  const wl=wing(1),wr=wing(-1);bird.add(wl,wr)
  bird.position.y=4.4;e.add(bird)
  cap.rotation.set(Math.PI+.25,0,.2);cap.position.set(3.7,3.4,1.6)
  e.userData.anim=(dt,t)=>{const f=Math.sin(t*5)*.7;wl.rotation.z=f;wr.rotation.z=-f;bird.position.y=4.4+Math.max(0,Math.sin(t*1.3))*.6;bird.rotation.y=Math.sin(t*.7)*.4}
  e.position.set(o.sideX,o.B,o.backZ);g.add(e)
 },
 // 노인과 바다: a marlin leaping out of the sea and back in
 marlin(g,o){
  const f=new THREE.Group(),blue=toon('#3d6fa8'),belly=toon('#d8e4ee'),fin=toon('#2b4f7c',{side:THREE.DoubleSide})
  const body=mesh(new THREE.SphereGeometry(1,24,16),blue);body.scale.set(3.4,1,.8);f.add(body)
  const bel=mesh(new THREE.SphereGeometry(1,24,16,0,Math.PI*2,Math.PI*.55,Math.PI*.45),belly);bel.scale.set(3.3,.95,.78);f.add(bel)
  const bill=mesh(new THREE.ConeGeometry(.16,3.2,8),toon('#2b3c55'));bill.rotation.z=-Math.PI/2;bill.position.x=4.6;f.add(bill)
  const sail=new THREE.Shape();sail.moveTo(-1.6,0);sail.quadraticCurveTo(-.4,2.8,1.6,1.4);sail.lineTo(1.8,0);const s=mesh(new THREE.ShapeGeometry(sail),fin);s.position.y=.7;f.add(s)
  const tail=new THREE.Shape();tail.moveTo(0,0);tail.lineTo(-1.6,1.6);tail.lineTo(-1.1,0);tail.lineTo(-1.6,-1.6);tail.lineTo(0,0);const tl=mesh(new THREE.ShapeGeometry(tail),fin);tl.position.x=-3.2;f.add(tl)
  const eye=mesh(new THREE.SphereGeometry(.14,8,6),glow('#111')),e2=eye.clone();eye.position.set(2.6,.25,.62);e2.position.set(2.6,.25,-.62);f.add(eye,e2)
  const splash=new THREE.Group();for(let i=0;i<10;i++){const d=mesh(new THREE.SphereGeometry(.22,8,6),toon('#e6f4fb'));d.userData.a=i/10*Math.PI*2;splash.add(d)}g.add(splash)
  g.add(f);const x0=o.seaX??o.sideX,z0=o.cz-3
  f.userData.anim=(dt,t)=>{const T=(t*.35)%1,arc=Math.sin(T*Math.PI);f.position.set(x0,o.B-1+arc*7,z0+(T-.5)*12);f.rotation.set(0,Math.PI/2,0);f.rotateZ((.5-T)*2.2);f.visible=T>.02&&T<.98
   splash.position.set(x0,o.B+.2,z0+(T<.5?-6:6));splash.children.forEach(d=>{const k=(T<.15?T/.15:T>.85?(1-T)/.15:0);d.position.set(Math.cos(d.userData.a)*k*2,k*1.6*Math.abs(Math.sin(d.userData.a*3)),Math.sin(d.userData.a)*k*2);d.visible=k>.02})}
 },
 // 여행: a striped hot-air balloon drifting over the house
 balloon(g,o){
  const b=new THREE.Group(),pts=[[.55,0],[1.4,.8],[2.4,2],[2.9,3.4],[2.8,4.6],[2.2,5.6],[1.2,6.3],[.01,6.6]].map(([r,y])=>new THREE.Vector2(r,y))
  const cols=['#e8574a','#f4e1b8','#3c8f7a','#f4e1b8'];for(let k=0;k<8;k++){const seg=mesh(new THREE.LatheGeometry(pts,6,k/8*Math.PI*2,Math.PI*2/8),toon(cols[k%4],{side:THREE.DoubleSide}));b.add(seg)}
  const basket=mesh(new THREE.CylinderGeometry(.8,.65,.9,12),toon('#8a5e3c'));basket.position.y=-1.4;b.add(basket)
  for(let i=0;i<4;i++){const a=i/4*Math.PI*2+.4,r=mesh(new THREE.CylinderGeometry(.03,.03,2.2,4),toon('#5a3d2b'));r.position.set(Math.cos(a)*.7,-.2,Math.sin(a)*.7);r.rotation.z=Math.cos(a)*.25;r.rotation.x=-Math.sin(a)*.25;b.add(r)}
  const flame=mesh(new THREE.ConeGeometry(.25,.7,8),glow('#ffb347',1.6));flame.position.y=-.4;b.add(flame)
  g.add(b);b.userData.anim=(dt,t)=>{b.position.set(o.cx+Math.sin(t*.13)*7,o.B+o.top+5+Math.sin(t*.5)*1.2,o.cz-3+Math.cos(t*.11)*4);b.rotation.y+=dt*.1;flame.scale.setScalar(.8+.3*Math.sin(t*9))}
 },
 // 어린 왕자: a rose under a glass bell, on a tiny planet of its own
 rose(g,o){
  const r=new THREE.Group(),pl=mesh(new THREE.SphereGeometry(2.2,28,18),toon('#c9a77a'));pl.position.y=1.4;r.add(pl)
  for(let i=0;i<3;i++){const a=i*2.1+.4,v=mesh(new THREE.ConeGeometry(.45,.7,10),toon('#7a5a44'));v.position.set(Math.cos(a)*1.6,1.4+Math.sin(.9)*1.9,Math.sin(a)*1.6);v.lookAt(0,1.4,0);v.rotateX(-Math.PI/2);r.add(v)}
  const stem=mesh(new THREE.CylinderGeometry(.07,.09,1.6,6),toon('#3f7a3a'));stem.position.y=4.3;r.add(stem)
  for(const s of [-1,1]){const lf=mesh(new THREE.SphereGeometry(.28,8,6),toon('#4f9a48'));lf.scale.set(1.4,.4,.7);lf.position.set(s*.3,4.1,0);lf.rotation.z=s*.6;r.add(lf)}
  const bloom=new THREE.Group();bloom.position.y=5.15;r.add(bloom)
  for(let i=0;i<9;i++){const p=mesh(new THREE.SphereGeometry(.34,10,8),toon(i<3?'#c42a3a':'#e0475a'));const a=i/9*Math.PI*2*1.6,rr=i<3?.12:.3;p.scale.set(.75,1.1,.5);p.position.set(Math.cos(a)*rr,i<3?.15:0,Math.sin(a)*rr);p.rotation.y=-a;bloom.add(p)}
  const bell=new THREE.Mesh(new THREE.SphereGeometry(1.25,28,18,0,Math.PI*2,0,Math.PI/2),new THREE.MeshPhongMaterial({color:0xdff3ff,transparent:true,opacity:.28,shininess:120,specular:0xffffff,side:THREE.DoubleSide,depthWrite:false}))
  const bellSide=new THREE.Mesh(new THREE.CylinderGeometry(1.25,1.25,1.6,28,1,true),bell.material);bellSide.position.y=4.3;bell.position.y=5.1;r.add(bell,bellSide)
  const knob=mesh(new THREE.SphereGeometry(.18,10,8),toon('#dfe9ef'));knob.position.y=6.4;r.add(knob)
  r.scale.setScalar(1.7);r.position.set(o.sideX,o.B,o.backZ);g.add(r);r.userData.anim=(dt,t)=>{bloom.rotation.y=Math.sin(t*.8)*.25;pl.rotation.y+=dt*.05}
 },
 // 시, 바람, 별: ribbons of wind spiralling up around the house, stars caught in them
 wind(g,o){
  const w=new THREE.Group(),cols=['#ffffff','#cfe3ff','#ffe6f0']
  for(let k=0;k<3;k++){const pts=[];for(let i=0;i<=80;i++){const v=i/80,a=v*Math.PI*3.4+k*2.1,r=5.5+k*.8-v*2;pts.push(new THREE.Vector3(Math.cos(a)*r,v*(o.top+6)+k*.6,Math.sin(a)*r))}
   const rib=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),160,.12,6,false),new THREE.MeshBasicMaterial({color:lin(cols[k]),transparent:true,opacity:.75,toneMapped:false}));w.add(rib)}
  const c=constellation(6,5,o.top+9,'#fff6c8');w.add(c)
  w.position.set(o.cx,o.B,o.cz-2);g.add(w);w.userData.anim=(dt,t)=>{w.rotation.y+=dt*.25}
 },
 // anything else: a stack of three giant books, the title on the top spine
 books(g,o,book){
  const s=new THREE.Group(),c=new THREE.Color(book.c||'#c88'),cols=[c.clone().offsetHSL(.04,0,-.12),c.clone(),c.clone().offsetHSL(-.05,-.1,.12)].map(x=>'#'+x.getHexString())
  let y=0;cols.forEach((col,i)=>{const w=4.6-i*.4,h=1.1+(i===2?.2:0),bk=new THREE.Group()
   const cover=mesh(new THREE.BoxGeometry(w,h,3.4-i*.2),toon(col));bk.add(cover)
   const pages=mesh(new THREE.BoxGeometry(w-.1,h-.24,3.3-i*.2),toon('#f3ecdc'));pages.position.x=.08;bk.add(pages)
   bk.position.y=y+h/2;bk.rotation.y=(i-1)*.18;y+=h;s.add(bk)
   if(i===2){const cv=document.createElement('canvas');cv.width=512;cv.height=128;const x=cv.getContext('2d');x.fillStyle=col;x.fillRect(0,0,512,128);x.fillStyle='#fff';x.font='800 64px '+KR;x.textAlign='center';x.textBaseline='middle';x.fillText(book.t.slice(0,10),256,68)
    const tx=new THREE.CanvasTexture(cv);tx.encoding=THREE.sRGBEncoding;const sp=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tx,toneMapped:false}));sp.position.z=(3.4-i*.2)/2+.02;bk.add(sp)}})
  s.position.set(o.sideX,o.B,o.backZ);g.add(s)
 }
}
const RULES=[['dna',/유전자|DNA|진화|생물|세포|gene|evolution/i],['egg',/알에서|새는|데미안|아브락사스|투쟁/],['rose',/어린 왕자|장미|여우|길들/],['marlin',/노인과 바다|청새치|어부|물고기|고기잡이|marlin/i],
 ['balloon',/여행|떠나|낯선|여정|travel|journey/i],['wind',/서시|윤동주|바람|부끄럼|시집|하늘을 우러러/],['cosmos',/코스모스|우주|별의|은하|천문|행성|cosmos|universe/i]]
// the title decides first; only when it says nothing do the summary, tags and sentences
window.signatureOf=function(book){const t=[book.t,book.summary||'',Array.isArray(book.tags)?book.tags.join(' '):String(book.tags||''),...(book.q||[])].join(' ');return (RULES.find(([,re])=>re.test(book.t))||RULES.find(([,re])=>re.test(t))||['books'])[0]}
window.bookSignature=function(g,book,o){const id=window.signatureOf(book);try{SIG[id](g,o,book)}catch(e){console.warn('signature',id,e)}return id}
})();
