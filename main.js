import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {BookOpen,Camera,CircleHelp,Plus,Minus,Library,NotebookPen,House,X,Quote,createElement} from 'lucide'
import {BrowserMultiFormatReader} from '@zxing/library'
const $=id=>document.getElementById(id), icons={BookOpen,Camera,CircleHelp,Plus,Minus,Library,NotebookPen,House,X}
document.querySelectorAll('[data-i]').forEach(e=>e.prepend(createElement(icons[e.dataset.i])))
let books=JSON.parse(localStorage.grove||'null')||[
['어린 왕자','앙투안 드 생텍쥐페리','소설','#ed7655',100,['가장 중요한 건 눈에 보이지 않아.']],
['코스모스','칼 세이건','과학','#608ed4',74,['우리는 별의 물질로 만들어졌다.']],
['여행의 이유','김영하','에세이','#38a68c',53,['낯선 곳에서 나의 일상을 돌아본다.']],
['서시','윤동주','시','#e885a2',100,['죽는 날까지 하늘을 우러러 한 점 부끄럼이 없기를.']]
].map(([t,a,g,c,p,q])=>({t,a,g,c,p,q,demo:true}))
let scene=new T.Scene,cam=new T.OrthographicCamera(-10,10,7,-7,.1,160),r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
document.body.append(r.domElement);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
scene.background=new T.Color('#98d47b')
let sun=new T.DirectionalLight(0xffefcf,2.05);sun.position.set(-10,20,9);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-20,right:20,top:20,bottom:-20});sun.shadow.normalBias=.035
scene.add(sun,new T.HemisphereLight(0xfffaff,0xffe3ed,1.65))
let group,parts=[],cache={},mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.88}),cream='#fff1cf',wood='#935332',dark='#493337',glass='#417188',green='#64b842',gold='#ffbc35'
function begin(x=0,y=0,z=0){group=new T.Group;group.position.set(x,y,z);scene.add(group);return group}
function end(){if(!parts.length)return group;let m=new T.Mesh(mergeGeometries(parts),mat);m.castShadow=m.receiveShadow=true;group.add(m);parts=[];return group}
function shape(base,x,y,z,w,h,d,c,ax=0,ay=0,az=0){let g=base.clone();g.scale(w,h,d);g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(ax,ay,az)));g.translate(x,y,z);let col=new T.Color(c),arr=new Float32Array(g.attributes.position.count*3);for(let i=0;i<arr.length;i+=3)col.toArray(arr,i);g.setAttribute('color',new T.BufferAttribute(arr,3));parts.push(g)}
const cube=new T.BoxGeometry().toNonIndexed(),round=new RoundedBoxGeometry(1,1,1,1,.09),sphere=new T.SphereGeometry(.5,10,8).toNonIndexed(),cylinder=new T.CylinderGeometry(.5,.5,1,24).toNonIndexed()
const box=(...a)=>shape(cube,...a),soft=(...a)=>shape(round,...a),ball=(...a)=>shape(sphere,...a),disc=(...a)=>shape(cylinder,...a)
function bunny(){
begin();ball(0,.53,0,.84,.87,.7,'#f79442');ball(0,1.12,0,1.28,1.13,1.08,cream)
for(let s of [-1,1]){
ball(.27*s,1.8,0,.35,.92,.34,cream,0,0,-s*.13);ball(.27*s,1.82,.08,.19,.67,.23,'#ffad94',0,0,-s*.13)
ball(.235*s,1.16,.5,.098,.145,.082,dark);ball(.36*s,1.01,.44,.18,.095,.065,'#ff9990');ball(.2*s,.16,.08,.34,.32,.44,cream);ball(.41*s,.56,.12,.24,.4,.27,cream);ball(.075*s,1.0,.523,.17,.04,.04,dark,0,0,s*.32)}
ball(0,1.055,.55,.105,.072,.06,dark);soft(0,.59,-.35,.63,.56,.34,'#bc5e32');return end()}
let player=bunny();cam.position.set(0,1.6,5);cam.lookAt(0,1.32,0);cam.zoom=6;cam.right=7;cam.left=-7;r.setSize(180,180,false);cam.updateProjectionMatrix();r.render(scene,cam);$('portrait').src=r.domElement.toDataURL();cam.zoom=1
cam=new T.PerspectiveCamera(54,1,.08,110)
let yaw=0,pitch=.19,dist=7,mode=0,anim=[],current=0,drag=new Map(),moved=false,prevGap=0
const mix=new T.AnimationMixer(scene),pi=Math.PI
function float(o,amp=.22,speed=1,spin=0){
let base=o.position.y,offset=random()*6
anim.push(t=>{o.position.y=base+Math.sin(t*speed+offset)*amp;o.rotation.y=spin?t*spin:o.rotation.y})
}
function star(x,y,z,size,color=gold){
let sh=new T.Shape
for(let j=0;j<10;j++){let a=j*pi/5,r=j%2?.52:1;sh[j?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}
sh.closePath();shape(new T.ExtrudeGeometry(sh,{depth:.21,bevelSize:.07,bevelThickness:.07,bevelSegments:2}),x,y,z,size,size,size,color)
}
function sky(night=false,sunset=false){
let cv=document.createElement('canvas');cv.width=4;cv.height=512;let c=cv.getContext('2d'),g=c.createLinearGradient(0,0,0,512)
let colors=night?['#0f1441','#3c458a','#bb89bd']:sunset?['#7761b6','#ff9990','#ffd69a']:['#43aaf6','#8cdafa','#ffe8bd']
colors.forEach((v,i)=>g.addColorStop(i*.5,v));c.fillStyle=g;c.fillRect(0,0,4,512)
scene.background?.dispose?.();let tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;scene.background=tex;scene.fog=new T.Fog(colors[2],inside?12:16,inside?34:46)
sun.intensity=night?1.1:2.05
}
function clouds(){
for(let j=0;j<16;j++){let a=j*2.4,o=begin(Math.cos(a)*21,5+random()*7,Math.sin(a)*21)
for(let k=-2;k<=2;k++)ball(k*1.28,0,0,3,1+random()*2.2,2.6,'#fff7ef')
end();float(o,.42,.42)}
}
function particles(night,rain=false,snow=false){
let geo=new T.BufferGeometry,xyz=[],n=rain?420:190
for(let j=0;j<n;j++)xyz.push(random()*26-13,random()*14,random()*26-13)
geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
let obj=new T.Points(geo,new T.PointsMaterial({color:rain?'#9edaff':snow?'#ffffff':night?'#fff391':'#ffbfce',size:rain?.045:.075,transparent:true,opacity:.85}))
scene.add(obj);anim.push((t,dt)=>{let a=geo.attributes.position;for(let j=0;j<n;j++){a.setY(j,(a.getY(j)+14-dt*(rain?8:night?.12:.69))%14);a.setX(j,a.getX(j)+Math.sin(t+j)*dt*.35)}a.needsUpdate=true;obj.position.z=focus.z})
}
function railway(){
sky();clouds();particles(false)
begin()
for(let i=-12;i<=12;i++){
let x=i*2.6;box(x,3.9,-10,2.61,.48,1.8,'#ac6455');box(x,4.2,-10,2.61,.2,1.95,'#ffcc81')
if(i%2){soft(x,2,-10,.69,4,1.5,cream);soft(x,3.45,-10,1.2,.52,1.7,wood)}
box(x,4.52,-9.1,.064,.56,.064,wood);box(x,4.68,-9.1,2.62,.06,.06,wood)
}
for(let j=0;j<35;j++){let a=j*2.4;ball(Math.sin(a)*30,0,Math.cos(a)*30,11,5+random()*14,12,j%2?'#69af98':'#76c48d')}
end()
let train=begin(0,4.65,-10)
for(let j=-1;j<=1;j++){
let x=j*5.25
soft(x,.9,0,5.12,2,1.69,'#ff899a');soft(x,1.18,0,5.14,1.17,1.73,cream);soft(x,1.91,0,5.11,.38,1.8,'#ed687e')
for(let k=-2;k<=2;k++){let d=x+k*.93
soft(d,1.24,0,.78,.78,1.77,'#375579');soft(d,1.31,0,.64,.52,1.79,'#85c5dc');if(k%2)disc(d,-.1,0,.54,1.6,.54,dark,pi/2)}
for(let s of [-1,1]){soft(x+s*2.54,1.25,0,.12,.81,1.35,glass);ball(x+s*2.57,.54,.51,.17,.28,.28,gold)}
}
end();train.name='pinkRail';mix.clipAction(new T.AnimationClip('rail',19,[new T.NumberKeyframeTrack('pinkRail.position[x]',[0,19],[-25,25])])).play()
for(let s of [-1,1]){
let o=begin(s*7.6,8,-15)
ball(0,0,0,3.2,3.6,3.2,cream)
for(let k=0;k<8;k++)ball(Math.sin(k*pi/4)*.7,0,Math.cos(k*pi/4)*.7,2.1,3.71,2.1,k%2?'#fa7168':'#ffcc63')
soft(0,-2.4,0,1,.81,1,wood);for(let x of [-.4,.4])disc(x,-1.9,0,.05,1,.05,dark)
end();float(o,.54,.7,.17)
}
}
function read(q){
let has=re=>re.test(q),hash=Array.from(q).reduce((s,c)=>(s*31+c.codePointAt(0))>>>0,71)
return {hash,night:has(/밤|어둠|어두|우주|별[을빛이들은과로에]?|달빛|달이|초승달|보름달|새벽|그리움|night|moon|star/i),sea:has(/바다|파도|호수|강물|물결|배를|해변|눈물|고래|ocean|sea|water/i),heart:has(/사랑|마음|소중|중요|그립|그리|보고 싶|연인|행복|따뜻|좋아|love/i),plant:has(/꽃|장미|봄|잎|나무|정원|씨앗|숲|피어|자라|희망|forest|flower/i),trip:has(/길|여행|낯선|기차|모험|떠나|걸어|걷|도시|꿈|자유|날아|journey|dream/i),rain:has(/빗|비가|비를|슬프|슬픔|울었|소나기|rain/i),snow:has(/눈이 내|눈송|겨울|눈꽃|첫눈|눈밭|snow/i),sun:has(/노을|하늘|태양|햇|아침|일몰|해가|sun/i),moon:has(/달[을빛이과은]|초승달|보름달|moon/i)}
}
function symbol(v,k){
let color=['#ff7184','#fdae43','#ac89ff','#54cdb2'][v.hash%4]
if(k==='abstract'){
for(let i=0;i<6;i++){
let a=pi*i/3;let l=.58+((v.hash>>(i*3))&7)*.12
shape(new T.OctahedronGeometry(.66),Math.cos(a)*.61,Math.sin(a)*.61,0,l,.82,1.2,i%2?color:'#87eaff',0,.5,a)
}
shape(new T.IcosahedronGeometry(.66,1),0,0,.48,1,1,1,gold)
}else if(k==='heart'){
let sh=new T.Shape;sh.moveTo(0,-1);sh.bezierCurveTo(-2, .4,-.81,1.53,0,.62);sh.bezierCurveTo(.81,1.53,2,.4,0,-1)
shape(new T.ExtrudeGeometry(sh,{depth:.34,bevelSize:.12,bevelThickness:.13,bevelSegments:4}),0,0,0,1,1,1,'#ff4769');ball(-.49,.59,.46,.35,.17,.09,cream,0,0,.57)
}else if(k==='sea'){
ball(0,0,0,2.52,1.39,1.35,'#45b6ec');ball(0,-.32,.1,2.12,.84,1.22,cream)
for(let s of [-1,1])ball(1.21,.34,s*.27,.9,.27,.66,'#448ec9',0,.4*s,.5)
ball(-.72,.09,.55,.14,.14,.14,dark);ball(.28,-.19,.66,.81,.24,.52,'#458acf',0,0,-.44)
for(let j=0;j<5;j++)ball(Math.sin(j*3)*.4,.84+j*.13,0,.17,.2,.17,'#92efff')
}else if(k==='plant'){
disc(0,-.73,0,.09,1.6,.09,green);for(let s of [-1,1])ball(.31*s,-.74,.03,.82,.32,.26,green,0,0,.47*s)
for(let j=0;j<8;j++){let a=j*pi/4;ball(.59*Math.sin(a),.45+.59*Math.cos(a),0,.57,.94,.42,color,0,0,-a)}ball(0,.45,.25,.94,.94,.55,gold)
}else if(k==='trip'){
soft(0,-.4,0,2.2,1.18,1.6,'#db7843');soft(0,.33,0,2.52,.44,1.8,'#ffd887')
for(let s of [-1,1]){box(.71*s,-.21,0,.19,1.56,1.84,wood);disc(.68*s,-1,0,.41,1.6,.41,dark,pi/2)}
soft(0,.83,0,1.04,.64,.23,wood);soft(0,.78,0,.71,.48,.29,cream);star(0,-.25,.89,.43)
}else if(k==='rain'||k==='snow'){
for(let j=-1;j<=1;j++)ball(.69*j,.57,0,1.28,j?1:1.59,1.2,'#c4e1ff')
for(let j=-2;j<=2;j++)ball(j*.44,-.56-(j%2)*.25,0,.19,k==='snow'?.2:.57,.2,k==='snow'?cream:'#579eff')
}else if(k==='sun'||k==='moon'){ball(0,0,0,2,2,2,k==='sun'?'#ffac32':'#fff5cf')
for(let j=0;j<12;j++){let a=j*pi/6;if(k==='sun')soft(Math.sin(a)*1.31,Math.cos(a)*1.31,0,.13,.42,.14,gold,0,0,-a);else ball(Math.cos(a)*.66,Math.sin(a)*.6,.71,.12+(j%3)*.11,.16,.13,'#f2d69e')}
}else{
ball(0,0,0,1.83,1.83,1.83,k==='night'?'#9971f2':color)
for(let j=0;j<2;j++)shape(new T.TorusGeometry(1.31+j*.21,.065,8,48).toNonIndexed(),0,0,0,1,1,1,j?cream:gold,1.22,0,.4)
star(-1.27,.82,0,.47);star(1.4,-.78,0,.35)
}}
function water(){
let geo=new T.PlaneGeometry(26,26,58,58);geo.rotateX(-pi/2)
let mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color:0x30bcd9,roughness:.32,metalness:.14,side:T.DoubleSide}))
mesh.position.y=-.48;scene.add(mesh)
anim.push(t=>{let a=geo.attributes.position;for(let i=0;i<a.count;i++)a.setY(i,.22*Math.sin(a.getX(i)*1.5+t)+.13*Math.cos(a.getZ(i)*2+t*1.3));a.needsUpdate=true;geo.computeVertexNormals()})
}
function constellation(q,v){
let cv=document.createElement('canvas');cv.width=1024;cv.height=256
let ctx=cv.getContext('2d');ctx.fillStyle='#fff6da';ctx.font='bold 86px system-ui';ctx.textAlign='center';ctx.fillText(q.slice(0,12),512,160,994)
let a=ctx.getImageData(0,0,1024,256).data,points=[]
for(let y=0;y<256;y+=4)for(let x=0;x<1024;x+=4)if(a[4*(x+y*1024)+3]>80)points.push((x-512)*.007,(128-y)*.007,random()*.065)
let geo=new T.BufferGeometry;geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
let stars=new T.Points(geo,new T.PointsMaterial({size:.034,color:0xffefaf}));scene.add(stars);stars.position.set(0,5.38,0)
anim.push(t=>{stars.position.y=5.38+Math.sin(t)*.09;stars.rotation.y=yaw})
}

