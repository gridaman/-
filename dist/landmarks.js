// Book landmarks: one hand-modelled diorama per book, drawn from the Higgsfield concept art in town/concepts/.
// 어린 왕자 a little planet with a mossy cottage, glowing volcanoes and a rose under glass; 노인과 바다 a fishing
// shack on stilts with a skiff and a marlin skeleton; 데미안 a gothic chapel, a stained-glass bird and a cracked egg;
// 서시 a hanok study on dry grass with a pine, a wind chime and star lamps; 코스모스 a stone observatory with a
// brass telescope; 이기적 유전자 a glass lab around a glowing helix; 여행의 이유 a travel station with a balloon on its roof.
// Static parts are merged per material so each landmark costs a few draw calls; flames, the helix, the balloon,
// the chime and the water stay live.
;(function(){
const THREE=window.THREE,W=window.__wild
if(!THREE||!W)return
const PI=Math.PI,V=(x,y,z)=>new THREE.Vector3(x,y,z)
const lin=c=>new THREE.Color(c).convertSRGBToLinear()
function rng(s){let a=s>>>0||1;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hash=s=>{let h=2166136261;for(const ch of s)h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0}

// ── canvas textures
const TEX={}
function shade(hex,k){const c=new THREE.Color(hex);c.lerp(k>0?new THREE.Color(1,1,1):new THREE.Color(0,0,0),Math.abs(k));return '#'+c.getHexString()}
function rr(x,X,Y,w,h,r){r=Math.min(r,w/2,h/2);x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath()}
function speck(x,w,h,r,col,amt,n,sz=2,a=.35){x.globalAlpha=a;for(let i=0;i<n;i++){x.fillStyle=shade(col,(r()-.5)*amt);x.fillRect(r()*w,r()*h,sz*(.5+r()),sz*(.5+r()))}x.globalAlpha=1}
function tex(key,w,h,draw){if(TEX[key])return TEX[key];const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');draw(x,w,h,rng(hash(key)))
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(8,W.renderer?.capabilities?.getMaxAnisotropy?.()||4);t.__bump=/^(planks|stone|tiles|giwa|cobble|dirt|moss|dryGrass|concrete|stucco|wicker|bark)/.test(key);return TEX[key]=t}
const T={
 planks:col=>tex('planks'+col,256,256,(x,w,h,r)=>{const n=6,bw=w/n
  for(let i=0;i<n;i++){const c=shade(col,(r()-.5)*.3);x.fillStyle=c;x.fillRect(i*bw,0,bw,h)
   x.globalAlpha=.3;x.strokeStyle=shade(c,-.3);for(let k=0;k<7;k++){const gx=i*bw+4+r()*(bw-8);x.lineWidth=.5+r();x.beginPath();x.moveTo(gx,0);x.bezierCurveTo(gx+(r()-.5)*9,h*.3,gx+(r()-.5)*9,h*.7,gx,h);x.stroke()}x.globalAlpha=1
   x.fillStyle=shade(col,-.6);x.fillRect(i*bw,0,2.5,h);const cut=r()*h;x.fillRect(i*bw,cut,bw,2)
   for(const yy of [cut-9,cut+11])for(const xx of [i*bw+8,i*bw+bw-9]){x.beginPath();x.arc(xx,(yy+h)%h,1.7,0,7);x.fill()}}}),
 stone:(col,rows=6)=>tex('stone'+col+rows,256,256,(x,w,h,r)=>{x.fillStyle=shade(col,-.5);x.fillRect(0,0,w,h);const rh=h/rows
  for(let j=0;j<rows;j++){let xx=-r()*40;while(xx<w){const bw=28+r()*42,c=shade(col,(r()-.5)*.32);for(const o of [0,-w,w]){x.fillStyle=c;rr(x,xx+o+2,j*rh+2,bw-4,rh-4,6);x.fill();x.fillStyle=shade(c,.16);x.globalAlpha=.55;x.fillRect(xx+o+5,j*rh+3,bw-10,3);x.globalAlpha=1}xx+=bw}}
  speck(x,w,h,r,col,.5,1400)}),
 tiles:(col,rows=8,cols=7)=>tex('tiles'+col+rows,256,256,(x,w,h,r)=>{x.fillStyle=shade(col,-.5);x.fillRect(0,0,w,h);const rh=h/rows,cw=w/cols
  for(let j=0;j<rows;j++)for(let i=-1;i<=cols;i++){const xx=i*cw+(j%2)*cw/2,c=shade(col,(r()-.5)*.28);x.fillStyle=c;rr(x,xx+1.5,j*rh+1,cw-3,rh+4,4);x.fill();x.fillStyle=shade(c,-.4);x.fillRect(xx+1.5,j*rh+rh-2,cw-3,2.5)}
  speck(x,w,h,r,col,.4,600)}),
 giwa:()=>tex('giwa',256,256,(x,w,h,r)=>{const n=9,cw=w/n
  for(let i=0;i<n;i++){const g=x.createLinearGradient(i*cw,0,i*cw+cw,0);g.addColorStop(0,'#24282e');g.addColorStop(.3,'#6c7682');g.addColorStop(.55,'#4a525c');g.addColorStop(1,'#1d2025');x.fillStyle=g;x.fillRect(i*cw,0,cw,h)}
  for(let j=0;j<7;j++){x.fillStyle='rgba(0,0,0,.4)';x.fillRect(0,j*h/7,w,2.5);x.fillStyle='rgba(255,255,255,.08)';x.fillRect(0,j*h/7+3,w,2)}speck(x,w,h,r,'#555c66',.5,500)}),
 cobble:col=>tex('cobble'+col,256,256,(x,w,h,r)=>{x.fillStyle=shade(col,-.5);x.fillRect(0,0,w,h);const n=8,s=w/n
  for(let j=0;j<n;j++)for(let i=-1;i<=n;i++){const xx=i*s+(j%2)*s/2,c=shade(col,(r()-.5)*.35);x.fillStyle=c;rr(x,xx+2,j*s+2,s-4,s-4,7);x.fill();x.fillStyle=shade(c,.15);x.globalAlpha=.5;rr(x,xx+4,j*s+3,s-9,5,3);x.fill();x.globalAlpha=1}
  speck(x,w,h,r,col,.5,900)}),
 dirt:()=>tex('dirt',256,256,(x,w,h,r)=>{x.fillStyle='#8a6a4c';x.fillRect(0,0,w,h);for(let i=0;i<60;i++){x.fillStyle=shade('#7d5d42',(r()-.5)*.4);x.globalAlpha=.35;x.beginPath();x.arc(r()*w,r()*h,6+r()*22,0,7);x.fill()}x.globalAlpha=1
  speck(x,w,h,r,'#8a6a4c',.6,2400,2.5,.5);for(let i=0;i<40;i++){x.fillStyle=shade('#8e8a84',(r()-.5)*.3);x.beginPath();x.ellipse(r()*w,r()*h,2+r()*4,1.5+r()*3,r()*3,0,7);x.fill()}}),
 moss:()=>tex('moss',256,256,(x,w,h,r)=>{x.fillStyle='#5d7a33';x.fillRect(0,0,w,h);for(let i=0;i<3000;i++){x.fillStyle=['#6f9140','#4d6a2a','#87a850','#5a7a30'][i%4];x.globalAlpha=.55;x.beginPath();x.arc(r()*w,r()*h,1+r()*2.6,0,7);x.fill()}x.globalAlpha=1}),
 dryGrass:()=>tex('dryGrass',256,256,(x,w,h,r)=>{x.fillStyle='#b39a4e';x.fillRect(0,0,w,h);x.lineWidth=1.2;for(let i=0;i<2600;i++){const X=r()*w,Y=r()*h;x.strokeStyle=['#c9b060','#9c843e','#d8c27a','#857235'][i%4];x.globalAlpha=.6;x.beginPath();x.moveTo(X,Y);x.lineTo(X+(r()-.5)*4,Y-4-r()*7);x.stroke()}x.globalAlpha=1}),
 concrete:()=>tex('concrete',256,256,(x,w,h,r)=>{x.fillStyle='#c4c2bd';x.fillRect(0,0,w,h);speck(x,w,h,r,'#c4c2bd',.25,3000,3,.4);for(let i=0;i<14;i++){x.fillStyle='rgba(90,85,80,.07)';x.beginPath();x.arc(r()*w,r()*h,10+r()*30,0,7);x.fill()}}),
 stucco:col=>tex('stucco'+col,256,256,(x,w,h,r)=>{x.fillStyle=col;x.fillRect(0,0,w,h);speck(x,w,h,r,col,.18,3500,3,.45);for(let i=0;i<10;i++){x.fillStyle='rgba(120,90,60,.06)';x.beginPath();x.arc(r()*w,r()*h,14+r()*40,0,7);x.fill()}}),
 wicker:()=>tex('wicker',128,128,(x,w,h,r)=>{x.fillStyle='#6b4a2a';x.fillRect(0,0,w,h);const s=16;for(let j=0;j<w/s;j++)for(let i=0;i<w/s;i++){const v=(i+j)%2;x.fillStyle=v?'#b98a52':'#a57944';rr(x,i*s+1,j*s+1,s-2,s-2,4);x.fill();x.strokeStyle='rgba(60,40,20,.5)';x.beginPath();if(v){x.moveTo(i*s+3,j*s+s/2);x.lineTo(i*s+s-3,j*s+s/2)}else{x.moveTo(i*s+s/2,j*s+3);x.lineTo(i*s+s/2,j*s+s-3)}x.stroke()}}),
 bark:()=>tex('bark',128,256,(x,w,h,r)=>{x.fillStyle='#5a4230';x.fillRect(0,0,w,h);for(let i=0;i<120;i++){x.strokeStyle=['#3c2b1f','#6e5340','#4a3526'][i%3];x.lineWidth=1+r()*3;x.globalAlpha=.7;const X=r()*w;x.beginPath();x.moveTo(X,0);x.bezierCurveTo(X+(r()-.5)*12,h*.3,X+(r()-.5)*12,h*.7,X,h);x.stroke()}x.globalAlpha=1}),
 water:()=>tex('water',256,256,(x,w,h,r)=>{const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#3fc6d0');g.addColorStop(1,'#2aa7c0');x.fillStyle=g;x.fillRect(0,0,w,h)
  x.strokeStyle='rgba(235,255,255,.5)';for(let i=0;i<70;i++){x.lineWidth=.8+r()*1.6;const X=r()*w,Y=r()*h,L=10+r()*30;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+L/2,Y-3,X+L,Y);x.stroke()}}),
 sail:()=>tex('sail',256,256,(x,w,h,r)=>{x.fillStyle='#e9dcc0';x.fillRect(0,0,w,h);speck(x,w,h,r,'#e9dcc0',.2,2000,3,.4)
  for(const [X,Y,a,b,c] of [[30,40,70,60,'#d8c39a'],[150,150,60,70,'#cdb58a'],[60,170,50,45,'#e2d2ae']]){x.fillStyle=c;x.fillRect(X,Y,a,b);x.strokeStyle='#8a7350';x.setLineDash([4,4]);x.lineWidth=1.5;x.strokeRect(X+3,Y+3,a-6,b-6);x.setLineDash([])}
  x.strokeStyle='rgba(120,100,70,.35)';for(let i=1;i<5;i++){x.beginPath();x.moveTo(0,i*h/5);x.lineTo(w,i*h/5);x.stroke()}}),
 stained:()=>tex('stained',256,512,(x,w,h,r)=>{x.fillStyle='#1b1430';x.fillRect(0,0,w,h)
  const cols=['#3b2a9a','#5636b8','#2f5fc4','#7a3fc0','#2a3f9e','#4a2c8c'];for(let i=0;i<90;i++){x.fillStyle=cols[i%cols.length];x.beginPath();const X=r()*w,Y=r()*h;x.moveTo(X,Y);x.lineTo(X+20+r()*30,Y+(r()-.5)*30);x.lineTo(X+(r()-.5)*30,Y+24+r()*30);x.closePath();x.fill();x.strokeStyle='#120c1e';x.lineWidth=3;x.stroke()}
  // the egg breaking and the bird rising out of it
  x.fillStyle='#f1e6cf';x.beginPath();x.ellipse(w/2,h*.78,52,40,0,0,PI);x.fill();x.strokeStyle='#120c1e';x.lineWidth=4;x.stroke()
  x.beginPath();x.moveTo(w/2-52,h*.78);for(let i=0;i<=8;i++)x.lineTo(w/2-52+i*13,h*.78+(i%2?-14:0));x.stroke()
  for(const s of [-1,1]){x.fillStyle=s<0?'#ff8a2a':'#ffb03a';x.beginPath();x.moveTo(w/2,h*.5);for(let k=0;k<5;k++)x.lineTo(w/2+s*(30+k*20),h*.5-90+k*22-(k%2?0:14));x.lineTo(w/2+s*20,h*.58);x.closePath();x.fill();x.stroke()}
  x.fillStyle='#f6efe0';x.beginPath();x.ellipse(w/2,h*.55,24,48,0,0,7);x.fill();x.stroke();x.beginPath();x.arc(w/2,h*.43,16,0,7);x.fill();x.stroke()
  x.fillStyle='#e0402a';x.beginPath();x.moveTo(w/2-4,h*.43);x.lineTo(w/2+14,h*.44);x.lineTo(w/2-4,h*.45);x.fill()
  for(let i=0;i<10;i++){x.fillStyle=['#e0402a','#ff9b2e','#d63a6a'][i%3];x.fillRect(16+r()*30,40+i*44,14,30);x.fillRect(w-46+r()*20,40+i*44,14,30)}
  x.strokeStyle='#120c1e';x.lineWidth=6;x.strokeRect(3,3,w-6,h-6)}),
 rose:()=>tex('roseWin',256,256,(x,w,h)=>{x.fillStyle='#1b1430';x.fillRect(0,0,w,h);for(let i=0;i<12;i++){x.fillStyle=['#d33f2a','#ff9b2e','#3a5fd0','#7a3fc0'][i%4];x.beginPath();x.moveTo(w/2,h/2);x.arc(w/2,h/2,120,i/12*PI*2,(i+1)/12*PI*2);x.fill();x.strokeStyle='#120c1e';x.lineWidth=5;x.stroke()}
  x.fillStyle='#ffd27a';x.beginPath();x.arc(w/2,h/2,30,0,7);x.fill();x.stroke()}),
 gores:()=>tex('gores',512,256,(x,w,h)=>{const c=['#c8463a','#ecd8a8','#3a6aa8','#ecd8a8'],n=16
  for(let i=0;i<n;i++){x.fillStyle=c[i%4];x.fillRect(i*w/n,0,w/n+1,h);x.fillStyle='rgba(0,0,0,.18)';x.fillRect(i*w/n,0,2,h)}
  x.fillStyle='rgba(255,255,255,.12)';for(let j=0;j<6;j++)x.fillRect(0,j*h/6,w,2)}),
 net:()=>tex('net',128,128,(x,w,h)=>{x.clearRect(0,0,w,h);x.strokeStyle='#cdb68a';x.lineWidth=2.2;for(let i=-8;i<16;i++){x.beginPath();x.moveTo(i*16,0);x.lineTo(i*16+h,h);x.stroke();x.beginPath();x.moveTo(i*16,h);x.lineTo(i*16+h,0);x.stroke()}}),
 awning:()=>tex('awning',128,64,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?'#f4efe4':'#c8463a';x.fillRect(i*w/8,0,w/8,h)}}),
 chart:()=>tex('chart',256,256,(x,w,h,r)=>{x.fillStyle='#e8d6ae';x.fillRect(0,0,w,h);speck(x,w,h,r,'#e8d6ae',.25,1500,3,.4);x.strokeStyle='#7a5c3a';x.lineWidth=1.4;x.strokeRect(12,12,w-24,h-24)
  for(let k=0;k<5;k++){const pts=[];for(let i=0;i<4;i++)pts.push([30+r()*(w-60),30+r()*(h-60)]);x.beginPath();pts.forEach(([X,Y],i)=>i?x.lineTo(X,Y):x.moveTo(X,Y));x.stroke();x.fillStyle='#5a3f22';pts.forEach(([X,Y])=>{x.beginPath();x.arc(X,Y,3,0,7);x.fill()})}
  x.beginPath();x.arc(w/2,h/2,70,0,7);x.stroke()}),
 lattice:()=>tex('lattice',128,256,(x,w,h)=>{x.fillStyle='#efe6d2';x.fillRect(0,0,w,h);x.strokeStyle='#6a3f26';x.lineWidth=5;x.strokeRect(2,2,w-4,h-4);x.lineWidth=2.5;for(let i=1;i<5;i++){x.beginPath();x.moveTo(i*w/5,0);x.lineTo(i*w/5,h);x.stroke()}for(let j=1;j<10;j++){x.beginPath();x.moveTo(0,j*h/10);x.lineTo(w,j*h/10);x.stroke()}}),
 manuscript:()=>tex('manuscript',128,128,(x)=>{x.fillStyle='#f6f0e2';x.fillRect(0,0,128,128);x.strokeStyle='#c96b5a';x.lineWidth=1;for(let i=0;i<10;i++)for(let j=0;j<10;j++)x.strokeRect(8+i*11.2,8+j*11.2,11.2,11.2);x.fillStyle='#2a2118';for(let k=0;k<30;k++)x.fillRect(10+(k%10)*11.2,10+Math.floor(k/10)*11.2*2,7,7)}),
 domeMetal:()=>tex('domeMetal',512,128,(x,w,h,r)=>{x.fillStyle='#8f969c';x.fillRect(0,0,w,h);for(let i=0;i<24;i++){x.fillStyle=shade('#8f969c',(r()-.5)*.25);x.fillRect(i*w/24,0,w/24,h);x.fillStyle='rgba(40,40,40,.45)';x.fillRect(i*w/24,0,2,h)}speck(x,w,h,r,'#8f969c',.3,1500,2,.3)}),
 bands:()=>tex('bands',256,128,(x,w,h)=>{const c=['#d7c49a','#7aa0c8','#e8dcc0','#5f86b4','#c9b48a','#8fb3d4'];for(let j=0;j<12;j++){x.fillStyle=c[j%c.length];x.fillRect(0,j*h/12,w,h/12+1)}}),
 floor:()=>tex('labfloor',256,256,(x,w,h,r)=>{x.fillStyle='#8d9196';x.fillRect(0,0,w,h);x.strokeStyle='rgba(40,44,50,.5)';x.lineWidth=2;for(let i=0;i<=4;i++){x.beginPath();x.moveTo(i*w/4,0);x.lineTo(i*w/4,h);x.stroke();x.beginPath();x.moveTo(0,i*h/4);x.lineTo(w,i*h/4);x.stroke()}speck(x,w,h,r,'#8d9196',.2,800)}),
 sign:(text,bg,fg)=>tex('sign'+text+bg,256,64,(x,w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);x.strokeStyle=shade(bg,-.4);x.lineWidth=4;x.strokeRect(2,2,w-4,h-4);x.fillStyle=fg;x.font='700 34px Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.fillText(text,w/2,h/2+2)}),
 poster:(a,b)=>tex('poster'+a+b,64,96,(x,w,h)=>{x.fillStyle=a;x.fillRect(0,0,w,h);x.fillStyle=b;x.beginPath();x.arc(w/2,h*.42,18,0,7);x.fill();x.fillRect(8,h*.75,w-16,8);x.strokeStyle='#f4efe4';x.lineWidth=4;x.strokeRect(2,2,w-4,h-4)})
}

// ── materials and shapes
const MC={}
function mat(c,o={}){const k=c+'|'+Object.entries(o).map(([a,b])=>a+':'+(b&&b.isTexture?b.uuid:b)).join(',');if(MC[k])return MC[k]
 const m=new THREE.MeshStandardMaterial({color:lin(c),roughness:o.r??.75,metalness:o.m??0,map:o.map||null,transparent:o.op!=null,opacity:o.op??1,side:o.ds?THREE.DoubleSide:THREE.FrontSide,depthWrite:o.op==null,flatShading:!!o.flat})
 if(o.map?.__bump){m.bumpMap=o.map;m.bumpScale=o.bs??.035}if(o.at){m.alphaTest=o.at;m.transparent=false}if(o.e){m.emissive=lin(o.e);m.emissiveIntensity=o.ei??1.6;if(o.emap)m.emissiveMap=o.map}m.userData.landmark=1;return MC[k]=m}
const glass=(c='#dff1ff',op=.22)=>mat(c,{r:.05,m:.1,op,ds:true})
const BRASS={r:.3,m:.9},IRON={r:.5,m:.7}
// planar (box) projection: textures keep their scale whatever the size of the piece
function planar(geo,s=2){const p=geo.attributes.position,n=geo.attributes.normal,uv=new Float32Array(p.count*2)
 for(let i=0;i<p.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));let u,v
  if(ay>=ax&&ay>=az){u=p.getX(i);v=p.getZ(i)}else if(ax>=az){u=p.getZ(i);v=p.getY(i)}else{u=p.getX(i);v=p.getY(i)}uv[i*2]=u/s;uv[i*2+1]=v/s}
 geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));return geo}
function fitUV(geo){geo.computeBoundingBox();const b=geo.boundingBox,p=geo.attributes.position,uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){uv[i*2]=(p.getX(i)-b.min.x)/(b.max.x-b.min.x);uv[i*2+1]=(p.getY(i)-b.min.y)/(b.max.y-b.min.y)}geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));return geo}
function mk(geo,m,x=0,y=0,z=0,s){if(m.map&&s)planar(geo,s);const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o}
const G=(...k)=>{const g=new THREE.Group();k.forEach(c=>c&&g.add(c));return g}
const at=(o,x=0,y=0,z=0,ry=0,rx=0,rz=0)=>{o.position.set(x,y,z);o.rotation.set(rx,ry,rz);return o}
const box=(w,h,d,m,x,y,z,s=2)=>mk(new THREE.BoxGeometry(w,h,d),m,x,y,z,s)
function rbox(w,h,d,r,m,x,y,z,s=2){w-=r*2;h-=r*2;const sh=new THREE.Shape(),X=w/2-r,Y=h/2-r
 sh.moveTo(-X,-h/2);sh.lineTo(X,-h/2);sh.quadraticCurveTo(w/2,-h/2,w/2,-Y);sh.lineTo(w/2,Y);sh.quadraticCurveTo(w/2,h/2,X,h/2);sh.lineTo(-X,h/2);sh.quadraticCurveTo(-w/2,h/2,-w/2,Y);sh.lineTo(-w/2,-Y);sh.quadraticCurveTo(-w/2,-h/2,-X,-h/2)
 const geo=new THREE.ExtrudeGeometry(sh,{depth:Math.max(.001,d-r*2),bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:2,curveSegments:4});geo.translate(0,0,-(d-r*2)/2);return mk(geo,m,x,y,z,s)}
const cyl=(rt,rb,h,m,x,y,z,seg=20,open=false)=>mk(new THREE.CylinderGeometry(rt,rb,h,seg,1,open),m,x,y,z)
const sph=(r,m,x,y,z,ws=20,hs=14)=>mk(new THREE.SphereGeometry(r,ws,hs),m,x,y,z)
const lathe=(pts,m,seg=32)=>mk(new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg),m)
const curve=pts=>new THREE.CatmullRomCurve3(pts.map(p=>p.isVector3?p:V(...p)))
// a tube that thins from r0 to r1 along its path
function tube(pts,r0,m,r1=r0,seg=20,rs=8){const c=curve(pts),geo=new THREE.TubeGeometry(c,seg,1,rs,false),p=geo.attributes.position
 for(let i=0;i<=seg;i++){const P=c.getPointAt(i/seg),k=r0+(r1-r0)*i/seg;for(let j=0;j<=rs;j++){const n=i*(rs+1)+j;p.setXYZ(n,P.x+(p.getX(n)-P.x)*k,P.y+(p.getY(n)-P.y)*k,P.z+(p.getZ(n)-P.z)*k)}}
 geo.computeVertexNormals();return mk(geo,m)}
function torus(R,t,m,arc=PI*2,seg=32){return mk(new THREE.TorusGeometry(R,t,8,seg,arc),m)}
function shapeOf(pts){const s=new THREE.Shape();pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));return s}
function extrude(shape,depth,m,s,bevel=0){const geo=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2,curveSegments:16});geo.translate(0,0,-depth/2);return mk(geo,m,0,0,0,s)}
function archShape(w,h,pointed){const s=new THREE.Shape(),r=w/2,sh=h-(pointed?w*.8:r);s.moveTo(-r,0);s.lineTo(-r,sh)
 if(pointed){s.quadraticCurveTo(-r,sh+w*.5,0,h);s.quadraticCurveTo(r,sh+w*.5,r,sh)}else s.absarc(0,sh,r,PI,0,true);s.lineTo(r,0);s.lineTo(-r,0);return s}
function starShape(R,r=R*.45){const p=[];for(let i=0;i<10;i++){const a=PI/2+i*PI/5,k=i%2?r:R;p.push([Math.cos(a)*k,Math.sin(a)*k])}return shapeOf(p)}
// a pitched roof along x: two slabs from the ridge (height H above y0) down past the walls
function roof(L,D,H,t,over,m,s=2){const a=Math.atan2(H,D/2),len=(D/2)/Math.cos(a)+over,g=new THREE.Group()
 for(const sd of [-1,1]){const sl=box(L,t,len,m,0,0,0,s),c=V(0,H,0).add(V(0,-Math.sin(a),sd*Math.cos(a)).multiplyScalar(len/2)).add(V(0,Math.cos(a),sd*Math.sin(a)).multiplyScalar(t/2))
  sl.position.copy(c);sl.rotation.x=sd*a;g.add(sl)}return g}
function prism(L,D,H,m,s=2){const geo=new THREE.ExtrudeGeometry(shapeOf([[-D/2,0],[D/2,0],[0,H]]),{depth:L,bevelEnabled:false});geo.translate(0,0,-L/2);geo.rotateY(PI/2);return mk(geo,m,0,0,0,s)}
function live(o,fn){o.userData.live=1;o.userData.anim=fn;return o}
function flame(s=1){const f=mk(new THREE.SphereGeometry(.08*s,10,8),mat('#ffd98a',{e:'#ffae3c',ei:3.2}));f.castShadow=false;const ph=Math.random()*9
 return live(f,(dt,t)=>{const k=1+Math.sin(t*13+ph)*.09+Math.sin(t*7.3+ph)*.07;f.scale.set(k,1.9*k,k)})}
function candle(h=.5,r=.07){return G(cyl(r,r*1.06,h,mat('#efe4cc',{r:.6}),0,h/2,0,12),at(flame(r/.07),0,h+.12,0))}
function lantern(c='#ffcf7a',s=1){const b=mat('#c79a4a',BRASS),g=G(cyl(.2,.24,.08,b,0,0,0,8),cyl(.17,.17,.38,glass('#fff2d0',.35),0,.23,0,8),mk(new THREE.ConeGeometry(.26,.24,8),b,0,.54,0),cyl(.02,.02,.12,b,0,.7,0,6),torus(.06,.015,b),
 live(mk(new THREE.SphereGeometry(.1,12,10),mat(c,{e:c,ei:2.6}),0,.22,0),()=>{}))
 g.children[4].position.y=.8;g.children[4].rotation.x=PI/2;for(const sx of [-1,1])for(const sz of [-1,1])g.add(box(.025,.4,.025,b,sx*.15,.23,sz*.15));g.scale.setScalar(s);return g}
function hull(L,Wd,Dp,m){const nx=18,na=10,pos=[],idx=[]
 for(let i=0;i<=nx;i++){const u=i/nx,x=(u-.5)*L,wf=Math.pow(Math.cos(u*PI/2),.65),sheer=Dp*(1+.45*u*u)
  for(let j=0;j<=na;j++){const a=-PI/2+j/na*PI;pos.push(x,sheer-Dp*Math.cos(a)*(.55+.45*wf),Wd/2*wf*Math.sin(a))}}
 for(let i=0;i<nx;i++)for(let j=0;j<na;j++){const a=i*(na+1)+j,b=a+na+1;idx.push(a,b,a+1,b,b+1,a+1)}
 const c=pos.length/3;pos.push(-L/2,Dp*.7,0);for(let j=0;j<na;j++)idx.push(c,j+1,j)
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();planar(geo,1.5);m=m.clone();m.side=THREE.DoubleSide;return mk(geo,m)}
function scatter(n,R,fn,r){for(let i=0;i<n;i++)fn(r(),r(),r(),i)}
// grass tufts as one instanced mesh, kept off the footprints given
function tufts(n,w,d,y,cols,avoid,r,h=.55,lift){const geo=new THREE.ConeGeometry(.07,h,4);geo.translate(0,h/2,0);const m=mat('#ffffff',{r:.9}),im=new THREE.InstancedMesh(geo,m,n),o=new THREE.Object3D(),c=new THREE.Color();let k=0
 for(let i=0;i<n*4&&k<n;i++){const x=(r()-.5)*w,z=(r()-.5)*d;if(avoid.some(([ax,az,ar])=>Math.hypot(x-ax,z-az)<ar))continue
  o.position.set(x,y+(lift?lift(x,z):0),z);o.rotation.set((r()-.5)*.5,r()*PI,(r()-.5)*.5);o.scale.setScalar(.6+r()*.9);o.updateMatrix();im.setMatrixAt(k,o.matrix);im.setColorAt(k,c.set(cols[k%cols.length]).convertSRGBToLinear());k++}
 im.count=k;im.frustumCulled=false;im.castShadow=false;im.receiveShadow=true;return im}

// merge every static mesh per material
function bake(root){root.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(),bins=new Map(),drop=[]
 root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;for(let p=o;p&&p!==root;p=p.parent)if(p.userData.live)return
  const g0=o.geometry,g=(g0.index?g0.toNonIndexed():g0.clone());g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld))
  if(o.matrixWorld.determinant()<0){const p=g.attributes.position.array;for(let i=0;i<p.length;i+=9)for(let k=0;k<3;k++){const t=p[i+3+k];p[i+3+k]=p[i+6+k];p[i+6+k]=t}}
  const m=o.material;if(!bins.has(m))bins.set(m,[]);bins.get(m).push(g);drop.push(o)})
 drop.forEach(o=>o.parent.remove(o))
 for(const [m,gs] of bins){let n=0;gs.forEach(g=>n+=g.attributes.position.count);const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let o=0
  gs.forEach(g=>{const c=g.attributes.position.count;P.set(g.attributes.position.array,o*3);if(g.attributes.normal)N.set(g.attributes.normal.array,o*3);if(g.attributes.uv)U.set(g.attributes.uv.array,o*2);o+=c;g.dispose()})
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(P,3));geo.setAttribute('normal',new THREE.BufferAttribute(N,3));geo.setAttribute('uv',new THREE.BufferAttribute(U,2));geo.computeBoundingSphere()
  const me=new THREE.Mesh(geo,m);me.castShadow=!(m.transparent);me.receiveShadow=true;root.add(me)}
 return root}
