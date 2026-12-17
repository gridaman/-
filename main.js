import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {BookOpen,CircleHelp,Plus,Minus,Library,NotebookPen,House,X,Quote,createElement} from 'lucide'
import {BrowserMultiFormatReader} from '@zxing/library'
const $=id=>document.getElementById(id), icons={BookOpen,CircleHelp,Plus,Minus,Library,NotebookPen,House,X}
document.querySelectorAll('[data-i]').forEach(e=>e.prepend(createElement(icons[e.dataset.i])))
let books=JSON.parse(localStorage.grove||'null')||[
['어린 왕자','앙투안 드 생텍쥐페리','소설','#ed7655',100,['가장 중요한 건 눈에 보이지 않아.']],
['코스모스','칼 세이건','과학','#608ed4',74,['우리는 별의 물질로 만들어졌다.']],
['여행의 이유','김영하','에세이','#38a68c',53,['낯선 곳에서 나의 일상을 돌아본다.']],
['서시','윤동주','시','#e885a2',100,['죽는 날까지 하늘을 우러러 한 점 부끄럼이 없기를.']]
].map(([t,a,g,c,p,q])=>({t,a,g,c,p,q,demo:true}))
const scene=new T.Scene,cam=new T.OrthographicCamera(-10,10,7,-7,.1,160),r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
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
end();label(b,h,b.t,x,0,z+3.45,()=>enter(b));houses.push({b,h})
}
function label(b,h,title,x,y,z,fn){let el=document.createElement('button');el.textContent=title.length>14?title.slice(0,13)+'…':title;if(!b&&h){el.style.maxWidth="17vw";el.style.overflow="hidden";el.style.padding="6px"}if(b)el.insertAdjacentHTML('beforeend','<small><i style="--p:'+b.p+'%"></i>'+b.p+'%</small>');el.onclick=fn;$('labels').append(el);items.push({el,pos:new T.Vector3(x,y,z),h,fn})}
function clear(){for(let o of [...scene.children])if(o!==player&&!o.isLight){o.traverse(m=>m.geometry?.dispose());scene.remove(o)}items=[];houses=[];$('labels').replaceChildren();target=null}
function refresh(){
localStorage.grove=JSON.stringify(books);$('count').textContent=books.length+'권';$('count').prepend(createElement(BookOpen));$('quotes').textContent=books.reduce((v,b)=>v+b.q.length,0)+'개';$('quotes').prepend(createElement(Quote))
}
function village(){
clear();inside=null;seed=42;refresh();$('home').lastChild.textContent='마을';$('scale').hidden=false
let list=[...books].sort((a,b)=>a.g.localeCompare(b.g)||a.a.localeCompare(b.a))
let ordered=[];while(list.length){let b=list.shift();ordered.push(b);let j=list.findIndex(o=>o.g===b.g);if(j<0)j=list.findIndex(o=>o.a===b.a);if(j>=0)ordered.push(...list.splice(j,1))}
lands=Math.max(1,Math.ceil(books.length/4));for(let j=-1;j<=lands;j++)land(-18*j)
ordered.forEach((b,i)=>house(b,i%2?5.5:-5.5,(i%4<2?-4.65:4.65)-18*Math.floor(i/4)))
player.position.set(0,.05,0);focus.set(0,0,0);resize()
}
function enter(b){$('modal').close();clear();inside=b;refresh();$('home').lastChild.textContent='나가기';$('scale').hidden=true
begin();box(0,-.25,0,90,.2,90,'#a7cfbb');for(let i=0;i<20;i++)soft(0,0,i*.42-4,12,.25,.414,i%2?'#dcab77':'#ecbe88')
soft(0,2,-4.1,12,4,.3,cream);for(let s of [-1,1]){soft(s*5.9,1.36,0,.26,2.84,8.4,b.c);for(let j=0;j<4;j++){box(s*4.67,.6+j*.83,-3.45,2,.14,.82,wood);for(let k=0;k<8;k++)soft(s*4.67-.8+k*.22,.99+j*.83,-3.45,.19,.62,.55,[b.c,green,cream,gold][k%4])}}
disc(0,.15,.5,6,.05,5,b.c);disc(0,.18,.5,5.4,.05,4.5,cream);end()
player.position.set(0,.2,2.5);focus.set(0,0,0);resize()
b.q.slice(0,6).forEach((q,j)=>{let x=(j%3-1)*2.7,z=j<3?-3.75:.15,y=j<3?2.42:1.36;let frame=begin(x,y,z);soft(0,0,0,2.31,1.95,.2,wood);soft(0,0,.13,2.06,1.7,.13,'#ffedaf');for(let k=0;k<4;k++)soft(0,.5-k*.25,.23,1.48-k*.15,.055,.05,b.c);end();label(null,frame,q.slice(0,6)+(q.length>6?"…":""),x,y-.61,z+.3,()=>detail(b,j))})
label(null,null,b.t+' · '+b.p+'%',0,4.2,-3.15,()=>edit(b));label(null,null,'＋ 문장 저장',0,.22,4,()=>feed('',b))
if(!b.q.length)toast('모리에게 문장을 주면 액자가 생겨요')
}
function resize(){r.setPixelRatio(Math.min(devicePixelRatio,1.75));r.setSize(innerWidth,innerHeight);let a=innerWidth/innerHeight,w=inside?Math.max(15,14*a):Math.max(18.5,15.6*a)/zoom;Object.assign(cam,{left:-w/2,right:w/2,top:w/a/2,bottom:-w/a/2});cam.updateProjectionMatrix()}
window.onresize=resize
let last=0
function frame(time){
let dt=Math.min(.04,(time-last)/1000);last=time
let dx=(keys.d||keys.arrowright||0)-(keys.a||keys.arrowleft||0),dz=(keys.s||keys.arrowdown||0)-(keys.w||keys.arrowup||0),p=player.position
if(dx||dz)target=null
if(target){dx=target.x-p.x;dz=target.z-p.z;if(Math.hypot(dx,dz)<.12){target=null;dx=dz=0}}
let l=Math.hypot(dx,dz)
if(l){player.rotation.y=Math.atan2(dx,dz);let x=p.x+dx/l*dt*5,z=p.z+dz/l*dt*5
let free=(x,z)=>!houses.some(({h})=>Math.abs(h.position.x-x)<2.45&&Math.abs(h.position.z-z)<2)
if(free(x,p.z))p.x=T.MathUtils.clamp(x,inside?-5:-11,inside?5:10.8)
if(free(p.x,z))p.z=T.MathUtils.clamp(z,inside?-2.8:9-lands*18,inside?3.6:8)}
p.y=(inside?.2:.05)+(l?Math.abs(Math.sin(time*.012))*.18:Math.sin(time*.003)*.035)
if(!inside)focus.lerp(new T.Vector3(p.x,0,p.z),.09)
cam.position.copy(focus).add(new T.Vector3(0,18,22));cam.lookAt(focus);r.render(scene,cam)
for(let {el,pos} of items){let v=pos.clone().project(cam);el.style.left=(1+v.x)*50+'%';el.style.top=(1-v.y)*50+'%';el.hidden=v.y>.84||v.y<-.98}
requestAnimationFrame(frame)}
r.domElement.onpointerdown=e=>{ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);let obj=ray.intersectObjects(items.map(i=>i.h).filter(Boolean))[0];if(obj)return items.find(i=>i.h===obj.object.parent)?.fn();target=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3)}
window.onkeydown=e=>{if($('modal').open)return;keys[e.key.toLowerCase()]=1;if(e.key==='Escape'&&inside)village();if(e.key==='Enter'){let nearest=houses.find(({h})=>h.position.distanceTo(player.position)<4);if(nearest)enter(nearest.b)}}
window.onkeyup=e=>delete keys[e.key.toLowerCase()];window.onblur=()=>keys={}
$('plus').onclick=()=>{zoom=Math.min(2,zoom+.2);resize()};$('minus').onclick=()=>{zoom=Math.max(.65,zoom-.2);resize()}
$('home').onclick=()=>{zoom=1;village()}
village();frame(0)
let timer
function toast(t){clearTimeout(timer);$('tip').textContent=t;timer=setTimeout(()=>$('tip').textContent='',3000)}
function show(title,html=''){keys={};$('body').innerHTML='<h2></h2>'+html;$('body').firstChild.textContent=title;$('modal').showModal();$('modal').scrollTop=0}
$('close').onclick=()=>$('modal').close()
function row(text,fn,parent=$('body')){let e=document.createElement('button');e.className='row';e.textContent=text;e.onclick=fn;parent.append(e);return e}
$('info').onclick=()=>show('책마을 산책법','<p>길을 누르거나 방향키 또는 WASD로 모리를 움직여요. 집을 누르면 문장 전시실이 열려요. 집 안의 제목을 눌러 진도를 바꿔 보세요.</p><p>책을 읽을수록 벽이 자라고 35%에 지붕, 50%에 차양, 완독하면 깃발이 생겨요. 같은 장르를 우선으로, 같은 작가의 집도 가까이 배치해요.</p><p>다른 창에서 선택한 글을 오른쪽 아래 모리에게 끌어 놓으세요. 최근 문장 6개는 액자에, 전체 문장은 문장함에 보관해요.</p><p>처음 네 권과 문장은 예시입니다. 기록은 이 브라우저에만 저장돼요.</p>')
$('shelf').onclick=()=>{show('내 서재');for(let b of books){let line=document.createElement('div');line.className='line';$('body').append(line);let e=row(b.t+' · '+b.a+' ('+b.g+')'+(b.demo?' · 예시':''),()=>enter(b),line);e.style.borderLeft='7px solid '+b.c;row(b.p+'% 수정',()=>edit(b),line).style.width='96px'}row('＋ 책 추가',()=>edit())}
$('notes').onclick=()=>{show('문장함');row('＋ 문장 저장',()=>feed());for(let b of books)b.q.forEach((q,i)=>row(q+'  — '+b.t,()=>detail(b,i)))}
function detail(b,i){show(b.t,'<p id=full></p>');$('full').textContent=b.q[i];row('전시실 보기',()=>enter(b));row('문장 삭제',()=>{show('문장을 삭제할까요?');row('삭제하기',()=>{b.q.splice(i,1);enter(b)})})}
function feed(t='',b=inside){if(!books.length)return edit()
show('모리에게 문장 주기','<select id=which></select><textarea id=line rows=5 placeholder="기억하고 싶은 문장을 남겨 주세요"></textarea><button class=primary id=save>액자에 담기</button>')
books.forEach((o,i)=>$('which').add(new Option(o.t,i,false,b===o)));$('line').value=t
$('save').onclick=()=>{let q=$('line').value.trim();if(!q)return $('line').focus();let book=books[$('which').value];book.q.unshift(q);enter(book);$('buddy').animate([{transform:'translateY(-20px) scale(1.2)'},{transform:'none'}],{duration:550});toast('모리가 문장을 액자에 담았어요')}}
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