function motif(q,x,y,z,scale,full=false){
let v=read(q),types=['heart','sea','plant','trip','moon','sun','rain','snow','night'].filter(k=>v[k]);if(!types.length){types=['abstract'];if(full&&q){sky(true);constellation(q,v)}}
if(v.moon&&types.includes('night'))types.pop()
let main
types.slice(0,full?4:1).forEach((k,i)=>{
let o=begin(x+(i?(i%2?-1:1)*2.55:0),y+(i?i===3?-1.24:1.32:0),z-(i?.67:0));if(!i)main=o
symbol(v,k);end();o.scale.setScalar(scale*(i?.5:1))
anim.push(t=>{o.position.y=y+(i?i===3?-1.24:1.32:0)+Math.sin(t*1.45+i)*.14;o.rotation.y=Math.sin(t*.84+i)*.48;o.rotation.z=.09*Math.sin(t+i)})
})
let hoop=begin(x,y,z)
for(let j=0;j<7+v.hash%6;j++){let a=j*2.4;star(Math.cos(a)*1.91,Math.sin(a)*1.72,Math.cos(a*3)*.55,.09+.12*(j%3)/2,j%2?gold:cream)}
end();hoop.scale.setScalar(scale);anim.push(t=>hoop.rotation.z=t*.22)
return main
}