function onSphere(R,lat,lon,lift=0){lat*=PI/180;lon*=PI/180;const n=V(Math.cos(lat)*Math.sin(lon),Math.sin(lat),Math.cos(lat)*Math.cos(lon));return{p:n.clone().multiplyScalar(R+lift),n}}
function stand(o,R,lat,lon,lift=0,upright=0){const {p,n}=onSphere(R,lat,lon,lift),q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),n);if(upright)q.slerp(new THREE.Quaternion(),upright);o.position.copy(p);o.quaternion.copy(q);return o}

function bunting(a,b,n,cols,sag=.5){const g=G(),c=new THREE.QuadraticBezierCurve3(a,a.clone().lerp(b,.5).add(V(0,-sag,0)),b);g.add(tube(c.getPoints(12),.012,mat('#5a4a3a'),.012,16,4))
 for(let i=1;i<n;i++){const p=c.getPoint(i/n),f=mk(new THREE.ShapeGeometry(shapeOf([[-.13,0],[.13,0],[0,-.3]])),mat(cols[i%cols.length],{r:.8,ds:true}),p.x,p.y,p.z);f.lookAt(p.clone().add(V(-(b.z-a.z),0,b.x-a.x)));g.add(f)}return g}
function ivy(n,w,h,r){const g=G(),ms=[mat('#3f6b34',{r:.8,flat:true}),mat('#557f3c',{r:.8,flat:true})];for(let i=0;i<n;i++){const y=Math.pow(r(),.7)*h,l=mk(new THREE.IcosahedronGeometry(.11+r()*.08,0),ms[i%2],(r()-.5)*w*(1-y/h*.6),y,.03);l.scale.z=.35;g.add(l)}return g}
function sphereTufts(R,lat0,n,r,cols){const geo=new THREE.ConeGeometry(.05,.32,4);geo.translate(0,.16,0);const im=new THREE.InstancedMesh(geo,mat('#ffffff',{r:.9}),n),o=new THREE.Object3D(),c=new THREE.Color()
 for(let i=0;i<n;i++){const {p,n:nn}=onSphere(R,lat0+r()*(88-lat0),r()*360,0);o.position.copy(p);o.quaternion.setFromUnitVectors(V(0,1,0),nn);o.rotateY(r()*6);o.rotateX((r()-.5)*.5);o.scale.setScalar(.6+r()*.9);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,c.set(cols[i%cols.length]).convertSRGBToLinear())}
 im.frustumCulled=false;im.receiveShadow=true;return im}

// ───────────────────────── 어린 왕자: the little planet
function prince(){const g=new THREE.Group(),r=rng(11)
 const plinth=mat('#2d3036',{r:.35,m:.25});g.add(rbox(10,.6,10,.14,plinth,0,.3,0),rbox(8.6,.5,8.6,.12,plinth,0,.85,0))
 const R=3.8,cy=1.1+R*.86,P=G();P.position.y=cy;g.add(P)
 const dirt=mat('#ffffff',{map:T.dirt(),r:.95}),rock=mat('#ffffff',{map:T.stone('#6f7072',4),r:.85}),moss=mat('#ffffff',{map:T.moss(),r:1})
 const ball=mk(new THREE.SphereGeometry(R,56,36),dirt);ball.geometry.attributes.uv.array.forEach((v,i,a)=>{a[i]=v*(i%2?2:4)});P.add(ball)
 P.add(mk(new THREE.SphereGeometry(R*1.012,56,14,0,PI*2,0,PI*.3),moss))
 const belt=torus(R*.985,.2,moss,PI*2,64);belt.rotation.x=PI/2;belt.position.y=-R*.17;belt.scale.z=.7;P.add(belt)
 // grey stones pressed into the lower half and scattered over the top
 for(let i=0;i<26;i++){const low=i<12,s=low?.45+r()*.35:.12+r()*.16,st=mk(new THREE.DodecahedronGeometry(s,0),mat('#6c6e72',{r:.8,flat:true}));st.scale.y=low?.35:.6
  stand(st,R,low?-25-r()*35:5+r()*40,r()*360,low?-.05:.02);st.rotateY(r()*3);P.add(st)}
 // three little volcanoes, glowing
 const lava=mat('#ff5a14',{e:'#ff3c08',ei:1.5,r:.4})
 const crag=mat('#726b64',{r:.9,flat:true})
 for(const [la,lo,s] of [[36,-22,1],[44,18,1.15],[35,56,.85]]){const v=G(cyl(.28*s,1*s,1.15*s,crag,0,.5*s,0,9),mk(new THREE.TorusGeometry(.29*s,.06*s,6,9),crag,0,1.09*s,0),mk(new THREE.CircleGeometry(.29*s,16),lava,0,1.085*s,0))
  v.children[1].rotation.x=v.children[2].rotation.x=-PI/2;for(let k=0;k<5;k++){const d=sph(.07*s,lava,0,0,0,8,6),a=k*1.6+r();d.scale.set(1.2,3.2,1);d.position.set(Math.cos(a)*.45*s,.72*s,Math.sin(a)*.45*s);d.rotation.set(Math.sin(a)*.55,0,-Math.cos(a)*.55);v.add(d)}
  stand(v,R,la,lo,-.18,.45);P.add(v)}
 // the cottage on top
 const wood=mat('#ffffff',{map:T.planks('#7a5232'),r:.8}),wall=mat('#ffffff',{map:T.stone('#9a8f80',5),r:.9}),beam=mat('#4d3220',{r:.75}),win=mat('#ffd27a',{e:'#ffb347',ei:1.8})
 const house=G(box(1.9,1.3,1.5,wall,0,.65,0,1.2))
 for(const [x,z] of [[-.95,.75],[.95,.75],[-.95,-.75],[.95,-.75]])house.add(box(.12,1.35,.12,beam,x,.67,z))
 house.add(box(2,.12,1.6,beam,0,1.32,0),box(.5,.36,.06,win,-.45,.78,.76),box(.62,.48,.05,beam,-.45,.78,.745),box(.42,.75,.06,wood,.45,.38,.77,1),box(.06,.36,.36,win,.96,.8,0))
 const attic=prism(1.6,1.5,.75,wall,1.2);attic.position.y=1.38;house.add(attic)
 const rf=roof(2.3,1.5,.78,.16,.28,moss,1.5);rf.position.y=1.36;house.add(rf)
 for(const sd of [-1,1]){const f=box(.08,.1,1.15,beam,sd*1.16,0,0);house.add(f)}
 house.add(box(.34,.9,.34,mat('#ffffff',{map:T.stone('#7d7a75',4)}),.55,2,-.3,1),box(.44,.1,.44,beam,.55,2.46,-.3))
 stand(house,R,64,135,-.1,.55);house.rotateY(.5);P.add(house)
 // the rose under its glass bell
 const rose=G(cyl(.5,.6,.28,plinth,0,.14,0,24),cyl(.42,.42,.05,mat('#3b2a1e'),0,.3,0,24))
 rose.add(tube([[0,.3,0],[.04,.7,.02],[-.02,1.05,0]],.025,mat('#3f7a32')))
 for(const s of [-1,1]){const lf=sph(.1,mat('#4f8f3a'),s*.12,.68,0,10,6);lf.scale.set(1.6,.4,.8);lf.rotation.z=-s*.5;rose.add(lf)}
 const red=mat('#c8202e',{r:.45});for(let i=0;i<9;i++){const a=i/9*PI*2,k=i<3?.06:.12,pt=sph(.09,red,Math.cos(a)*k,1.14+(i<3?.06:0),Math.sin(a)*k,10,8);pt.scale.set(1,1.3,.6);pt.rotation.y=-a;pt.rotation.z=i<3?0:.4;rose.add(pt)}
 rose.add(sph(.09,mat('#a5141f'),0,1.22,0,10,8),mk(new THREE.SphereGeometry(.44,24,12,0,PI*2,0,PI/2),glass(),0,1.05,0),cyl(.44,.44,.75,glass(),0,.68,0,24,true),sph(.06,mat('#c79a4a',BRASS),0,1.5,0,8,6))
 stand(rose,R,46,-72,-.05,.5);P.add(rose)
 // a curled lamp post and a starry signpost
 const iron=mat('#2b2d33',IRON),lamp=G(cyl(.06,.09,2.6,iron,0,1.3,0,10),cyl(.16,.2,.16,iron,0,.08,0,10),tube([[0,2.5,0],[.05,2.75,0],[.3,2.85,0],[.5,2.7,0]],.035,iron),at(lantern('#ffd27a',.75),.5,2.15,0))
 stand(lamp,R,70,-118,-.05,.85);lamp.rotateY(.6);P.add(lamp)
 const post=mat('#7a5232',{r:.8}),sign=G(tube([[0,0,0],[.04,.8,0],[-.06,1.6,.02],[0,2.1,0]],.07,post,.05))
 const star=mat('#ffd56a',{e:'#ffc94a',ei:1.8,r:.4})
 for(const [y,a,w] of [[1.75,.35,1.1],[1.35,-.3,.95]]){const b=box(w,.24,.07,wood,w/2-.1,y,0,1);b.rotation.y=a;const tip=G(b);sign.add(tip)
  for(let k=0;k<2;k++){const s=extrude(starShape(.1),.04,star);s.position.set(Math.cos(a)*(.25+k*.45),y+.02,-Math.sin(a)*(.25+k*.45)+.05);sign.add(s)}}
 stand(sign,R,50,85,-.05,.7);P.add(sign)
 // the baobab sprout curling off the side
 const leaf=mat('#5c9c44',{r:.6}),stem=tube([[0,0,0],[.15,.6,.1],[.05,1.3,.05],[.25,1.9,0],[.2,2.4,.05]],.06,mat('#4b7f34'),.035)
 const bao=G(stem);for(let k=0;k<6;k++){const l=sph(.16,leaf,0,0,0,10,6);l.scale.set(1.4,.35,.8);const y=.6+k*.32,s=k%2?1:-1;l.position.set(.15+s*.22,y,0);l.rotation.z=s*.6;bao.add(l)}
 stand(bao,R,8,-140,-.1,.4);P.add(bao)
 // finer parts: shutters, a flower box, a door step and a little fence by the cottage; tufts on the grass cap,
 // small craters on the bare ground, and a few stars circling the planet
 house.add(box(.15,.42,.04,wood,-.8,.78,.79,1),box(.15,.42,.04,wood,-.1,.78,.79,1),box(.62,.1,.16,wood,-.45,.54,.84,1))
 for(let k=0;k<5;k++)house.add(sph(.055,mat(['#e0405a','#ffd04a','#f4efe4','#c86ad8','#ff8a3a'][k]),-.7+k*.125,.63,.86,8,6))
 house.add(box(.55,.07,.3,mat('#ffffff',{map:T.stone('#8a857e',2)}),.45,.03,.95,1))
 for(let k=0;k<6;k++)house.add(box(.06,.36,.06,wood,-1.25,.18,-.7+k*.28,1));house.add(box(.04,.05,1.5,wood,-1.25,.3,0),box(.04,.05,1.5,wood,-1.25,.14,0))
 P.add(sphereTufts(R*1.012,40,W.weakGPU?120:320,r,['#6f9140','#87a850','#4d6a2a']))
 for(let k=0;k<7;k++){const cr=torus(.14+r()*.12,.035,mat('#6e5440',{r:.95}),PI*2,14);stand(cr,R,-8+r()*30,-60+r()*130,0);cr.rotateX(PI/2);P.add(cr)}
 const starM2=mat('#ffe6a0',{e:'#ffd36a',ei:2.2,r:.4})
 for(let k=0;k<5;k++){const st=extrude(starShape(.16),.05,starM2),ph=k/5*PI*2,rad=R+1.1+(k%2)*.5,hh=1+k*.5,holder=G(st);live(holder,(dt,t)=>{const a=ph+t*.25;holder.position.set(Math.cos(a)*rad,hh+Math.sin(t+k)*.2,Math.sin(a)*rad);st.rotation.y+=dt});P.add(holder)}
 return g}

// ───────────────────────── 노인과 바다: the shack on stilts
function oldman(){const g=new THREE.Group(),r=rng(22)
 const wood=mat('#ffffff',{map:T.planks('#a98761'),r:.85}),dark=mat('#ffffff',{map:T.planks('#7a5a3e'),r:.85}),post=mat('#6a4c34',{r:.8}),rope=mat('#c8a46a',{r:.9})
 g.add(rbox(12.2,.6,12.2,.12,mat('#6b4a32',{r:.8}),0,.3,0))
 g.add(box(11.9,.35,11.9,mat('#1f6e7c',{r:.6}),0,.62,0))
 const sea=box(11.9,.55,11.9,mat('#ffffff',{map:T.water(),r:.08,m:.05,op:.82}),0,1.05,0,4);sea.castShadow=false;g.add(sea)
 const top=mk(new THREE.PlaneGeometry(11.9,11.9),mat('#ffffff',{map:T.water(),r:.05,m:.1,op:.55,e:'#1a8a9a',ei:.25}),0,1.34,0);top.rotation.x=-PI/2;top.castShadow=false
 top.geometry.attributes.uv.array.forEach((v,i,a)=>{a[i]=v*3});g.add(live(top,(dt)=>{const m=top.material.map;m.offset.x+=dt*.012;m.offset.y+=dt*.006}))
 const DY=2.6
 // deck and stilts
 g.add(box(7.4,.22,5.6,wood,-.6,DY,-.9))
 for(const x of [-4,-1.8,.4,2.8])for(const z of [-3.4,-.9,1.6]){g.add(cyl(.17,.2,DY-.3,post,x,(DY+.3)/2-.05,z,10));g.add(cyl(.22,.22,.12,mat('#3d5a4a',{r:.9}),x,1.32,z,10))}
 for(const z of [-3.4,1.6]){const br=box(6.6,.12,.12,post,-.6,1.95,z);br.rotation.z=.32;g.add(br)}
 // the shack
 const S=G();S.position.set(-1,DY+.11,-1.5);g.add(S)
 S.add(box(4.6,3.1,3.6,wood,0,1.55,0,2.2),box(4.8,.2,3.8,dark,0,.1,0))
 for(const [x,z] of [[-2.3,1.8],[2.3,1.8],[-2.3,-1.8],[2.3,-1.8]])S.add(box(.2,3.2,.2,dark,x,1.6,z))
 const att=prism(3.6,4.6,1.7,wood,2.2);att.rotation.y=PI/2;att.position.y=3.1;S.add(att)
 const rf=roof(4.4,4.6,1.75,.2,.55,mat('#ffffff',{map:T.planks('#8f7353'),r:.9}),1.6);rf.rotation.y=PI/2;rf.position.y=3.1;S.add(rf)
 S.add(box(.25,.22,4.7,dark,0,4.95,0),box(.7,.05,.6,mat('#8c9096',{r:.5,m:.6}),-.9,4.25,.6))
 S.children[S.children.length-1].rotation.z=.6
 const hole=mat('#1e1a16',{r:1})
 S.add(box(1.2,.9,.08,hole,-1,1.9,1.81),box(1.4,.12,.12,dark,-1,1.38,1.86),box(1.4,.12,.12,dark,-1,2.4,1.86),box(.12,1.1,.12,dark,-1.65,1.9,1.86),box(.12,1.1,.12,dark,-.35,1.9,1.86))
 S.add(box(1.05,2.1,.1,dark,1.1,1.05,1.82,1.5),sph(.06,mat('#c79a4a',BRASS),.75,1.05,1.9,8,6))
 S.add(box(.08,.8,.9,hole,2.31,2,-.5),box(.1,.12,1.1,dark,2.34,1.55,-.5),box(.1,.12,1.1,dark,2.34,2.45,-.5))
 S.add(box(.5,.35,.04,mat('#b8463a'),.1,2.3,1.83),box(.35,.25,.04,mat('#3a6a9a'),.1,2.0,1.83))
 // deck dressing: lanterns on posts, a barrel, rope coils, the ladder and the low jetty
 for(const [x,z] of [[-4,1.6],[2.8,1.6]]){g.add(cyl(.09,.09,1.1,post,x,DY+.6,z,8));const l=lantern();l.position.set(x,DY+1.15,z);g.add(l)}
 const lt=lantern('#ffcf7a',.8);lt.position.set(.9,DY+.11,1.2);g.add(lt)
 const barrel=G(lathe([[0,0],[.42,0],[.5,.4],[.42,.8],[0,.8]],mat('#ffffff',{map:T.planks('#8a6440'),r:.8}),18),torus(.47,.03,mat('#4a4a4a',IRON)),torus(.47,.03,mat('#4a4a4a',IRON)))
 barrel.children[1].rotation.x=barrel.children[2].rotation.x=PI/2;barrel.children[1].position.y=.2;barrel.children[2].position.y=.6;barrel.position.set(-3.6,DY+.11,.6);g.add(barrel)
 for(const [x,y,z,s] of [[-2.6,DY-.5,1.75,1],[-1.6,DY-.5,1.75,.85],[-3.2,DY+.25,1.2,.7]]){const c=G();for(let k=0;k<4;k++){const t=torus(.3*s-k*.015,.05*s,rope,PI*2,24);t.position.y=-k*.08;t.rotation.x=PI/2;c.add(t)};c.rotation.x=-1.3;c.position.set(x,y,z);g.add(c)}
 const lad=G();for(const x of [-.35,.35])lad.add(box(.1,2.2,.1,post,x,1.1,0));for(let k=0;k<6;k++)lad.add(box(.7,.07,.12,dark,0,.25+k*.36,0))
 lad.position.set(1.7,1.3,2.05);lad.rotation.x=-.42;g.add(lad)
 g.add(box(2.6,.18,2.2,wood,1.9,1.58,3.3));for(const [x,z] of [[.7,2.3],[3.1,2.3],[.7,4.3],[3.1,4.3]])g.add(cyl(.13,.15,1.6,post,x,1.25,z,8))
 const coil=G();for(let k=0;k<3;k++){const t=torus(.28,.05,rope,PI*2,24);t.rotation.x=PI/2;t.position.y=k*.07;coil.add(t)}coil.position.set(2.4,1.72,3.6);g.add(coil)
 // the skiff with its patched sail
 const boat=G(hull(3.6,1.4,.55,mat('#ffffff',{map:T.planks('#a07850'),r:.8})));for(const x of [-.6,.5])boat.add(box(.12,.06,1.15,dark,x,.42,0))
 boat.add(cyl(.05,.06,3.2,post,-.2,1.9,0,8),cyl(.035,.035,1.8,post,.65,.75,0,6))
 boat.children[boat.children.length-1].rotation.z=PI/2-.08
 const sailG=new THREE.PlaneGeometry(1.75,2.6,6,6),sp=sailG.attributes.position;for(let i=0;i<sp.count;i++)sp.setZ(i,Math.sin((sp.getX(i)/1.75+.5)*PI)*.18)
 sailG.computeVertexNormals();const sail=mk(sailG,mat('#ffffff',{map:T.sail(),r:.9,ds:true}),.68,2.15,0);boat.add(sail)
 boat.position.set(-3.6,1.12,3.4);boat.rotation.y=.55;g.add(live(G(boat),(dt,t)=>{boat.position.y=1.12+Math.sin(t*1.3)*.04;boat.rotation.z=Math.sin(t*.9)*.03}))
 // the marlin skeleton rising out of the water
 const bone=mat('#e9dfc8',{r:.55}),sk=G();sk.position.set(3.7,0,-1.8);g.add(sk)
 const spine=curve([[-.2,1.2,2.6],[.1,2.3,1.9],[.3,3.6,1],[.2,4.8,.2],[-.2,5.7,-.3]])
 sk.add(tube(spine.points,.12,bone,.09,30,8))
 for(let i=0;i<=26;i++){const t=i/26,p=spine.getPointAt(t),tg=spine.getTangentAt(t),d=cyl(.17,.17,.07,bone,0,0,0,10);d.position.copy(p);d.quaternion.setFromUnitVectors(V(0,1,0),tg);sk.add(d)}
 const dorsal=V(-1,0,-.25).normalize()
 for(let i=0;i<11;i++){const t=.18+i*.055,p=spine.getPointAt(t),tg=spine.getTangentAt(t).normalize(),yA=dorsal.clone().sub(tg.clone().multiplyScalar(dorsal.dot(tg))).normalize(),xA=V().crossVectors(yA,tg),rr=.75*Math.sin(PI*(.25+i/14))
  const arc=PI*1.35,geo=new THREE.TorusGeometry(rr,.035,6,20,arc);geo.rotateZ(PI/2-arc/2);const rib=mk(geo,bone)
  rib.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xA,yA,tg));rib.position.copy(p).addScaledVector(yA,-rr);sk.add(rib)}
 const tip=spine.getPointAt(1),dir=spine.getTangentAt(1).normalize().lerp(V(0,1,0),.3).normalize()
 const skull=mk(new THREE.ConeGeometry(.42,1.4,12),bone);skull.quaternion.setFromUnitVectors(V(0,1,0),dir);skull.position.copy(tip).addScaledVector(dir,.55);sk.add(skull)
 const bill=mk(new THREE.ConeGeometry(.07,2.4,8),bone);bill.quaternion.copy(skull.quaternion);bill.position.copy(tip).addScaledVector(dir,2.3);sk.add(bill)
 const eye=sph(.12,mat('#2a2420'),0,0,0,8,6);eye.position.copy(tip).addScaledVector(dir,.35).add(V(.3,0,.1));sk.add(eye)
 const fin=extrude(shapeOf([[0,0],[1.5,.3],[1.9,1.2],[.6,.6]]),.04,mat('#4a5866',{r:.6,ds:true}));const fp=spine.getPointAt(.82);fin.position.copy(fp).addScaledVector(dorsal,.15);fin.lookAt(fp.clone().add(V(0,0,1)));fin.rotateZ(1.2);fin.rotation.y=-1.6;sk.add(fin)
 for(const s of [-1,1]){const tl=mk(new THREE.ConeGeometry(.12,1.1,6),bone);tl.position.set(-.2+s*.35,1.35,2.85);tl.rotation.set(.4,0,s*.9);sk.add(tl)}
 const net=sph(.55,mat('#b8945a',{r:.95}),.2,1.35,2.3,12,8);net.scale.y=.5;sk.add(net)
 for(let k=0;k<5;k++)sk.add(sph(.12,mat('#d9773a',{r:.5}),.2+Math.cos(k*1.3)*.55,1.4,2.3+Math.sin(k*1.3)*.45,10,8))
 // finer parts: a net and buoys on the shack, rope railings, crates, a bucket, oars, foam round the stilts, drying fish
 const fnet=mk(new THREE.PlaneGeometry(1.8,1.6,6,6),mat('#ffffff',{map:T.net(),r:.9,at:.4,ds:true}),-2.33,1.9,-.3);fnet.rotation.y=-PI/2
 {const q=fnet.geometry.attributes.position;for(let i=0;i<q.count;i++)q.setZ(i,Math.sin(q.getX(i)*3)*.06+(q.getY(i)<-.5?.05:0))}S.add(fnet)
 const floatM=[mat('#e8502a',{r:.5}),mat('#f4efe4',{r:.5})];for(let k=0;k<3;k++)S.add(sph(.16,floatM[k%2],-2.0+k*.32,2.4-k*.15,1.95,12,10),cyl(.008,.008,.5,rope,-2.0+k*.32,2.7-k*.08,1.9,4))
 for(const [x0,z0,x1,z1] of [[-4.3,-3.7,-4.3,1.9],[-4.3,1.9,-.4,1.9]]){const n=Math.round(Math.hypot(x1-x0,z1-z0)/1.1),pts=[];for(let k=0;k<=n;k++){const x=x0+(x1-x0)*k/n,z=z0+(z1-z0)*k/n;g.add(cyl(.06,.07,.9,post,x,DY+.55,z,8));pts.push([x,DY+.95,z])}
  for(let k=0;k<n;k++){const a=pts[k],b=pts[k+1];g.add(tube([a,[(a[0]+b[0])/2,a[1]-.18,(a[2]+b[2])/2],b],.03,rope,.03,8,5))}}
 const crateM=mat('#ffffff',{map:T.planks('#9a7048'),r:.8});for(const [x,y,z,s,a] of [[2.2,0,-2.9,.8,.2],[2.25,.8,-2.9,.65,-.3],[1.3,0,-3.1,.7,.1]]){g.add(at(rbox(s,s,s,.04,crateM,0,0,0,1),x,DY+.11+y+s/2,z,a),at(box(s+.02,.08,s+.02,dark,0,0,0),x,DY+.11+y+s*.8,z,a))}
 g.add(at(lathe([[0,0],[.18,0],[.24,.35],[.2,.35],[.15,.05],[0,.05]],mat('#7a8088',{r:.5,m:.6}),16),.2,DY+.11,1.3))
 for(const s of [-1,1]){const oar=G(cyl(.03,.03,2.2,post,0,0,0,6),box(.18,.5,.03,dark,0,1.05,0,1));oar.rotation.z=PI/2+s*.05;oar.position.set(0,.5,s*.3);boat.add(oar)}
 const foam=mat('#eafcff',{r:.3,op:.55});for(const x of [-4,-1.8,.4,2.8])for(const z of [-3.4,-.9,1.6]){const f=torus(.3,.05,foam,PI*2,16);f.rotation.x=PI/2;f.position.set(x,1.36,z);g.add(f)}
 for(const [x,z] of [[.7,2.3],[3.1,2.3],[.7,4.3],[3.1,4.3]]){const f=torus(.24,.04,foam,PI*2,14);f.rotation.x=PI/2;f.position.set(x,1.36,z);g.add(f)}
 g.add(tube([[-3.4,DY+2.6,.9],[-2.4,DY+2.45,.95],[-1.4,DY+2.6,.9]],.012,rope,.012,10,4));for(let k=0;k<4;k++){const f=sph(.12,mat('#b8c4cc',{r:.35,m:.5}),-3.2+k*.5,DY+2.25,.92,10,6);f.scale.set(.5,1.5,.25);g.add(f)}
 return g}

