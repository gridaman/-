// Book props: small, carefully shaped objects drawn from what each book is about. They fill a building's plot
// as its level rises, and furnish its room. Physically based materials (roughness, metal, glass, glowing parts)
// and bevelled shapes instead of soft toon blobs.
;(function(){
const THREE=window.THREE,W=window.__wild
if(!THREE)return
const lin=c=>new THREE.Color(c).convertSRGBToLinear()
const MATS={}
const std=(c,o={})=>{const k=c+JSON.stringify(o);return MATS[k]||(MATS[k]=new THREE.MeshStandardMaterial({color:lin(c),roughness:o.r??.55,metalness:o.m??0,emissive:o.e?lin(o.e):new THREE.Color(0),emissiveIntensity:o.ei??1,transparent:!!o.op,opacity:o.op??1,side:o.ds?THREE.DoubleSide:THREE.FrontSide,flatShading:!!o.flat,depthWrite:o.op?false:true}))}
const glass=(c='#dff2ff',op=.28)=>std(c,{r:.06,m:0,op,ds:true})
const BRASS={r:.32,m:.85},IRON={r:.45,m:.7},WOOD={r:.7}
const M=(geo,mat,x=0,y=0,z=0)=>{const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;return o}
const G=(...kids)=>{const g=new THREE.Group();kids.forEach(k=>k&&g.add(k));return g}
// a box with rounded, bevelled edges
function rbox(w,h,d,r=.06,mat){const s=new THREE.Shape(),x=w/2-r,y=h/2-r
 s.moveTo(-x,-h/2);s.lineTo(x,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-y);s.lineTo(w/2,y);s.quadraticCurveTo(w/2,h/2,x,h/2);s.lineTo(-x,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,y);s.lineTo(-w/2,-y);s.quadraticCurveTo(-w/2,-h/2,-x,-h/2)
 const geo=new THREE.ExtrudeGeometry(s,{depth:d-r*2,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:3,curveSegments:6});geo.translate(0,0,-(d-r*2)/2);return M(geo,mat)}
const cyl=(rt,rb,h,mat,seg=24)=>M(new THREE.CylinderGeometry(rt,rb,h,seg),mat)
const flame=(s=1)=>{const f=M(new THREE.SphereGeometry(.07*s,10,8),std('#ffd27a',{e:'#ffb347',ei:2.4}));f.scale.y=1.8;f.castShadow=false;f.userData.flame=true;return f}
const KR='"Pretendard Variable",Pretendard,"Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif'
function label(text,w,h,bg='#efe6d2',fg='#2a2118'){const cv=document.createElement('canvas');cv.width=256;cv.height=Math.round(256*h/w);const x=cv.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,cv.width,cv.height);x.fillStyle=fg;x.font='700 '+Math.round(cv.height*.5)+'px '+KR;x.textAlign='center';x.textBaseline='middle';x.fillText(text,cv.width/2,cv.height*.54)
 const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;return new THREE.MeshStandardMaterial({map:t,roughness:.8})}
function ruled(){const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d');x.fillStyle='#f4eee0';x.fillRect(0,0,128,128);x.strokeStyle='#c96b5a';x.lineWidth=1;for(let i=0;i<10;i++)for(let j=0;j<10;j++)x.strokeRect(8+i*11.2,8+j*11.2,11.2,11.2);const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;return new THREE.MeshStandardMaterial({map:t,roughness:.9})}

// ── shared pieces
function lampPost(head,h=3.4,col='#2b2d33'){const p=G(cyl(.07,.1,h,std(col,IRON)),cyl(.22,.28,.18,std(col,IRON)));p.children[0].position.y=h/2;p.children[1].position.y=.09;head.position.y=h;p.add(head);return p}
function lantern(c='#ffcf7a'){const l=G(cyl(.2,.24,.08,std('#2b2d33',IRON)),M(new THREE.CylinderGeometry(.17,.17,.38,6,1,true),glass('#fff2d0',.35)),M(new THREE.ConeGeometry(.26,.24,6),std('#2b2d33',IRON)),M(new THREE.SphereGeometry(.09,12,10),std(c,{e:c,ei:2.2})))
 l.children[1].position.y=.23;l.children[2].position.y=.54;l.children[3].position.y=.22;const pl=new THREE.PointLight(lin(c),.0,6,2);pl.position.y=.2;pl.userData.nightLight=.7;l.add(pl);return l}
function bookStack(n=4,seed=0){const g=new THREE.Group(),cols=['#8a3b34','#2e4a6b','#c9a24a','#3d5e45','#5b3f6b','#b56a3a'];let y=0
 for(let i=0;i<n;i++){const w=.9+((i*7+seed)%5)*.08,h=.16+((i*3+seed)%3)*.04,d=.62+((i*5+seed)%4)*.05,b=G(rbox(w,h,d,.025,std(cols[(i+seed)%cols.length],{r:.62})),M(new THREE.BoxGeometry(w-.06,h-.05,d-.02),std('#efe7d4',{r:.9})));b.children[1].position.x=.04;b.position.y=y+h/2;b.rotation.y=((i*13+seed)%7-3)*.08;y+=h;g.add(b)}return g}
function crate(w=.9){return G(rbox(w,w*.8,w,.03,std('#9a7048',WOOD)),...[-1,1].map(s=>{const b=M(new THREE.BoxGeometry(w*1.01,.08,.06),std('#6b4a30',WOOD));b.position.set(0,s*w*.25,w*.5);return b}))}

// ── per book
const P={
 cosmos:{
  hero:{model:'tm/PrimaryIonDrive',w:6.5},
  tall:[()=>{// brass telescope on a tripod, pointed at the sky
   const g=new THREE.Group(),legM=std('#3a2a1e',WOOD);for(let i=0;i<3;i++){const a=i/3*Math.PI*2,l=cyl(.04,.05,2.3,legM,8);l.position.set(Math.cos(a)*.45,1.1,Math.sin(a)*.45);l.rotation.set(Math.sin(a)*.2,0,-Math.cos(a)*.2);g.add(l)}
   const head=new THREE.Group();head.position.y=2.25;head.rotation.z=-.65;g.add(head)
   const tube=cyl(.13,.17,2.2,std('#1e2a44',{r:.35,m:.4}),28);tube.rotation.z=Math.PI/2;head.add(tube)
   ;[-.95,0,.95].forEach(x=>{const r=M(new THREE.TorusGeometry(.17,.03,8,28),std('#c79a4a',BRASS));r.rotation.y=Math.PI/2;r.position.x=x;head.add(r)})
   const lens=M(new THREE.CircleGeometry(.15,24),std('#9fd3ff',{r:.05,m:.2,e:'#4aa0ff',ei:.6}));lens.rotation.y=Math.PI/2;lens.position.x=1.11;head.add(lens)
   const eye=cyl(.05,.05,.35,std('#c79a4a',BRASS),12);eye.rotation.z=Math.PI/2;eye.position.x=-1.25;head.add(eye);return g},
   ()=>{// armillary sphere
   const g=G(cyl(.35,.5,.25,std('#2b2d33',IRON)),cyl(.06,.06,1.4,std('#c79a4a',BRASS)));g.children[1].position.y=.8
   const s=new THREE.Group();s.position.y=1.9;g.add(s);[0,1,2].forEach(i=>{const r=M(new THREE.TorusGeometry(.62-i*.04,.025,8,48),std('#c79a4a',BRASS));r.rotation.set(i===0?Math.PI/2:0,i*1.05,i===2?.41:0);s.add(r)})
   s.add(M(new THREE.SphereGeometry(.2,24,16),std('#2c5a8c',{r:.4,m:.2})));s.userData.spin=.25;return g}],
  light:[()=>{const star=M(new THREE.OctahedronGeometry(.28,0),std('#ffe9a8',{e:'#ffd66a',ei:2}));star.scale.y=1.4;star.userData.spin=.8;return lampPost(G(star),3.4)}],
  small:[()=>{const r=M(new THREE.DodecahedronGeometry(.5,1),std('#3b3640',{r:.9,flat:true}));r.scale.set(1.2,.75,1);r.position.y=.32;const g=G(r);for(let i=0;i<5;i++){const v=M(new THREE.SphereGeometry(.05,8,6),std('#7fd0ff',{e:'#56b8ff',ei:2}));const a=i*1.3;v.position.set(Math.cos(a)*.5,.35+(i%2)*.12,Math.sin(a)*.4);g.add(v)}return g},
   ()=>{const g=G(cyl(.18,.24,.5,std('#2b2d33',IRON)));g.children[0].position.y=.25;const p=M(new THREE.SphereGeometry(.34,28,18),std('#d98c5a',{r:.6}));p.position.y=.85;g.add(p);const ring=M(new THREE.RingGeometry(.45,.66,40),std('#e9d3a8',{r:.5,ds:true}));ring.rotation.x=Math.PI/2.3;ring.position.y=.85;g.add(ring);return g},
   ()=>bookStack(3,2)]},
 dna:{
  hero:{model:'tm/gears',w:3.4},
  tall:[{model:'q/CommonTree_3',h:5.2},()=>{const g=new THREE.Group(),a=std('#5fa8ff',{r:.25,m:.1}),b=std('#ff7f6e',{r:.25,m:.1}),geo=new THREE.SphereGeometry(.13,14,10)
   for(let i=0;i<16;i++){const t=i/16*Math.PI*3,y=.5+i*.16;g.add(M(geo,a,Math.cos(t)*.45,y,Math.sin(t)*.45),M(geo,b,-Math.cos(t)*.45,y,-Math.sin(t)*.45));if(i%2===0){const r=cyl(.025,.025,.9,std('#e9e4da'),6);r.rotation.z=Math.PI/2;r.rotation.y=-t;r.position.y=y;g.add(r)}}
   const base=cyl(.5,.6,.3,std('#e9e4da',{r:.4}));base.position.y=.15;g.add(base);g.userData.spin=.4;return g}],
  mid:[()=>{// microscope
   const g=new THREE.Group(),body=std('#f1efea',{r:.35}),dark=std('#24272e',{r:.4,m:.5})
   const base=rbox(.9,.18,.7,.05,body);base.position.y=.09;g.add(base)
   const arm=M(new THREE.TorusGeometry(.5,.09,10,24,Math.PI*.75),body);arm.position.set(-.1,.75,0);arm.rotation.z=-.2;g.add(arm)
   const stage=rbox(.6,.06,.55,.02,dark);stage.position.set(.25,.6,0);g.add(stage)
   const tube=cyl(.08,.1,.8,dark,20);tube.position.set(.3,1.15,0);tube.rotation.z=.35;g.add(tube)
   const ob=cyl(.05,.03,.18,std('#c79a4a',BRASS),12);ob.position.set(.38,.78,0);g.add(ob);return g},
   ()=>{// shelf of specimen jars
   const g=new THREE.Group(),wood=std('#7a5a3e',WOOD);[.05,.75,1.45].forEach(y=>{const s=rbox(1.6,.06,.5,.02,wood);s.position.y=y;g.add(s)})
   ;[-.78,.78].forEach(x=>{const s=rbox(.06,1.5,.5,.02,wood);s.position.set(x,.75,0);g.add(s)})
   const cols=['#7fe0b0','#ffb36b','#9fc6ff','#e48bd0'];for(let r=0;r<2;r++)for(let i=0;i<3;i++){const j=jar(cols[(i+r)%4],.7);j.position.set(-.48+i*.48,.09+r*.7,0);g.add(j)}return g}],
  light:[()=>{const head=G(M(new THREE.CylinderGeometry(.16,.16,.5,20,1,true),glass('#cfefff',.3)),M(new THREE.SphereGeometry(.1,12,10),std('#9ff0ff',{e:'#56e0ff',ei:2.2})),cyl(.2,.2,.06,std('#d8dde3',IRON)));head.children[2].position.y=.28;return lampPost(head,3.2,'#d8dde3')}],
  small:[()=>jar('#7fe0b0'),()=>jar('#ffb36b'),()=>{// petri dishes
   const g=new THREE.Group();for(let i=0;i<3;i++){const d=G(cyl(.3,.3,.06,glass('#eaf6ff',.4),28),cyl(.27,.27,.02,std(['#f2d3a8','#c8e8b0','#f0b8c8'][i],{r:.8}),24));d.position.y=.03+i*.07;d.position.x=i*.04;g.add(d)}return g}]},
 egg:{
  tall:[{model:'q/DeadTree_2',h:5},()=>{// Abraxas: a sun disc with a bird's head on a pole
   const g=G(cyl(.08,.1,3.6,std('#2b2d33',IRON)));g.children[0].position.y=1.8
   const disc=new THREE.Group();disc.position.y=3.8;g.add(disc)
   disc.add(M(new THREE.CylinderGeometry(.55,.55,.1,40),std('#d9a441',BRASS)).rotateX(Math.PI/2))
   for(let i=0;i<16;i++){const ray=M(new THREE.ConeGeometry(.09,.45,6),std('#d9a441',BRASS));const a=i/16*Math.PI*2;ray.position.set(Math.cos(a)*.75,Math.sin(a)*.75,0);ray.rotation.z=a-Math.PI/2;disc.add(ray)}
   const head=M(new THREE.SphereGeometry(.22,16,12),std('#20242c',{r:.4}));head.position.z=.08;disc.add(head);const beak=M(new THREE.ConeGeometry(.07,.3,8),std('#20242c',{r:.4}));beak.rotation.z=-Math.PI/2;beak.position.set(.28,0,.08);disc.add(beak);return g}],
  mid:[()=>{// the two worlds: a light and a dark half
   const g=new THREE.Group(),a=M(new THREE.CylinderGeometry(1,1,.12,48,1,false,0,Math.PI),std('#f1ece2',{r:.4})),b=M(new THREE.CylinderGeometry(1,1,.12,48,1,false,Math.PI,Math.PI),std('#1d2027',{r:.4}));a.position.y=b.position.y=.06;g.add(a,b)
   const e1=egg('#f4efe4',.32),e2=egg('#2a2d35',.32);e1.position.set(0,.12,.45);e2.position.set(0,.12,-.45);g.add(e1,e2);return g},
   ()=>{// a bird on a post, wings half open
   const g=G(cyl(.09,.11,1.6,std('#4a3a2c',WOOD)));g.children[0].position.y=.8;const b=bird();b.position.y=1.75;g.add(b);return g}],
  light:[()=>{// candle stand
   const g=G(cyl(.05,.07,1.6,std('#2b2d33',IRON)),cyl(.32,.36,.06,std('#2b2d33',IRON)));g.children[0].position.y=.8;g.children[1].position.y=.03
   const tray=cyl(.42,.36,.06,std('#2b2d33',IRON));tray.position.y=1.6;g.add(tray)
   for(let i=0;i<5;i++){const a=i/5*Math.PI*2,h=.25+(i%3)*.12,c=cyl(.05,.05,h,std('#f3ead8',{r:.7}),12);c.position.set(Math.cos(a)*.25,1.63+h/2,Math.sin(a)*.25);g.add(c);const f=flame();f.position.set(c.position.x,1.63+h+.1,c.position.z);g.add(f)}
   const pl=new THREE.PointLight(lin('#ffcf7a'),0,5,2);pl.position.y=2.1;pl.userData.nightLight=.6;g.add(pl);return g}],
  small:[()=>egg('#f4efe4',.38,true),()=>egg('#2a2d35',.34),()=>{// a long feather
   const s=new THREE.Shape();s.moveTo(0,0);s.quadraticCurveTo(.22,.6,.05,1.3);s.quadraticCurveTo(-.15,.6,0,0);const f=M(new THREE.ShapeGeometry(s,16),std('#2f3d5c',{r:.6,ds:true}));f.rotation.set(-1.3,0,.3);f.position.y=.05;const q=cyl(.012,.012,1.3,std('#e8e2d6'),6);q.rotation.set(-1.3,0,.3);q.position.set(.01,.12,.63*.27);return G(f)},()=>bookStack(3,5)]},
 marlin:{
  tall:[()=>{// a mast with a furled sail
   const g=G(cyl(.08,.11,5,std('#6b4a30',WOOD)));g.children[0].position.y=2.5;const yard=cyl(.05,.05,2.2,std('#6b4a30',WOOD));yard.rotation.z=Math.PI/2;yard.position.y=4.3;g.add(yard)
   const sail=M(new THREE.CylinderGeometry(.14,.14,2,12),std('#e8dcc2',{r:.9}));sail.rotation.z=Math.PI/2;sail.position.y=4.12;g.add(sail);return g}],
  mid:[()=>{// the marlin's skeleton, what the sharks left
   const g=new THREE.Group(),bone=std('#efe8da',{r:.5})
   const spine=cyl(.05,.05,3.4,bone,8);spine.rotation.z=Math.PI/2;spine.position.y=.55;g.add(spine)
   for(let i=0;i<11;i++){const x=-1.3+i*.26,h=.55-Math.abs(i-4)*.04;[-1,1].forEach(s=>{const r=M(new THREE.TorusGeometry(h,.022,6,12,Math.PI*.55),bone);r.position.set(x,.55,0);r.rotation.set(0,Math.PI/2,s>0?Math.PI*.05:Math.PI*1.4);g.add(r)})}
   const skull=M(new THREE.ConeGeometry(.22,.7,10),bone);skull.rotation.z=-Math.PI/2;skull.position.set(2,.55,0);g.add(skull)
   const bill=cyl(.025,.01,1.3,bone,6);bill.rotation.z=Math.PI/2;bill.position.set(2.95,.55,0);g.add(bill)
   const tail=new THREE.Shape();tail.moveTo(0,0);tail.lineTo(-.55,.55);tail.lineTo(-.35,0);tail.lineTo(-.55,-.55);tail.lineTo(0,0);const t=M(new THREE.ShapeGeometry(tail),std('#efe8da',{r:.5,ds:true}));t.position.set(-1.7,.55,0);g.add(t);return g},
   ()=>{// net hung to dry
   const g=new THREE.Group(),wood=std('#6b4a30',WOOD);[-.9,.9].forEach(x=>{const p=cyl(.06,.07,1.9,wood);p.position.set(x,.95,0);g.add(p)});const bar=cyl(.05,.05,1.9,wood);bar.rotation.z=Math.PI/2;bar.position.y=1.85;g.add(bar)
   const geo=new THREE.PlaneGeometry(1.7,1.4,10,8),P=geo.attributes.position;for(let i=0;i<P.count;i++)P.setZ(i,Math.sin(P.getX(i)*2)*.06+Math.pow(P.getY(i)+.7,2)*-.05)
   const net=M(geo,new THREE.MeshStandardMaterial({color:lin('#c9b98f'),wireframe:true,roughness:.9}));net.position.y=1.15;g.add(net);return g}],
  light:[()=>lampPost(lantern('#ffcf7a'),3.2,'#3a3226')],
  small:[()=>{// coiled rope
   const g=new THREE.Group(),m=std('#b89a68',{r:.95});for(let i=0;i<4;i++){const t=M(new THREE.TorusGeometry(.38-i*.03,.07,8,28),m);t.rotation.x=Math.PI/2;t.position.y=.07+i*.12;g.add(t)}return g},
   ()=>{// crossed oars
   const g=new THREE.Group(),w=std('#8a6440',WOOD);[-.5,.5].forEach(r=>{const o=G(cyl(.035,.035,2.2,w,8),rbox(.26,.6,.05,.02,w));o.children[1].position.y=-1.2;o.rotation.set(Math.PI/2-.05,0,r);o.position.y=.08;g.add(o)});return g},
   ()=>{const c=crate(.8);c.position.y=.32;const f=M(new THREE.SphereGeometry(.2,12,8),std('#5d7fa8',{r:.3,m:.2}));f.scale.set(2,.6,.6);f.position.set(0,.75,0);return G(c,f)}]},
 balloon:{
  hero:{model:'tm/steampunk_camera',w:3.6},
  tall:[{model:'q/CommonTree_4',h:5.2},()=>{// signpost to far places
   const g=G(cyl(.07,.08,3.4,std('#6b4a30',WOOD)));g.children[0].position.y=1.7;['파리','리스본','교토','이스탄불'].forEach((n,i)=>{const b=M(new THREE.BoxGeometry(1.2,.32,.06),label(n,1.2,.32));b.position.set(.45,3-i*.48,0);b.rotation.y=(i%2?-1:1)*(.4+i*.3);b.translateX(.1);g.add(b)});return g}],
  mid:[()=>{// a small balloon tethered to the ground
   const g=new THREE.Group(),pts=[[.25,0],[.6,.35],[.95,.9],[1.05,1.5],[.9,2],[.5,2.35],[.01,2.45]].map(([r,y])=>new THREE.Vector2(r,y))
   for(let k=0;k<8;k++)g.add(M(new THREE.LatheGeometry(pts,4,k/8*Math.PI*2,Math.PI/4),std(k%2?'#f4e1b8':'#d9574a',{r:.5,ds:true})))
   g.children.forEach(m=>m.position.y=1.5);const bk=rbox(.45,.35,.45,.05,std('#8a5e3c',WOOD));bk.position.y=1.05;g.add(bk);const rope=cyl(.01,.01,1,std('#c9b98f'),4);rope.position.y=.5;g.add(rope);g.userData.bob=.6;return g},
   ()=>{// globe on a stand
   const g=G(cyl(.25,.32,.12,std('#6b4a30',WOOD)),cyl(.04,.04,.6,std('#c79a4a',BRASS)));g.children[1].position.y=.36;const s=M(new THREE.SphereGeometry(.38,32,20),std('#4f86a8',{r:.45}));s.position.y=.95;s.userData.spin=.3;g.add(s)
   const m=M(new THREE.TorusGeometry(.44,.02,8,40,Math.PI),std('#c79a4a',BRASS));m.position.y=.95;m.rotation.z=Math.PI/2;g.add(m);return g}],
  light:[()=>lampPost(lantern('#ffd99a'),3.4)],
  small:[()=>suitcase('#a8452f'),()=>suitcase('#2f5a6b'),()=>{const a=suitcase('#c9a24a'),b=suitcase('#3d5e45');b.position.y=.62;b.rotation.y=.3;b.scale.setScalar(.8);return G(a,b)}]},
 rose:{
  tall:[()=>{// a baobab
   const g=new THREE.Group(),bark=std('#8a6a52',{r:.85}),trunk=cyl(.55,.85,3,bark,14);trunk.position.y=1.5;g.add(trunk)
   for(let i=0;i<5;i++){const a=i/5*Math.PI*2,br=cyl(.12,.2,1.3,bark,8);br.position.set(Math.cos(a)*.45,3.3,Math.sin(a)*.45);br.rotation.set(Math.sin(a)*.6,0,-Math.cos(a)*.6);g.add(br)
    const cr=M(new THREE.IcosahedronGeometry(.6,1),std('#5f8a46',{r:.8,flat:true}));cr.position.set(Math.cos(a)*1,3.9,Math.sin(a)*1);cr.scale.y=.6;g.add(cr)}return g}],
  mid:[()=>{// a small volcano, still warm
   const g=new THREE.Group(),c=M(new THREE.CylinderGeometry(.25,.9,.8,20,1,true),std('#6b4f45',{r:.9,flat:true,ds:true}));c.position.y=.4;g.add(c)
   const lava=M(new THREE.CircleGeometry(.24,20),std('#ff7a3a',{e:'#ff5a1a',ei:2}));lava.rotation.x=-Math.PI/2;lava.position.y=.72;g.add(lava);return g},
   ()=>{// the fox's wheat field
   const g=new THREE.Group(),m=std('#e0b44a',{r:.7});for(let i=0;i<26;i++){const s=cyl(.012,.02,.8+((i*7)%5)*.08,m,4),a=i*2.4,r=.15+((i*3)%9)*.07;s.position.set(Math.cos(a)*r,.4,Math.sin(a)*r);s.rotation.z=.15;g.add(s);const ear=M(new THREE.SphereGeometry(.04,6,6),m);ear.scale.y=2.4;ear.position.set(s.position.x+.06,.85,s.position.z);g.add(ear)}return g}],
  light:[()=>{const head=lantern('#ffe39a');return lampPost(head,3.6,'#3a3f52')}],
  small:[()=>{const s=M(new THREE.OctahedronGeometry(.3,0),std('#ffe9a8',{e:'#ffd66a',ei:1.4,m:.3,r:.3}));s.scale.y=1.3;s.position.y=.4;s.userData.spin=.6;return G(s)},
   ()=>{// the box with the sheep inside
   const b=rbox(.8,.55,.6,.03,std('#d9c4a0',{r:.85}));b.position.y=.28;const g=G(b);for(let i=0;i<3;i++){const h=M(new THREE.CircleGeometry(.04,10),std('#2a2118'));h.position.set(-.2+i*.2,.36,.302);g.add(h)}return g},
   ()=>{const r=new THREE.Group(),stem=cyl(.02,.025,.6,std('#3f7a3a'),6);stem.position.y=.3;r.add(stem);for(let i=0;i<7;i++){const p=M(new THREE.SphereGeometry(.09,10,8),std(i<2?'#a81f30':'#d43a4c',{r:.45}));const a=i*.9;p.scale.set(.8,1.1,.5);p.position.set(Math.cos(a)*.05,.66,Math.sin(a)*.05);p.rotation.y=-a;r.add(p)}
    const dome=M(new THREE.SphereGeometry(.3,24,14,0,Math.PI*2,0,Math.PI/2),glass());dome.position.y=.6;const side=M(new THREE.CylinderGeometry(.3,.3,.6,24,1,true),glass());side.position.y=.3;r.add(dome,side);return r}]},
 wind:{
  hero:{model:'tm/tennyson-bust',h:4.2},
  tall:[{model:'q/CommonTree_5',h:5.2},()=>{// stars strung over a post: 별 헤는 밤
   const g=G(cyl(.06,.08,4,std('#3a3f52',IRON)));g.children[0].position.y=2;for(let i=0;i<7;i++){const s=M(new THREE.OctahedronGeometry(.16,0),std('#fff3c4',{e:'#ffe08a',ei:2}));s.position.set(Math.cos(i)*.9,3.1+Math.sin(i*2)*.5,Math.sin(i)*.9);s.userData.spin=1;g.add(s);const w=cyl(.006,.006,.9,std('#888'),3);w.position.set(s.position.x/2,s.position.y+.2,s.position.z/2);w.lookAt(0,4,0);g.add(w)}return g}],
  mid:[()=>{// the well from 자화상: stone ring, water, a small roof
   const g=new THREE.Group(),stone=std('#9a948a',{r:.9});const ring=M(new THREE.CylinderGeometry(.75,.8,.8,24,1,true),std('#9a948a',{r:.9,ds:true}));ring.position.y=.4;g.add(ring)
   const lip=M(new THREE.TorusGeometry(.77,.08,8,28),stone);lip.rotation.x=Math.PI/2;lip.position.y=.8;g.add(lip)
   const water=M(new THREE.CircleGeometry(.72,28),std('#20354a',{r:.05,m:.3}));water.rotation.x=-Math.PI/2;water.position.y=.55;g.add(water)
   const moon=M(new THREE.CircleGeometry(.12,20),std('#fff3c4',{e:'#fff0b0',ei:1.5}));moon.rotation.x=-Math.PI/2;moon.position.set(.2,.56,-.15);g.add(moon)
   ;[-.75,.75].forEach(x=>{const p=cyl(.05,.05,1.9,std('#5a4030',WOOD));p.position.set(x,.95,0);g.add(p)});const roof=M(new THREE.ConeGeometry(1.15,.6,4),std('#3d4a5c',{r:.6}));roof.rotation.y=Math.PI/4;roof.position.y=2.1;g.add(roof);return g},
   ()=>{// desk with the manuscript, written on squared paper
   const g=new THREE.Group(),w=std('#6b4a30',WOOD),top=rbox(1.4,.08,.8,.02,w);top.position.y=.8;g.add(top);[[-.62,-.32],[.62,-.32],[-.62,.32],[.62,.32]].forEach(([x,z])=>{const l=cyl(.04,.04,.8,w,8);l.position.set(x,.4,z);g.add(l)})
   const paper=M(new THREE.BoxGeometry(.6,.04,.44),ruled());paper.position.set(-.15,.86,0);paper.rotation.y=.1;g.add(paper);const pen=cyl(.015,.015,.4,std('#1d2027',{r:.3,m:.6}),8);pen.rotation.set(0,0,Math.PI/2);pen.position.set(.3,.86,.1);pen.rotation.y=.6;g.add(pen);return g}],
  light:[()=>{// wind chimes
   const g=G(cyl(.05,.07,2.8,std('#3a3f52',IRON)));g.children[0].position.y=1.4;const arm=cyl(.03,.03,.8,std('#3a3f52',IRON));arm.rotation.z=Math.PI/2;arm.position.set(.4,2.8,0);g.add(arm)
   const ch=new THREE.Group();ch.position.set(.8,2.75,0);g.add(ch);ch.add(cyl(.18,.18,.03,std('#c79a4a',BRASS)));for(let i=0;i<5;i++){const t=cyl(.025,.025,.35+i*.06,std('#d8dde3',{r:.2,m:.9}),8),a=i/5*Math.PI*2;t.position.set(Math.cos(a)*.13,-.3-i*.03,Math.sin(a)*.13);ch.add(t)}ch.userData.sway=1;return g}],
  small:[{model:'q/Grass_Wispy_Tall',w:1.4},()=>{const g=new THREE.Group();for(let i=0;i<5;i++){const s=rbox(.5,.012,.36,.004,ruled());s.position.set(0,.01+i*.014,0);s.rotation.y=i*.12;g.add(s)}return g},{model:'q/Flower_4_Group',w:1.3}]},
 books:{tall:[{model:'q/CommonTree_3',h:5}],mid:[()=>{const b=bookStack(6,1);return b}],light:[()=>lampPost(lantern(),3.2)],small:[()=>bookStack(3,3),()=>bookStack(2,4),{model:'q/Flower_3_Group',w:1.3}]}
}
function jar(c,s=1){const g=new THREE.Group(),liq=cyl(.17*s,.17*s,.34*s,std(c,{r:.2,e:c,ei:.25,op:.85}),20);liq.position.y=.19*s;g.add(liq,Object.assign(cyl(.2*s,.2*s,.5*s,glass(),24),{}))
 g.children[1].position.y=.25*s;const cap=cyl(.21*s,.21*s,.07*s,std('#d8dde3',IRON),24);cap.position.y=.53*s;g.add(cap);return g}
function egg(c,s=.4,cracked=false){const e=M(new THREE.SphereGeometry(s,28,20,0,Math.PI*2,cracked?Math.PI*.35:0,cracked?Math.PI*.65:Math.PI),std(c,{r:.35,ds:cracked}));e.scale.y=1.3;e.position.y=s*1.25;const g=G(e)
 if(cracked)for(let i=0;i<10;i++){const a=i/10*Math.PI*2,t=M(new THREE.ConeGeometry(s*.14,s*.4,3),std(c,{r:.35}));t.position.set(Math.cos(a)*s*.86,s*1.25+s*1.3*Math.cos(Math.PI*.35)+s*.05,Math.sin(a)*s*.86);g.add(t)}return g}
function bird(){const g=new THREE.Group(),m=std('#2f3d5c',{r:.5}),body=M(new THREE.SphereGeometry(.22,16,12),m);body.scale.set(1.3,.9,.9);g.add(body);const head=M(new THREE.SphereGeometry(.13,14,10),m);head.position.set(.26,.14,0);g.add(head)
 const beak=M(new THREE.ConeGeometry(.04,.14,8),std('#e0a83a'));beak.rotation.z=-Math.PI/2;beak.position.set(.42,.13,0);g.add(beak)
 ;[-1,1].forEach(s=>{const sh=new THREE.Shape();sh.moveTo(0,0);sh.quadraticCurveTo(.3,.4*s,.7,.25*s);sh.quadraticCurveTo(.4,0,0,0);const w=M(new THREE.ShapeGeometry(sh),std('#3f5a8a',{r:.5,ds:true}));w.rotation.x=Math.PI/2;w.position.set(-.05,.08,0);w.rotation.y=s*.3;w.rotation.z=.5;g.add(w)});return g}
function suitcase(c){const g=new THREE.Group(),b=rbox(.8,.55,.32,.06,std(c,{r:.5}));b.position.y=.3;g.add(b);const h=M(new THREE.TorusGeometry(.12,.025,8,16,Math.PI),std('#2a2118',{r:.4}));h.position.y=.6;g.add(h)
 ;[-.22,.22].forEach(x=>{const s=M(new THREE.BoxGeometry(.06,.57,.34),std('#5a3d2b',{r:.6}));s.position.set(x,.3,0);g.add(s)});return g}

// merge a prop's static parts into one mesh per material, so a full plot costs a handful of draw calls
function merge(root){
 root.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(),groups=new Map(),drop=[]
 const moving=o=>{for(let p=o;p&&p!==root;p=p.parent){const u=p.userData;if(u.spin||u.bob||u.sway||u.flame)return true}return false}
 root.traverse(o=>{if(!o.isMesh||Array.isArray(o.material)||moving(o)||o.material.wireframe)return;const k=o.material.uuid;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(o)})
 groups.forEach(list=>{if(list.length<2)return;const pos=[],nor=[],uv=[];let withUv=list.every(o=>o.geometry.attributes.uv)
  list.forEach(o=>{let geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld));if(!geo.attributes.normal)geo.computeVertexNormals()
   pos.push(...geo.attributes.position.array);nor.push(...geo.attributes.normal.array);if(withUv)uv.push(...geo.attributes.uv.array);geo.dispose();drop.push(o)})
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));if(withUv)g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
  const m=new THREE.Mesh(g,list[0].material);m.castShadow=m.receiveShadow=true;root.add(m)})
 drop.forEach(o=>o.parent&&o.parent.remove(o));return root}
// make a prop; model props come through the loader
async function make(spec){if(typeof spec==='function')return merge(spec());const D=window.__dream;if(!D)return null;const h=new THREE.Group();const o=await D.put(h,spec.model,0,0,spec.h?{h:spec.h}:{w:spec.w||1.4});return o?h:null}
// gentle motion for things marked to spin, bob or sway
function animateProps(g,t){g.traverse(o=>{const u=o.userData;if(u.spin)o.rotation.y=t*u.spin;if(u.bob){u.y0??=o.position.y;o.position.y=u.y0+Math.sin(t*u.bob)*.15}if(u.sway)o.rotation.z=Math.sin(t*1.7)*.12;if(u.flame)o.scale.y=1.6+Math.sin(t*14+o.id)*.25;if(u.nightLight!=null&&o.isLight)o.intensity=u.nightLight*(.15+(W?.env?.night?.value||0))})}
window.bookProps={set:id=>P[id]||P.books,make,animate:animateProps,glass,std}
})();