let seed=42,random=()=>((seed=seed*16807%2147483647)/2147483647)
function tree(x,z,h){disc(x,h*.25,z,.24,h*.5,.24,wood);let c=['#69ba49','#389859','#93cb47','#ffacbb'][Math.floor(random()*4)]
for(let j=0;j<4;j++)ball(x+Math.sin(j*2.1)*.42,h*(j===0?.82:.62),z+Math.cos(j*2.1)*.36,h*.57,h*.63,h*.57,c)}
function land(z){
begin(0,0,z);box(0,-.23,0,84,.44,18,'#9bd767')
for(let x of [-10,0,10])box(x,0,0,x?1.6:3.4,.035,18,'#f4d69a')
box(0,.01,0,21,.04,2.35,'#f4d69a');disc(0,.025,0,5,.035,5,'#f4d69a')
box(13,0,0,3.5,.052,18,'#55d5e7')
for(let j=0;j<50;j++)soft(11.6+random()*2.8,.03,random()*18-9,random()*.5+.1,.02,.05,'#a2f5ef')
for(let j=-5;j<=5;j++)soft(13+j*.37,.15,0,.36,.25,2,wood)
for(let i=0;i<90;i++){let x=random()*38-19,t=random()*18-9;if(Math.abs(x)>14.9||x< -11||Math.abs(t)>7.7&&Math.abs(x)>7.5&&Math.abs(x)<9)tree(x,t,2+random()*2)}
end();begin(0,0,z)
for(let i=0;i<380;i++){let x=random()*22-11,t=random()*18-9;if(Math.abs(x)<1.8||Math.abs(t)<1.3||Math.abs(x)>9)continue
if(i%4===0){ball(x,.14,t,.35,.34,.35,green);for(let j=0;j<3;j++)ball(x+Math.sin(j*2)*.13,.3,t+Math.cos(j*2)*.13,.15,.14,.15,[cream,gold,'#ff8073'][i%3])}
else box(x,.03,t,.14,.04,.06,'#c3e775')}
for(let i=0;i<64;i++){let x=random()*3-1.5,t=random()*18-9;soft(x,.036,t,.13+random()*.32,.015,.13,'#ffe6b9')}
for(let x of [-8,8,-2.3,2.3])for(let s of [-1,1]){
let t=s*1.65;disc(x,.85,t,.1,1.7,.1,dark);disc(x,.22,t,.24,.44,.24,dark);soft(x,1.8,t,.42,.54,.42,'#ffdb7a');soft(x,2.12,t,.58,.14,.58,dark);ball(x,2.24,t,.2,.22,.2,gold)
for(let j=0;j<6;j++)ball(x+(x>0?-1:1)*.24,.33,t+s*(j*.8+1),.9,.84,.92,j%2?green:'#83c343')
}
for(let x of [-5.5,5.5])for(let s of [-1,1]){
for(let j=0;j<5;j++)soft(x,.05,s*(1.35+j*.38),1.1,.09,.33,cream)
for(let k of [-1,1]){for(let j=0;j<5;j++)soft(x+k*(1.08+j*.39),.38,s*1.93,.2,.76,.18,cream);box(x+k*1.87,.4,s*1.93,1.88,.15,.12,cream)}}
end()}
let houses=[],lands=0,inside=null,target,keys={},zoom=1,ray=new T.Raycaster,focus=new T.Vector3,items=[]
function house(b,x,z){
let h=begin(x,0,z),c=b.c,y=1.3+b.p*.015,science=b.g==='과학',cafe=b.g==='에세이',poem=b.g==='시'
h.rotation.y=-Math.sign(x)*.23
soft(0,.19,0,4.5,.38,3.46,'#c7a480');soft(0,y/2+.22,0,4,y,3,cream)
soft(0,.45,0,4.07,.35,3.08,c)
for(let s of [-1,1]){
soft(s*1.25,1.25,1.51,.95,1.19,.14,wood);soft(s*1.25,1.25,1.6,.8,.96,.12,glass)
box(s*1.25,1.25,1.68,.06,.96,.05,cream);box(s*1.25,1.25,1.68,.84,.07,.05,cream)
soft(s*1.25,.72,1.73,1,.25,.34,wood)
for(let j=-1;j<=1;j++){ball(s*1.25+j*.26,.91,1.74,.32,.32,.3,green);ball(s*1.25+j*.26,1,1.84,.17,.17,.17,j?gold:'#ff827a')}
for(let j of [-.65,.65]){soft(s*2,1.27,j,.12,1,.84,wood);box(s*2.07,1.27,j,.06,.84,.67,glass);box(s*2.12,1.27,j,.04,.06,.68,cream)}
}
soft(0,.99,1.56,.93,1.73,.2,wood);soft(0,1.02,1.68,.73,1.52,.1,c);disc(0,1.39,1.75,.44,.08,.44,glass,Math.PI/2);ball(.23,.85,1.79,.13,.13,.13,gold);soft(0,.14,1.97,1.22,.27,.52,'#efd3ac')
y+=.23
if(b.p>=35){
soft(0,y,0,4.45,.26,3.52,c)
if(science){disc(0,y+.21,0,3.15,.35,3.15,cream);ball(0,y+.39,0,3,2.79,3,c);disc(0,y+.53,0,3.1,.14,3.1,'#394f86');disc(.54,y+1.55,.48,.52,1.7,.52,gold,.84,0,-.55);ball(0,y+1.84,0,.32,.34,.32,gold)}
else if(cafe){soft(0,y+.24,0,4.14,.35,3.19,cream);soft(0,y+.46,0,4.25,.14,3.28,c)
disc(0,y+1,0,1,.88,1,cream);disc(0,y+1.45,0,.83,.04,.83,wood);ball(.51,y+1,0,.56,.56,.25,cream)
}else{
for(let s of [-1,1])for(let j=0;j<8;j++){let a=(j+.5)*.28;soft(s*a,y+1.41-a*.62,0,.42,.24,3.65,c,0,0,-s*.55)}
for(let j=0;j<12;j++)box(0,y+j*.1,0,4-j*.33,.12,3,cream)
disc(0,y+.54,1.55,.81,.15,.81,c,Math.PI/2);disc(0,y+.54,1.65,.58,.08,.58,glass,Math.PI/2)
soft(1.35,y+1,-.74,.56,1.4,.58,wood);soft(1.35,y+1.7,-.74,.72,.22,.75,c)
if(poem){disc(-1.46,y+.38,.93,1.27,1.33,1.27,cream);shape(new T.ConeGeometry(.95,1.87,16).toNonIndexed(),-1.46,y+1.94,.93,1,1,1,c);ball(-1.46,y+2.92,.93,.26,.3,.26,gold)}
}
if(b.p>=50)for(let j=-4;j<=4;j++){let col=j%2?cream:c;soft(j*.45,y-.27,1.77,.46,.18,.99,col,.4);ball(j*.45,y-.48,2.21,.47,.39,.24,col)}
}
if(b.p<100){for(let i=0;i<3;i++)box(2.23,1.41,i-1,.09,2.8,.09,wood);for(let j=1;j<4;j++)box(2.23,.78*j,0,.48,.1,2.65,wood)}
else{disc(-1.56,y+1.5,-.48,.06,1.8,.06,wood);soft(-1.14,y+2.17,-.48,.84,.47,.08,gold)}
end();if(b.q.length){let count=scene.children.length;motif(b.q[0],0,y+2.7,0,.74);for(let child of scene.children.slice(count))h.add(child)}
label(b,h,b.t,x,.84,z+1.58,()=>enter(b));houses.push({b,h})
}
function label(b,h,title,x,y,z,fn){let el=document.createElement('button');el.textContent=title.length>14?title.slice(0,13)+'…':title;if(!b&&h){el.style.maxWidth="17vw";el.style.overflow="hidden";el.style.padding="6px"}if(b)el.insertAdjacentHTML('beforeend','<small><i style="--p:'+b.p+'%"></i>'+b.p+'%</small>');el.onclick=fn;$('labels').append(el);items.push({el,pos:new T.Vector3(x,y,z),h,fn})}
function clear(){stop();anim=[];mix.stopAllAction();mix.uncacheRoot(scene);$('story').hidden=true;keys={};for(let o of [...scene.children])if(o!==player&&!o.isLight){o.traverse(m=>{m.geometry?.dispose();if(m.material&&m.material!==mat)m.material.dispose()});scene.remove(o)}items=[];houses=[];$('labels').replaceChildren();target=null}
function refresh(){
localStorage.grove=JSON.stringify(books);$('count').textContent=books.length+'권';$('count').prepend(createElement(BookOpen));$('quotes').textContent=books.reduce((v,b)=>v+b.q.length,0)+'개';$('quotes').prepend(createElement(Quote))
}
function village(){
clear();$('leave').hidden=true;inside=null;seed=42;refresh();$('home').lastChild.textContent='마을';$('scale').hidden=false
let list=[...books].sort((a,b)=>a.g.localeCompare(b.g)||a.a.localeCompare(b.a))
let ordered=[];while(list.length){let b=list.shift();ordered.push(b);let j=list.findIndex(o=>o.g===b.g);if(j<0)j=list.findIndex(o=>o.a===b.a);if(j>=0)ordered.push(...list.splice(j,1))}
lands=Math.max(1,Math.ceil(books.length/4));for(let j=-1;j<=lands;j++)land(-18*j)
ordered.forEach((b,i)=>house(b,i%2?5.5:-5.5,(i%4<2?-4.65:4.65)-18*Math.floor(i/4)))
railway();player.position.set(0,.05,0);player.rotation.y=0;focus.set(0,1.53,0);setView(0);resize()
}
function enter(b,i=0){
$('modal').close();clear();$('hint').hidden=true;$('leave').hidden=false;inside=b;current=i;refresh();$('home').lastChild.textContent='나가기'
let q=b.q[i]||'',v=read(q);seed=v.hash%2147483646+1
sky(v.night||v.rain,v.sun);particles(v.night,v.rain,v.snow)
if(!v.night)clouds();if(v.sea)water()
begin()
disc(0,-.5,0,11.5,1,10.5,wood);disc(0,.02,0,11.6,.13,10.6,gold);disc(0,.11,0,11.35,.13,10.35,v.snow?'#e1f3ff':v.sea?'#57d9ee':v.plant?'#98d873':v.night?'#665696':'#eab882')
for(let s of [-1,1]){
soft(s*1.44,.45,0,3.15,.28,3.3,b.c,0,0,.12*s)
for(let k=0;k<6;k++)soft(s*1.4,.55+k*.056,0,2.95,.09,3.1,cream,0,0,(.1+k*.016)*s)
for(let j=0;j<3;j++){
let x=s*(4.4-j*.67),z=-1.2-j*1.33
for(let l=0;l<4;l++){soft(x,.37+l*.81,z,1.3,.16,1.06,wood,0,s*.52)
for(let k=0;k<5;k++)soft(x+(k-2)*.21,.77+l*.81,z-s*(k-2)*.11,.18,.65,.7,[b.c,green,cream,gold,'#c45667'][(k+l+j)%5],0,s*.52)}
}}
for(let j=0;j<48;j++){let a=j*2.4,x=Math.sin(a)*4.85,z=Math.cos(a)*4.35;if(v.plant||v.sun){ball(x,.34,z,.6,.62,.6,green);ball(x,.64,z,.33,.38,.33,j%2?gold:'#ff8aba')}
if(v.night)star(x*2,1+random()*7,z*2,.08+random()*.13)
if(v.sea)soft(x,.21,z,.64,.05,.16,cream)}
end()
let obj=motif(q,0,3,0,1.23,true)
items.push({h:obj,fn:()=>q?detail(b,i):feed('',b)})
player.position.set(-1.75,.2,2.64);player.rotation.y=.2;focus.set(0,2.3,0)
$('story').hidden=false;$('titleBtn').textContent=b.t+' · '+b.p+'%  ✎';$('titleBtn').onclick=()=>edit(b)
$('storyText').textContent=q||'첫 문장으로 이 책의 풍경을 만들어 보세요'
$('storyText').onclick=()=>q?detail(b,i):feed('',b)
$('page').textContent=q?(i+1)+' / '+b.q.length:'문장 추가'
for(let [id,step] of [['prev',-1],['next',1]]){$(id).hidden=b.q.length<2;$(id).onclick=()=>enter(b,(i+step+b.q.length)%b.q.length)}
setView(0);resize()
}
function setView(n){
mode=n;yaw=0;pitch=inside?[.12,.03,1.14][n]:[.19,.015,1.16][n]
dist=inside?[10.6,6.7,13][n]:[7.4,4,19][n]
$('angle').lastChild.textContent=['산책','눈높이','조감도'][n]
}
function resize(){r.setPixelRatio(Math.min(devicePixelRatio,1.65));r.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<.72?69:54;cam.updateProjectionMatrix()}
window.onresize=resize
const controls=new OrbitControls(cam,r.domElement)
controls.enablePan=false
controls.minDistance=3
controls.maxDistance=44
controls.minPolarAngle=.081
controls.maxPolarAngle=Math.PI/2+.036
function factor(){return mode===1?1:Math.max(1,(inside?.81:1.52)/(cam.aspect*(cam.fov>54?1.36:1)))}
controls.addEventListener('change',()=>{
 yaw=controls.getAzimuthalAngle()
 pitch=Math.PI/2-controls.getPolarAngle()
 dist=controls.getDistance()/factor()
})
function orbit(){
let d=dist*(mode===1?1:Math.max(1,(inside?.81:1.52)/(cam.aspect*(cam.fov>54?1.36:1)))),v=new T.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))
controls.target.copy(focus);cam.position.copy(focus).addScaledVector(v,d);controls.update()
for(let {h} of houses){let delta=h.position.clone().sub(focus);h.visible=pitch>.67||delta.dot(v)<Math.min(d-1.9,3.7)&&!(delta.dot(v)>0&&Math.abs(delta.x*Math.cos(yaw)-delta.z*Math.sin(yaw))<2.55)}
}
let last=0, taps={}
function frame(time){
let dt=Math.min(.05,(time-last)/1000);last=time
let down=k=>keys[k]||taps[k]>time?1:0
let dx=Math.max(down('KeyD'),down('ArrowRight'))-Math.max(down('KeyA'),down('ArrowLeft')),dz=Math.max(down('KeyS'),down('ArrowDown'))-Math.max(down('KeyW'),down('ArrowUp')),p=player.position
if(dx||dz){target=null;[dx,dz]=[dx*Math.cos(yaw)+dz*Math.sin(yaw),dz*Math.cos(yaw)-dx*Math.sin(yaw)]}
if(target){dx=target.x-p.x;dz=target.z-p.z;if(Math.hypot(dx,dz)<.13){target=null;dx=dz=0}}
let l=Math.hypot(dx,dz)
if(l){player.rotation.y=Math.atan2(dx,dz);let x=p.x+dx/l*dt*5,z=p.z+dz/l*dt*5
let free=(x,z)=>inside?x*x+z*z<18&&(Math.abs(x)>3||Math.abs(z)>1.75):!houses.some(({h})=>Math.abs(h.position.x-x)<2.45&&Math.abs(h.position.z-z)<2)
if(free(x,p.z))p.x=T.MathUtils.clamp(x,-11,10.8)
if(free(p.x,z))p.z=T.MathUtils.clamp(z,9-lands*18,8)}
player.rotation.z=l?.08*Math.sin(time*.015):0
p.y=(inside?.2:.05)+(l?Math.abs(Math.sin(time*.012))*.18:Math.sin(time*.003)*.035)
if(!inside)focus.lerp(new T.Vector3(p.x,mode===2?0:1.53,p.z),.14)
mix.update(dt);for(let f of anim)f(time*.001,dt)
orbit();r.render(scene,cam)
for(let {el,pos,h} of items){if(!el)continue;let v=pos.clone().project(cam);el.style.left=(1+v.x)*50+'%';el.style.top=(1-v.y)*50+'%';el.hidden=(mode!==2&&Math.hypot(h.position.x-p.x,h.position.z-p.z)>4.5)||!h.visible||v.z>1||v.z<0||v.y>.82||v.y<-.84||Math.abs(v.x)>.93}
requestAnimationFrame(frame)}
const canvas=r.domElement
canvas.tabIndex=0
canvas.setAttribute('aria-label','책마을 산책 · WASD 또는 방향키로 이동')
canvas.onpointerdown=e=>{canvas.focus({preventScroll:true});drag.set(e.pointerId,[e.clientX,e.clientY]);moved=drag.size>1}
canvas.onpointermove=e=>{let start=drag.get(e.pointerId);if(start&&Math.hypot(e.clientX-start[0],e.clientY-start[1])>4)moved=true}
canvas.onpointercancel=()=>drag.clear()
canvas.onpointerup=e=>{drag.delete(e.pointerId);prevGap=0;if(moved)return
ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
let obj=ray.intersectObjects(items.map(i=>i.h).filter(h=>h?.visible))[0];if(obj)return items.find(i=>i.h===obj.object.parent||i.h===obj.object.parent.parent)?.fn()
target=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3)}
$('angle').onclick=()=>setView((mode+1)%3)
$('plus').onclick=()=>dist=Math.max(3,dist*.82);$('minus').onclick=()=>dist=Math.min(30,dist*1.22)
$('home').onclick=()=>village()
const movement=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight'])
function keyCode(e){return e.code&&e.code!=='Unidentified'?e.code:({'ㅈ':'KeyW','ㅁ':'KeyA','ㄴ':'KeyS','ㅇ':'KeyD',w:'KeyW',a:'KeyA',s:'KeyS',d:'KeyD'})[e.key.toLowerCase()]||e.key}
function stop(){keys={};taps={};target=null}
window.addEventListener('keydown',e=>{
 if($('modal').open||e.metaKey||e.ctrlKey||e.altKey||e.target.closest?.('input,select,textarea,[contenteditable]'))return
 let code=keyCode(e)
 if(movement.has(code)){
  e.preventDefault();target=null
  if(!keys[code])taps[code]=performance.now()+110
  keys[code]=1
  $('hint').hidden=true
  return
 }
 if(e.key==='Escape'&&inside)village()
 if(e.key==='Enter'&&!e.target.closest?.('button')){let nearest=houses.find(({h})=>h.position.distanceTo(player.position)<4);if(nearest)enter(nearest.b)}
},true)
window.addEventListener('keyup',e=>delete keys[keyCode(e)],true)
window.addEventListener('blur',stop)
document.addEventListener('visibilitychange',stop)
$('modal').addEventListener('close',()=>canvas.focus({preventScroll:true}))
$('menu').onclick=()=>{
 show('책마을')
 for(let id of ['shelf','notes','info']){
 let el=row(id==='shelf'?'내 서재 · '+books.length+'권':id==='notes'?'문장함 · '+books.reduce((sum,b)=>sum+b.q.length,0)+'개':'조작 방법',() => $(id).click())
 el.prepend(createElement(icons[$(id).dataset.i]))
 }
 row('마을 처음 위치로',()=>{$('modal').close();village()})
}
setTimeout(()=>$('hint').hidden=true,5500)
$('leave').onclick=()=>village()
village();frame(0)
let timer
function toast(t){clearTimeout(timer);$('tip').textContent=t;timer=setTimeout(()=>$('tip').textContent='',3000)}
function show(title,html=''){stop();$('body').innerHTML='<h2></h2>'+html;$('body').firstChild.textContent=title;$('modal').showModal();$('modal').scrollTop=0}
$('close').onclick=()=>$('modal').close()
function row(text,fn,parent=$('body')){let e=document.createElement('button');e.className='row';e.textContent=text;e.onclick=fn;parent.append(e);return e}
$('info').onclick=()=>show('책마을 산책법','<p>화면을 드래그해 둘러보고 휠이나 두 손가락으로 확대하세요. 카메라 버튼으로 산책, 눈높이, 조감도를 바꿔 보세요. 길을 누르거나 방향키 또는 WASD로 모리를 움직여요. 집을 누르면 문장 전시실이 열려요. 집 안의 제목을 눌러 진도를 바꿔 보세요.</p><p>책을 읽을수록 벽이 자라고 35%에 지붕, 50%에 차양, 완독하면 깃발이 생겨요. 같은 장르를 우선으로, 같은 작가의 집도 가까이 배치해요.</p><p>다른 창에서 선택한 글을 오른쪽 아래 모리에게 끌어 놓으세요. 문장 속 단어에 따라 상징과 배경이 달라져요. 전시실에서 양옆 버튼으로 풍경을 넘겨 보세요.</p><p>처음 네 권과 문장은 예시입니다. 기록은 이 브라우저에만 저장돼요.</p>')
$('shelf').onclick=()=>{show('내 서재');for(let b of books){let line=document.createElement('div');line.className='line';$('body').append(line);let e=row(b.t+' · '+b.a+' ('+b.g+')'+(b.demo?' · 예시':''),()=>enter(b),line);e.style.borderLeft='7px solid '+b.c;row(b.p+'% 수정',()=>edit(b),line).style.width='96px'}row('＋ 책 추가',()=>edit())}
$('notes').onclick=()=>{show('문장함');row('＋ 문장 저장',()=>feed());for(let b of books)b.q.forEach((q,i)=>row(q+'  — '+b.t,()=>detail(b,i)))}
function detail(b,i){show(b.t,'<p id=full></p>');$('full').textContent=b.q[i];row('문장 풍경 보기',()=>enter(b,i));row('문장 삭제',()=>{show('문장을 삭제할까요?');row('삭제하기',()=>{b.q.splice(i,1);enter(b)})})}
function feed(t='',b=inside){if(!books.length)return edit()
show('모리에게 문장 주기','<select id=which></select><textarea id=line rows=5 placeholder="기억하고 싶은 문장을 남겨 주세요"></textarea><button class=primary id=save>풍경 만들기</button>')
books.forEach((o,i)=>$('which').add(new Option(o.t,i,false,b===o)));$('line').value=t
$('save').onclick=()=>{let q=$('line').value.trim();if(!q)return $('line').focus();let book=books[$('which').value];book.q.unshift(q);enter(book);$('buddy').animate([{transform:'translateY(-20px) scale(1.2)'},{transform:'none'}],{duration:550});toast('문장 풍경이 완성됐어요')}}
$('buddy').onclick=()=>feed()
window.ondragover=e=>{if(!$('modal').open){e.preventDefault();$('buddy').style.scale='1.12'}}
window.ondragleave=()=> $('buddy').style.scale=''
window.ondrop=e=>{if($('modal').open)return;e.preventDefault();$('buddy').style.scale='';let t=e.dataTransfer.getData('text/plain');if(t)feed(t)}
$('add').onclick=()=>edit()
function color(img){let cv=document.createElement('canvas');cv.width=cv.height=48;let ctx=cv.getContext('2d');ctx.drawImage(img,0,0,48,48);let d=ctx.getImageData(0,0,48,48).data,hist={},best=0,hex='#6699aa'
for(let i=0;i<d.length;i+=4){let rgb=[...d.slice(i,i+3)],k=rgb.map(x=>x>>5).join(''),w=1+Math.max(...rgb)-Math.min(...rgb);hist[k]=(hist[k]||0)+w;if(hist[k]>best){best=hist[k];hex='#'+rgb.map(x=>x.toString(16).padStart(2,'0')).join('')}}return hex}
function edit(b){
show(b?'독서 기록 수정':'책 추가',`<div class=line><input id=query placeholder="책 제목 또는 ISBN"><button id=find class=primary style="white-space:nowrap">검색</button></div>
<div class=line><button class=row id=scan>ISBN 촬영</button><button class=row id=photo>표지 색 추출</button></div>
<input hidden type=file accept="image/*" capture=environment id=file><small id=status>검색어는 Google Books 또는 Open Library로 전송돼요.</small><div id=results></div>
<input id=title placeholder="책 제목" maxlength=120><input id=author placeholder="작가"><div class=line><select id=genre><option>소설</option><option>과학</option><option>에세이</option><option>시</option></select><label style="white-space:nowrap">표지 색</label><input type=color id=color style="height:46px;padding:5px" value="#f18252"></div>
<p>독서 진도 <b id=percent></b><input type=range id=range value=0></p>
<button id=save class=primary>저장하기</button> <button id=remove>책 삭제</button>`)
let status=$('status'),results=$('results'),query=$('query'),paint=$('color'),range=$('range'),scan=false
if(b){$('title').value=b.t;$('author').value=b.a;$('genre').value=b.g;paint.value=b.c;range.value=b.p}
$('remove').hidden=!b;$('remove').onclick=()=>{show('집과 문장을 모두 지울까요?');row('삭제하기',()=>{books.splice(books.indexOf(b),1);$('modal').close();village()})}
range.oninput=()=>$('percent').textContent=range.value+'%';range.oninput()
$('save').onclick=()=>{let t=$('title').value.trim();if(!t)return $('title').focus();let o=b||{q:[]};Object.assign(o,{t,a:$('author').value.trim()||'작가 미상',g:$('genre').value,c:paint.value,p:+range.value});if(!b)books.push(o);$('modal').close();village();let h=houses.find(x=>x.b===o).h;player.position.z=focus.z=Math.round(h.position.z/18)*18;toast('독서 기록을 저장했어요')}
async function search(){
let q=query.value.trim();if(!q)return query.focus();results.replaceChildren();status.textContent='책을 찾고 있어요…'
let n=q.replace(/[ -]/g,''),isbn=/^(\d{13}|\d{9}[\dX])$/.test(n),list=[]
try{let data=await (await fetch('https://www.googleapis.com/books/v1/volumes?maxResults=5&q='+encodeURIComponent(isbn?'isbn:'+n:q),{signal:AbortSignal.timeout(5500)})).json();list=data.items.map(({volumeInfo:v})=>[v.title,v.authors?.join(', '),v.categories?.join(),v.imageLinks?.thumbnail?.replace('http:','https:')])}catch{}
if(!list.length)try{let data=await (await fetch('https://openlibrary.org/search.json?limit=5&'+(isbn?'isbn=':'title=')+encodeURIComponent(isbn?n:q),{signal:AbortSignal.timeout(6500)})).json();list=data.docs.map(v=>[v.title,v.author_name?.join(', '),'',v.cover_i&&'https://covers.openlibrary.org/b/id/'+v.cover_i+'-M.jpg'])}catch{}
status.textContent=list.length?'책을 선택하고 장르와 색을 확인하세요.':'결과를 불러오지 못했어요. 아래에 직접 입력하세요.'
list.forEach(([t,a,g,url])=>row(t+' · '+(a||'작가 미상'),async()=>{if(!results.isConnected)return;$('title').value=t;$('author').value=a||'';$('genre').value=/science|과학/i.test(g)?'과학':/poetry|시집/i.test(g)?'시':/essay|에세이/i.test(g)?'에세이':'소설';results.replaceChildren();status.textContent='표지 색을 직접 선택하거나 사진으로 추출하세요.';if(url){let img=new Image;img.crossOrigin='anonymous';img.src=url;try{await img.decode();paint.value=color(img);status.textContent='표지 색을 적용했어요.'}catch{}}},results))}
$('find').onclick=search;query.onkeydown=e=>{if(e.key==='Enter')search()}
$('scan').onclick=()=>{scan=true;$('file').click()};$('photo').onclick=()=>{scan=false;$('file').click()}
$('file').onchange=async e=>{let file=e.target.files[0];if(!file)return;let url=URL.createObjectURL(file);status.textContent='사진을 읽고 있어요…'
try{if(scan){let code=(await new BrowserMultiFormatReader().decodeFromImageUrl(url)).getText();if(!/^97[89]\d{10}$/.test(code))throw Error();query.value=code;search()}else{let img=new Image;img.src=url;await img.decode();paint.value=color(img);status.textContent='표지 색을 적용했어요. 제목을 입력해 주세요.'}}catch{status.textContent='사진을 읽지 못했어요. 다시 찍거나 직접 입력하세요.'}finally{URL.revokeObjectURL(url);e.target.value=''}}
}