// ───────────────────────── 데미안: the chapel and the egg
function demian(){const g=new THREE.Group(),r=rng(33)
 g.add(rbox(12.2,.8,12.2,.1,mat('#6b4a32',{r:.85}),0,.4,0),box(12,.12,12,mat('#ffffff',{map:T.cobble('#6f7276'),r:.9}),0,.84,0,2.5))
 const Y=.9,wall=mat('#ffffff',{map:T.stone('#7b766f',7),r:.9}),trim=mat('#ffffff',{map:T.stone('#9a958c',3),r:.85}),slate=mat('#ffffff',{map:T.tiles('#4a4b50',10,8),r:.7})
 const C=G();C.position.set(-1.9,Y,-2.6);g.add(C)
 // nave: tall walls, a steep gable front with the stained glass, buttresses on the corners
 C.add(box(4.6,5.2,5.2,wall,0,2.6,0,2.2))
 const gab=prism(5.2,4.6,3.4,wall,2.2);gab.rotation.y=PI/2;gab.position.y=5.2;C.add(gab)
 const rf=roof(5.9,4.6,3.45,.25,.4,slate,1.6);rf.rotation.y=PI/2;rf.position.y=5.2;C.add(rf)
 C.add(box(.3,.3,6,mat('#2e3238',{r:.7}),0,8.68,0))
 for(const sd of [-1,1]){const c2=box(4.3,.32,.36,trim,0,0,0,1);c2.rotation.z=-sd*.976;c2.position.set(sd*1.15,5.2+1.74,2.66);C.add(c2)}
 for(const x of [-2.45,2.45]){C.add(box(.6,4.2,.8,trim,x,2.1,2.35,1.2),box(.7,.5,.9,trim,x,4.45,2.3,1.2));const cap=mk(new THREE.ConeGeometry(.5,1,4),slate,x,5.2,2.3);cap.rotation.y=PI/4;C.add(cap)}
 // the stained-glass window: a pointed arch with stone tracery and a rose window above
 const ws=archShape(2.1,3.9,true),pane=mk(fitUV(new THREE.ShapeGeometry(ws,24)),mat('#ffffff',{map:T.stained(),r:.3,e:'#ffffff',ei:.95,emap:1}),0,1.1,2.62);C.add(pane)
 const frame=new THREE.Shape(archShape(2.6,4.35,true).getPoints(30).map(p=>new THREE.Vector2(p.x,p.y)));frame.holes.push(new THREE.Path(ws.getPoints(30).map(p=>new THREE.Vector2(p.x,p.y-.0))))
 const fr=extrude(frame,.35,trim,1.2);fr.position.set(0,.88,2.6);C.add(fr)
 C.add(box(.09,2.9,.12,trim,0,2.55,2.66))
 const rw=mk(new THREE.CircleGeometry(.55,24),mat('#ffffff',{map:T.rose(),r:.3,e:'#ffffff',ei:.55,emap:1}),0,6.15,2.62);C.add(rw)
 const rring=torus(.6,.1,trim,PI*2,24);rring.position.set(0,6.15,2.66);C.add(rring)
 // side windows and a low side aisle with a lean-to roof
 for(const z of [-1.4,.6]){const sw=mk(new THREE.ShapeGeometry(archShape(.6,1.5,true)),mat('#2a2440',{r:.3,e:'#3a2a7a',ei:.4}),2.31,2,z);sw.rotation.y=PI/2;C.add(sw)}
 C.add(box(1.8,3,4.4,wall,-3.2,1.5,-.2,2.2));const lean=box(2.3,.22,4.9,slate,-3.25,3.35,-.2,1.6);lean.rotation.z=.42;C.add(lean)
 for(const z of [-1.5,.9]){const sw=mk(new THREE.ShapeGeometry(archShape(.5,1.2,true)),mat('#2a2440',{r:.3,e:'#ff9a40',ei:.5}),-4.11,1.1,z);sw.rotation.y=-PI/2;C.add(sw)}
 // candles along the front wall
 for(const [x,h] of [[-3.6,.55],[-3.2,.35],[-1.6,.45],[1.5,.5],[1.85,.3]])C.add(at(candle(h,.08),x,0,2.95))
 // the cracked egg: an egg profile whose top is broken in a zigzag, lighter inside
 const pts=[];for(let i=0;i<=24;i++){const t=i/24,a=t*PI;pts.push(new THREE.Vector2(Math.sin(a)*1.35*(1-.18*t),-Math.cos(a)*1.75+1.75))}
 const eg=new THREE.LatheGeometry(pts,48),ep=eg.attributes.position,cut=2.15
 for(let i=0;i<ep.count;i++){const y=ep.getY(i);if(y>cut-.6){const a=Math.atan2(ep.getZ(i),ep.getX(i)),zig=cut+(Math.abs(((a*7/PI)%2+2)%2-1)-.5)*.75+Math.sin(a*3)*.15;if(y>zig){const k=Math.sqrt(Math.max(0,1-(zig-1.75)**2/(1.75**2))),rad=1.35*k*(1-.18*(Math.acos(Math.max(-1,Math.min(1,-(zig-1.75)/1.75)))/PI));ep.setXYZ(i,Math.cos(a)*rad,zig,Math.sin(a)*rad)}}}
 eg.computeVertexNormals()
 const shellM=mat('#c9a98a',{r:.55,ds:true}),egg=G(mk(eg,shellM));egg.add(mk(eg.clone().scale(.95,.98,.95),mat('#f3ead8',{r:.7,ds:true})))
 egg.position.set(.9,Y,2.4);egg.rotation.set(.12,.6,.18);g.add(egg)
 for(let k=0;k<4;k++){const sh=mk(new THREE.SphereGeometry(.5,10,6,0,1.2,0,.9),shellM);sh.position.set(2.1+r()*1.2,Y+.05,2.6+r()*1.4);sh.rotation.set(-1.2-r(),r()*6,0);g.add(sh)}
 // the dead tree
 const bark=mat('#ffffff',{map:T.bark(),r:.9}),tree=G()
 const grow=(p,d,len,rad,depth)=>{const pts=[p.clone()];let q=p.clone(),dd=d.clone();for(let i=0;i<3;i++){dd.add(V((r()-.5)*.55,(r()-.1)*.25,(r()-.5)*.55)).normalize();q=q.clone().addScaledVector(dd,len/3);pts.push(q)}
  tree.add(tube(pts,rad,bark,rad*.62,10,7));if(depth>0)for(let k=0;k<(depth>2?3:2);k++)grow(q,dd.clone().add(V((r()-.5)*1.7,r()*.6,(r()-.5)*1.7)).normalize(),len*.66,rad*.62,depth-1)}
 grow(V(0,0,0),V(.1,1,0).normalize(),3,.42,4)
 for(let k=0;k<5;k++){const a=k/5*PI*2+r();tree.add(tube([[0,.4,0],[Math.cos(a)*.6,.1,Math.sin(a)*.6],[Math.cos(a)*1.3,-.05,Math.sin(a)*1.3]],.2,bark,.05,8,6))}
 tree.position.set(3.1,Y,-1.6);g.add(tree)
 // iron candelabras
 const iron=mat('#24262b',IRON),cand=()=>{const c=G(cyl(.04,.05,1.6,iron,0,.8,0,8));for(let k=0;k<3;k++){const a=k/3*PI*2;const l=cyl(.025,.025,.5,iron,Math.cos(a)*.18,.15,Math.sin(a)*.18,6);l.rotation.set(Math.sin(a)*.7,0,-Math.cos(a)*.7);c.add(l)}
  const arm=box(.8,.05,.05,iron,0,1.45,0);c.add(arm);for(const x of [-.4,0,.4])c.add(cyl(.07,.05,.08,iron,x,x?1.5:1.66,0,8),at(candle(.35,.06),x,x?1.54:1.7,0));return c}
 for(const [x,z] of [[4.4,1.3],[5,3.7],[1.4,5.1],[-.6,4]])g.add(at(cand(),x,Y,z))
 // finer parts: a plinth course, a cross and cresting on the roof, finials, a side door with steps, ivy,
 // wall lanterns by the window, moss in the cobbles, fallen leaves and old gravestones
 C.add(box(4.9,.4,5.5,trim,0,.2,0,1.2),box(.14,1,.14,trim,0,9.2,2.62),box(.6,.14,.14,trim,0,9.42,2.62))
 for(let k=0;k<12;k++)C.add(mk(new THREE.ConeGeometry(.07,.28,4),mat('#2e3238',{r:.6,m:.3}),0,8.95,-2.5+k*.45))
 for(const x of [-2.45,2.45])C.add(sph(.12,trim,x,5.75,2.3,8,6))
 const dm=mat('#ffffff',{map:T.planks('#5a3a24'),r:.8}),sd=extrude(archShape(1.1,2.2,true),.12,dm,1);sd.rotation.y=PI/2;sd.position.set(2.33,.4,-.8);C.add(sd)
 const sdf=new THREE.Shape(archShape(1.5,2.5,true).getPoints(24));sdf.holes.push(new THREE.Path(archShape(1.1,2.2,true).getPoints(24)));const sdm=extrude(sdf,.2,trim,1);sdm.rotation.y=PI/2;sdm.position.set(2.36,.4,-.8);C.add(sdm)
 C.add(box(.6,.2,1.7,trim,2.65,.1,-.8,1),box(.3,.2,1.5,trim,2.5,.3,-.8,1),sph(.05,mat('#c79a4a',BRASS),2.42,1.4,-.5,8,6))
 const iv=ivy(46,1.4,3.4,r);iv.position.set(-1.95,.4,2.64);C.add(iv);const iv2=ivy(60,2.6,3.8,r);iv2.rotation.y=PI/2;iv2.position.set(2.32,.4,1.3);C.add(iv2)
 for(const x of [-1.6,1.6])C.add(at(G(box(.08,.08,.3,mat('#24262b',IRON),0,0,.15),at(lantern('#ffcf7a',.6),0,-.4,.32)),x,3.3,2.62))
 for(let k=0;k<16;k++){const m=mk(new THREE.CircleGeometry(.14+r()*.22,10),mat('#3c4d2c',{r:1}),-5.5+r()*11,Y+.012,-5.5+r()*11);m.rotation.x=-PI/2;m.scale.x=1.6;m.castShadow=false;g.add(m)}
 for(let k=0;k<26;k++){const m=mk(new THREE.CircleGeometry(.08,6),mat(['#b0642a','#8a4a22','#c98a3a'][k%3],{r:.9,ds:true}),3.1+(r()-.5)*4,Y+.02,-1.6+(r()-.5)*4);m.rotation.set(-PI/2,0,r()*6);m.scale.x=1.6;m.castShadow=false;g.add(m)}
 for(const [x,z,a] of [[4.6,-4.3,.15],[5.3,-2.7,-.2],[3.8,-5.1,.3]]){const gs=G(rbox(.7,1,.2,.06,trim,0,.5,0,1),cyl(.35,.35,.2,trim,0,1,0,16));gs.children[1].rotation.x=PI/2;gs.position.set(x,Y,z);gs.rotation.set(0,a,a*.25);g.add(gs)}
 return g}

// ───────────────────────── 서시: the hanok study
function hanokRoof(L,D,H,over,lift,m){const Ex=L/2+over,Ez=D/2+over,a=L*.22,pos=[],uv=[],idx=[]
 const eaveY=(x,z)=>lift*Math.pow(Math.abs(x)/Ex*Math.abs(z)/Ez,2.2)
 const surf=(A,B,C,Dv,nu=22,nv=10)=>{const base=pos.length/3
  for(let j=0;j<=nv;j++){const v=j/nv;for(let i=0;i<=nu;i++){const u=i/nu,top=A.clone().lerp(B,u),eav=C.clone().lerp(Dv,u),p=top.clone().lerp(eav,v);p.y=H*(1-v)-Math.sin(PI*v)*.35*H*.35+eaveY(eav.x,eav.z)*Math.pow(v,3);pos.push(p.x,p.y,p.z);uv.push(u*top.distanceTo(B)*0+u*C.distanceTo(Dv)/1.4,v*2.2)}}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a0=base+j*(nu+1)+i,b0=a0+nu+1;idx.push(a0,b0,a0+1,b0,b0+1,a0+1)}}
 surf(V(-a,0,0),V(a,0,0),V(-Ex,0,Ez),V(Ex,0,Ez));surf(V(a,0,0),V(-a,0,0),V(Ex,0,-Ez),V(-Ex,0,-Ez))
 surf(V(a,0,0),V(a,0,0),V(Ex,0,Ez),V(Ex,0,-Ez),12);surf(V(-a,0,0),V(-a,0,0),V(-Ex,0,-Ez),V(-Ex,0,Ez),12)
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals()
 const mm=m.clone();mm.side=THREE.DoubleSide;return mk(geo,mm)}
function seosi(){const g=new THREE.Group(),r=rng(44)
 const grass=mat('#e2d6b8',{map:T.dryGrass(),r:1}),Y=.9
 g.add(rbox(12.2,.8,12.2,.1,mat('#ffffff',{map:T.planks('#6e4a30'),r:.8}),0,.4,0),box(12,.12,12,grass,0,.84,0,3))
 for(const [x,z,s] of [[-3.5,2.5,2.6],[3.4,3,2.2],[3.8,-3,2.4],[-4,-3.6,2]]){const m=sph(s,grass,x,Y-s*.32,z,24,10);m.scale.y=.5;g.add(m)}
 const stoneM=mat('#ffffff',{map:T.stone('#9a968e',3),r:.85}),postM=mat('#6b3a24',{r:.7}),plaster=mat('#efe6d4',{r:.9}),timber=mat('#7a4a2c',{r:.75})
 const H=G();H.position.set(-.6,Y,-1.2);g.add(H)
 H.add(box(5.4,.6,4,stoneM,0,.3,0,1.2))
 for(let k=0;k<3;k++)H.add(box(1.1,.2,.55,stoneM,-.2,-.05-k*.0,3+k*.55,1))
 H.add(box(5.1,.18,1.5,mat('#ffffff',{map:T.planks('#a0703f'),r:.7}),0,.78,1.1,1.2))
 const B0=.68
 for(const x of [-2.3,-.75,.75,2.3])for(const z of [-1.6,.35,1.75])H.add(cyl(.12,.14,2.5,postM,x,B0+1.25,z,10))
 H.add(box(4.8,2.1,.15,plaster,0,B0+1.2,-1.6),box(.15,2.1,1.95,plaster,-2.3,B0+1.2,-.6),box(.15,2.1,1.95,plaster,2.3,B0+1.2,-.6))
 for(const [w,h,x,y,z,rx] of [[4.8,.12,0,B0+.25,-1.55,0],[4.8,.12,0,B0+1.2,-1.55,0],[4.8,.14,0,B0+2.25,-1.55,0],[.12,2.1,-.75,B0+1.2,-1.55,0],[.12,2.1,.75,B0+1.2,-1.55,0]])H.add(box(w,h,.06,timber,x,y,z))
 for(const sd of [-1,1])H.add(box(.06,.12,1.95,timber,sd*2.38,B0+1.2,-.6),box(.06,.14,1.95,timber,sd*2.38,B0+2.25,-.6),box(.06,2.1,.12,timber,sd*2.38,B0+1.2,-.6))
 const lat=mat('#ffffff',{map:T.lattice(),r:.85})
 for(const x of [-1.5,1.5]){const d=mk(new THREE.PlaneGeometry(1.3,2),lat,x,B0+1.15,.4);H.add(d,box(1.36,2.06,.06,timber,x,B0+1.15,.36))}
 H.add(box(1.4,2.05,.06,mat('#2a1f18',{r:1}),0,B0+1.15,.3))
 H.add(box(5.2,.22,3.9,timber,0,B0+2.4,.05))
 const rf=hanokRoof(5.2,3.9,1.9,.9,.55,mat('#ffffff',{map:T.giwa(),r:.6}));rf.position.y=B0+2.5;H.add(rf)
 H.add(box(2.6,.28,.3,mat('#2b2f36',{r:.6}),0,B0+4.42,0))
 for(const s of [-1,1]){const t=mk(new THREE.ConeGeometry(.2,.5,6),mat('#2b2f36',{r:.6}),s*1.35,B0+4.55,0);t.rotation.z=-s*.9;H.add(t)}
 // the writing table on the porch: manuscript paper, an ink stone and a brush
 const tb=G(box(1.5,.1,.75,mat('#7a2a24',{r:.5}),0,.42,0));for(const x of [-.65,.65])for(const z of [-.3,.3])tb.add(box(.08,.4,.08,mat('#5c1e1a'),x,.2,z))
 const paper=mk(new THREE.PlaneGeometry(.8,.55),mat('#ffffff',{map:T.manuscript(),r:.9}),-.1,.475,0);paper.rotation.x=-PI/2;tb.add(paper,box(.24,.06,.3,mat('#1c1c1e',{r:.3}),.5,.5,.05),cyl(.025,.015,.5,mat('#3a2a1a'),.45,.52,-.25,6))
 tb.children[tb.children.length-1].rotation.z=PI/2;tb.position.set(0,B0+.87,1.1);H.add(tb)
 // the pine, leaning, with flat cloud-like pads of needles
 const bark=mat('#ffffff',{map:T.bark(),r:.9}),pine=G(tube([[0,0,0],[.5,1.4,0],[-.2,2.8,.1],[.6,4.2,0],[1.2,5.2,-.2]],.34,bark,.16,24,8))
 const needle=[mat('#3f6b34',{r:.85,flat:true}),mat('#4e7d3c',{r:.85,flat:true}),mat('#355d2c',{r:.85,flat:true})]
 for(const [x,y,z,s] of [[1.3,5.5,-.2,1.5],[-.6,4.7,.5,1.2],[1.9,4.4,.3,1.1],[-1,3.6,-.4,1],[.4,6,.3,1],[2.4,5.1,-.6,.9],[.2,3.4,.9,.8]]){
  if(Math.hypot(x,z)>.8)pine.add(tube([[0,y-.9,0],[x*.6,y-.4,z*.6],[x,y-.15,z]],.08,bark,.04,8,5))
  for(let k=0;k<4;k++){const p=mk(new THREE.IcosahedronGeometry(s*(.55+r()*.3),1),needle[k%3],x+(r()-.5)*s,y+(r()-.3)*.3,z+(r()-.5)*s*.8);p.scale.y=.42;pine.add(p)}}
 pine.position.set(3.6,Y,-2.6);g.add(pine)
 // the wind chime on its curved pole
 const brass=mat('#b98d3e',BRASS),pole=tube([[0,0,0],[0,2.6,0],[.15,3.4,0],[.9,3.6,0],[1.3,3.45,0]],.06,mat('#3a2a1e'),.04)
 const chime=G(cyl(.015,.015,.3,brass,0,-.15,0,4),lathe([[0,0],[.2,0],[.22,-.05],[.16,-.25],[.05,-.36],[0,-.36]],brass,16))
 chime.children[1].position.y=-.28;chime.children[1].rotation.x=PI
 for(let k=0;k<5;k++){const a=k/5*PI*2,len=.5+k*.08,rod=cyl(.025,.025,len,brass,Math.cos(a)*.14,-.8-len/2+.2,Math.sin(a)*.14,6);chime.add(rod)}
 const fish=extrude(shapeOf([[-.18,0],[0,.08],[.12,0],[0,-.08],[-.18,0],[-.25,.07],[-.25,-.07]]),.02,brass);fish.position.y=-1.35;chime.add(cyl(.008,.008,.5,brass,0,-1.05,0,4),fish)
 const swing=live(G(chime),(dt,t)=>{swing.rotation.z=Math.sin(t*1.7)*.08;swing.rotation.x=Math.sin(t*1.2+1)*.05;fish.rotation.y=Math.sin(t*1.1)*.6})
 swing.position.set(1.3,3.42,0);const wc=G(pole,swing);wc.position.set(-4.4,Y,.4);g.add(wc)
 // star lamps on thin poles
 const starM=mat('#ffe6a0',{e:'#ffd36a',ei:2.4,r:.4})
 for(const [x,z] of [[-5,-.8],[-4.2,1.6],[-1.6,3.9],[1.6,4.8],[4.6,3.3],[5,.4]]){const st=extrude(starShape(.3),.08,starM);st.position.y=1.75;const L=G(cyl(.03,.035,1.6,mat('#1e1f22',IRON),0,.8,0,6),st);L.position.set(x,Y,z);L.rotation.y=r()*2;g.add(L)}
 // stepping stones and dry grass tufts
 for(let k=0;k<5;k++){const s=mk(new THREE.CylinderGeometry(.42,.48,.14,9),mat('#8d8a84',{r:.9,flat:true}),-.4+(k%2)*.3,Y+.04,2.9+k*.62);s.scale.z=.7;g.add(s)}
 const mounds=[[-3.5,2.5,2.6],[3.4,3,2.2],[3.8,-3,2.4],[-4,-3.6,2]],mh=(x,z)=>{let h=0;for(const [mx,mz,s] of mounds){const d=Math.hypot(x-mx,z-mz)/s;if(d<1)h=Math.max(h,-s*.32+Math.sqrt(1-d*d)*s*.5)}return Math.max(0,h)}
 g.add(tufts(W.weakGPU?260:620,11.6,11.6,Y,['#c9ae5c','#b39a4e','#d8c27a','#9c8440'],[[-.6,-.6,3.6],[-.2,4,1],[3.6,-2.6,1],[-4.4,.4,.4]],r,.55,mh))
 // finer parts: rails round the porch, a step stone with white rubber shoes, a lantern under the eave, a chimney,
 // a low stone wall with a tiled cap, a stone lantern and small wildflowers in the grass
 for(const x of [-2.45,2.45]){for(const z of [.45,1.15,1.8])H.add(box(.06,.45,.06,timber,x,B0+.62,z));H.add(box(.06,.06,1.5,timber,x,B0+.84,1.1),box(.04,.04,1.5,timber,x,B0+.6,1.1))}
 H.add(box(1.5,.3,.55,stoneM,0,.15,2.25,1));for(const s of [-1,1]){const sh=rbox(.16,.1,.36,.04,mat('#f4f2ec',{r:.4}),s*.13,.36,2.25);sh.rotation.y=s*.1;H.add(sh)}
 const cho=G(cyl(.17,.17,.45,mat('#c8302a',{e:'#ff6040',ei:.6,r:.6}),0,0,0,10),cyl(.18,.18,.12,mat('#2c4aa8',{r:.6}),0,.27,0,10),cyl(.18,.18,.1,mat('#2c4aa8',{r:.6}),0,-.26,0,10),cyl(.01,.01,.5,mat('#2a2a2a'),0,.55,0,4));cho.position.set(2.1,B0+1.7,1.95);H.add(cho)
 H.add(box(.55,1.8,.55,mat('#ffffff',{map:T.stone('#8a7a68',5)}),2.2,.9,-2.3,1),box(.75,.1,.75,mat('#2b2f36'),2.2,1.85,-2.3))
 const sw=G(box(7.2,.85,.5,mat('#ffffff',{map:T.stone('#8d8778',3),r:.9}),0,.42,0,1)),cr=roof(7.4,.8,.25,.06,.05,mat('#ffffff',{map:T.giwa(),r:.6}),1);cr.position.y=.85;sw.add(cr);sw.position.set(-2.2,Y,-5.6);g.add(sw)
 const sl=G(lathe([[0,0],[.35,0],[.35,.2],[.12,.25],[.1,.85],[.3,.9],[.3,1.0],[0,1.0]],stoneM,8),box(.45,.4,.45,stoneM,0,1.2,0,1),mk(new THREE.ConeGeometry(.45,.35,4),stoneM,0,1.57,0),sph(.08,stoneM,0,1.8,0,6,4),box(.2,.18,.47,mat('#ffd890',{e:'#ffb850',ei:1.2}),0,1.2,0))
 sl.children[2].rotation.y=PI/4;sl.position.set(-3.2,Y,2.3);g.add(sl)
 for(let k=0;k<34;k++){const x=(r()-.5)*11,z=(r()-.5)*11;if(Math.hypot(x+.6,z+1.2)<3.6||(Math.abs(x+.2)<.8&&z>2.6)||z<-5)continue;const fy=Y+mh(x,z);g.add(cyl(.012,.012,.4,mat('#6b7a3a'),x,fy+.2,z,4),sph(.07,mat(['#f2a6c4','#fff4f0','#e86a9a'][k%3],{r:.6}),x,fy+.42,z,8,6))}
 return g}

// ───────────────────────── 코스모스: the observatory
function cosmos(){const g=new THREE.Group(),r=rng(55)
 const conc=mat('#b9b6b0',{map:T.concrete(),r:.9});g.add(rbox(12,.7,12,.12,conc,0,.35,0,3))
 const Y=.7,stoneM=mat('#ffffff',{map:T.stone('#8e8c88',6),r:.85}),trim=mat('#ffffff',{map:T.stone('#a19e98',3),r:.8}),copper=mat('#b8734a',{r:.35,m:.85}),brass=mat('#c9a24a',BRASS),wood=mat('#ffffff',{map:T.planks('#6e4428'),r:.75})
 const O=G();O.position.set(-.3,Y,-.9);g.add(O)
 O.add(cyl(2.75,2.9,.4,trim,0,.2,0,40),mk(new THREE.CylinderGeometry(2.45,2.55,3.6,40,1),stoneM,0,2.2,0))
 O.children[1].geometry.attributes.uv.array.forEach((v,i,a)=>{a[i]=i%2?v*2:v*8})
 O.add(cyl(2.62,2.62,.36,copper,0,4.12,0,40))
 const dome=G();dome.position.y=4.3;O.add(dome)
 const shell=mk(new THREE.SphereGeometry(2.45,40,20,.55,PI*2-1.1,0,PI/2),mat('#ffffff',{map:T.domeMetal(),r:.4,m:.6,ds:true}));dome.add(shell)
 for(let k=0;k<12;k++){const a=k/12*PI*2;if(Math.abs(((a+PI)%(PI*2))-PI)<.6)continue;const rib=torus(2.47,.045,copper,PI/2,20);rib.rotation.set(0,a+PI/2,0);dome.add(rib)}
 for(const s of [-1,1]){const rail=torus(2.52,.14,copper,PI*.62,24);rail.rotation.set(0,s*.55-PI/2,PI*.0);rail.rotation.order='YXZ';dome.add(rail)}
 dome.add(mk(new THREE.SphereGeometry(2.3,20,10,-.55,1.1,0,PI/2),mat('#16171b',{r:1,ds:true})))
 // the brass telescope leaning out of the slit
 const scope=G(),tubes=[[.42,.48,1.6],[.36,.42,1.4],[.3,.36,1.2]];let y=0
 tubes.forEach(([a,b,h],i)=>{scope.add(cyl(a,b,h,brass,0,y+h/2,0,24),torus(b+.02,.05,brass));scope.children[scope.children.length-1].position.y=y;scope.children[scope.children.length-1].rotation.x=PI/2;y+=h})
 scope.add(torus(.33,.07,brass),mk(new THREE.CircleGeometry(.3,24),mat('#3c6fb4',{r:.1,m:.2,e:'#2a5aa8',ei:.6}),0,y+.01,0));scope.children[scope.children.length-2].position.y=y;scope.children[scope.children.length-2].rotation.x=PI/2;scope.children[scope.children.length-1].rotation.x=-PI/2
 const yoke=G(box(1.2,.16,.6,brass,0,0,0),box(.14,1,.5,brass,-.55,.5,0),box(.14,1,.5,brass,.55,.5,0));scope.position.y=.6;scope.rotation.x=.9
 const mount=G(yoke,scope);mount.position.set(0,.4,.6);dome.add(mount)
 // arched door with steps, a small arched window
 const doorS=archShape(1.3,2.2,false),door=extrude(doorS,.12,wood,1);door.position.set(0,.4,2.5);O.add(door)
 const df=new THREE.Shape(archShape(1.8,2.6,false).getPoints(24));df.holes.push(new THREE.Path(doorS.getPoints(24)));const dfm=extrude(df,.5,trim,1);dfm.position.set(0,.4,2.5);O.add(dfm)
 for(let k=0;k<2;k++)O.add(box(1.9-k*.2,.2,.5,trim,0,.1+k*.2,3.05-k*.3,1))
 O.add(sph(.06,brass,.35,1.4,2.58,8,6))
 const wn=mk(new THREE.ShapeGeometry(archShape(.55,.9,false)),mat('#20232a',{r:.2,e:'#ffcf7a',ei:.35}),0,0,0);wn.position.set(-1.62,2.5,1.82);wn.rotation.y=-.73;O.add(wn)
 // radio dish on a tripod
 const bronze=mat('#8a6a42',{r:.4,m:.8}),dish=G()
 for(let k=0;k<3;k++){const a=k/3*PI*2;const l=cyl(.05,.06,2.2,bronze,Math.cos(a)*.4,1,Math.sin(a)*.4,8);l.rotation.set(Math.sin(a)*.32,0,-Math.cos(a)*.32);dish.add(l)}
 const bowl=mk(new THREE.LatheGeometry([...Array(12)].map((_,i)=>new THREE.Vector2(i/11*1.3,(i/11)**2*.6)),32),mat('#c49a62',{r:.3,m:.75,ds:true}));const head=G(bowl,cyl(.03,.03,1,bronze,0,.5,0,6),sph(.09,bronze,0,1,0,8,6),cyl(.12,.12,.3,bronze,0,-.1,0,10))
 head.position.y=2.15;head.rotation.set(.95,0,0);dish.add(head);dish.position.set(-4.2,Y,1.2);dish.rotation.y=.8;g.add(dish)
 // a ringed planet on a turned wooden stand
 const sat=G(lathe([[0,0],[.45,0],[.45,.1],[.15,.2],[.1,.9],[.18,1],[.06,1.1],[0,1.1]],mat('#6b3a22',{r:.5}),18))
 const pl=sph(.55,mat('#ffffff',{map:T.bands(),r:.5}),0,1.6,0,32,20),ring=mk(new THREE.RingGeometry(.72,1.15,48),mat('#d8cdb4',{r:.5,ds:true,op:.85}),0,1.6,0)
 ring.rotation.x=-PI/2+.45;sat.add(pl,ring,cyl(.02,.02,.6,mat('#6b3a22'),0,1.2,0,6));sat.position.set(4.1,Y,1.4);g.add(sat)
 // crystal constellations on stone blocks, glowing at their stars
 const cryst=glass('#c9b8ff',.35),node=mat('#9fd8ff',{e:'#7fc8ff',ei:2.6})
 for(const [x,z,s] of [[-2.9,2.6,.7],[-1.6,4,.8],[2.6,1.9,.65],[-3.7,-1.8,.6]]){const c=G(box(.75,.45,.75,trim,0,.22,0,1),cyl(.02,.02,.5,mat('#555'),0,.6,0,4))
  const ico=new THREE.IcosahedronGeometry(s*.55,0),gem=mk(ico,cryst,0,1.1,0);c.add(gem);const p=ico.attributes.position,seen=new Set()
  for(let i=0;i<p.count;i++){const k=p.getX(i).toFixed(2)+p.getY(i).toFixed(2)+p.getZ(i).toFixed(2);if(seen.has(k))continue;seen.add(k);c.add(sph(.05,node,p.getX(i),1.1+p.getY(i),p.getZ(i),8,6))}
  c.add(mk(new THREE.IcosahedronGeometry(s*.57,0),mat('#bfe4ff',{e:'#8fd0ff',ei:1.4,op:.22,flat:true}),0,1.1,0));c.position.set(x,Y,z);c.rotation.y=r()*3;g.add(c)}
 // star charts and scrolls on the ground
 const chart=mat('#ffffff',{map:T.chart(),r:.95})
 for(const [x,z,a,w,d] of [[.6,4.6,.2,1.9,1.2],[3.3,3.6,-.4,1.3,1.1]]){const sh=mk(new THREE.PlaneGeometry(w,d),chart,x,Y+.02,z);sh.rotation.set(-PI/2,0,a);g.add(sh)
  for(const s of [-1,1]){const rl=cyl(.08,.08,d+.1,chart,x+Math.cos(a)*s*w/2,Y+.08,z-Math.sin(a)*s*w/2,12);rl.rotation.set(PI/2,0,0);rl.rotation.z=0;rl.rotation.y=a;const h=G(rl);g.add(h)}}
 for(const [x,z,a] of [[-2.1,2.9,.9],[1.9,2.7,-.3]]){const sc=cyl(.09,.09,.9,chart,x,Y+.09,z,12);sc.rotation.set(0,a,PI/2);g.add(sc)}
 // finer parts: string courses and more windows on the tower, a lamp and a plaque by the door, a stone path,
 // a brass armillary sphere, a bench and a stack of old books
 for(const y of [1.0,3.4]){const c=torus(2.52,.09,trim,PI*2,40);c.rotation.x=PI/2;c.position.y=y;O.add(c)}
 for(const a of [1.1,2.4,-2.4,-1.0]){const w=G(mk(new THREE.ShapeGeometry(archShape(.5,.85,false)),mat('#20232a',{r:.2,e:'#ffcf7a',ei:.35})),box(.66,.1,.16,trim,0,-.05,.05,1));w.position.set(Math.sin(a)*2.47,2.3,Math.cos(a)*2.47);w.rotation.y=a;O.add(w)}
 O.add(at(G(box(.06,.06,.35,mat('#2b2d33',IRON),0,0,.17),at(lantern('#ffd27a',.55),0,-.32,.33)),1.15,2.7,2.2,.47))
 O.add(at(box(.5,.36,.04,brass,0,0,0),-1.15,1.7,2.22,-.47))
 for(let k=0;k<4;k++){const s=mk(new THREE.CylinderGeometry(.38,.42,.08,8),mat('#9a968e',{r:.9,flat:true}),-.3+(k%2)*.25,Y+.04,2.9+k*.75);s.scale.z=.75;g.add(s)}
 const arm=G(box(.7,.9,.7,trim,0,.45,0,1),cyl(.06,.06,.5,brass,0,1.1,0,8),sph(.2,mat('#3a6aa8',{r:.3}),0,1.75,0,16,12));for(let k=0;k<3;k++){const t=torus(.55,.025,brass,PI*2,32);t.position.y=1.75;t.rotation.set(k===0?PI/2:0,k*.9,k===2?.4:0);arm.add(t)}
 arm.position.set(4.2,Y,-3.4);g.add(arm)
 const bench=G(box(1.8,.1,.5,wood,0,.5,0,1),box(1.8,.4,.08,wood,0,.85,-.22,1));for(const x of [-.75,.75])bench.add(box(.1,.5,.45,mat('#2b2d33',IRON),x,.25,0));bench.position.set(-4.3,Y,-3.6);bench.rotation.y=.6;g.add(bench)
 const bc=['#7a3a2a','#2e4a6b','#c9a24a','#3d5e45'];let by=Y;for(let k=0;k<4;k++){const h=.12+(k%2)*.04;g.add(at(rbox(.7-k*.05,h,.5,.02,mat(bc[k],{r:.6}),0,0,0),2.3,by+h/2,4.9,k*.2));by+=h}
 return g}

// ───────────────────────── 이기적 유전자: the glass lab
function gene(){const g=new THREE.Group(),r=rng(66)
 g.add(rbox(12,.6,12,.12,mat('#4a4e55',{r:.6,m:.2}),0,.3,0),box(11.5,.06,11.5,mat('#ffffff',{map:T.floor(),r:.35,m:.1}),0,.63,0,3))
 const Y=.66,frameM=mat('#1d1f23',{r:.4,m:.6}),Hh=5.8,Wd=11.3
 for(const [x,z] of [[-1,-1],[1,-1],[-1,1],[1,1]])g.add(box(.12,Hh,.12,frameM,x*Wd/2,Y+Hh/2,z*Wd/2))
 for(const y of [Y+.05,Y+Hh])for(const s of [-1,1]){g.add(box(Wd,.1,.1,frameM,0,y,s*Wd/2),box(.1,.1,Wd,frameM,s*Wd/2,y,0))}
 const gl=glass('#d6eef5',.14);for(const s of [-1,1]){const a=mk(new THREE.PlaneGeometry(Wd,Hh),gl,0,Y+Hh/2,s*Wd/2);a.castShadow=false;g.add(a);const b=mk(new THREE.PlaneGeometry(Wd,Hh),gl,s*Wd/2,Y+Hh/2,0);b.rotation.y=PI/2;b.castShadow=false;g.add(b)}
 // white benches with drawers along the back and left, two islands in front
 const white=mat('#eef0f2',{r:.45}),top=mat('#c9ced4',{r:.3,m:.1}),seam=mat('#9aa1a8',{r:.5})
 const bench=(w,d,x,z,ry=0)=>{const b=G(rbox(w,1,d,.05,white,0,.5,0),box(w+.1,.08,d+.1,top,0,1.04,0));for(let k=0;k<Math.floor(w/.8);k++){const xx=-w/2+.4+k*.8;b.add(box(.7,.02,.02,seam,xx,.66,d/2+.01),box(.22,.04,.04,seam,xx,.82,d/2+.02))}b.position.set(x,Y,z);b.rotation.y=ry;g.add(b);return b}
 bench(4.2,.9,-2.4,-4.9);bench(3.2,.9,2.2,-4.9);bench(3,.9,-4.9,-1.4,PI/2);bench(2.2,1,-1.6,2.6);bench(2.4,1,2.2,3.4)
 // a machine with a glowing screen
 const mac=G(rbox(1.4,1.4,.9,.06,white,0,.7,0),box(.9,.5,.04,mat('#1a3a40',{e:'#3fd0c8',ei:.9}),0,1.05,.46));for(let k=0;k<3;k++)mac.add(cyl(.06,.06,.06,seam,-.4+k*.4,.5,.47,10));mac.children.slice(2).forEach(c=>c.rotation.x=PI/2)
 mac.position.set(-4.6,Y,1.4);mac.rotation.y=PI/2;g.add(mac)
 // jars and flasks with glowing liquids
 const liq=['#e0413a','#2fb5a0','#5ac84a','#f0a030','#8a4ad0','#3a8ae0'],cap=mat('#202226',{r:.4})
 const jar=(x,y,z,s,c)=>{g.add(cyl(.16*s,.16*s,.42*s,glass('#eaf6ff',.3),x,y+.21*s,z,14,true),cyl(.14*s,.14*s,.3*s,mat(c,{e:c,ei:.7,r:.2}),x,y+.15*s,z,12),cyl(.17*s,.17*s,.08*s,cap,x,y+.45*s,z,14))}
 const flask=(x,y,z,c)=>{g.add(lathe([[0,0],[.22,0],[.24,.06],[.07,.42],[.06,.6],[0,.6]],glass('#eaf6ff',.3),16).translateX(x).translateY(y).translateZ(z),lathe([[0,0],[.2,0],[.21,.05],[.1,.26],[0,.26]],mat(c,{e:c,ei:.8,r:.2}),14).translateX(x).translateY(y+.01).translateZ(z))}
 for(let k=0;k<7;k++)jar(-4.2+k*.55,Y+1.08,-4.75,1,liq[k%6]);for(let k=0;k<5;k++)jar(1+k*.55,Y+1.08,-4.75,1,liq[(k+2)%6])
 for(let k=0;k<4;k++)jar(-2.3+k*.5,Y+1.08,2.4,.9,liq[(k+1)%6]);for(let k=0;k<3;k++)flask(1.4+k*.6,Y+1.08,3.3,liq[(k+3)%6])
 for(let k=0;k<4;k++)jar(-4.75,Y+1.08,-2.6+k*.55,1,liq[(k+4)%6])
 // microscopes
 const scope=()=>{const s=G(box(.5,.06,.6,mat('#2a2c30'),0,.03,0),box(.12,.6,.12,white,0,.33,-.2),box(.4,.04,.4,mat('#2a2c30'),0,.32,0));const t=cyl(.07,.08,.5,white,0,.62,-.05,12);t.rotation.x=.35;s.add(t,cyl(.05,.05,.15,mat('#2a2c30'),0,.9,.05,10));return s}
 for(const [x,z,a] of [[-.9,-4.7,0],[3.2,-4.7,0],[3,3.3,PI],[-4.7,.2,PI/2]])g.add(at(scope(),x,Y+1.08,z,a))
 // the greenhouse in the back-right corner
 const GH=G();GH.position.set(3.6,Y,-1);g.add(GH)
 GH.add(box(2.8,.5,2.2,mat('#ffffff',{map:T.planks('#6e4a30')}),0,.25,0,1),box(2.6,.06,2,mat('#4a3424',{r:1}),0,.52,0))
 for(const [x,z] of [[-1.4,-1.1],[1.4,-1.1],[-1.4,1.1],[1.4,1.1]])GH.add(box(.06,1.6,.06,frameM,x,1.3,z))
 for(const s of [-1,1]){const rr=box(2.9,.05,1.4,glass('#e4f6ea',.25),0,0,0);rr.rotation.x=s*.6;rr.position.set(0,2.35,s*.58);GH.add(rr)}
 GH.add(box(2.9,.06,.06,frameM,0,2.75,0));for(const s of [-1,1])GH.add(box(.04,1.5,2.2,glass('#e4f6ea',.2),s*1.4,1.3,0),box(2.8,1.5,.04,glass('#e4f6ea',.2),0,1.3,s*1.1))
 const leafC=['#3f8a3a','#5aa84a','#2f6e2f']
 for(let k=0;k<9;k++){const x=-1+(k%3)*1,z=-.6+Math.floor(k/3)*.6,pl=G();for(let j=0;j<5;j++){const l=mk(new THREE.ConeGeometry(.12,.7,4),mat(leafC[j%3],{r:.7}),0,.35,0);l.rotation.set((r()-.5)*1.3,r()*6,(r()-.5)*1.3);pl.add(l)}
  if(k%3===1)pl.add(sph(.1,mat('#e0405a'),0,.7,0,8,6));pl.position.set(x,.55,z);GH.add(pl)}
 // the helix: two glowing strands and their rungs, turning slowly
 const hx=G(),cA=mat('#1fb8ff',{e:'#12a8ff',ei:2.4,r:.15}),cB=mat('#24e0b0',{e:'#10d89a',ei:2.2,r:.15}),rung=[mat('#ff5a8a',{e:'#ff3a78',ei:1.8}),mat('#ffd04a',{e:'#ffb820',ei:1.8})]
 const N=60,R=.85,HH=5,turns=2.2,ptsA=[],ptsB=[]
 for(let i=0;i<=N;i++){const t=i/N,a=t*turns*PI*2,y=.4+t*HH;ptsA.push(V(Math.cos(a)*R,y,Math.sin(a)*R));ptsB.push(V(Math.cos(a+PI)*R,y,Math.sin(a+PI)*R))}
 hx.add(tube(ptsA,.15,cA,.15,90,10),tube(ptsB,.15,cB,.15,90,10))
 for(let i=1;i<N;i+=2){const a=ptsA[i],b=ptsB[i],mid=a.clone().add(b).multiplyScalar(.5),len=a.distanceTo(b),c=cyl(.07,.07,len,rung[i%4<2?0:1],0,0,0,8);c.position.copy(mid);c.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());hx.add(c);hx.add(sph(.17,cA,a.x,a.y,a.z,10,8),sph(.17,cB,b.x,b.y,b.z,10,8))}
 hx.children.forEach(c=>c.castShadow=false)
 const pad=G(cyl(1.3,1.4,.25,white,0,.12,0,32),cyl(1.1,1.1,.04,mat('#3fc8ff',{e:'#1fb0ff',ei:1.6}),0,.27,0,32))
 pad.position.set(-.2,Y,-1);g.add(pad);hx.position.set(-.2,Y,-1);g.add(live(hx,(dt)=>{hx.rotation.y+=dt*.35}))
 // finer parts: light bars under the roof frame, monitors and a shelf of jars at the back, stools, test-tube racks,
 // a sink, a centrifuge, cables across the floor and a potted plant
 const lampM=mat('#ffffff',{e:'#e8f6ff',ei:1.4});for(const z of [-3,0,3])g.add(box(6,.06,.18,lampM,0,Y+Hh-.08,z))
 for(const x of [-3.4,-1.6])g.add(box(.9,.55,.05,mat('#0e1a22',{e:'#2ab8e8',ei:.8,r:.2}),x,Y+1.55,-5.1),box(.1,.3,.1,mat('#2a2c30'),x,Y+1.22,-5.15),box(.4,.03,.25,mat('#2a2c30'),x,Y+1.08,-5.1))
 g.add(box(4,.06,.35,white,-2.4,Y+2.3,-5.3),box(3,.06,.35,white,2.2,Y+2.3,-5.3));for(let k=0;k<7;k++)jar(-4.1+k*.6,Y+2.33,-5.3,.8,liq[(k+3)%6]);for(let k=0;k<5;k++)jar(1+k*.55,Y+2.33,-5.3,.8,liq[k%6])
 const stool=(x,z)=>g.add(at(G(cyl(.22,.22,.06,mat('#2a2c30'),0,.75,0,16),cyl(.03,.03,.75,mat('#9aa1a8',{m:.8,r:.3}),0,.38,0,8),cyl(.2,.22,.04,mat('#9aa1a8',{m:.8,r:.3}),0,.02,0,16)),x,Y,z))
 stool(-2.2,3.7);stool(-1,3.7);stool(1.6,4.6);stool(2.8,4.6)
 const rack=(x,z)=>{const rk=G(box(.6,.05,.2,white,0,0,0),box(.6,.05,.2,white,0,.2,0));for(let k=0;k<5;k++)rk.add(cyl(.035,.035,.35,glass('#eaf6ff',.35),-.24+k*.12,.16,0,8),cyl(.03,.03,.18,mat(liq[k%6],{e:liq[k%6],ei:.8}),-.24+k*.12,.08,0,8));rk.position.set(x,Y+1.12,z);g.add(rk)}
 rack(-.9,2.4);rack(2.9,3.3);rack(-4.75,.9)
 g.add(box(.6,.08,.5,mat('#b8bec4',{m:.7,r:.25}),-4.75,Y+1.1,-.2),tube([[-4.95,Y+1.1,-.2],[-4.95,Y+1.5,-.2],[-4.75,Y+1.55,-.2]],.025,mat('#b8bec4',{m:.8,r:.2})))
 g.add(cyl(.28,.3,.35,white,3.3,Y+1.26,3.5,20),cyl(.24,.24,.04,mat('#2a2c30'),3.3,Y+1.45,3.5,20))
 const cab=mat('#1c1e22',{r:.6});g.add(tube([[-4.2,Y+.03,1.4],[-3,Y+.03,.6],[-1.6,Y+.03,-.3],[-1.2,Y+.03,-1]],.04,cab,.04,24,6),tube([[-4.2,Y+.03,1.6],[-2.6,Y+.03,1.3],[-1.4,Y+.03,.2],[-.6,Y+.03,-.2]],.035,cab,.035,24,6))
 g.add(cyl(.3,.24,.5,mat('#e8ecef',{r:.5}),4.8,Y+.25,4.8,14));for(let k=0;k<8;k++){const l=mk(new THREE.ConeGeometry(.1,.8,4),mat(leafC[k%3],{r:.7}),4.8,Y+.85,4.8);l.rotation.set((r()-.5)*1.4,r()*6,(r()-.5)*1.4);g.add(l)}
 return g}

// ───────────────────────── 여행의 이유: the travel station and its balloon
function travel(){const g=new THREE.Group(),r=rng(77)
 g.add(rbox(12.2,.6,12.2,.1,mat('#6b4a32',{r:.85}),0,.3,0),box(12,.12,12,mat('#ffffff',{map:T.cobble('#8d8f92'),r:.9}),0,.64,0,2.5))
 const Y=.7,stucco=mat('#ffffff',{map:T.stucco('#e9d8b8'),r:.9}),trim=mat('#f6efe0',{r:.7}),wood=mat('#ffffff',{map:T.planks('#8a5a34'),r:.75}),brass=mat('#c9a24a',BRASS),win=mat('#2a3036',{r:.15,m:.3,e:'#ffcf7a',ei:.25})
 const S=G();S.position.set(-.6,Y,-1.2);g.add(S)
 const Hw=3.9,Ww=6.4,Dw=5.2
 S.add(box(Ww,Hw,Dw,stucco,0,Hw/2,0,2.2),box(Ww+.2,.35,Dw+.2,mat('#ffffff',{map:T.stone('#9a948a',2)}),0,.17,0,1),rbox(Ww+.45,.32,Dw+.45,.06,trim,0,Hw+.05,0))
 for(const [x,z,ry] of [[-1.6,Dw/2,0],[Ww/2,-1,PI/2],[Ww/2,1.2,PI/2]]){const w=G(mk(fitUV(new THREE.ShapeGeometry(archShape(1,1.9,false))),win,0,0,.03))
  const fr=new THREE.Shape(archShape(1.3,2.15,false).getPoints(20));fr.holes.push(new THREE.Path(archShape(1,1.9,false).getPoints(20)));w.add(at(extrude(fr,.14,trim),0,-.12,.03));w.add(box(.06,1.9,.04,trim,0,.95,.06),box(1,.06,.04,trim,0,1.05,.06))
  w.position.set(x,1.2,z);w.rotation.y=ry;w.position.x+=Math.sin(ry)*.01;S.add(w)}
 const doorS=archShape(1.2,2.4,false),door=extrude(doorS,.1,wood,1);door.position.set(1.4,0,Dw/2+.02);S.add(door)
 const df=new THREE.Shape(archShape(1.6,2.7,false).getPoints(24));df.holes.push(new THREE.Path(doorS.getPoints(24)));S.add(at(extrude(df,.2,trim),1.4,0,Dw/2+.05))
 S.add(sph(.06,brass,1.75,1.15,Dw/2+.1,8,6))
 // striped awning over the shop window, wall lamps, travel posters
 const awn=G(),am=mat('#ffffff',{map:T.awning(),r:.8,ds:true}),slope=mk(new THREE.PlaneGeometry(1.9,1.1),am);slope.rotation.x=-1.0;slope.position.set(0,0,.42);awn.add(slope)
 for(let k=0;k<8;k++){const v=mk(new THREE.CircleGeometry(.12,10,PI,PI),k%2?mat('#f4efe4',{ds:true}):mat('#c8463a',{ds:true}),-.83+k*.237,-.47,.88);awn.add(v)}
 awn.position.set(-1.6,3.25,Dw/2+.02);S.add(awn)
 for(const [x,z,ry] of [[-3.2,1.8,-PI/2],[-.1,Dw/2,0],[2.6,Dw/2,0]]){const l=G(box(.08,.3,.12,mat('#2b2d33',IRON),0,0,0),at(lantern('#ffd27a',.55),0,-.1,.22));l.position.set(x,2.9,z);l.rotation.y=ry;S.add(l)}
 for(const [x,c1,c2] of [[-.3,'#3a6aa8','#f0c040'],[-2.9,'#c8463a','#f4efe4']]){S.add(mk(new THREE.PlaneGeometry(.6,.85),mat('#ffffff',{map:T.poster(c1,c2)}),x,1.6,Dw/2+.02))}
 // the roof terrace: plank deck, railing with potted plants, a glass conservatory
 S.add(box(Ww,.12,Dw,wood,0,Hw+.27,0,1.4))
 const rail=mat('#6e4428',{r:.7})
 for(const [x0,z0,x1,z1] of [[-Ww/2,Dw/2,Ww/2,Dw/2],[Ww/2,Dw/2,Ww/2,-Dw/2],[-Ww/2,-Dw/2,Ww/2,-Dw/2]]){const L=Math.hypot(x1-x0,z1-z0),n=Math.round(L/.45);for(let k=0;k<=n;k++)S.add(box(.08,.7,.08,rail,x0+(x1-x0)*k/n,Hw+.68,z0+(z1-z0)*k/n))
  const tr=box(L+.1,.1,.14,rail,(x0+x1)/2,Hw+1.05,(z0+z1)/2);tr.rotation.y=-Math.atan2(z1-z0,x1-x0);S.add(tr)}
 for(const [x,z] of [[Ww/2-.3,Dw/2-.3],[.6,Dw/2-.3],[Ww/2-.3,-Dw/2+.4]]){S.add(cyl(.2,.15,.35,mat('#a0522d',{r:.8}),x,Hw+.5,z,12));for(let k=0;k<4;k++)S.add(sph(.2,mat('#4f8f3a',{r:.8,flat:true}),x+(r()-.5)*.2,Hw+.82+(r())*.15,z+(r()-.5)*.2,8,6))}
 const cons=G(),gm=glass('#e6f4ff',.28),bf=mat('#b8923a',BRASS)
 const vault=mk(new THREE.CylinderGeometry(1.15,1.15,2.4,24,1,true,-PI/2,PI),gm,0,0,0);vault.rotation.z=PI/2;cons.add(vault)
 for(let k=0;k<5;k++){const rb=torus(1.16,.04,bf,PI,20);rb.rotation.y=PI/2;rb.position.x=-1.2+k*.6;cons.add(rb)}
 for(const s of [-1,1]){const cap=mk(new THREE.CircleGeometry(1.15,24,0,PI),gm,s*1.2,0,0);cap.rotation.y=s*PI/2;cons.add(cap)}
 cons.add(box(2.5,.1,2.35,bf,0,0,0));cons.position.set(-1.7,Hw+.33,-1.2);S.add(cons)
 // the balloon, docked on the roof: wicker basket, sandbags, ropes and a striped envelope
 const BL=G(),bas=mat('#ffffff',{map:T.wicker(),r:.9}),ropeM=mat('#a8865a',{r:.9})
 BL.add(rbox(1.5,1,1.5,.12,bas,0,.5,0,.8),rbox(1.62,.14,1.62,.07,mat('#6b4a2a'),0,1.02,0))
 for(let k=0;k<6;k++){const a=k/6*PI*2,sb=sph(.17,mat('#9a7a52',{r:.95}),Math.cos(a)*.85,.6,Math.sin(a)*.85,10,8);sb.scale.y=1.3;BL.add(sb)}
 const env=[];for(let i=0;i<=26;i++){const t=i/26,a=t*PI;let rad=Math.sin(a)*2.6;if(t<.32)rad=.55+(2.15-.55)*Math.pow(t/.32,1.2)*Math.sin(Math.min(a,PI/2));env.push([Math.max(.5,rad*(t>.8?1:1)),-Math.cos(a)*2.6+2.6])}
 const envM=mat('#ffffff',{map:T.gores(),r:.65}),E=lathe(env,envM,48);E.position.y=2.9;BL.add(E)
 const band=torus(2.42,.06,ropeM,PI*2,48);band.rotation.x=PI/2;band.position.y=2.9+2.0;BL.add(band)
 const lw=torus(.7,.05,ropeM,PI*2,24);lw.rotation.x=PI/2;lw.position.y=2.92;BL.add(lw)
 for(let k=0;k<8;k++){const a=k/8*PI*2,p0=V(Math.cos(a)*.7,1.05,Math.sin(a)*.7),p1=V(Math.cos(a)*.72,2.95,Math.sin(a)*.72),p2=V(Math.cos(a)*1.8,4.0,Math.sin(a)*1.8)
  BL.add(tube([p0,p0.clone().lerp(p1,.5),p1],.02,ropeM,.02,4,4),tube([p1,p1.clone().lerp(p2,.5).add(V(0,-.1,0)),p2],.018,ropeM,.018,6,4))}
 BL.add(cyl(.42,.55,.25,mat('#3a3a3a',IRON),0,2.75,0,16))
 const bob=live(G(BL),(dt,t)=>{BL.position.y=Math.sin(t*.8)*.08;BL.rotation.y=Math.sin(t*.3)*.08})
 bob.position.set(.7,Hw+.33,-.4);S.add(bob)
 for(const [x,z] of [[-.6,.9],[2,.9],[2,-1.7]]){S.add(cyl(.05,.05,.5,rail,x,Hw+.58,z,6));S.add(tube([[x,Hw+.8,z],[(x+.7)/2,Hw+.7,(z-.4)/2],[.7+(x-.7)*.35,Hw+1.45,-.4+(z+.4)*.35]],.018,ropeM,.018,8,4))}
 // the signpost on the terrace corner
 const sp=G(cyl(.07,.08,2.4,rail,0,1.2,0,8),sph(.1,rail,0,2.45,0,8,6))
 for(const [t,y,a,bg,fg] of [['PARIS',2.1,.5,'#efe2c4','#3a2a1a'],['TOKYO',1.75,-.4,'#b07a4a','#fff4e0'],['LONDON',1.4,.9,'#7fb0b0','#123']]){const b=box(1.2,.26,.06,mat('#ffffff',{map:T.sign(t,bg,fg),r:.7}),.55,y,0,0);const h=G(b);h.rotation.y=a;sp.add(h)}
 sp.position.set(Ww/2-.45,Hw+.33,Dw/2-1.4);S.add(sp)
 // suitcases stacked by the wall
 const leather=['#7a4a2a','#8a5a32','#6a3e24','#9a6a3e'],strap=mat('#d8c29a',{r:.6})
 const suitcase=(w,h,d,c,x,y,z,ry)=>{const s=G(rbox(w,h,d,.06,mat(c,{r:.55}),0,h/2,0),box(.1,h+.02,d+.02,strap,-w*.28,h/2,0),box(.1,h+.02,d+.02,strap,w*.28,h/2,0),box(w*.3,.06,.08,mat('#2a2018'),0,h+.03,0));s.position.set(x,y,z);s.rotation.y=ry;g.add(s);return h}
 let yy=Y;for(let k=0;k<4;k++)yy+=suitcase(1.4-k*.12,.42,.9-k*.05,leather[k],-4.7,yy,1.8,(r()-.5)*.25)
 suitcase(1.1,.55,.7,leather[2],-3.4,Y,3.4,.4);suitcase(.9,.45,.6,leather[3],-2.2,Y,3.8,-.3);suitcase(.8,.35,.5,leather[1],-1.6,Y,5,.8)
 // the golden globe
 const globe=G(lathe([[0,0],[.5,0],[.5,.08],[.15,.2],[.12,.7],[.2,.8],[0,.8]],brass,20),sph(.85,mat('#e2b850',{r:.32,m:.6}),0,1.7,0,32,20))
 const mer=torus(.95,.04,brass,PI*1.3,30);mer.position.y=1.7;mer.rotation.set(0,.3,.4);globe.add(mer);globe.position.set(-.6,Y,4.3);g.add(globe)
 // café table and chairs
 const iron=mat('#2a2c30',IRON),cafe=G(cyl(.55,.55,.05,mat('#f4efe4',{r:.4}),0,.95,0,24),cyl(.04,.04,.9,iron,0,.48,0,8),cyl(.3,.35,.05,iron,0,.03,0,16),cyl(.06,.08,.15,mat('#f0f0f0'),.15,1.05,.1,10))
 for(const a of [.6,2.6,4.3]){const ch=G(cyl(.28,.28,.05,iron,0,.55,0,16),torus(.26,.025,iron,PI,16));ch.children[1].position.set(0,.85,-.2);for(const [x,z] of [[-.18,-.18],[.18,-.18],[-.18,.18],[.18,.18]])ch.add(cyl(.02,.02,.55,iron,x,.27,z,6));ch.position.set(Math.cos(a)*.9,0,Math.sin(a)*.9);ch.rotation.y=-a-PI/2;cafe.add(ch)}
 cafe.position.set(3.4,Y,4);g.add(cafe)
 g.add(at(G(cyl(.3,.22,.5,mat('#a0522d',{r:.8}),0,.25,0,12),...[0,1,2,3,4].map(k=>sph(.25,mat('#3f8a3a',{r:.8,flat:true}),(r()-.5)*.3,.7+r()*.3,(r()-.5)*.3,8,6))),4.8,Y,2.6))
 // luggage carts
 const cart=()=>{const c=G(box(1,.06,.7,brass,0,.3,0));for(const [x,z] of [[-.4,-.3],[.4,-.3],[-.4,.3],[.4,.3]]){const w=cyl(.1,.1,.05,iron,x,.12,z,12);w.rotation.x=PI/2;c.add(w)}
  for(const s of [-1,1]){c.add(cyl(.025,.025,1.2,brass,s*.48,.9,-.33,6),cyl(.025,.025,1.2,brass,s*.48,.9,.33,6));const tb=cyl(.025,.025,.7,brass,s*.48,1.5,0,6);tb.rotation.x=PI/2;c.add(tb)}
  c.add(rbox(.7,.45,.5,.05,mat(leather[Math.floor(r()*4)]),0,.56,0));return c}
 g.add(at(cart(),4.7,Y,-.2,.5),at(cart(),-5,Y,-2.5,-.3),at(cart(),1.6,Y,5,.2))
 // finer parts: dentils under the cornice, flower boxes, a chimney, bunting from the roof to a street lamp,
 // a mailbox, a chalkboard sign by the café and crates on the terrace
 for(let k=0;k<20;k++)S.add(box(.14,.16,.14,trim,-Ww/2+.2+k*(Ww-.4)/19,Hw-.12,Dw/2+.07))
 for(let k=0;k<16;k++)S.add(box(.14,.16,.14,trim,Ww/2+.07,Hw-.12,-Dw/2+.2+k*(Dw-.4)/15))
 const fbox=(x,y,z,ry)=>{const f=G(box(1.1,.22,.28,wood,0,0,0,1));for(let k=0;k<7;k++)f.add(sph(.09,mat(['#e0405a','#ffd04a','#f4efe4','#c86ad8','#4f8f3a','#4f8f3a','#ff8a3a'][k]),-.45+k*.15,.17,(k%2)*.06-.03,8,6));f.position.set(x,y,z);f.rotation.y=ry;S.add(f)}
 fbox(-1.6,1.12,Dw/2+.16,0);fbox(Ww/2+.16,1.12,-1,PI/2);fbox(Ww/2+.16,1.12,1.2,PI/2)
 S.add(box(.6,1.3,.6,stucco,2.5,Hw+.9,-2.05,1),box(.75,.12,.75,trim,2.5,Hw+1.6,-2.05),cyl(.12,.12,.3,mat('#7a4a2a'),2.4,Hw+1.8,-2.05,8))
 const lp=G(cyl(.07,.1,3.6,mat('#2b2d33',IRON),0,1.8,0,10),cyl(.2,.25,.2,mat('#2b2d33',IRON),0,.1,0,10),at(lantern('#ffd27a',.8),0,3.6,0));lp.position.set(5.2,Y,5.2);g.add(lp)
 g.add(bunting(V(2.5,Y+Hw+1.0,1.3),V(5.2,Y+3.95,5.2),9,['#c8463a','#f0c040','#3a6aa8','#f4efe4','#5aa84a'],.6))
 const mb=G(cyl(.05,.05,1,mat('#2b2d33',IRON),0,.5,0,6),rbox(.4,.45,.3,.08,mat('#c8302a',{r:.4}),0,1.2,0),box(.25,.03,.02,mat('#2a2a2a'),0,1.3,.16));mb.position.set(2.9,Y,1.8);g.add(mb)
 const cb=G();for(const s of [-1,1]){const p=box(.6,.9,.05,mat('#2a3a34',{r:.9}),0,.45,s*.15);p.rotation.x=s*.18;cb.add(p,at(box(.66,.96,.04,wood,0,0,0),0,.45,s*.13,0,s*.18))}cb.position.set(2.5,Y,5.6);cb.rotation.y=.3;g.add(cb)
 for(const [x,y,z,s] of [[-.3,0,1.8,.6],[.35,0,1.9,.5],[-.3,.6,1.8,.4]])S.add(at(rbox(s,s,s,.03,mat('#ffffff',{map:T.planks('#9a7048')}),0,0,0,1),x,Hw+.33+y+s/2,z))
 return g}

// ───────────────────────── interiors: one room per book, drawn from the concept art in concepts/*-room.png
// The room is the archive's 20 × 17 m doll's house (open at the front, camera above the front edge). Its reading
// tools stay where they are: the desk with the journal at (-4.6, 1.2), the quest board at (-7.4, -3.2), sentence
// frames on the back wall at x 0 and ±6.3 and on the side walls at z -3 and 1.4, between y 1 and 4.6.
// Everything here keeps out of those places: tall pieces stand to the right, or high on the walls above the frames.
const RT={
 night:()=>tex('nightsky',256,256,(x,w,h,r)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0b1233');g.addColorStop(1,'#26336a');x.fillStyle=g;x.fillRect(0,0,w,h);for(let i=0;i<120;i++){x.fillStyle=`rgba(255,${230+r()*25|0},${190+r()*60|0},${.5+r()*.5})`;const s=r()<.1?2.4:1.1;x.beginPath();x.arc(r()*w,r()*h,s,0,7);x.fill()}}),
 sea:()=>tex('seaview',256,256,(x,w,h,r)=>{let g=x.createLinearGradient(0,0,0,h*.55);g.addColorStop(0,'#8fd0f0');g.addColorStop(1,'#d8f0fa');x.fillStyle=g;x.fillRect(0,0,w,h*.55);g=x.createLinearGradient(0,h*.55,0,h);g.addColorStop(0,'#2a9ab8');g.addColorStop(1,'#1d7a9a');x.fillStyle=g;x.fillRect(0,h*.55,w,h);x.strokeStyle='rgba(255,255,255,.55)';for(let i=0;i<50;i++){const X=r()*w,Y=h*.58+r()*h*.4;x.beginPath();x.moveTo(X,Y);x.lineTo(X+6+r()*14,Y);x.stroke()}x.fillStyle='#f4f8fa';x.beginPath();x.ellipse(w*.7,h*.22,30,9,0,0,7);x.fill()}),
 calendar:()=>tex('calendar',128,160,(x,w,h)=>{x.fillStyle='#f6f1e4';x.fillRect(0,0,w,h);x.fillStyle='#3a6aa8';x.fillRect(0,0,w,34);x.fillStyle='#fff';x.font='700 18px Georgia';x.textAlign='center';x.fillText('SEPTIEMBRE',w/2,23);x.strokeStyle='#9aa';for(let i=0;i<7;i++)for(let j=0;j<5;j++){x.strokeRect(6+i*16.5,44+j*21,16.5,21);x.fillStyle=i===0?'#c8302a':'#333';x.font='10px sans-serif';x.fillText(String(j*7+i+1),14+i*16.5,58+j*21)}}),
 quilt:()=>tex('quilt',128,128,(x,w,h,r)=>{const c=['#c86a4a','#6a8ab8','#e8d4a8','#8aa86a','#b84a5a','#f0e6d4','#5a6a9a'];for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=c[(i*3+j*5)%c.length];x.fillRect(i*32,j*32,32,32);x.strokeStyle='rgba(60,40,30,.5)';x.setLineDash([3,3]);x.strokeRect(i*32+2,j*32+2,28,28);x.setLineDash([])}}),
 checker:()=>tex('checker',256,256,(x,w,h,r)=>{for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.fillStyle=(i+j)%2?shade('#b8916a',(r()-.5)*.1):shade('#e8d8bc',(r()-.5)*.08);x.fillRect(i*32,j*32,32,32)}x.strokeStyle='rgba(90,60,40,.3)';for(let i=0;i<=8;i++){x.beginPath();x.moveTo(i*32,0);x.lineTo(i*32,h);x.stroke();x.beginPath();x.moveTo(0,i*32);x.lineTo(w,i*32);x.stroke()}}),
 ondol:()=>tex('ondol',256,256,(x,w,h,r)=>{x.fillStyle='#e2bd6e';x.fillRect(0,0,w,h);speck(x,w,h,r,'#e2bd6e',.2,1600,3,.3);x.strokeStyle='rgba(150,100,40,.45)';x.lineWidth=1.5;for(let i=0;i<=4;i++){x.beginPath();x.moveTo(i*64,0);x.lineTo(i*64,h);x.stroke()}for(let j=0;j<=2;j++){x.beginPath();x.moveTo(0,j*128);x.lineTo(w,j*128);x.stroke()}}),
 map:()=>tex('worldmap',512,256,(x,w,h,r)=>{x.fillStyle='#bfe0e6';x.fillRect(0,0,w,h);x.strokeStyle='rgba(80,120,140,.25)';for(let i=1;i<12;i++){x.beginPath();x.moveTo(i*w/12,0);x.lineTo(i*w/12,h);x.stroke()}for(let j=1;j<6;j++){x.beginPath();x.moveTo(0,j*h/6);x.lineTo(w,j*h/6);x.stroke()}
  const land=[[95,70,70,45,'#e6c56a'],[120,165,35,55,'#9ac46a'],[255,75,40,30,'#e89a6a'],[265,150,45,60,'#d8b45a'],[350,80,90,45,'#9ac46a'],[420,185,35,22,'#e6c56a']];for(const [X,Y,a,b,c] of land){x.fillStyle=c;x.beginPath();for(let k=0;k<14;k++){const t=k/14*PI*2,q=.8+r()*.35;x.lineTo(X+Math.cos(t)*a*q,Y+Math.sin(t)*b*q)}x.closePath();x.fill();x.strokeStyle='rgba(90,70,40,.4)';x.stroke()}
  x.strokeStyle='#7a5a3a';x.lineWidth=6;x.strokeRect(3,3,w-6,h-6)}),
 board:()=>tex('departures',512,192,(x,w,h)=>{x.fillStyle='#16181c';x.fillRect(0,0,w,h);x.fillStyle='#f2c94a';x.font='700 26px "Courier New",monospace';x.fillText('DEPARTURES',20,34);x.font='700 19px "Courier New",monospace'
  const rows=[['PARIS','09:40','A3'],['TOKYO','11:15','B1'],['LISBOA','13:05','A1'],['NEW YORK','16:30','C2'],['SEOUL','18:45','B4']];rows.forEach(([c,t,g],i)=>{x.fillStyle=i===1?'#7fe0a0':'#f2e6c0';x.fillText(c,20,66+i*24);x.fillText(t,300,66+i*24);x.fillText(g,430,66+i*24)})
  x.strokeStyle='#3a3d44';for(let i=0;i<6;i++){x.beginPath();x.moveTo(0,46+i*24);x.lineTo(w,46+i*24);x.stroke()}}),
 scroll:()=>tex('scroll',96,320,(x,w,h)=>{x.fillStyle='#efe4c8';x.fillRect(0,0,w,h);x.fillStyle='#6a4a2a';x.fillRect(0,0,w,10);x.fillRect(0,h-10,w,10);x.fillStyle='#1e1a16';x.font='700 26px "Apple SD Gothic Neo","Noto Serif KR",serif';x.textAlign='center';[...'별을노래하는마음으로'].forEach((ch,i)=>x.fillText(ch,i<5?w*.66:w*.34,46+(i%5)*54))}),
 compass:()=>tex('compass',256,256,(x,w,h)=>{x.fillStyle='#5a3a24';x.beginPath();x.arc(128,128,126,0,7);x.fill();x.strokeStyle='#d8b04a';x.lineWidth=4;for(const rr of [120,96,40]){x.beginPath();x.arc(128,128,rr,0,7);x.stroke()}
  for(let i=0;i<8;i++){const a=i/8*PI*2,L=i%2?70:112;x.fillStyle=i%2?'#c9a24a':'#f0d890';x.beginPath();x.moveTo(128,128);x.lineTo(128+Math.cos(a-.12)*30,128+Math.sin(a-.12)*30);x.lineTo(128+Math.cos(a)*L,128+Math.sin(a)*L);x.lineTo(128+Math.cos(a+.12)*30,128+Math.sin(a+.12)*30);x.closePath();x.fill()}}),
 code:()=>tex('genescreen',128,96,(x,w,h,r)=>{x.fillStyle='#0a1a22';x.fillRect(0,0,w,h);const c=['#3fd8a0','#3fb8ff','#ffd04a','#ff6a8a'];for(let j=0;j<10;j++)for(let i=0;i<16;i++){x.fillStyle=c[(r()*4)|0];x.fillRect(6+i*7.4,6+j*8.6,5,5)}}),
}
const WALL_H=7.5
function roomShell(o){const g=new THREE.Group()
 g.add(box(20.8,.3,17.2,o.floor,0,-.15,1.1,o.fs||3))
 g.add(box(20.8,WALL_H,.6,o.wall,0,WALL_H/2,-7.6,o.ws||3))
 for(const s of [-1,1])g.add(box(.6,WALL_H,17.2,o.side||o.wall,s*10.6,WALL_H/2,1.1,o.ws||3))
 if(o.base){g.add(box(20.4,.4,.12,o.base,0,.2,-7.27));for(const s of [-1,1])g.add(box(.12,.4,16.6,o.base,s*10.27,.2,1.4))}
 if(o.cap){g.add(box(21.4,.3,.9,o.cap,0,WALL_H+.15,-7.6));for(const s of [-1,1])g.add(box(.9,.3,17.6,o.cap,s*10.6,WALL_H+.15,1.1))}
 g.children.forEach(c=>c.userData.shell=1)
 return g}
// The concept furniture is drawn at human size; the avatar is 4.6 m, so everything standing on the floor grows about
// its own foot, as far as the walls' height allows, then is nudged back inside the room and clear of the reading desk.
function grow(g,k){const b=new THREE.Box3(),c=V(0,0,0)
 for(const o of [...g.children]){if(o.userData.shell||o.userData.fixed)continue;b.setFromObject(o);if(b.isEmpty()||b.min.y>.12)continue;const sz=b.getSize(V(0,0,0));if(Math.max(sz.x,sz.z)>8)continue
  const f=Math.min(k,(WALL_H+1.5)/Math.max(sz.y,.01));if(f<1.05)continue
  c.set((b.min.x+b.max.x)/2,0,(b.min.z+b.max.z)/2);o.position.sub(c).multiplyScalar(f).add(c);o.scale.multiplyScalar(f);o.updateMatrixWorld(true)
  b.setFromObject(o);let dx=0,dz=0;if(b.max.x>10.2)dx=10.2-b.max.x;if(b.min.x<-10.2)dx=-10.2-b.min.x;if(b.min.z<-7.2)dz=-7.2-b.min.z;if(b.max.z>9.6)dz=9.6-b.max.z
  if(b.max.x+dx>-7.4&&b.min.x+dx<-1.8&&b.max.z+dz>-.6&&b.min.z+dz<3)dx=-1.8-(b.min.x+dx)+dx
  o.position.x+=dx;o.position.z+=dz}}
// a window cut into a wall: a framed pane with a view behind it; side: -1 left wall, 1 right wall, 0 back wall
function pane(view,w,h,frameM,x,y,z,side,shape){const g=G(),geo=shape?fitUV(new THREE.ShapeGeometry(shape,24)):new THREE.PlaneGeometry(w,h),v=mk(geo,mat('#ffffff',{map:view,r:.3,e:'#ffffff',ei:.85,emap:1}));v.position.z=.01;g.add(v)
 if(!shape){g.add(box(w+.3,.18,.25,frameM,0,h/2+.05,.1),box(w+.3,.22,.35,frameM,0,-h/2-.05,.12),box(.18,h,.25,frameM,-w/2-.05,0,.1),box(.18,h,.25,frameM,w/2+.05,0,.1))}
 g.position.set(x,y,z);g.rotation.y=side?-side*PI/2:0;return g}
function shelfOfBooks(w,n,r){const g=G(),cols=['#7a3a2a','#2e4a6b','#c9a24a','#3d5e45','#5b3f6b','#b56a3a','#e8dcc0'];let x=-w/2+.05
 for(let i=0;i<n&&x<w/2-.12;i++){const bw=.1+r()*.08,bh=.45+r()*.25;g.add(box(bw,bh,.32,mat(cols[i%cols.length],{r:.6}),x+bw/2,bh/2,0));x+=bw+.01}return g}
const IN={}
IN.rose=()=>{const r=rng(101),g=roomShell({floor:mat('#ffffff',{map:T.planks('#7a5436'),r:.7}),wall:mat('#ffffff',{map:T.stucco('#efe3cc'),r:.95}),base:mat('#8a6040'),cap:mat('#d8c8ac')}),wood=mat('#ffffff',{map:T.planks('#8a6040'),r:.7})
 // the round window full of stars, between the frames on the back wall
 const win=G(mk(new THREE.CircleGeometry(1.55,40),mat('#ffffff',{map:RT.night(),e:'#ffffff',ei:.9,emap:1}),0,0,.01),torus(1.62,.16,wood,PI*2,40),box(3.1,.12,.12,wood,0,0,.08),box(.12,3.1,.12,wood,0,0,.08));win.position.set(3.15,4.4,-7.28);g.add(win)
 // the rose under its glass bell on a little round table beneath the window
 const t=G(cyl(.75,.75,.1,wood,0,1.15,0,28));for(let k=0;k<3;k++){const a=k/3*PI*2,l=cyl(.06,.05,1.1,wood,Math.cos(a)*.45,.55,Math.sin(a)*.45,8);l.rotation.set(Math.sin(a)*.15,0,-Math.cos(a)*.15);t.add(l)}
 const rose=G(cyl(.42,.48,.18,mat('#2d3036',{r:.4,m:.3}),0,1.29,0,24),tube([[0,1.35,0],[.03,1.7,0],[-.02,2,0]],.02,mat('#3f7a32')),sph(.15,mat('#c8202e',{r:.45}),0,2.08,0,12,10),mk(new THREE.SphereGeometry(.38,24,12,0,PI*2,0,PI/2),glass(),0,2.0,0),cyl(.38,.38,.62,glass(),0,1.69,0,24,true))
 for(const s of [-1,1]){const lf=sph(.08,mat('#4f8f3a'),s*.09,1.65,0,8,6);lf.scale.set(1.6,.4,.8);rose.add(lf)}t.add(rose);t.position.set(3.1,0,-5.6);g.add(t)
 // the little stove with a live fire, its pipe up the wall
 const iron=mat('#2b2d33',IRON),stove=G(rbox(1.4,1.2,1.1,.08,iron,0,.85,0),cyl(.14,.14,6,iron,0,4.4,-.3,12),box(.8,.5,.05,mat('#ff8a3a',{e:'#ff6a1a',ei:2}),0,.85,.56));for(const [x,z] of [[-.55,-.4],[.55,-.4],[-.55,.4],[.55,.4]])stove.add(cyl(.06,.05,.3,iron,x,.15,z,8))
 stove.add(live(mk(new THREE.SphereGeometry(.22,10,8),mat('#ffb04a',{e:'#ff8a2a',ei:2.8}),0,.8,.42),(dt,tt)=>{stove.children[stove.children.length-1].scale.setScalar(1+Math.sin(tt*9)*.12)}));stove.position.set(8.7,0,-6.3);g.add(stove)
 // the bed with a patchwork quilt along the right wall
 const bed=G(box(2.2,.5,3.6,wood,0,.45,0,1),box(2.2,1.5,.14,wood,0,.95,-1.8,1),box(2.2,.9,.12,wood,0,.65,1.8,1),box(2.06,.3,3.4,mat('#f4efe4',{r:.9}),0,.85,0),rbox(1.3,.32,.7,.12,mat('#f8f4ea',{r:.9}),0,1.15,-1.35))
 const q=box(2.2,.12,2.3,mat('#ffffff',{map:RT.quilt(),r:.9}),0,1.02,.55,1);bed.add(q);bed.position.set(8.8,0,4.6);g.add(bed)
 // a high wooden rack, a towel, a scarf on a hook, a hanging lantern, a pot plant and a cup
 g.add(box(.5,.12,4,wood,10.05,6,-4,1));for(let k=0;k<6;k++)g.add(box(.4,.08,.08,wood,10.05,6.12,-5.8+k*.72))
 g.add(box(.08,1.2,1.4,mat('#ffffff',{map:RT.quilt(),r:.9}),10.22,4.9,-4.2))
 const scarf=G(cyl(.04,.04,.3,wood,0,0,0,6),box(.32,1.6,.05,mat('#6a8ab8',{r:.9}),.05,-.85,.12),box(.32,1.2,.05,mat('#c86a4a',{r:.9}),-.12,-.7,.16));scarf.children[0].rotation.x=PI/2;scarf.position.set(-10.25,4.2,6.2);scarf.rotation.y=PI/2;g.add(scarf)
 g.add(cyl(.02,.02,1.4,iron,5.4,6.8,-5.2,4),at(lantern('#ffd27a',1.1),5.4,5.4,-5.2))
 g.add(at(G(cyl(.38,.3,.7,mat('#7a8a8e',{r:.6}),0,.35,0,16),...[0,1,2,3,4].map(k=>sph(.22,mat('#4f8f3a',{flat:true}),(r()-.5)*.3,.8+r()*.2,(r()-.5)*.3,8,6))),9,0,7.8))
 g.add(lathe([[0,0],[.22,0],[.26,.3],[.22,.3],[.18,.05],[0,.05]],mat('#f2ece0',{r:.4}),16).translateX(4.2).translateZ(6.4))
 return {group:g,light:0xffd6a0,bg:0x18203a}}
IN.marlin=()=>{const r=rng(102),plank=mat('#ffffff',{map:T.planks('#9a7a58'),r:.85}),dark=mat('#ffffff',{map:T.planks('#6e5038'),r:.85}),g=roomShell({floor:mat('#ffffff',{map:T.planks('#6e5038'),r:.8}),wall:plank,cap:dark,ws:2.2}),rope=mat('#c8a46a',{r:.9}),post=mat('#5a4030',{r:.8})
 // the sea outside the window on the right wall, the cot beneath it
 g.add(pane(RT.sea(),3.4,2.4,dark,10.27,3.4,5.6,1))
 const cot=G(box(1.9,.12,3.8,mat('#e2d6b8',{r:.95}),0,.9,0));for(const [x,z] of [[-.85,-1.8],[.85,-1.8],[-.85,1.8],[.85,1.8]])cot.add(box(.1,.9,.1,post,x,.45,z));for(const s of [-1,1])cot.add(box(.08,.08,3.8,post,s*.92,.88,0),box(1.9,.08,.08,post,0,.5,s*1.8));cot.position.set(8.9,0,5.4);g.add(cot)
 // the table with a lantern, a coffee pot and a cup
 const tb=G(box(2.4,.14,1.4,plank,0,1.2,0,1));for(const [x,z] of [[-1,-.55],[1,-.55],[-1,.55],[1,.55]])tb.add(box(.12,1.2,.12,post,x,.6,z));tb.add(box(2.1,.08,.08,post,0,.35,0))
 tb.add(lathe([[0,0],[.22,0],[.26,.3],[.18,.5],[.06,.6],[0,.62]],mat('#9aa0a6',{r:.35,m:.8}),16).translateY(1.27).translateX(.5),cyl(.1,.08,.16,mat('#f2ece0'),-.3,1.35,.2,12),at(lantern('#ffcf7a',.8),-.7,1.27,-.2));tb.position.set(4,0,-3.4);g.add(tb)
 for(const x of [3.1,4.9])g.add(at(G(box(.6,.08,.6,plank,0,.75,0,1),...[[-.25,-.25],[.25,-.25],[-.25,.25],[.25,.25]].map(([a,b])=>box(.07,.75,.07,post,a,.37,b))),x,0,-2.2))
 // a pole along the back wall above the frames with a net, a harpoon, a pan and a ladle; a calendar between frames
 g.add(cyl(.07,.07,19,post,0,6.6,-7.1,8));g.children[g.children.length-1].rotation.z=PI/2
 const net=mk(new THREE.PlaneGeometry(4,1.6,8,6),mat('#ffffff',{map:T.net(),r:.9,at:.4,ds:true}),-3.2,5.8,-7.05);{const q=net.geometry.attributes.position;for(let i=0;i<q.count;i++){const y=q.getY(i);q.setY(i,y-Math.pow(Math.sin((q.getX(i)/4+.5)*PI),1)*(.8-y)*.25);q.setZ(i,Math.sin(q.getX(i)*2)*.08)}}g.add(net)
 g.add(cyl(.04,.04,3.2,post,-8.4,5,-7.05,6),mk(new THREE.ConeGeometry(.12,.5,6),mat('#8a8e94',{m:.8,r:.3}),-8.4,6.75,-7.05))
 g.add(cyl(.3,.3,.06,mat('#2b2d33',IRON),3.2,5.8,-7.1,16),cyl(.03,.03,.6,mat('#2b2d33',IRON),3.2,6.3,-7.1,6))
 g.children[g.children.length-2].rotation.x=PI/2
 g.add(mk(new THREE.PlaneGeometry(1.1,1.4),mat('#ffffff',{map:RT.calendar(),r:.9}),3.2,3.5,-7.27))
 // the marlin's bill mounted over the door side, ropes, a milk can, a hanging net bag
 const bill=G(mk(new THREE.ConeGeometry(.22,1.1,10),mat('#e9dfc8',{r:.5}),0,0,0),mk(new THREE.ConeGeometry(.06,2.6,8),mat('#e9dfc8',{r:.5}),0,1.8,0),box(.9,.6,.12,dark,0,-.55,-.08));bill.rotation.z=-PI/2-.15;bill.position.set(-10.2,6.2,6);bill.rotation.y=PI/2;g.add(bill)
 for(let k=0;k<4;k++){const t=torus(.55-k*.02,.07,rope,PI*2,28);t.rotation.x=PI/2;t.position.set(1.6,.08+k*.12,4.2);g.add(t)}
 g.add(at(G(lathe([[0,0],[.45,0],[.48,.9],[.3,1.15],[.25,1.35],[0,1.35]],mat('#a8aeb4',{r:.35,m:.75}),20),torus(.48,.04,mat('#7a8088',IRON))),8.8,0,-6))
 const bag=mk(new THREE.SphereGeometry(.6,12,10),mat('#ffffff',{map:T.net(),r:.9,at:.4,ds:true}),-10,4.6,8.2);bag.scale.set(.5,1.4,.5);g.add(bag)
 for(let k=0;k<3;k++)g.add(sph(.2,mat(k%2?'#f4efe4':'#e8502a',{r:.5}),9.9,6.2-k*.5,-1+k*.4,10,8))
 return {group:g,light:0xffdcaa,bg:0x14202a}}
IN.egg=()=>{const r=rng(103),stone=mat('#ffffff',{map:T.stone('#8a857c',7),r:.9}),trim=mat('#ffffff',{map:T.stone('#a8a296',3),r:.85}),wood=mat('#ffffff',{map:T.planks('#6e4428'),r:.7})
 const g=roomShell({floor:mat('#ffffff',{map:T.tiles('#c9b89a',4,4),r:.75}),wall:stone,cap:trim,ws:2.4})
 // the tall stained-glass window on the right wall, and its coloured light on the floor
 const ws=archShape(2.6,5,true),win=G(mk(fitUV(new THREE.ShapeGeometry(ws,24)),mat('#ffffff',{map:T.stained(),e:'#ffffff',ei:1.1,emap:1,r:.3}),0,0,.01))
 const fr=new THREE.Shape(archShape(3.2,5.5,true).getPoints(30));fr.holes.push(new THREE.Path(ws.getPoints(30)));win.add(at(extrude(fr,.4,trim,1),0,-.25,.05),box(.12,4,.15,trim,0,2,.08),box(3.4,.3,.6,trim,0,-.35,.2))
 win.position.set(10.27,1.6,5.4);win.rotation.y=-PI/2;g.add(win)
 for(const [x,z,c] of [[6.6,4.6,'#7a3fc0'],[6.2,6,'#3a5fd0'],[7,5.4,'#ff9b2e'],[5.6,5.2,'#d33f2a']]){const p=mk(new THREE.CircleGeometry(.9,16),new THREE.MeshBasicMaterial({color:lin(c),transparent:true,opacity:.28,blending:THREE.AdditiveBlending,depthWrite:false}),x,.02,z);p.rotation.x=-PI/2;p.scale.x=1.8;p.userData.live=1;g.add(p)}
 // a rose window high on the back wall above the frames, and a niche holding the cracked egg
 g.add(at(G(mk(new THREE.CircleGeometry(1,28),mat('#ffffff',{map:T.rose(),e:'#ffffff',ei:1,emap:1})),torus(1.08,.16,trim,PI*2,28)),0,6.15,-7.28))
 const nS=archShape(1.8,2.6,true),niche=G(mk(new THREE.ShapeGeometry(nS,20),mat('#3c3a36',{r:1}),0,0,.01));const nf=new THREE.Shape(archShape(2.3,3,true).getPoints(24));nf.holes.push(new THREE.Path(nS.getPoints(24)));niche.add(at(extrude(nf,.3,trim,1),0,-.2,.1),box(2.4,.2,.6,trim,0,-.1,.25))
 const pts=[];for(let i=0;i<=20;i++){const a=i/20*PI;pts.push(new THREE.Vector2(Math.sin(a)*.55*(1-.15*i/20),-Math.cos(a)*.7+.7))}const eg=new THREE.LatheGeometry(pts,32),ep=eg.attributes.position;for(let i=0;i<ep.count;i++)if(ep.getY(i)>1.05){const a=Math.atan2(ep.getZ(i),ep.getX(i));ep.setY(i,1.05+Math.abs(((a*6/PI)%2+2)%2-1)*.18)}eg.computeVertexNormals()
 niche.add(at(mk(eg,mat('#efe6d4',{r:.5,ds:true})),0,0,.35));niche.position.set(-3.15,4.7,-7.28);g.add(niche)
 // the altar with candles and a brass cross, the lectern with an open book, the pews, candle stands and a vase
 const alt=G(rbox(2.6,1.3,1.2,.05,trim,0,.65,0,1),box(2.8,.12,1.35,trim,0,1.36,0,1),box(.5,.5,.04,mat('#c9a24a',BRASS),0,.7,.62));alt.add(at(G(box(.1,.8,.08,mat('#c9a24a',BRASS),0,.4,0),box(.45,.1,.08,mat('#c9a24a',BRASS),0,.55,0)),0,1.42,-.2));for(const x of [-1,1])alt.add(at(candle(.5,.08),x,1.42,0))
 alt.position.set(5.6,0,-5.4);g.add(alt)
 const lec=G(cyl(.12,.25,1.2,wood,0,.6,0,10),box(1.1,.08,.8,wood,0,1.3,0,1));lec.children[1].rotation.x=.35;const pg=mk(new THREE.PlaneGeometry(.9,.6),mat('#f4ecd8',{r:.9,ds:true}),0,1.36,0);pg.rotation.x=-PI/2+.35;lec.add(pg);lec.position.set(3.2,0,-1.8);g.add(lec)
 const pew=()=>{const p=G(box(4.2,.12,.9,wood,0,.85,0,1),box(4.2,1,.1,wood,0,1.35,-.42,1));for(const x of [-2,2])p.add(box(.12,1.8,1,wood,x,.9,0,1));return p}
 g.add(at(pew(),6.4,0,1.6),at(pew(),6.4,0,4.2))
 const iron=mat('#24262b',IRON);for(const [x,z] of [[2.2,-5.6],[9,-1.6],[1.8,6.8]]){const c=G(cyl(.04,.06,1.9,iron,0,.95,0,8),cyl(.3,.35,.06,iron,0,.03,0,12),box(.8,.05,.05,iron,0,1.8,0));for(const xx of [-.4,0,.4])c.add(at(candle(.35,.06),xx,xx?1.84:2,0));g.add(at(c,x,0,z))}
 g.add(at(G(lathe([[0,0],[.25,0],[.35,.4],[.2,.8],[.14,.95],[0,.95]],mat('#e8dcc4',{r:.4}),18),...[0,1,2,3].map(k=>tube([[0,.9,0],[(k-1.5)*.12,1.4,(k%2-.5)*.1],[(k-1.5)*.3,1.8,(k%2-.5)*.2]],.02,mat('#8a6a3a'),.01,8,4))),8.9,0,-3.4))
 return {group:g,light:0xffe8c0,bg:0x1c1a28}}
IN.wind=()=>{const r=rng(104),paper=mat('#ffffff',{map:T.stucco('#f0e4c6'),r:.95}),timber=mat('#6a3a24',{r:.7}),g=roomShell({floor:mat('#ffffff',{map:RT.ondol(),r:.6}),wall:paper,base:timber,cap:timber,fs:4})
 // the timber frame of the walls: posts and rails
 for(const x of [-10,-2.25,2.25,10])g.add(box(.35,WALL_H,.35,timber,x,WALL_H/2,-7.2));for(const z of [-7,-.8,4.6,9.4])for(const s of [-1,1])g.add(box(.35,WALL_H,.35,timber,s*10.2,WALL_H/2,z))
 g.add(box(20.4,.25,.2,timber,0,5.05,-7.25),box(20.4,.25,.2,timber,0,.75,-7.25));for(const s of [-1,1])g.add(box(.2,.25,16.6,timber,s*10.25,5.05,1.4))
 // a night window with stars and a lattice door on the right wall, lattice doors on the left
 g.add(pane(RT.night(),2.8,2.6,timber,10.27,3.1,6.9,1))
 const lat=mat('#ffffff',{map:T.lattice(),r:.85});for(const [x,z,ry] of [[10.25,3.1,-PI/2],[-10.25,6.2,PI/2],[-10.25,7.9,PI/2]]){const d=G(mk(new THREE.PlaneGeometry(1.6,3.8),lat,0,1.95,0),box(1.75,.12,.12,timber,0,3.9,.04),box(1.75,.12,.12,timber,0,0,.04));d.position.set(x,0,z);d.rotation.y=ry;g.add(d)}
 // a hanging scroll between the frames, the low desk with manuscript paper and an ink stone, a floor cushion
 g.add(mk(new THREE.PlaneGeometry(1,3.2),mat('#ffffff',{map:RT.scroll(),r:.9}),3.55,3.4,-7.25),cyl(.06,.06,1.25,timber,3.55,5.05,-7.2,8));g.children[g.children.length-1].rotation.z=PI/2
 const desk=G(box(2.6,.14,1.5,mat('#7a4a2c',{r:.5}),0,.9,0,1));for(const [x,z] of [[-1.15,-.6],[1.15,-.6],[-1.15,.6],[1.15,.6]])desk.add(box(.12,.84,.12,mat('#5a321e'),x,.42,z));desk.add(box(2.4,.1,.1,mat('#5a321e'),0,.75,.6),box(2.4,.1,.1,mat('#5a321e'),0,.75,-.6))
 const ms=mk(new THREE.PlaneGeometry(1.2,.85),mat('#ffffff',{map:T.manuscript(),r:.9}),-.2,.98,0);ms.rotation.x=-PI/2;desk.add(ms,box(.4,.08,.5,mat('#1c1c1e',{r:.3}),.85,1.01,-.1),cyl(.03,.02,.7,mat('#3a2a1a'),.8,1.0,.4,6));desk.children[desk.children.length-1].rotation.z=PI/2
 desk.position.set(4.6,0,-2.4);g.add(desk,at(rbox(1.5,.25,1.3,.1,mat('#7a6a8a',{r:.9}),0,.13,0),4.6,0,-.6))
 // the bookcase with a paper lamp, an iron brazier, a folding screen corner
 const bc=G(box(2.2,1.6,.8,mat('#ffffff',{map:T.planks('#6e4428')}),0,.8,0,1));for(const y of [.15,.85])bc.add(at(shelfOfBooks(2,14,r),0,y,.2));bc.add(box(2.24,.06,.82,timber,0,.8,0))
 bc.add(cyl(.32,.32,.85,mat('#fff2d0',{e:'#ffd890',ei:1.3,r:.9}),0,2.05,0,16),cyl(.34,.34,.06,timber,0,2.5,0,16),cyl(.34,.34,.06,timber,0,1.62,0,16));bc.position.set(8.2,0,-6.6);g.add(bc)
 g.add(at(G(lathe([[0,0],[.55,0],[.65,.4],[.55,.6],[0,.6]],mat('#2a2826',{r:.5,m:.5}),20),...[0,1,2,3].map(k=>sph(.1,mat('#ff6a2a',{e:'#ff4a10',ei:1.6}),Math.cos(k*1.6)*.25,.6,Math.sin(k*1.6)*.25,8,6))),8.6,0,2.4))
 g.add(box(20.4,.2,.25,timber,0,WALL_H-.1,-7.2))
 return {group:g,light:0xffd896,bg:0x0f1530}}
IN.cosmos=()=>{const r=rng(105),stone=mat('#ffffff',{map:T.stone('#8e8c88',7),r:.88}),wood=mat('#ffffff',{map:T.planks('#8a5a34'),r:.7}),brass=mat('#c9a24a',BRASS),g=roomShell({floor:wood,wall:stone,cap:mat('#ffffff',{map:T.stone('#a19e98',3)}),ws:2.4})
 // the open dome above the walls: a band of night sky with copper ribs
 for(const [w,x,z,ry] of [[20.4,0,-7.25,0],[16.6,-10.25,1.4,PI/2],[16.6,10.25,1.4,-PI/2]]){const s=mk(new THREE.PlaneGeometry(w,1.8),mat('#ffffff',{map:RT.night(),e:'#ffffff',ei:.9,emap:1}),x,6.4,z);s.rotation.y=ry;s.material.map.repeat&&0;g.add(s)}
 for(let k=0;k<7;k++)g.add(box(.18,1.9,.2,mat('#b8734a',{r:.35,m:.85}),-9+k*3,6.4,-7.15));g.add(box(20.4,.2,.3,mat('#b8734a',{r:.35,m:.85}),0,5.45,-7.15))
 // the great brass telescope on its round mount
 const T0=G(cyl(1.5,1.6,.25,brass,0,.12,0,40),cyl(.25,.3,1.4,brass,0,.9,0,16),torus(1.1,.06,brass,PI*2,32));T0.children[2].rotation.x=PI/2;T0.children[2].position.y=.6
 for(let k=0;k<3;k++){const a=k/3*PI*2;const l=cyl(.06,.06,2.4,brass,Math.cos(a)*.6,1.3,Math.sin(a)*.6,8);l.rotation.set(Math.sin(a)*.25,0,-Math.cos(a)*.25);T0.add(l)}
 const tube0=G(cyl(.5,.55,4.6,brass,0,0,0,28),torus(.56,.07,brass),torus(.53,.07,brass),cyl(.42,.42,.04,mat('#3c6fb4',{e:'#2a5aa8',ei:.6}),0,2.31,0,24),cyl(.12,.12,.8,brass,0,-2.6,0,12));tube0.children[1].position.y=2.25;tube0.children[2].position.y=-1;tube0.children[1].rotation.x=tube0.children[2].rotation.x=PI/2
 tube0.add(cyl(.1,.1,1,brass,.55,.8,0,10));tube0.position.set(0,2.7,0);tube0.rotation.set(-.75,0,.35);T0.add(box(.9,.5,.3,brass,0,2.5,0),tube0);T0.position.set(5.4,0,-3.6);T0.rotation.y=-.5;g.add(T0)
 // star charts on the side walls, a spiral stair in the back-left corner
 for(const [x,z,ry] of [[10.25,6.2,-PI/2],[-10.25,-5.6,PI/2],[10.25,-5.4,-PI/2]]){const c=mk(new THREE.PlaneGeometry(2.4,1.8),mat('#ffffff',{map:T.chart(),r:.95}),x,3.4,z);c.rotation.y=ry;g.add(c)}
 const st=G(cyl(.15,.15,5.6,mat('#2b2d33',IRON),0,2.8,0,10));for(let k=0;k<12;k++){const s=box(1.3,.1,.5,wood,.75,.4+k*.42,0,1);const h=G(s);h.rotation.y=k*.55;h.position.y=0;st.add(h)}st.add(tube([...Array(13)].map((_,k)=>[Math.cos(-k*.55)*1.35,1.2+k*.42,Math.sin(-k*.55)*1.35]),.04,mat('#2b2d33',IRON),.04,40,5));st.position.set(-8.7,0,-5.9);g.add(st)
 // a cabinet with a brass orrery, globes on stands, a compass-rose rug, books
 const cab=G(rbox(2.4,1.2,1.1,.05,mat('#ffffff',{map:T.planks('#6e3a22')}),0,.6,0,1),box(2.5,.08,1.2,mat('#5a2e1a'),0,1.24,0));for(const x of [-.6,.6])cab.add(box(1,.9,.03,mat('#7a4428'),x,.6,.56),sph(.04,brass,x+(x<0?.4:-.4),.6,.6,6,4))
 const orr=G(cyl(.05,.08,.6,brass,0,1.55,0,8),sph(.2,mat('#ffcf5a',{e:'#ffb820',ei:1.2}),0,1.95,0,16,12));for(const [R,ph] of [[.5,0],[.8,1.6],[1.05,3.4]]){const t=torus(R,.015,brass,PI*2,40);t.rotation.x=PI/2;t.position.y=1.95;orr.add(t)}
 const planets=live(G(...[[.5,0,'#c87a4a'],[.8,1.6,'#4a8ad0'],[1.05,3.4,'#d8b48a']].map(([R,ph,c])=>sph(.08,mat(c),Math.cos(ph)*R,1.95,Math.sin(ph)*R,10,8))),(dt)=>{planets.rotation.y+=dt*.3});cab.add(orr,planets);cab.position.set(8.4,0,3.4);cab.rotation.y=-PI/2;g.add(cab)
 for(const [x,z,s] of [[2.2,-5.6,1],[9,-1,.8]])g.add(at(G(lathe([[0,0],[.3,0],[.1,.1],[.07,.9],[0,.9]],brass,14),sph(.42*s,mat('#c8b07a',{map:T.bands(),r:.5}),0,.9+.42*s,0,20,14),torus(.46*s,.025,brass,PI*1.2,20)),x,0,z))
 const rug=mk(new THREE.CircleGeometry(2.6,40),mat('#ffffff',{map:RT.compass(),r:.9}),1.2,.02,2.8);rug.rotation.x=-PI/2;g.add(rug)
 let by=0;for(let k=0;k<5;k++){const h=.14;g.add(at(rbox(.8-k*.06,h,.6,.02,mat(['#7a3a2a','#2e4a6b','#c9a24a','#3d5e45','#5b3f6b'][k],{r:.6}),0,0,0),-1.8,by+h/2,-6.2,k*.3));by+=h}
 return {group:g,light:0xbfd0ff,bg:0x0b1026}}
IN.dna=()=>{const r=rng(106),white=mat('#d9dee3',{r:.45}),top=mat('#c9ced4',{r:.3,m:.1}),seam=mat('#9aa1a8',{r:.5}),g=roomShell({floor:mat('#ffffff',{map:T.floor(),r:.35,m:.05}),wall:mat('#b9c3cc',{r:.8}),base:mat('#7a848e'),fs:4})
 // light fixtures high on the walls
 const lampM=mat('#ffffff',{e:'#e8f6ff',ei:1.6});for(const x of [-6.3,0,6.3])g.add(box(3,.18,.3,lampM,x,6.4,-7.15),box(3.2,.08,.45,mat('#d8dce0'),x,6.55,-7.1))
 for(const z of [-4,3,7])g.add(box(.3,.18,3,lampM,10.15,6.4,z))
 // the long lab bench along the right wall with monitors, microscopes, racks and jars
 const n0=g.children.length,bench=G(rbox(1.6,1.05,13,.05,white,0,.52,0),box(1.75,.08,13.1,top,0,1.08,0));for(let k=0;k<12;k++)bench.add(box(.02,.6,1,seam,-.81,.6,-6+k*1.08));bench.position.set(9.2,0,0);g.add(bench)
 const liq=['#e0413a','#2fb5a0','#5ac84a','#f0a030','#8a4ad0','#3a8ae0']
 for(const z of [-4.5,1.5]){g.add(box(.06,1.1,1.6,mat('#ffffff',{map:RT.code(),e:'#ffffff',ei:.9,emap:1}),9.6,1.85,z),box(.15,.4,.15,mat('#2a2c30'),9.7,1.3,z),box(.5,.04,.9,mat('#2a2c30'),9.4,1.13,z+1.4))}
 const scope=()=>{const s=G(box(.5,.06,.6,mat('#2a2c30'),0,.03,0),box(.12,.6,.12,white,0,.33,-.2),box(.4,.04,.4,mat('#2a2c30'),0,.32,0));const t=cyl(.07,.08,.5,white,0,.62,-.05,12);t.rotation.x=.35;s.add(t,cyl(.05,.05,.15,mat('#2a2c30'),0,.9,.05,10));return s}
 g.add(at(scope(),9.1,1.12,-2.2,-PI/2),at(scope(),9.1,1.12,4,-PI/2))
 for(let k=0;k<6;k++){const z=-1+k*.2;g.add(cyl(.04,.04,.4,glass('#eaf6ff',.35),9.1,1.32,z,8),cyl(.035,.035,.22,mat(liq[k],{e:liq[k],ei:.8}),9.1,1.23,z,8))}
 for(let k=0;k<5;k++){const c=liq[(k+2)%6];g.add(cyl(.14,.14,.4,glass('#eaf6ff',.3),9.3,1.32,5.6+k*.36,12,true),cyl(.12,.12,.28,mat(c,{e:c,ei:.7}),9.3,1.26,5.6+k*.36,12),cyl(.15,.15,.06,mat('#202226'),9.3,1.54,5.6+k*.36,12))}
 {const B=G(),kids=g.children.slice(n0);kids.forEach(c=>{B.add(c);c.position.x-=9.2;c.position.z=(c.position.z-1.2)*.55;if(c===bench)c.scale.z*=.55});B.position.set(8.75,0,1.6);B.scale.setScalar(1.75);g.add(B);B.userData.fixed=1}
 // the sample fridge in the back-right corner, shelves of jars above the frames, the glowing helix between them
 g.add(rbox(1.6,3.4,1.4,.06,white,8.9,1.7,-6.4),box(.04,3,1.2,seam,8.08,1.7,-6.4),box(.06,1.6,.08,mat('#9aa1a8',{m:.8}),8.06,2,-5.9))
 for(const x of [-3.15,3.15]){g.add(box(2.4,.08,.5,white,x,5.3,-7));for(let k=0;k<5;k++){const c=liq[(k+(x>0?3:0))%6];g.add(cyl(.14,.14,.42,glass('#eaf6ff',.3),x-.9+k*.45,5.55,-7,12,true),cyl(.12,.12,.3,mat(c,{e:c,ei:.7}),x-.9+k*.45,5.5,-7,12))}}
 const hx=G(),cA=mat('#1fb8ff',{e:'#12a8ff',ei:2.4,r:.15}),cB=mat('#24e0b0',{e:'#10d89a',ei:2.2,r:.15}),rung=[mat('#ff5a8a',{e:'#ff3a78',ei:1.8}),mat('#ffd04a',{e:'#ffb820',ei:1.8})],A=[],Bp=[]
 for(let i=0;i<=40;i++){const t=i/40,a=t*2*PI*2;A.push(V(Math.cos(a)*.7,.6+t*4.4,Math.sin(a)*.7));Bp.push(V(Math.cos(a+PI)*.7,.6+t*4.4,Math.sin(a+PI)*.7))}
 hx.add(tube(A,.12,cA,.12,60,8),tube(Bp,.12,cB,.12,60,8));for(let i=1;i<40;i+=2){const a=A[i],b=Bp[i],c=cyl(.06,.06,a.distanceTo(b),rung[i%4<2?0:1],0,0,0,8);c.position.copy(a).add(b).multiplyScalar(.5);c.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());hx.add(c)}
 hx.position.set(3.2,0,-5.2);g.add(live(hx,(dt)=>{hx.rotation.y+=dt*.4}),at(G(cyl(1,1.1,.5,white,0,.25,0,32),cyl(.85,.85,.04,mat('#3fc8ff',{e:'#1fb0ff',ei:1.6}),0,.52,0,32)),3.2,0,-5.2))
 // a lab stool, a plant, cables
 g.add(at(G(cyl(.35,.35,.1,mat('#4a7ac8',{r:.5}),0,1.05,0,20),cyl(.04,.04,1,mat('#9aa1a8',{m:.8,r:.3}),0,.52,0,8),...[0,1,2,3,4].map(k=>{const l=box(.6,.04,.06,mat('#2a2c30'),Math.cos(k*1.26)*.3,.05,Math.sin(k*1.26)*.3);l.rotation.y=-k*1.26;return l})),7.6,0,2.4))
 g.add(at(G(cyl(.35,.28,.6,white,0,.3,0,16),...[0,1,2,3,4,5,6].map(k=>{const l=mk(new THREE.ConeGeometry(.12,.9,4),mat(['#3f8a3a','#5aa84a','#2f6e2f'][k%3],{r:.7}),0,1,0);l.rotation.set((r()-.5)*1.4,r()*6,(r()-.5)*1.4);return l})),9.2,1.12,7.6))
 g.add(tube([[9,.03,-3],[7,.03,-3.6],[4.5,.03,-4.4],[3.6,.03,-5]],.05,mat('#1c1e22'),.05,24,6))
 return {group:g,light:0xc4d8ec,bg:0x101820}}
IN.balloon=()=>{const r=rng(107),cream=mat('#ffffff',{map:T.stucco('#efe2c8'),r:.95}),wains=mat('#ffffff',{map:T.planks('#7a4a2c'),r:.7}),g=roomShell({floor:mat('#ffffff',{map:RT.checker(),r:.6}),wall:cream,cap:mat('#8a5a34'),fs:3})
 // wainscot below the frames, the departure board above them, a world map on the right wall, sconces
 g.add(box(20.4,1.05,.12,wains,0,.52,-7.25,1.4),box(20.4,.1,.2,mat('#5a3a22'),0,1.08,-7.22));for(const s of [-1,1])g.add(box(.12,1.05,16.6,wains,s*10.25,.52,1.4,1.4),box(.2,.1,16.6,mat('#5a3a22'),s*10.22,1.08,1.4))
 g.add(box(6.4,2.3,.3,mat('#2a2c30',{r:.4,m:.3}),0,6.05,-7.15),mk(new THREE.PlaneGeometry(6,1.9),mat('#ffffff',{map:RT.board(),e:'#ffffff',ei:.9,emap:1}),0,6.05,-6.99))
 g.add(at(G(mk(new THREE.PlaneGeometry(4.6,2.3),mat('#ffffff',{map:RT.map(),r:.9}))),10.27,3.4,5.6,-PI/2))
 for(const [x,y,z,ry] of [[3.15,4.6,-7.2,0],[-3.15,4.6,-7.2,0],[10.2,4.4,2.6,-PI/2]]){const sc=G(cyl(.03,.03,.5,mat('#2b2d33',IRON),0,0,.25,6),sph(.32,mat('#fff2d0',{e:'#ffd890',ei:1.6}),0,-.3,.55,16,12));sc.children[0].rotation.x=PI/2;sc.position.set(x,y,z);sc.rotation.y=ry;g.add(sc)}
 // the café counter with a coffee machine, a round table with chairs, benches, suitcases, a big plant
 const cnt=G(box(3.6,1.6,1.3,wains,0,.8,0,1.2),rbox(3.8,.14,1.45,.05,mat('#f4efe4',{r:.4}),0,1.67,0),box(3.7,.1,1.35,mat('#c9a24a',BRASS),0,.06,0))
 cnt.add(rbox(.6,.7,.5,.08,mat('#2a2c30',{r:.3,m:.6}),.8,2.1,-.2),cyl(.08,.1,.18,mat('#f4efe4'),.8,1.83,.15,10),cyl(.12,.1,.25,mat('#c8463a'),-.6,1.87,0,12),cyl(.09,.09,.3,mat('#f4efe4'),-1.1,1.89,.1,10));cnt.position.set(7.2,0,6);g.add(cnt)
 const iron=mat('#2a2c30',IRON),tbl=G(cyl(.75,.75,.06,mat('#f4efe4',{r:.4}),0,1.25,0,28),cyl(.05,.05,1.2,iron,0,.62,0,8),cyl(.4,.45,.05,iron,0,.03,0,16));for(const a of [.4,2.4]){const ch=G(cyl(.3,.3,.06,mat('#8a5a34'),0,.75,0,16),box(.6,.7,.06,mat('#8a5a34'),0,1.15,-.28));for(const [x,z] of [[-.2,-.2],[.2,-.2],[-.2,.2],[.2,.2]])ch.add(cyl(.025,.025,.75,iron,x,.37,z,6));ch.position.set(Math.cos(a)*1.1,0,Math.sin(a)*1.1);ch.rotation.y=-a-PI/2;tbl.add(ch)}
 tbl.position.set(3,0,3.4);g.add(tbl)
 const bench=()=>{const b=G(box(3.2,.12,.8,wains,0,.8,0,1.2),box(3.2,.9,.1,wains,0,1.35,-.38,1.2));for(const x of [-1.45,1.45])b.add(box(.12,.85,.8,mat('#5a3a22'),x,.42,0),box(.12,.1,.8,mat('#5a3a22'),x,1.15,0));return b}
 g.add(at(bench(),5.4,0,-4.6),at(bench(),9.3,0,-1.4,-PI/2))
 const leather=['#7a4a2a','#8a5a32','#6a3e24','#9a6a3e'];let y=0;for(let k=0;k<4;k++){const h=.5,s=G(rbox(1.6-k*.12,h,1-k*.05,.07,mat(leather[k],{r:.55}),0,h/2,0),box(.1,h+.02,1.02-k*.05,mat('#d8c29a'),-.4,h/2,0),box(.1,h+.02,1.02-k*.05,mat('#d8c29a'),.4,h/2,0));s.position.set(-8.6,y,7.6);s.rotation.y=(r()-.5)*.3;g.add(s);y+=h}
 g.add(at(G(cyl(.6,.45,1,mat('#a0522d',{r:.8}),0,.5,0,16),...[...Array(9)].map((_,k)=>{const l=sph(.55,mat(['#3f8a3a','#5aa84a'][k%2],{r:.7}),0,0,0,10,6);l.scale.set(1.2,.25,.6);const a=k*.7;l.position.set(Math.cos(a)*.6,1.5+k*.12,Math.sin(a)*.6);l.rotation.set(.4,-a,0);return l})),8.9,0,-6.2))
 g.add(at(G(lathe([[0,0],[.4,0],[.12,.15],[.1,.9],[0,.9]],mat('#c9a24a',BRASS),16),sph(.55,mat('#e2b850',{r:.32,m:.6}),0,1.45,0,24,16),torus(.62,.03,mat('#c9a24a',BRASS),PI*1.3,24)),1.2,0,-5.4))
 return {group:g,light:0xffd8a0,bg:0x24150c}}
window.bookInterior=function(sig){const f=IN[sig];if(!f)return null;try{const o=f();grow(o.group,1.7);bake(o.group);return o}catch(e){console.warn('interior',sig,e);return null}}

// ───────────────────────── sentence worlds: set pieces drawn from concepts/world-*.png
// A sentence world is shaped from what the sentence reads as (sea, forest, city…). Each landform gets a hand-modelled
// set in the low-poly diorama style of its concept art, placed on the terrain away from the spawn point (0, 22) and
// the still-life of named things at the centre (0, -6…-12). Sizes are for the 4.6 m avatar.
const lp=(c,o={})=>mat(c,{flat:true,r:.85,...o})
function jag(geo,amt,r){const p=geo.attributes.position,seen=new Map();for(let i=0;i<p.count;i++){const k=p.getX(i).toFixed(3)+p.getY(i).toFixed(3)+p.getZ(i).toFixed(3);let d=seen.get(k);if(!d){d=[(r()-.5)*amt,(r()-.5)*amt,(r()-.5)*amt];seen.set(k,d)}p.setXYZ(i,p.getX(i)+d[0],p.getY(i)+d[1],p.getZ(i)+d[2])}geo.computeVertexNormals();return geo}
function rock(s,c,r,sy=.7){const m=mk(jag(new THREE.DodecahedronGeometry(1,0),.35,r),lp(c));m.scale.set(s*(.8+r()*.4),s*sy,s*(.8+r()*.4));m.rotation.y=r()*6;return m}
function canopy(R,cols,r,n=6){const g=G();for(let i=0;i<n;i++){const a=i/n*PI*2+r(),k=i?R*.55:0,s=R*(i?.55+r()*.2:.75),m=mk(jag(new THREE.IcosahedronGeometry(1,1),.12,r),lp(cols[i%cols.length]));m.scale.setScalar(s);m.position.set(Math.cos(a)*k,(i?-.1+r()*.35:.25)*R,Math.sin(a)*k);g.add(m)}return g}
function tree(h,cols,r,trunk='#7a4a2c'){const t=G(cyl(h*.06,h*.1,h*.62,lp(trunk),0,h*.31,0,7));for(const s of [-1,1]){const b=cyl(h*.025,h*.04,h*.28,lp(trunk),s*h*.08,h*.5,0,6);b.rotation.z=-s*.6;t.add(b)}const c=canopy(h*.36,cols,r);c.position.y=h*.72;t.add(c);t.rotation.y=r()*6;return t}
function pine(h,r,c='#2f6b3a',snow){const g=G(cyl(h*.04,h*.06,h*.3,lp('#6a4228'),0,h*.15,0,6));for(let k=0;k<3;k++){const w=h*(.32-k*.08),cn=mk(new THREE.ConeGeometry(w,h*.38,7),lp(k%2?shade(c,.08):c),0,h*(.32+k*.2),0);cn.rotation.y=r()*2;g.add(cn)}if(snow)g.add(mk(new THREE.ConeGeometry(h*.12,h*.16,7),lp('#f4f8ff'),0,h*.86,0));return g}
function birch(h,r){const t=G(cyl(h*.035,h*.05,h*.75,lp('#efece4'),0,h*.37,0,7));for(let k=0;k<5;k++)t.add(box(h*.05,h*.015,h*.08,lp('#2a2a2a'),0,h*(.1+k*.13),h*.03));const c=canopy(h*.24,['#9cc45a','#b4d46a','#86b24c'],r,5);c.position.y=h*.8;t.add(c);t.rotation.y=r()*6;return t}
function reeds(n,R,r,col='#6f9a3c'){const geo=new THREE.ConeGeometry(.08,2.4,3);geo.translate(0,1.2,0);const im=new THREE.InstancedMesh(geo,lp(col),n),o=new THREE.Object3D();for(let i=0;i<n;i++){const a=r()*PI*2,d=Math.sqrt(r())*R;o.position.set(Math.cos(a)*d,0,Math.sin(a)*d);o.rotation.set((r()-.5)*.4,r()*6,(r()-.5)*.4);o.scale.setScalar(.6+r()*.8);o.updateMatrix();im.setMatrixAt(i,o.matrix)}im.frustumCulled=false;im.castShadow=true;return im}
// a set piece stands on the ground where it is put; Y(x, z) is the terrain height
function on(ctx,o,x,z,dy=0,ry=0){if(ctx.avoid?.(x,z,2))return o;o.position.set(x,ctx.Y(x,z)+dy,z);if(ry)o.rotation.y=ry;ctx.g.add(o);return o}
const SET={}
SET.sea=ctx=>{const {r,wl}=ctx,wood=mat('#ffffff',{map:T.planks('#8a6040'),r:.8}),post=lp('#5e4028')
 // the pier, walking out from the beach into the water
 const pier=G();for(let k=0;k<9;k++)pier.add(box(5,.35,3.2,wood,0,0,-k*3.3,1.2));for(let k=0;k<10;k++)for(const s of [-1,1])pier.add(cyl(.28,.32,6,post,s*2.3,-2.6,-k*3.3+1.5,7));for(const s of [-1,1])pier.add(box(.2,.2,30,post,s*2.4,1.1,-13));pier.position.set(15,wl+2,-6);pier.rotation.y=.12;ctx.g.add(pier)
 // the cliff with the lighthouse, standing in the sea
 const cl=G();for(let k=0;k<7;k++){const s=6+r()*4,m=rock(s,['#b8704e','#c27c58','#a86446'][k%3],r,1.4);m.position.set((r()-.5)*14,s*.6-3,(r()-.5)*12);cl.add(m)}
 cl.add(cyl(9,10,2,lp('#7cb24c'),0,11.2,0,9));const lh=G(cyl(1.7,2.4,14,lp('#f4efe6'),0,7,0,14));for(const y of [3.5,9])lh.add(cyl(2.25-y*.04,2.3-y*.04,1.4,lp('#c8443a'),0,y,0,14))
 lh.add(cyl(2.4,2.4,.4,lp('#3a3c42'),0,14.2,0,14),cyl(1.4,1.4,2.2,mat('#fff2c0',{e:'#ffd270',ei:ctx.night?3:1.2}),0,15.5,0,10),mk(new THREE.ConeGeometry(2,2.2,10),lp('#c8443a'),0,17.7,0),torus(2.3,.1,lp('#3a3c42'),PI*2,20))
 lh.children[lh.children.length-1].rotation.x=PI/2;lh.children[lh.children.length-1].position.y=14.6;lh.position.y=12;cl.add(lh)
 if(ctx.night){const beam=live(mk(new THREE.ConeGeometry(3,40,12,1,true),new THREE.MeshBasicMaterial({color:0xfff0b0,transparent:true,opacity:.14,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),0,0,0),(dt)=>{beam.parent.rotation.y+=dt*.6});beam.geometry.translate(0,-20,0);beam.rotation.z=PI/2;const piv=G(beam);piv.position.y=27.5;cl.add(piv)}
 cl.add(at(pine(7,r),5,12,-3),at(pine(6,r),-5,12,2),at(pine(5,r),6,12,4));cl.position.set(-34,wl,-30);ctx.g.add(cl)
 for(let k=0;k<6;k++){const x=-14+r()*40,z=-16-r()*30;ctx.g.add(at(rock(1.5+r()*2.5,'#8a7a6a',r),x,wl,z))}
 for(let k=0;k<8;k++){const x=(r()-.5)*60,z=4+r()*12;if(ctx.walk(x,z)&&Math.hypot(x,z-22)>6)on(ctx,rock(.6+r()*1.2,'#a89888',r),x,z,.1)}}
SET.lake=ctx=>{const {r,wl}=ctx,wood=mat('#ffffff',{map:T.planks('#9a6a44'),r:.8}),post=lp('#5e4028')
 const j=G();for(let k=0;k<6;k++)j.add(box(4.4,.3,3,wood,0,0,-k*3.1,1.2));for(let k=0;k<7;k++)for(const s of [-1,1])j.add(cyl(.25,.28,4,post,s*2,-1.6,-k*3.1+1.4,7),cyl(.3,.3,.3,lp('#3a2a1e'),s*2,.4,-k*3.1+1.4,7));j.position.set(18,wl+1.2,-23);j.rotation.y=-.2;ctx.g.add(j)
 const boat=G(mk(new THREE.SphereGeometry(1,12,6,0,PI*2,PI/2,PI/2),lp('#b8743e',{ds:true}),0,0,0),box(2.6,.12,.5,wood,0,-.05,.6),box(2.6,.12,.5,wood,0,-.05,-.8));boat.children[0].scale.set(1.6,.9,3.6);boat.position.set(-4,wl+.5,-44);boat.rotation.y=.6
 for(const s of [-1,1]){const o=cyl(.06,.06,4,lp('#7a5030'),s*1.4,.4,0,6);o.rotation.set(0,0,s*1.2);boat.add(o)}ctx.g.add(live(boat,(dt,t)=>{boat.position.y=wl+.5+Math.sin(t*1.2)*.12;boat.rotation.z=Math.sin(t*.9)*.05}))
 for(let k=0;k<14;k++){const x=44+r()*30,z=-10-r()*70;if(ctx.Y(x,z)>wl+.3)on(ctx,birch(10+r()*6,r),x,z)}
 for(let k=0;k<7;k++){const x=-44-r()*30,z=-14-r()*60;if(ctx.Y(x,z)>wl+.3)on(ctx,birch(9+r()*6,r),x,z)}
 for(const [x,z] of [[-22,-26],[26,-34],[-36,-48],[8,-24],[36,-60]]){const R=reeds(40,3.2,r);R.position.set(x,wl-.3,z);ctx.g.add(R)}}
SET.forest=ctx=>{const {r}=ctx,cols=['#4f8f3a','#5fa046','#3f7a30','#6aa84c']
 for(let k=0;k<12;k++){const s=k%2?1:-1,x=s*(14+r()*10),z=10-k*7-r()*4;if(ctx.walk(x,z))on(ctx,tree(18+r()*8,cols,r),x,z,-.2)}
 const cap=mat('#f2a03a',{e:'#ff8a1a',ei:ctx.night?1.6:.5,flat:true}),stem=lp('#f2e4c8')
 for(let k=0;k<16;k++){const x=(r()<.5?-1:1)*(6+r()*14),z=8-r()*60;if(!ctx.walk(x,z))continue;const s=.6+r()*.9,m=G(cyl(.18*s,.22*s,.9*s,stem,0,.45*s,0,7),mk(new THREE.SphereGeometry(.55*s,9,5,0,PI*2,0,PI/2),cap,0,.85*s,0));for(let i=0;i<3;i++)m.add(sph(.07*s,lp('#fff4e0'),Math.cos(i*2)*.3*s,.85*s+.35*s,Math.sin(i*2)*.3*s,5,4));on(ctx,m,x,z)}
 for(let k=0;k<10;k++){const x=(r()-.5)*50,z=6-r()*60;if(ctx.walk(x,z)&&Math.abs(x)>4)on(ctx,G(rock(1+r()*1.6,'#7a7c74',r),...[0,1].map(i=>{const m=rock(.8,'#4f7a34',r,.25);m.position.y=.55;return m})),x,z,.2)}
 // shafts of light through the canopy
 const sm=new THREE.MeshBasicMaterial({color:0xfff2c0,transparent:true,opacity:ctx.night?.05:.11,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide})
 for(let k=0;k<6;k++){const x=(r()-.5)*30,z=-4-r()*44,b=mk(new THREE.CylinderGeometry(1.2,3.4,30,8,1,true),sm,x,ctx.Y(x,z)+14,z);b.rotation.set(.25,0,-.3);b.castShadow=b.receiveShadow=false;b.userData.live=1;ctx.g.add(b)}}
SET.mountain=ctx=>{const {r}=ctx,snow=lp('#f2f6fb'),stone=lp('#8e9298')
 for(let k=0;k<7;k++){const x=-150+k*50+(r()-.5)*20,z=-170-r()*40,h=70+r()*60,R=40+r()*20,m=G(mk(jag(new THREE.ConeGeometry(R,h,6,3),6,r),stone,0,h/2,0),mk(jag(new THREE.ConeGeometry(R*.42,h*.42,6,1),3,r),snow,0,h*.79+1,0));m.rotation.y=r()*6;m.position.set(x,ctx.Y(x,z)-6,z);ctx.g.add(m)}
 const cairn=G();let y=0;for(let k=0;k<5;k++){const s=1.3-k*.2,m=rock(s,'#9a9a96',r,.45);m.position.y=y+s*.45;cairn.add(m);y+=s*.8}on(ctx,cairn,10,4)
 for(let k=0;k<14;k++){const x=(r()<.5?-1:1)*(16+r()*40),z=10-r()*80;if(ctx.walk(x,z))on(ctx,pine(10+r()*8,r,'#2f6b3a',ctx.snow),x,z)}}
SET.meadow=ctx=>{const {r}=ctx
 on(ctx,tree(24,['#7ab84a','#8cc85a','#6aa83e'],r,'#8a5232'),-28,-22,-.2)
 const wm=G(cyl(2.6,3.6,13,lp('#c8483a'),0,6.5,0,10),mk(new THREE.ConeGeometry(3.4,4,10),lp('#8a2e24'),0,15,0),box(1.4,2.4,.3,lp('#5a3420'),0,1.2,3.3),box(1,1,.3,lp('#ffe6a0',{e:'#ffcf70',ei:ctx.night?1.5:.2}),0,8,2.9))
 const hub=G(cyl(.5,.5,1.2,lp('#5a3420'),0,0,0,8));hub.children[0].rotation.x=PI/2;for(let k=0;k<4;k++){const arm=G(box(.4,7.5,.2,lp('#f0e6d4'),0,4.1,0),box(2.2,6,.1,lp('#f6efe2'),1.2,4.6,0));for(let i=0;i<5;i++)arm.add(box(2.3,.08,.14,lp('#8a5232'),1.2,2.2+i*1.2,.05));arm.rotation.z=k*PI/2;hub.add(arm)}
 hub.position.set(0,12,3.8);wm.add(live(hub,(dt)=>{hub.rotation.z-=dt*.5}));on(ctx,wm,34,-48,-.3,-.4)
 const geo=new THREE.ConeGeometry(.35,2.2,5);geo.translate(0,3.2,0);const stalk=new THREE.CylinderGeometry(.04,.05,2.4,4);stalk.translate(0,1.2,0)
 const n=80,im=new THREE.InstancedMesh(geo,lp('#efe2c4'),n),im2=new THREE.InstancedMesh(stalk,lp('#8aa85a'),n),o=new THREE.Object3D();let u=0
 for(let i=0;i<n;i++){const x=(r()-.5)*90,z=14-r()*80;if(!ctx.walk(x,z)||Math.hypot(x,z-22)<6||Math.abs(x)<5)continue;o.position.set(x,ctx.Y(x,z),z);o.rotation.set((r()-.5)*.3,r()*6,(r()-.5)*.3);o.scale.setScalar(.7+r()*.6);o.updateMatrix();im.setMatrixAt(u,o.matrix);im2.setMatrixAt(u,o.matrix);u++}
 im.count=im2.count=u;im.frustumCulled=im2.frustumCulled=false;ctx.g.add(im,im2)}
SET.desert=ctx=>{const {r}=ctx,red=['#c0603e','#b4553a','#cf7048']
 const mesa=(w,d,h)=>{const g=G();let y=0,k=0;while(y<h){const lh=Math.min(h-y,3+r()*4),s=1-k*.06,m=mk(jag(new THREE.CylinderGeometry(w*s/2,w*s/2*1.05,lh,7,1),.8,r),lp(red[k%3]),0,y+lh/2,0);m.scale.z=d/w;g.add(m);y+=lh;k++}return g}
 for(let k=0;k<8;k++){const x=-140+k*40+(r()-.5)*20,z=-90-r()*60;const m=mesa(26+r()*24,16+r()*10,16+r()*22);m.rotation.y=r()*6;on(ctx,m,x,z,-1)}
 const arch=G(),am=lp('#c66a44');for(let i=0;i<=10;i++){const a=i/10*PI,s=mk(jag(new THREE.BoxGeometry(5,5,6),.6,r),am,Math.cos(a)*13,Math.sin(a)*15+2,0);s.rotation.z=a;arch.add(s)}for(const s of [-1,1])arch.add(at(mesa(9,7,6),s*13,-2,0));on(ctx,arch,48,-62,0,-.4)
 const cac=h=>{const c=lp('#5a8a3a'),g=G(cyl(.55,.6,h,c,0,h/2,0,8),sph(.55,c,0,h,0,8,6));for(const s of [-1,1]){const y=h*(.35+r()*.2),a=h*.28;g.add(box(1.4,.9,.9,c,s*.9,y,0),cyl(.42,.45,a,c,s*1.5,y+a/2,0,8),sph(.42,c,s*1.5,y+a,0,8,6))}return g}
 for(let k=0;k<12;k++){const x=(r()<.5?-1:1)*(8+r()*40),z=14-r()*70;if(ctx.walk(x,z)&&Math.hypot(x,z-22)>7)on(ctx,cac(5+r()*5),x,z,-.3,r()*6)}
 // the oasis: a pool, palms and a tent
 const oa=G(cyl(9,9.4,.6,lp('#e8cf96'),0,.1,0,24),mk(new THREE.CircleGeometry(8,24),mat('#4ec4d4',{r:.1,m:.2}),0,.45,0));oa.children[1].rotation.x=-PI/2
 for(const [x,z,h] of [[-6,-7,10],[-9,-2,12],[7,-8,9]]){const p=G(tube([[0,0,0],[.6,h*.5,.3],[1.6,h,.6]],.35,lp('#8a6a44'),.22,10,6));for(let i=0;i<7;i++){const l=mk(new THREE.ConeGeometry(.6,5,3),lp(i%2?'#4f8a34':'#3f7a2a',{ds:true}),0,0,0);l.geometry.translate(0,2.5,0);l.rotation.set(1.9,i/7*PI*2,0);l.scale.z=.2;const piv=G(l);piv.rotation.y=i/7*PI*2;piv.position.set(1.6,h,.6);p.add(piv)}oa.add(at(p,x,0,z))}
 const tent=G(prism(5,5,3.6,lp('#efe2c4',{ds:true})),box(.12,3.8,.12,lp('#6a4a2a'),0,1.9,2.6));oa.add(at(tent,6,.2,4,.5));on(ctx,oa,-30,-24,-.2)}
SET.city=ctx=>{const {r}=ctx,white=lp('#f4f2ec')
 for(let k=0;k<6;k++)ctx.g.add(at(box(1.2,.06,6,white,-6+k*2.4,0,0),-6+k*2.4,ctx.Y(-6+k*2.4,2)+.08,2))
 for(let k=0;k<10;k++){const s=k%2?1:-1,x=s*(7.2+r()*.5),z=16-Math.floor(k/2)*14;const p=G(box(2.2,1,2.2,lp('#6a6e74'),0,.5,0),box(2,.1,2,lp('#5a4030'),0,1,0));p.add(at(tree(7,['#4f8f3a','#5fa046'],r,'#6a4a2c'),0,1,0));on(ctx,p,x,z)}
 const aw=['#c8443a','#2f6aa8','#e0a43a','#3f8a5a'];for(let k=0;k<6;k++){const s=k%2?1:-1,x=s*13,z=10-k*12,a=G();for(let i=0;i<6;i++)a.add(box(.7,.12,3,lp(i%2?'#f4efe4':aw[k%4]),-1.75+i*.7,0,0));a.rotation.z=s*.3;on(ctx,a,x,z,4.2)}}
SET.cosmos=ctx=>{const {r}=ctx
 const pl=G(mk(jag(new THREE.IcosahedronGeometry(40,1),5,r),lp('#a9867a')),mk(new THREE.RingGeometry(52,74,40),lp('#c8b4d8',{ds:true,op:.75})));pl.children[1].rotation.x=PI/2;pl.rotation.set(.35,0,.3);pl.position.set(55,58,-240);pl.traverse(o=>{if(o.material){o.material=o.material.clone();o.material.fog=false}});ctx.g.add(live(pl,(dt)=>{pl.rotation.y+=dt*.02}))
 for(let k=0;k<10;k++){const a=rock(2+r()*5,'#8a7468',r,.9),x=(r()-.5)*120,z=-20-r()*120,y=14+r()*40,ph=r()*6;a.position.set(x,y,z);ctx.g.add(live(a,(dt,t)=>{a.rotation.y+=dt*.15;a.position.y=y+Math.sin(t*.5+ph)*1.5}))}
 const cm=[mat('#a8e8ff',{e:'#5ad0ff',ei:1.6,flat:true,r:.2}),mat('#d8b0ff',{e:'#a06aff',ei:1.6,flat:true,r:.2})]
 for(let k=0;k<9;k++){const x=(r()-.5)*70,z=14-r()*56;if(!ctx.walk(x,z)||Math.hypot(x,z-22)<7||Math.abs(x)<5)continue;const c=G(),n=3+(r()*4|0);for(let i=0;i<n;i++){const h=1.5+r()*3,m=mk(new THREE.CylinderGeometry(0,.45,h*.35,6),cm[k%2],0,h,0),b=cyl(.45,.45,h,cm[k%2],0,h/2,0,6);const s=G(b,m);s.rotation.set((r()-.5)*.9,0,(r()-.5)*.9);c.add(s)}on(ctx,c,x,z,-.2)}}
SET.sky=ctx=>{const {r}=ctx,soil=lp('#9a6a44'),grass=lp('#6fae42')
 const fall=new THREE.MeshBasicMaterial({color:0xbfe8ff,transparent:true,opacity:.8,side:THREE.DoubleSide})
 const isle=(R)=>{const g=G(mk(jag(new THREE.ConeGeometry(R,R*1.6,8,2),R*.12,r),soil,0,-R*.8,0),cyl(R*1.02,R,R*.18,grass,0,0,0,9));g.children[0].rotation.x=PI;for(let k=0;k<4;k++){const a=r()*6,d=r()*R*.6;g.add(at(pine(R*.5+r()*R*.3,r,'#3f8a3a'),Math.cos(a)*d,R*.09,Math.sin(a)*d))}
  for(let k=0;k<3;k++){const a=r()*6;g.add(tube([[Math.cos(a)*R*.5,-R*.3,Math.sin(a)*R*.5],[Math.cos(a)*R*.55,-R*.9,Math.sin(a)*R*.55],[Math.cos(a)*R*.4,-R*1.5,Math.sin(a)*R*.45]],R*.04,lp('#7a4a2c'),R*.01,10,5))}
  const a=r()*6,w=mk(new THREE.PlaneGeometry(R*.3,R*2.4),fall,Math.cos(a)*R*.98,-R*1.15,Math.sin(a)*R*.98);w.rotation.y=-a+PI/2;w.castShadow=false;w.userData.live=1;g.add(w);return g}
 for(const [x,y,z,R] of [[-80,14,-60,10],[86,6,-36,8],[26,32,-130,14],[-46,-4,-118,9],[60,40,-90,6],[-110,24,-10,7]]){const i=isle(R),ph=r()*6;i.position.set(x,y,z);ctx.g.add(live(i,(dt,t)=>{i.position.y=y+Math.sin(t*.4+ph)*.8}))}}
SET.ruin=ctx=>{const {r}=ctx,st=mat('#ffffff',{map:T.stone('#a39a88',4),r:.9}),lt=lp('#b4ab98')
 const col=h=>G(box(2.6,.8,2.6,lt,0,.4,0),cyl(.9,1,h,lt,0,h/2+.8,0,12),box(2.4,.7,2.4,lt,0,h+1.15,0))
 const arc=G();for(let k=0;k<5;k++){const x=-20+k*10,broken=k===3;arc.add(at(col(broken?4:9),x,0,0));if(!broken&&k<4){arc.add(box(10.6,1.6,2.4,st,x+5,11.3,0));const a=new THREE.Shape(archShape(9,6,false).getPoints(20));const fr=new THREE.Shape([V(-5.3,0),V(5.3,0),V(5.3,6.5),V(-5.3,6.5)].map(v=>new THREE.Vector2(v.x,v.y)));fr.holes.push(new THREE.Path(archShape(8.2,5.6,false).getPoints(20)));if(k!==2)arc.add(at(extrude(fr,2.2,st,3),x+5,4.6,-1.1))}}
 arc.add(box(48,1,4,st,0,-.3,0));arc.add(at(ivy(40,10,10,r),-15,1,1.3),at(ivy(30,8,9,r),15,1,1.3));on(ctx,arc,0,-34)
 const wall=G();for(let i=0;i<6;i++)for(let j=0;j<6-i;j++)wall.add(box(3,1.4,2,st,-8+j*3.1+i*.4,.7+i*1.45,0));on(ctx,wall,-30,-20,0,.5);on(ctx,at(wall.clone(),0,0,0),28,-16,0,-.4)
 for(const [x,z,a] of [[-12,-14,.4],[16,-24,-1.2]]){const c=col(7);c.rotation.z=PI/2;on(ctx,c,x,z,1.2,a)}
 const statue=G(box(2,1.4,4,lt,0,.7,0),sph(.9,lt,0,2.2,-1.6,10,8),box(1.6,1.8,2.2,lt,0,1.8,-.2),box(.6,.6,2.4,lt,.9,1.6,1.4));statue.rotation.x=-.3;on(ctx,statue,-20,-30,.3,.9)
 for(let k=0;k<14;k++){const x=(r()-.5)*50,z=-8-r()*36;if(ctx.walk(x,z))on(ctx,box(2+r()*2,.3,2+r()*2,lt,0,0,0),x,z,.05,r()*3)}}
SET.home=ctx=>{const {r}=ctx,wallM=mat('#ffffff',{map:T.stucco('#efe6d8'),r:.9}),roofM=lp('#8e3e36'),win=mat('#ffd890',{e:'#ffb850',ei:ctx.night?2.2:.4})
 const cottage=()=>{const g=G(box(9,.8,7,lp('#7a7672'),0,.4,0),box(8.6,6,6.6,wallM,0,3.8,0),at(roof(9.6,7.6,4,.4,.6,roofM),0,6.8,0),box(1.2,3,1.2,lp('#6a5a52'),2.6,10,1),box(1.8,3,.3,lp('#8a5232'),0,2.3,3.35));for(const x of [-2.6,2.6])g.add(box(1.4,1.6,.2,win,x,4.2,3.35),box(1.7,.2,.4,lp('#8a5232'),x,3.3,3.4));return g}
 for(const [x,z,a] of [[-22,-14,.5],[24,-20,-.5],[-10,-40,.1],[16,-46,-.2]])on(ctx,cottage(),x,z,-.3,a)
 const well=G(cyl(1.8,1.9,1.6,mat('#ffffff',{map:T.stone('#8a857c',3)}),0,.8,0,12),cyl(1.4,1.4,.1,mat('#3a5a6a'),0,1.5,0,12));for(const s of [-1,1])well.add(box(.3,3.4,.3,lp('#6a4228'),s*1.6,2.4,0));well.add(at(roof(3.8,2.6,1.2,.15,.2,roofM),0,4.1,0));on(ctx,well,8,-8)
 const lamp=G(cyl(.15,.2,6,lp('#2a2c30'),0,3,0,8),box(.9,1.1,.9,mat('#fff0c0',{e:'#ffcf70',ei:ctx.night?2.6:.6}),0,6.4,0),mk(new THREE.ConeGeometry(.8,.6,4),lp('#2a2c30'),0,7.2,0));on(ctx,lamp,-6,-4);on(ctx,lamp.clone(),6,-26)
 if(ctx.night)for(const [x,z] of [[-6,-4],[6,-26]]){const l=new THREE.PointLight(0xffc878,1.6,22,1.6);l.position.set(x,ctx.Y(x,z)+6.4,z);ctx.g.add(l)}
 const fm=lp('#7a5030');for(const [x,z,a] of [[-14,-4,0],[14,-6,0],[-30,-28,1.2],[30,-34,1.4]]){const f=G();for(let i=0;i<4;i++)f.add(box(.3,2,.3,fm,i*3,1,0));f.add(box(9.4,.25,.15,fm,4.5,1.5,0),box(9.4,.25,.15,fm,4.5,.8,0));on(ctx,f,x,z,0,a)}
 const veg=G(box(6,.4,4,lp('#5a3e26'),0,.2,0));for(let i=0;i<8;i++)veg.add(at(canopy(.5,['#4f9a3a','#6ab84a'],r,3),-2.2+(i%4)*1.5,.6,-1+Math.floor(i/4)*2));on(ctx,veg,-18,-2)}
SET.garden=ctx=>{const {r}=ctx,pink=['#f2a6bc','#f7bccc','#e890ac'],hedge=lp('#5a8a40'),roseM=lp('#e04a6a'),white=lp('#f6f2ea')
 const arch=G();for(const s of [-1,1])arch.add(box(.6,6,.6,hedge,s*3,3,0));const t=torus(3,.35,hedge,PI,16);t.position.y=6;arch.add(t);for(let i=0;i<22;i++){const a=r()*PI,R=3+(r()-.5)*.6;arch.add(sph(.32,roseM,Math.cos(a)*R,6+Math.sin(a)*R,(r()-.5)*.6,6,5))}for(let i=0;i<12;i++)arch.add(sph(.3,roseM,(i%2?3:-3)+(r()-.5)*.6,.8+r()*5,(r()-.5)*.6,6,5));on(ctx,arch,0,-26)
 for(const [x,z] of [[-20,-10],[22,-14],[-26,-40],[28,-44],[-8,-52]])on(ctx,tree(13+r()*4,pink,r,'#7a4a34'),x,z,-.2)
 const gz=G(cyl(5,5.2,.6,white,0,.3,0,8));for(let i=0;i<8;i++){const a=i/8*PI*2;gz.add(cyl(.22,.22,5,white,Math.cos(a)*4.4,3,Math.sin(a)*4.4,8))}gz.add(cyl(5,5,.5,white,0,5.6,0,8),mk(new THREE.SphereGeometry(5,8,5,0,PI*2,0,PI/2),white,0,5.8,0),sph(.4,white,0,10.9,0,8,6));on(ctx,gz,-24,-26)
 const fo=G(cyl(4.6,4.8,1,white,0,.5,0,8),mk(new THREE.CircleGeometry(4.2,16),mat('#8ad4e8',{r:.1}),0,1.02,0),cyl(.5,.7,3,white,0,2,0,10),cyl(1.8,1.2,.5,white,0,3.4,0,12),cyl(.3,.4,1.4,white,0,4.2,0,8),cyl(.9,.6,.35,white,0,4.9,0,10));fo.children[1].rotation.x=-PI/2
 const drops=live(G(...[...Array(10)].map((_,i)=>sph(.12,mat('#cfeeff',{op:.8}),Math.cos(i*.63)*1.6,3.6,Math.sin(i*.63)*1.6,5,4))),(dt,t)=>{drops.children.forEach((d,i)=>{const k=(t*.8+i/10)%1;d.position.y=3.6-k*2.4;d.position.x=Math.cos(i*.63)*(1.6+k*1.2);d.position.z=Math.sin(i*.63)*(1.6+k*1.2)})});fo.add(drops);on(ctx,fo,16,-28)
 for(const [x,z,a,n] of [[-12,-6,0,5],[12,-6,0,5],[-6,-38,0,6],[34,-24,1.57,4]]){const h=G();for(let i=0;i<n;i++){h.add(box(2.2,1.8,2.2,hedge,i*2.3,.9,0));for(let k=0;k<3;k++)h.add(sph(.28,lp(pink[k]),i*2.3+(r()-.5)*1.6,1.9,(r()-.5)*1.6,6,5))}on(ctx,h,x,z,0,a)}}
window.worldSet=function(kind,ctx){const f=SET[kind];if(!f)return null;const g=new THREE.Group();ctx={...ctx,g,r:rng(hash(kind+(ctx.seed||'')))};try{f(ctx)}catch(e){console.warn('worldSet',kind,e);return null}bake(g);return g}

// ───────────────────────── district gates: one gate per genre over the avenue
// The avenue runs between the two posts at x = ±10.6; the district's lit sign (play.js gateSign) hangs under the top.
function signBoard(tex,y,frameM){const w=20.6,h=w*320/2048,g=G(box(w+.6,h+.6,.5,frameM,0,0,0));for(const s of [1,-1]){const f=mk(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:tex,roughness:.4,emissive:new THREE.Color('#ffffff'),emissiveMap:tex,emissiveIntensity:.22}),0,0,s*.27);if(s<0)f.rotation.y=PI;f.castShadow=false;g.add(f)}g.position.y=y;return g}
function chains(g,y0,y1,xs,m){for(const x of xs)g.add(cyl(.05,.05,y1-y0,m,x,(y0+y1)/2,0,5))}
function gear(R,teeth,th,m){const s=new THREE.Shape();for(let i=0;i<teeth*2;i++){const a0=i/(teeth*2)*PI*2,a1=(i+1)/(teeth*2)*PI*2,r=i%2?R:R*1.18;if(!i)s.moveTo(Math.cos(a0)*r,Math.sin(a0)*r);s.lineTo(Math.cos(a0)*r,Math.sin(a0)*r);s.lineTo(Math.cos(a1)*r,Math.sin(a1)*r)}s.holes.push(new THREE.Path().absarc(0,0,R*.35,0,PI*2,true));return extrude(s,th,m,1)}
const GATE={}
GATE['소설']=(o,r)=>{const g=G(),wood=mat('#ffffff',{map:T.planks('#6e4428'),r:.7}),covers=['#9a3a2e','#2e4a6b','#3d5e45','#7a4a8a','#b5793a','#6b2a2a','#2f5f6a'],page=lp('#f1e6cc')
 for(const sx of [-1,1]){let y=0;for(let k=0;k<8;k++){const h=.9+r()*.5,w=3.4-r()*.6,d=2.6-r()*.4,b=G(rbox(w,h,d,.06,lp(covers[(k+(sx>0?3:0))%covers.length],{r:.6}),0,h/2,0,1),box(w-.25,h-.16,d+.02,page,.14,h/2,0));for(const e of [-1,1])b.add(box(.06,h*.7,.1,lp('#d8b45a',BRASS),-w/2+.25,h/2,e*(d/2+.02)));b.rotation.y=(r()-.5)*.35;b.position.set(sx*10.6,y,0);g.add(b);y+=h}
  const top=y;g.add(at(lantern('#ffcf7a',3),sx*10.6,top,0));g.add(at(ivy(46,2.6,top*.8,r),sx*10.6-sx*.2,0,1.35))}
 // the top beam: a long shelf of book spines, an open book on top
 g.add(box(25.4,1.4,2.2,wood,0,10.4,0,1.2));for(let k=0;k<44;k++){const h=.9+r()*.5,b=box(.46,h,.2,lp(covers[k%covers.length],{r:.6}),-11.6+k*.54,11.1+h/2,.95);g.add(b)}for(const z of [-.95,.95])g.add(box(25.4,.16,.3,wood,0,11.15,z))
 const ob=G(box(1.2,.8,1,wood,0,.4,0));for(const s of [-1,1]){const p=mk(new THREE.CylinderGeometry(2.6,2.6,3.4,24,1,true,0,PI*.5),lp('#fbf4e2',{ds:true}),0,0,0);p.rotation.set(PI/2,0,s>0?-PI*.25:PI*.75);p.position.set(s*.02,2.6,0);ob.add(p)}
 ob.add(box(.2,2.4,3.4,lp('#8a3a2a'),0,1.9,0));ob.position.set(0,12.2,0);g.add(ob)
 chains(g,8.4,9.7,[-7,7],mat('#7a6a5a',IRON));g.add(signBoard(o.sign,7.4,wood));return g}
GATE['과학']=(o,r)=>{const g=G(),white=lp('#eef1f4',{r:.35}),brass=mat('#c9a24a',BRASS),cyanM=mat('#7fe6ff',{e:'#3fd0ff',ei:1.8})
 for(const sx of [-1,1]){const x=sx*10.6;g.add(rbox(2,11,2,.25,white,x,5.5,0),box(2.4,.5,2.4,brass,x,.25,0),box(2.3,.3,2.3,brass,x,11.1,0));for(const y of [2.2,5,7.8])g.add(box(2.1,.18,2.1,brass,x,y,0));for(const z of [1.02,-1.02])g.add(box(.5,7.4,.06,cyanM,x,5.2,z))
  const gr=gear(1.1,10,.3,brass);gr.position.set(x-sx*1.05,8.9,.6);gr.rotation.y=sx*PI/2;g.add(live(gr,(dt)=>{gr.rotation.z+=dt*.6*sx}))
  const hx=G(),A=[],B=[];for(let i=0;i<=30;i++){const t=i/30,a=t*PI*4;A.push(V(Math.cos(a)*.6,t*3.6,Math.sin(a)*.6));B.push(V(Math.cos(a+PI)*.6,t*3.6,Math.sin(a+PI)*.6))}hx.add(tube(A,.12,mat('#1fb8ff',{e:'#12a8ff',ei:2}),.12,40,6),tube(B,.12,mat('#24e0b0',{e:'#10d89a',ei:2}),.12,40,6));for(let i=2;i<30;i+=3){const c=cyl(.05,.05,1.2,mat('#ff5a8a',{e:'#ff3a78',ei:1.6}),0,0,0,6);c.position.copy(A[i]).add(B[i]).multiplyScalar(.5);c.quaternion.setFromUnitVectors(V(0,1,0),B[i].clone().sub(A[i]).normalize());hx.add(c)}hx.position.set(x,11.25,0);g.add(live(hx,(dt)=>{hx.rotation.y+=dt*.5}))}
 g.add(rbox(25.4,1.6,2,.3,white,0,10.6,0),box(25.4,.14,.06,cyanM,0,9.85,1.02),box(25.4,.14,.06,cyanM,0,9.85,-1.02))
 const orr=G(cyl(.9,1.2,.5,brass,0,.25,0,16),cyl(.12,.12,1.6,brass,0,1.2,0,8),sph(.7,mat('#ffcf5a',{e:'#ffb820',ei:1.4}),0,2.2,0,18,12));for(const R of [1.4,2.1,2.8]){const t=torus(R,.05,brass,PI*2,40);t.rotation.x=PI/2;t.position.y=2.2;orr.add(t)}
 const pl=live(G(...[[1.4,0,'#c87a4a',.22],[2.1,2,'#4a8ad0',.3],[2.8,4,'#d8b48a',.36]].map(([R,a,c,s])=>sph(s,lp(c),Math.cos(a)*R,2.2,Math.sin(a)*R,12,8))),(dt)=>{pl.rotation.y+=dt*.4});orr.add(pl);orr.position.y=11.4;g.add(orr)
 chains(g,8.4,9.8,[-7,7],brass);g.add(signBoard(o.sign,7.4,white));return g}
GATE['에세이']=(o,r)=>{const g=G(),wood=mat('#ffffff',{map:T.planks('#8a5a34'),r:.7}),leather=['#7a4a2a','#b5793a','#4f6a5a','#9a3a2e','#c9a46a','#5a4a6a'],strap=lp('#d8c29a')
 for(const sx of [-1,1]){let y=0;for(let k=0;k<7;k++){const h=1.1+r()*.4,w=3.6-k*.12,d=2.2,s=G(rbox(w,h,d,.14,lp(leather[(k+(sx>0?2:0))%6],{r:.55}),0,h/2,0),box(.18,h+.02,d+.04,strap,-w*.25,h/2,0),box(.18,h+.02,d+.04,strap,w*.25,h/2,0),torus(.28,.05,lp('#3a2a1e'),PI,10));s.children[3].position.set(0,h/2,d/2+.05);s.rotation.y=(r()-.5)*.3;s.position.set(sx*10.6,y,0);g.add(s);y+=h}
  g.add(at(G(cyl(.9,.7,1.3,lp('#b5633a'),0,.65,0,12),canopy(1.2,['#4f8f3a','#5fa046'],r,5)),sx*13.6,0,1.2));g.children[g.children.length-1].children[1].position.y=2}
 // a window frame across the top, a coffee cup and a letter resting on it
 g.add(box(25.4,1,2,wood,0,10.2,0,1.2),box(25.4,.5,2,wood,0,4.6,0,1.2));for(const k of [-1,1])g.add(box(.4,5.2,.5,wood,k*11.2,7.4,.9),box(.4,5.2,.5,wood,k*11.2,7.4,-.9))
 const cup=G(lathe([[0,0],[1,0],[1.25,1.6],[1.15,1.65],[.9,.15],[0,.15]],lp('#f4efe4',{r:.4}),20),cyl(1.1,1.1,.05,lp('#5a3420'),0,1.45,0,20),torus(.5,.14,lp('#f4efe4'),PI*1.3,12),cyl(1.6,1.6,.15,lp('#f4efe4'),0,0,0,20));cup.children[2].position.set(1.3,.8,0);cup.children[2].rotation.z=-PI/2-.6;cup.position.set(-4,10.7,0);g.add(cup)
 const steam=live(G(...[0,1,2].map(i=>{const t=tube([[0,0,0],[.3,1,0],[-.2,2,0],[.2,3,0]],.08,mat('#ffffff',{op:.5}),.02,16,5);t.position.x=(i-1)*.5;return t})),(dt,t)=>{steam.children.forEach((s,i)=>{s.position.y=((t*.4+i/3)%1)*.8;s.material.opacity=.5})});steam.position.set(-4,12.4,0);g.add(steam)
 const env=G(box(3.6,2.4,.12,lp('#f4ead2'),0,1.2,0),sph(.32,lp('#b8342a'),0,1.2,.1,10,8));const fl=extrude(shapeOf([[-1.8,0],[1.8,0],[0,-1.15]]),.06,lp('#e8dcc0'),1);fl.position.set(0,2.4,.06);env.add(fl);env.rotation.set(-.2,.3,.08);env.position.set(3.4,10.7,0);g.add(env)
 const bulbs=[];const A=V(-10.6,9.4,1.2),B=V(10.6,9.4,1.2),c=new THREE.QuadraticBezierCurve3(A,V(0,7,1.4),B);g.add(tube(c.getPoints(20),.03,lp('#3a2a1e'),.03,30,4));c.getPoints(18).forEach((p,i)=>{if(i&&i<18)g.add(sph(.16,mat('#fff0c0',{e:'#ffcf70',ei:2.2}),p.x,p.y-.2,p.z,8,6))})
 chains(g,8,9.6,[-6.8,6.8],lp('#3a2a1e'));g.add(signBoard(o.sign,7,wood));return g}
GATE['시']=(o,r)=>{const g=G(),red=lp('#8a2a22',{r:.6}),dark=lp('#3a2620')
 for(const sx of [-1,1])for(const dz of [-1.1,1.1]){g.add(cyl(.42,.48,10.4,red,sx*10.6,5.2,dz,12),cyl(.7,.75,.6,lp('#8a857c'),sx*10.6,.3,dz,12))}
 for(const dz of [-1.1,1.1])g.add(box(23,.7,.5,red,0,9.6,dz),box(23,.4,.4,red,0,4.9,dz));for(const sx of [-1,1])g.add(box(.5,.5,2.6,red,sx*10.6,9.6,0))
 // bracket band of green and red under the eaves, then the tiled roof
 for(let k=0;k<22;k++)g.add(box(.5,.5,2.8,lp(k%2?'#3f7a5a':'#c8a24a'),-10.5+k,10.2,0))
 const rf=hanokRoof(23,3.4,3,1.6,1.2,mat('#ffffff',{map:T.giwa(),r:.6}));rf.position.y=10.4;g.add(rf)
 const moonS=new THREE.Shape().absarc(0,0,1.6,0,PI*2,false);moonS.holes.push(new THREE.Path().absarc(.7,.35,1.35,0,PI*2,true));const moon=extrude(moonS,.3,mat('#fff2c0',{e:'#ffe08a',ei:1.4}),1);moon.position.set(0,15.6,-.15);g.add(moon)
 for(const [x,y,s] of [[2.4,15.8,.5],[-2.6,14.8,.4],[3.2,14.4,.3]]){const st=extrude(starShape(s),.15,mat('#fff2c0',{e:'#ffe08a',ei:1.6}),1);st.position.set(x,y,0);g.add(st)}
 const paper=mat('#fff0d6',{e:'#ffb86a',ei:ctxNightGlow()});for(const [x,z] of [[-12.3,1.6],[12.3,1.6],[-12.3,-1.6],[12.3,-1.6]]){const L=G(cyl(.03,.03,1.2,dark,0,-.6,0,4),cyl(.55,.55,1.4,paper,0,-1.9,0,12),cyl(.6,.6,.12,red,0,-1.15,0,12),cyl(.6,.6,.12,red,0,-2.65,0,12),cyl(.04,.04,.6,red,0,-3,0,4));L.position.set(x,10.4,z);const ph=r()*6;g.add(live(L,(dt,t)=>{L.rotation.z=Math.sin(t*1.3+ph)*.06}))}
 for(const sx of [-1,1]){const t=G(tube([[0,0,0],[sx*.6,2.4,0],[sx*.2,4.2,.3],[sx*1.2,5.6,0]],.35,lp('#4a3228'),.12,14,6));for(let k=0;k<26;k++)t.add(sph(.26,lp(k%3?'#f6d6e0':'#ffffff'),sx*(r()*2.6-.6),3.4+r()*3,(r()-.5)*2.2,6,5));t.position.set(sx*14,0,1.5);g.add(t)}
 g.add(signBoard(o.sign,7.6,dark));return g}
function ctxNightGlow(){return 1.3}
window.genreGate=function(genre,o){const f=GATE[genre];if(!f)return null;try{const g=f(o,rng(hash('gate'+genre)));bake(g);g.userData.gate=genre;return g}catch(e){console.warn('gate',genre,e);return null}}

// ───────────────────────── sentence scenes: a hand-modelled tableau for what a sentence says
// Matched by the words of the sentence; it stands at the heart of its world, 30 m ahead of where you arrive, in
// place of the generic still-life. Scale is the 4.6 m avatar's, so the hero object reads from the spawn point.
const dotTex=()=>tex('glowdot',64,64,(x,w,h)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h)})
function dots(n,sx,sy,sz,col,size,r,move){const geo=new THREE.BufferGeometry(),p=new Float32Array(n*3),base=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=base[i*3]=(r()-.5)*sx;p[i*3+1]=base[i*3+1]=r()*sy;p[i*3+2]=base[i*3+2]=(r()-.5)*sz}geo.setAttribute('position',new THREE.BufferAttribute(p,3))
 const pts=new THREE.Points(geo,new THREE.PointsMaterial({color:lin(col),size,map:dotTex(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));pts.frustumCulled=false;pts.userData.live=1
 if(move)pts.userData.anim=(dt,t)=>{move(p,base,t,sy);geo.attributes.position.needsUpdate=true};return pts}
const rise=(p,b,t,h)=>{for(let i=0;i<p.length;i+=3){p[i+1]=(b[i+1]+t*.6)%h;p[i]=b[i]+Math.sin(t*.7+i)*.4}}
const fallDown=(p,b,t,h)=>{for(let i=0;i<p.length;i+=3){p[i+1]=h-((h-b[i+1])+t*3)%h}}
const hover=(p,b,t)=>{for(let i=0;i<p.length;i+=3){p[i+1]=b[i+1]+Math.sin(t*.8+i)*.5}}
function fox(){const o=lp('#e0783a'),w=lp('#f6efe4'),k=lp('#2a2420'),g=G()
 const body=sph(1,o,0,1.3,0,10,8);body.scale.set(.9,1.1,1.3);body.rotation.x=-.5;const chest=sph(.7,w,0,1.5,.7,8,6);chest.scale.set(.8,1,.6)
 const head=G(sph(.75,o,0,0,0,10,8),mk(new THREE.ConeGeometry(.42,1,6),o,0,-.1,.75),sph(.12,k,0,-.12,1.25,6,5));head.children[1].rotation.x=PI/2;for(const s of [-1,1]){const e=mk(new THREE.ConeGeometry(.3,.8,4),o,s*.42,.75,0);e.rotation.z=-s*.25;head.add(e,sph(.09,k,s*.28,.15,.62,6,5))}head.position.set(0,2.75,.45)
 const tail=mk(new THREE.ConeGeometry(.55,2.4,7),o,0,0,0);tail.rotation.x=PI/2+.9;tail.position.set(.6,.7,-1.3);const tip=mk(new THREE.ConeGeometry(.3,.8,7),w,.6,.15,-2.35);tip.rotation.x=PI/2+.9
 g.add(body,chest,head,tail,tip);for(const s of [-1,1])g.add(cyl(.16,.14,1,o,s*.4,.5,.6,6),sph(.18,k,s*.4,.05,.72,6,4));return g}
const SCENES=[
 [/보이지 않|눈에 보이지|invisible/i,ctx=>{const {g,r}=ctx
  g.add(mk(new THREE.CylinderGeometry(5.5,7,1.2,16),lp('#6a9a4a'),0,.2,0))
  const rose=G(cyl(1.2,1.4,.4,lp('#2d3036',{m:.3,r:.4}),0,1,0,24),tube([[0,1.2,0],[.08,2.4,0],[-.05,3.4,0]],.07,lp('#3f7a32')),cyl(1.1,1.1,2.6,glass(),0,2.5,0,24,true),mk(new THREE.SphereGeometry(1.1,24,12,0,PI*2,0,PI/2),glass(),0,3.8,0))
  for(let i=0;i<7;i++){const pt=sph(.35,lp(i%2?'#c8202e':'#a8182a'),Math.cos(i)*.2,3.55+(i%3)*.12,Math.sin(i)*.2,7,6);pt.scale.set(1,.7,1);rose.add(pt)}for(const s of [-1,1]){const lf=sph(.22,lp('#4f8f3a'),s*.25,2.4,0,6,5);lf.scale.set(1.8,.4,.8);rose.add(lf)}
  rose.add(dots(40,3,5,3,'#ffd0e0',.35,r,hover));g.add(at(rose,1.5,0,0))
  g.add(at(fox(),-2.6,.6,1.2,.6))
  const pl=G(sph(2.2,lp('#d8b48a'),0,0,0,12,8),torus(3.2,.12,lp('#f0d8a0'),PI*2,30));pl.children[1].rotation.x=1.2;pl.position.set(-6,16,-10);g.add(live(pl,(dt,t)=>{pl.position.y=16+Math.sin(t*.5)*.6;pl.rotation.y+=dt*.1}))
  g.add(dots(160,30,12,20,'#ff9ab8',.5,r,hover))
  for(let k=0;k<12;k++){const a=k/12*PI*2+r()*.3,d=4.6+r()*1.6;ctx.P(['celandine_01','dandelion_01','fern_02'][k%3],Math.cos(a)*d,Math.sin(a)*d,{h:k%3===2?1.1:.8,y:.7,ry:r()*6})}
  ctx.light(0xffd8e8,4)}],
 [/우물/,ctx=>{const {g,r}=ctx
  for(const [x,z,s] of [[-8,-4,6],[8,-6,7],[0,-12,9]]){const d=mk(jag(new THREE.SphereGeometry(s,10,6,0,PI*2,0,PI/2),.6,r),lp('#e0b878'),x,-.5,z);d.scale.y=.35;g.add(d)}
  const ring=G();for(let i=0;i<14;i++){const a=i/14*PI*2,st=rock(.75,i%2?'#a89a86':'#bcae96',r,.9);st.position.set(Math.cos(a)*2.2,.7,Math.sin(a)*2.2);ring.add(st);const st2=rock(.7,'#9a8c78',r,.8);st2.position.set(Math.cos(a+.22)*2.2,1.6,Math.sin(a+.22)*2.2);ring.add(st2)}
  const water=mk(new THREE.CircleGeometry(1.8,24),mat('#4a7ac8',{e:'#3a6ad0',ei:1.1,r:.1}),0,1.7,0);water.rotation.x=-PI/2;ring.add(water,dots(30,2.6,.1,2.6,'#fff2b0',.4,r,hover));ring.children[ring.children.length-1].position.y=1.8
  const wood=mat('#ffffff',{map:T.planks('#7a5030')});for(const s of [-1,1])ring.add(box(.35,5,.35,wood,s*2.4,3,0));ring.add(box(5.4,.35,.35,wood,0,5.4,0),cyl(.35,.35,1.1,wood,0,5.4,0,10));ring.children[ring.children.length-1].rotation.z=PI/2
  ring.add(cyl(.04,.04,2.2,lp('#c8a46a'),0,4.2,0,4),cyl(.45,.38,.7,wood,0,2.9,0,10));const scarf=G(box(.3,2.2,.05,lp('#e8c040'),0,0,0),box(.3,1.6,.05,lp('#d86a3a'),.3,.2,.04));scarf.position.set(-1.8,4.4,.2);scarf.rotation.z=.25;ring.add(live(scarf,(dt,t)=>{scarf.rotation.z=.25+Math.sin(t*1.6)*.15}))
  g.add(ring);ctx.P('quiver_tree_01',-7,-3,{h:8,ry:.4});ctx.P('namaqualand_boulder_02',6,-4,{w:4,ry:1});ctx.P('namaqualand_boulder_02',-4,4,{w:2.4,ry:2.6});ctx.P('wooden_bucket_01',2.8,1.6,{h:1,ry:.5})
  ctx.light(0xbfd4ff,3)}],
 [/별의 물질|별의 먼지|별가루|stardust/i,ctx=>{const {g,r}=ctx,gold=mat('#ffd890',{e:'#ffb850',ei:1.8})
  const tr=G();const br=(p,d,a,L,rad)=>{const q=p.clone().add(d.clone().multiplyScalar(L));tr.add(tube([p,p.clone().lerp(q,.5).add(V((r()-.5)*.4,0,(r()-.5)*.4)),q],rad,gold,rad*.6,10,6));if(a<3)for(let k=0;k<2;k++){const nd=d.clone().applyAxisAngle(V(0,1,0),k*PI+r()).applyAxisAngle(V(1,0,0),(r()-.5)*.9).applyAxisAngle(V(0,0,1),(k?1:-1)*(.4+r()*.3)).normalize();br(q,nd,a+1,L*.7,rad*.6)}}
  br(V(0,0,0),V(0,1,0),0,6,.6);tr.add(dots(700,14,8,14,'#ffe8b0',.8,r,hover));tr.children[tr.children.length-1].position.y=8;g.add(tr)
  g.add(dots(600,10,40,10,'#d8c0ff',.45,r,fallDown))
  const cm=[mat('#a8e8ff',{e:'#5ad0ff',ei:1.8,flat:true,r:.2}),mat('#e0c0ff',{e:'#b07aff',ei:1.8,flat:true,r:.2}),mat('#fff0b0',{e:'#ffd060',ei:1.8,flat:true,r:.2})]
  for(let k=0;k<14;k++){const a=k/14*PI*2,d=5+r()*5,st=extrude(starShape(.6+r()*.7),.3,cm[k%3],1);st.position.set(Math.cos(a)*d,.8+r()*2.5,Math.sin(a)*d);st.rotation.y=r()*3;const ph=r()*6,y0=st.position.y;g.add(live(st,(dt,t)=>{st.rotation.y+=dt*.6;st.position.y=y0+Math.sin(t+ph)*.3}))}
  for(let k=0;k<6;k++){const a=k/6*PI*2+.4,d=7+r()*3;ctx.P(k%2?'moon_rock_01':'moon_rock_03',Math.cos(a)*d,Math.sin(a)*d,{w:1.6+r()*1.6,ry:r()*6})}
  ctx.light(0xffe0a0,4)}],
 [/찻잔|편지|탁자|창가/,ctx=>{const {g,r}=ctx,wood=mat('#ffffff',{map:T.planks('#7a4a2c'),r:.7}),wallM=mat('#ffffff',{map:T.stucco('#b89a7a'),r:.95})
  // a wall with a tall window stands in the open, curtains drifting, a table under it
  g.add(box(14,10,.6,wallM,0,5,-2),box(16,.4,1.4,wood,0,0,-1.6));const win=G(mk(new THREE.PlaneGeometry(5,6.4),mat('#7aa8c8',{e:'#ffd8a0',ei:.35,r:.1}),0,0,0));for(const [w,h,x,y] of [[5.6,.35,0,3.35],[5.6,.5,0,-3.4],[.35,6.4,-2.7,0],[.35,6.4,2.7,0],[5,.18,0,0],[.18,6.4,0,0]])win.add(box(w,h,.4,lp('#f4efe4'),x,y,.15));win.position.set(0,5.6,-1.65);g.add(win)
  for(const s of [-1,1]){const c=mk(new THREE.PlaneGeometry(1.6,7.4,6,10),lp('#c8705a',{ds:true,op:.9}),s*3.4,5.4,-1.3),q=c.geometry.attributes.position,b0=q.array.slice();c.castShadow=false;g.add(live(c,(dt,t)=>{for(let i=0;i<q.count;i++){const y=b0[i*3+1];q.setZ(i,Math.sin(t*1.3+y*.8+b0[i*3]*2)*.15*(3.7-y)/7)}q.needsUpdate=true}))}
  const tb=G(cyl(1.9,1.9,.16,wood,0,2.4,0,24),cyl(.18,.25,2.3,wood,0,1.2,0,10),cyl(1,1.1,.15,wood,0,.07,0,16));
  tb.add(lathe([[0,0],[.42,0],[.55,.6],[.5,.62],[.38,.08],[0,.08]],lp('#f4efe4',{r:.35}),18).translateY(2.5).translateX(-.6),cyl(.48,.48,.03,lp('#8a6a44'),-.6,3.02,0,16),cyl(.8,.8,.06,lp('#f4efe4'),-.6,2.5,0,18),torus(.18,.05,lp('#f4efe4'),PI*1.3,10).translateX(-.02).translateY(2.85))
  const env=G(box(1.6,.05,1.1,lp('#f4ead2'),0,0,0),sph(.14,lp('#b8342a'),0,.05,.1,8,6),box(.3,.02,.36,lp('#5a7ab8'),.55,.03,-.3));env.position.set(.8,2.52,.2);env.rotation.y=.4;tb.add(env);tb.position.set(0,0,1.2);g.add(tb)
  ctx.P('WoodenChair_01',2.8,2.6,{h:3.4,ry:-2.4});ctx.P('tea_set_01',.4,.8,{w:1.4,y:2.49,ry:.3});ctx.P('potted_plant_04',-5,-.6,{h:2.2})
  g.add(dots(80,6,7,4,'#fff0c8',.2,r,hover));ctx.light(0xffe0b0,3.2)}],
 [/비 내리|빗속|골목|rain/i,ctx=>{const {g,r}=ctx;g.userData.foot=[-8.5,8.5,-15.5,19];const brick=mat('#ffffff',{map:T.stone('#7a6458',8),r:.9}),win=mat('#ffd890',{e:'#ffb850',ei:1.8})
  for(const s of [-1,1])for(let k=0;k<3;k++){const h=10+r()*6,b=G(box(5,h,5,brick,0,h/2,0,2));for(let y=2;y<h-1;y+=2.6)for(const z of [-1.2,1.2])if(r()<.7)b.add(box(.1,1.4,1,win,-s*2.52,y,z));const nc=['#ff4a9a','#3fd8ff','#ffd04a'][k];const sign=box(.15,1.2,2.6,mat(nc,{e:nc,ei:2.4}),-s*2.7,3.6,0);b.add(sign);b.position.set(s*5.5,0,-k*6);b.rotation.y=(r()-.5)*.1;g.add(b)}
  const A=V(-3,7.5,-2),B=V(3,7.5,-8);g.add(tube(new THREE.QuadraticBezierCurve3(A,V(0,6.4,-5),B).getPoints(12),.03,lp('#2a2420'),.03,16,4));new THREE.QuadraticBezierCurve3(A,V(0,6.4,-5),B).getPoints(8).forEach((p,i)=>{if(i&&i<8)g.add(G(sph(.35,mat(i%2?'#ff8a5a':'#ffd070',{e:i%2?'#ff6a3a':'#ffb840',ei:1.8}),p.x,p.y-.4,p.z,8,6)))})
  const umb=G(mk(new THREE.ConeGeometry(1.6,.8,8,1,true),lp('#3a5aa8',{ds:true}),0,2.6,0),cyl(.04,.04,2.8,lp('#2a2420'),0,1.3,0,5),torus(.2,.04,lp('#2a2420'),PI,8));umb.rotation.z=.35;umb.position.set(2.6,0,1);g.add(umb)
  for(let k=0;k<6;k++){const p=mk(new THREE.CircleGeometry(.8+r()*1.2,16),mat('#6a7a9a',{r:.02,m:.6}),(r()-.5)*5,.03,2-r()*12);p.rotation.x=-PI/2;p.scale.x=1.6;g.add(p)}
  g.add(dots(900,16,22,22,'#bcd4ff',.18,r,fallDown));g.children[g.children.length-1].position.z=-4
  g.add(dots(40,1.5,4,1.5,'#ffffff',.6,r,rise));g.children[g.children.length-1].position.set(-1.5,0,-6)
  ctx.P('street_lamp_02',-2.6,-1,{h:6.5,ry:PI/2,glow:0xffc070,gi:.5});ctx.P('street_lamp_02',2.6,-9,{h:6.5,ry:-PI/2,glow:0xffc070,gi:.5});ctx.P('metal_trash_can',-2.6,2.4,{h:1.5});ctx.P('fire_hydrant',2.4,-3,{h:1});ctx.P('barrel_stove',-2.4,-6,{h:1.4,glow:0xff7a2a,gi:.4});ctx.P('wooden_crate_01',2.5,-12,{w:1.2,ry:.3});ctx.P('wooden_crate_01',2.2,-12.4,{w:1,y:1.1,ry:1});ctx.P('utility_box_01',-2.9,-10,{h:1.8,ry:PI/2});ctx.P('water_manhole_cover',0,-4,{w:1.3,y:.02})
  ctx.light(0xffc080,3)}],
 [/낯선|일상|여행/,ctx=>{const {g,r}=ctx,wood=mat('#ffffff',{map:T.planks('#8a5a34'),r:.7})
  g.add(mk(new THREE.CylinderGeometry(7,10,1.6,18),lp('#7aa85a'),0,0,0))
  const bench=G(box(5,.2,1.4,wood,0,1.5,0),box(5,1.2,.16,wood,0,2.3,-.65));for(const x of [-2.2,2.2])bench.add(box(.2,1.5,1.3,lp('#3a2a1e'),x,.75,0));bench.add(rbox(1.6,1.1,.6,.1,lp('#b5793a'),-1.3,2.15,.1),torus(.22,.05,lp('#3a2a1e'),PI,8).translateX(-1.3).translateY(2.72));const nb=G(box(.9,.05,1.2,lp('#f4efe4'),-.47,0,0),box(.9,.05,1.2,lp('#f4efe4'),.47,0,0));nb.children[0].rotation.z=.12;nb.children[1].rotation.z=-.12;nb.position.set(1.2,1.66,.1);bench.add(nb);ctx.P('painted_wooden_bench',-1.6,2,{w:5,y:.8}).then(b=>{if(b)ctx.P('binder_notebook',-.6,2.1,{w:.9,y:.8+b.userData.size.y*.5,ry:.4})});ctx.P('vintage_suitcase',-5,2.4,{h:1.3,y:.8,ry:.3})
  const ct=G(cyl(1,1,.1,lp('#f4efe4'),0,2.4,0,18),cyl(.08,.08,2.3,lp('#2a2c30'),0,1.2,0,6),lathe([[0,0],[.28,0],[.34,.4],[0,.4]],lp('#f4efe4'),12).translateY(2.45));ct.position.set(3.4,.8,2.2);g.add(ct)
  // the unfamiliar town below the hill
  const cols=['#e8b4a0','#f0d890','#a8c8e0','#f4efe4','#d89a7a'];for(let k=0;k<26;k++){const x=(r()-.5)*44,z=-14-r()*22,h=2+r()*3,hs=G(box(3,h,3,lp(cols[k%5]),0,h/2,0),at(roof(3.4,3.4,1.5,.2,.3,lp(k%3?'#b8503a':'#3a6aa8')),0,h,0));for(const y of [.8,1.8])if(y<h-.4)hs.add(box(.6,.6,.05,mat('#ffd890',{e:'#ffb850',ei:ctx.night?1.6:.3}),0,y,1.52));hs.position.set(x,-4+(-14-z)*.05,z);hs.rotation.y=(r()-.5)*.4;g.add(hs)}
  ctx.light(0xffd0a0,3)}],
 [/하늘을 우러러|부끄럼|우러러/,ctx=>{const {g,r}=ctx
  g.add(mk(new THREE.CylinderGeometry(4,11,3,20),lp('#4a6a4a'),0,1,0))
  const pn=G(tube([[0,2.4,0],[.6,5,.2],[-.4,8,0],[.8,10.5,.2]],.6,lp('#5a3a2a'),.3,16,7));for(const [x,y,z,s] of [[.8,11,0,3.4],[-1.4,9.2,.6,2.6],[2,8.6,-.6,2.4],[0,12.4,0,2]]){const d=mk(jag(new THREE.SphereGeometry(1,8,5),.15,r),lp('#2f5a36'),x,y,z);d.scale.set(s,.55,s*.8);pn.add(d)}g.add(pn)
  const sp=G(cyl(.15,.15,3.4,lp('#7a5030'),0,1.7,0,6),box(1.8,.6,.12,lp('#9a6a44'),.6,3,.1));sp.position.set(3.4,2.4,2);sp.rotation.y=-.4;g.add(sp)
  const mS=new THREE.Shape().absarc(0,0,3,0,PI*2,false);mS.holes.push(new THREE.Path().absarc(1.3,.6,2.6,0,PI*2,true));const moon=extrude(mS,.4,mat('#fff6d8',{e:'#ffeab0',ei:1.6}),1);moon.position.set(-14,28,-30);moon.traverse(o=>{if(o.material){o.material=o.material.clone();o.material.fog=false}});g.add(moon)
  g.add(dots(700,120,40,40,'#ffffff',.7,r,hover));g.children[g.children.length-1].position.set(0,16,-30)
  ctx.P('rock_moss_set_01',-2.6,1.6,{w:3,y:2.3,ry:1});ctx.P('rock_moss_set_01',2.2,-2,{w:2.4,y:2.3,ry:3});for(let k=0;k<4;k++)ctx.P('stone_01',(r()-.5)*14,4+r()*4,{w:1+r(),y:.3,ry:r()*6})
  ctx.light(0xc8d8ff,2.4)}],
 [/별이 바람|바람에 스치|바람/,ctx=>{const {g,r}=ctx
  for(let c=0;c<10;c++){const R=reeds(60,3.5,r,'#c8c4a8'),grp=G(R),ph=r()*6;grp.position.set((r()-.5)*26,0,(r()-.5)*14);grp.scale.setScalar(1.4);g.add(live(grp,(dt,t)=>{grp.rotation.z=Math.sin(t*1.4+ph)*.08;grp.rotation.x=Math.sin(t*1.1+ph)*.04}))}
  const hn=G(box(6,.6,4.4,lp('#8a857c'),0,.3,0),box(5.4,3,3.8,mat('#ffffff',{map:T.stucco('#efe4cc')}),0,2.1,0),box(2,1.6,.1,mat('#ffe6a8',{e:'#ffc870',ei:2}),0,2.2,1.92));for(const x of [-2.6,2.6])hn.add(box(.3,3.2,.3,lp('#5a3420'),x,2.2,1.9));const rf=hanokRoof(6.4,4.6,2,1.2,.6,mat('#ffffff',{map:T.giwa(),r:.6}));rf.position.y=3.5;hn.add(rf);hn.position.set(9,0,-14);hn.rotation.y=-.5;g.add(hn)
  for(let k=0;k<5;k++){const y=4+r()*8,pts=[];for(let i=0;i<8;i++)pts.push([-14+i*4,y+Math.sin(i*.9+k)*1.2,-4-k*3]);const w=tube(pts,.06,mat('#e8f0ff',{op:.35}),.02,40,4);w.castShadow=false;const ph=r()*20;g.add(live(w,(dt,t)=>{w.position.x=((t*3+ph)%40)-20}))}
  g.add(dots(260,60,24,30,'#ffffff',.6,r,(p,b,t)=>{for(let i=0;i<p.length;i+=3){p[i]=((b[i]+t*1.5+30)%60)-30}}));g.children[g.children.length-1].position.y=12
  for(let k=0;k<10;k++)ctx.P(k%3?'grass_medium_01':'flower_heliophila',(r()-.5)*24,(r()-.5)*12,{w:2.4+r()*1.4,ry:r()*6});ctx.P('wooden_lantern_01',6.4,-11,{h:1.4,glow:0xffc070,gi:1})
  ctx.light(0xffe0a8,2.4)}],
 [/알에서|알은 세계|알을 깨/,ctx=>{const {g,r}=ctx
  const pts=[];for(let i=0;i<=24;i++){const a=i/24*PI;pts.push(new THREE.Vector2(Math.sin(a)*3.4*(1-.15*i/24),-Math.cos(a)*4.4+4.4))}const eg=new THREE.LatheGeometry(pts,40),ep=eg.attributes.position;for(let i=0;i<ep.count;i++)if(ep.getY(i)>6.2){const a=Math.atan2(ep.getZ(i),ep.getX(i));ep.setY(i,6.2+Math.abs(((a*8/PI)%2+2)%2-1)*1.1)}eg.computeVertexNormals()
  const shell=mk(eg,mat('#efe4cc',{r:.45,ds:true}),0,0,0);g.add(shell,sph(3,mat('#fff2c0',{e:'#ffd070',ei:1.4}),0,4,0,18,12))
  for(let k=0;k<12;k++){const a=k/12*PI*2;g.add(mk(new THREE.BoxGeometry(.06,4.4,.06),mat('#fff0b0',{e:'#ffd060',ei:2.4}),Math.cos(a)*3.1,3.6+r(),Math.sin(a)*3.1))}
  for(let k=0;k<7;k++){const s=mk(new THREE.SphereGeometry(1.2,8,6,0,1.4,0,1.2),lp('#efe6d4',{ds:true}),(r()-.5)*12,.4,2+r()*5);s.rotation.set(r()*3,r()*3,r()*3);g.add(s)}
  const bird=G(),bm=lp('#f4f6fa'),bw=lp('#ffffff',{e:'#fff0c0',ei:.5});const bb=sph(.8,bm,0,0,0,10,8);bm.color&&0;bb.scale.set(.8,.8,1.6);bird.add(bb,sph(.5,bm,0,.4,1.2,8,6),mk(new THREE.ConeGeometry(.18,.6,5),lp('#e8b040'),0,.35,1.8));bird.children[2].rotation.x=PI/2
  const wings=[-1,1].map(s=>{const w=G(mk(new THREE.BoxGeometry(3.2,.1,1.4),bw,s*1.6,0,0));bird.add(w);return w});bird.position.set(0,9.6,.4);bird.rotation.x=-.6;bird.scale.setScalar(1.8)
  g.add(live(bird,(dt,t)=>{wings[0].rotation.z=-Math.sin(t*5)*.6;wings[1].rotation.z=Math.sin(t*5)*.6;bird.position.y=9.6+Math.sin(t*1.2)*.4}))
  g.add(dots(220,8,14,8,'#ffe8a0',.5,r,rise));const L=new THREE.PointLight(0xffd070,3,28,1.4);L.position.set(0,5.5,0);g.add(L);ctx.P('rock_face_01',-8,-7,{w:9,ry:.5});ctx.P('rock_face_01',9,-6,{w:7,ry:-.8});ctx.light(0xffe0a0,2)}],
 [/유전자|생존 기계|로봇|분자/,ctx=>{const {g,r}=ctx
  const helix=(h,c1,c2)=>{const hx=G(),A=[],B=[];for(let i=0;i<=40;i++){const t=i/40,a=t*PI*2*h/4;A.push(V(Math.cos(a)*1.1,t*h,Math.sin(a)*1.1));B.push(V(Math.cos(a+PI)*1.1,t*h,Math.sin(a+PI)*1.1))}hx.add(tube(A,.2,mat(c1,{e:c1,ei:1.8}),.2,60,6),tube(B,.2,mat(c2,{e:c2,ei:1.8}),.2,60,6));for(let i=1;i<40;i+=2){const c=cyl(.08,.08,2.2,mat('#ffd04a',{e:'#ffb820',ei:1.4}),0,0,0,6);c.position.copy(A[i]).add(B[i]).multiplyScalar(.5);c.quaternion.setFromUnitVectors(V(0,1,0),B[i].clone().sub(A[i]).normalize());hx.add(c)}return hx}
  for(const [x,z,h,c1,c2] of [[-7,-4,14,'#2fd8ff','#ff4ab8'],[7,-6,11,'#ff4ab8','#2fd8ff'],[-3,-12,16,'#2fd8ff','#a06aff'],[9,-14,9,'#a06aff','#2fd8ff']]){const hx=helix(h,c1,c2),sp=.2+r()*.3;hx.position.set(x,0,z);g.add(live(hx,(dt)=>{hx.rotation.y+=dt*sp}))}
  const ground=mk(new THREE.CircleGeometry(12,32),mat('#1a2a3a',{r:.4,m:.3}),0,.04,-4);ground.rotation.x=-PI/2;g.add(ground);for(let k=0;k<10;k++){const ln=box(r()*8+2,.03,.12,mat('#3fd8ff',{e:'#2fb8ff',ei:1.4}),(r()-.5)*16,.08,-4+(r()-.5)*16);ln.rotation.y=(r()*4|0)*PI/2;g.add(ln)}
  const robot=()=>{const b=G(rbox(1.4,1.2,1,.15,lp('#e8ecf0',{r:.35}),0,1.2,0),rbox(1,.8,.8,.15,lp('#e8ecf0',{r:.35}),0,2.3,0),box(.7,.35,.05,mat('#3fd8ff',{e:'#2fb8ff',ei:2}),0,2.35,.42),cyl(.04,.04,.5,lp('#9aa1a8'),0,2.9,0,4),sph(.1,mat('#ff5a8a',{e:'#ff3a78',ei:2}),0,3.2,0,6,5));for(const s of [-1,1])b.add(cyl(.3,.3,.2,lp('#2a2c30'),s*.6,.35,0,10));b.children[5].rotation.z=b.children[6].rotation.z=PI/2
   const cap=G(cyl(.35,.35,.9,glass('#eaf6ff',.4),0,0,0,10,true),cyl(.25,.25,.7,mat('#ff5ab0',{e:'#ff3a98',ei:2}),0,0,0,8));cap.position.set(0,1.9,.75);cap.rotation.x=PI/2;b.add(cap);return b}
  const ro=[];for(let k=0;k<6;k++){const b=robot();ro.push(b);g.add(b)};const lane=new THREE.CatmullRomCurve3([V(-10,0,4),V(-4,0,1),V(4,0,2),V(10,0,-2),V(6,0,-9),V(-6,0,-8),V(-12,0,-2)],true)
  g.add(live(G(),(dt,t)=>{ro.forEach((b,k)=>{const u=((t*.025)+k/6)%1,p=lane.getPointAt(u),q=lane.getPointAt((u+.01)%1);b.position.set(p.x,Math.abs(Math.sin(t*6+k))*.12,p.z);b.rotation.y=Math.atan2(q.x-p.x,q.z-p.z)})}))
  g.add(dots(160,24,14,20,'#bfe8ff',.4,r,hover));g.add(rbox(2,1.6,2,.15,lp('#e8ecf0',{r:.35}),0,.8,-3));ctx.P('vintage_microscope',0,-3,{h:1.8,y:1.6,ry:.4});ctx.P('chemistry_set',3,-2,{w:2.2,ry:-.6})
  ctx.light(0xbfe8ff,3)}]
]
window.sentenceScene=function(text,ctx){const hit=SCENES.find(([re])=>re.test(text||''));if(!hit)return null
 const g=new THREE.Group(),X=0,Z=-8,base=ctx.Y(X,Z);g.position.set(X,base,Z);g.scale.setScalar(1.6)
 const c={...ctx,g,r:rng(hash('scene'+text)),P:(n,x,z,o={})=>window.__dream?.put(g,'ph/'+n,x,z,o).then(h=>{if(h)h.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true});return h}).catch(()=>null),light:(col,int)=>{const l=new THREE.SpotLight(col,ctx.night?int:int*.5,46,.7,.6,1.2);l.position.set(0,22,14);l.target=g;g.add(l)}}
 try{hit[1](c)}catch(e){console.warn('scene',e);return null}
 const keep=[];g.children.forEach(o=>{if(o.userData.live||o.isLight||o.isPoints)keep.push(o)});bake(g);return g}

const BUILD={rose:prince,marlin:oldman,egg:demian,wind:seosi,cosmos,dna:gene,balloon:travel}
const NAME={rose:'어린 왕자의 별',marlin:'노인의 바다 오두막',egg:'알을 깨는 예배당',wind:'별을 헤는 서재',cosmos:'코스모스 천문대',dna:'유전자 연구실',balloon:'여행자의 정거장'}
window.bookLandmark=function(sig){const f=BUILD[sig];if(!f)return null
 let g;try{g=bake(f())}catch(e){console.warn('landmark',sig,e);return null}
 const b=new THREE.Box3().setFromObject(g),c=b.getCenter(new THREE.Vector3());g.children.forEach(ch=>{ch.position.x-=c.x;ch.position.z-=c.z})
 g.updateMatrixWorld(true);const b2=new THREE.Box3().setFromObject(g)
 g.userData.size=b2.getSize(new THREE.Vector3());g.userData.concept=sig;g.userData.name=NAME[sig];return g}
window.bookLandmarkName=sig=>NAME[sig]
})();
