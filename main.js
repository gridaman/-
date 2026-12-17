import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {createRoom} from './cozy/index.js'
import {design,searchBooks,enrich,wikiBook} from './books.js'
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
function read(q){
let has=re=>re.test(q),hash=Array.from(q).reduce((s,c)=>(s*31+c.codePointAt(0))>>>0,71)
return {hash,night:has(/밤|어둠|어두|우주|별[을빛이들은과로에]?|달빛|달이|초승달|보름달|새벽|그리움|night|moon|star/i),sea:has(/바다|파도|호수|강물|물결|배를|해변|눈물|고래|ocean|sea|water/i),heart:has(/사랑|마음|소중|중요|그립|그리|보고 싶|연인|행복|따뜻|좋아|love/i),plant:has(/꽃|장미|봄|잎|나무|정원|씨앗|숲|피어|자라|희망|forest|flower/i),trip:has(/길|여행|낯선|기차|모험|떠나|걸어|걷|도시|꿈|자유|날아|journey|dream/i),rain:has(/빗|비가|비를|슬프|슬픔|울었|소나기|rain/i),snow:has(/눈이 내|눈송|겨울|눈꽃|첫눈|눈밭|snow/i),sun:has(/노을|하늘|태양|햇|아침|일몰|해가|sun/i),moon:has(/달[을빛이과은]|초승달|보름달|moon/i)}
}
let inside=null,keys={},taps={},target=null,ctx,mode=0,angle=0,tilt=0,last=0,extra=[],revision=0,downAt,post,layout
const canvas=document.createElement('canvas')
canvas.tabIndex=0;canvas.hidden=true;canvas.setAttribute('aria-label','문장 속 방');document.body.append(canvas)
$('portrait').remove();$('buddy').replaceChildren(createElement(NotebookPen));$('buddy').style.padding='13px'
const models=new Map(),loader=new GLTFLoader()
function place(file,x,y,z,size,spin=0,top=false){
 const rev=revision,url=file.startsWith('@')?'assets/quaternius-nature/'+file.slice(1)+'.gltf':'kit/'+file+'.gltf'
 if(!models.has(url))models.set(url,loader.loadAsync(url))
 models.get(url).then(({scene})=>{
  if(revision!==rev||!inside)return
  const object=scene.clone(true),bounds=new T.Box3().setFromObject(object),c=bounds.getCenter(new T.Vector3()),d=bounds.getSize(new T.Vector3()),scale=size/Math.max(d.x,d.y,d.z)
  object.scale.multiplyScalar(scale);object.position.set(x-c.x*scale,y-(top?bounds.max.y:bounds.min.y)*scale,z-c.z*scale)
  object.userData.baseY=object.position.y;object.userData.speed=spin
  object.traverse(m=>{if(m.isMesh)m.receiveShadow=true})
  ctx.scene.add(object);extra.push(object)
 }).catch(()=>models.delete(url))
}
function clear(){stop();revision++;$('story').hidden=true;for(const obj of extra)ctx.scene.remove(obj);extra=[];$('labels').replaceChildren()}
function furnish(q,b){
 if(!ctx){
  ctx=createRoom(canvas)
  const decor=ctx.scene.getObjectByName('decor')
  post=decor.children[0]
  post.position.set(-2.088,1.52,-.66);post.rotation.y=Math.PI/2;post.scale.set(3.5,3.5,1)
  post.children[2].material=post.children[2].material.clone()
 }
 const v=read(q||b.summary||b.t),h=v.hash
 const theme=v.sea||v.rain?'lake':v.snow?'snow':v.plant?'grove':v.trip?'camp':v.night||v.moon?'sky':v.heart?'love':v.sun?'day':['study','grove','day','sky','love'][h%5]
 const night=v.night||v.moon||theme==='sky'
 ctx.mood.set(night?'night':v.rain||v.snow?'dusk':v.heart||v.sun?'golden':'day',true)
 const node=name=>ctx.scene.getObjectByName(name)
 const open=['lake','grove','camp','sky','snow'].includes(theme)
 node('bed').visible=!open
 const chair=node('chair')
 chair.visible=theme!=='camp'
 chair.position.set(open?-.87:1.12,0,open?.32:1.28)
 chair.rotation.y=open?2.48:-.28
 if(open){chair.position.set(-1.64,0,-.95);chair.rotation.y=-.45}
 node('bin').visible=!open
 node('snake-plant').visible=theme!=='snow'
 const tint={grove:0xaad88c,lake:0x82d6ee,camp:0xffcb92,love:0xffc1ae,snow:0xe0efff,sky:0x859adf,day:0xffe8a3,study:0xd7ba93}[theme]
 node('room').traverse(o=>{if(o.isMesh&&o.geometry.type==='ExtrudeGeometry')o.material.color.set(tint)})
 const sx=(open?1.28:1)+(h%5)*.024,sz=(theme==='camp'||theme==='study'?1.23:1)+((h>>>4)%4)*.035
 ctx.scene.scale.set(sx,1,sz)
 const cv=document.createElement('canvas');cv.width=1000;cv.height=700
 const g=cv.getContext('2d');g.fillStyle='#fff4d6';g.fillRect(0,0,1000,700);g.fillStyle='#494031';g.font='bold 52px system-ui';g.fillText(b.t,72,108,850);g.font='bold 48px system-ui'
 const text=Array.from(q||b.summary||'나만의 문장을 남겨 주세요')
 for(let i=0;i<7;i++)g.fillText(text.slice(i*18,i*18+18).join(''),72,220+60*i,850)
 if(post.userData.tex)post.userData.tex.dispose()
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;post.userData.tex=tex;post.children[2].material.map=tex
 const rand=j=>{const x=Math.sin(h%7919+j*71.33)*7919;return x-Math.floor(x)}
 if(theme==='lake'){
  place('hex_water',.67,.075,-1.2,2.12,0,true)
  place('rock_single_C',-.14,0,-.82,.46)
  place('waterplant_A',-.12,.04,-.63,.69)
  place('waterplant_C',1.45,.04,-1.36,.83)
  for(let j=0;j<8;j++)place(j%3?'waterlily_B':'waterplant_C',.7+.74*Math.cos(j*2.4),.073,-1.19+.75*Math.sin(j*2.4),.19+.22*rand(j),.015)
  place('building_watermill_blue',.91,.05,-1.68,.94)
 }else if(theme==='grove'){
  place('@CommonTree_3',.79,0,-1.47,2.32)
  place('@Bush_Common_Flowers',-.14,0,-1.36,.95)
  place('@Fern_1',-.42,0,-.62,.8)
  place('@Flower_4_Group',-1.42,0,-1.7,1.07)
  place('@Bush_Common',1.39,0,-1.15,1.03)
  for(let j=0;j<17;j++)place(['@Fern_1','@Flower_3_Group','@Flower_4_Group','@Mushroom_Common'][j%4],.1+rand(j)*1.42,0,-2+rand(j+5)*1.86,.22+rand(j+8)*.55)
 }else if(theme==='camp'){
  place('tent',.66,0,-1.36,1.64);place('mountain_A_grass_trees',1.26,0,-.38,.76)
  place('tree_single_A',.02,0,-.6,1.21)
 }else if(theme==='sky'||theme==='snow'){
  place(theme==='snow'?'mountain_C':'building_tower_A_blue',.73,0,-1.31,1.39)
  for(let j=0;j<9;j++)place(j%2?'cloud_small':'cloud_big',-.14+rand(j)*1.71,1.15+rand(j+4)*.99,-2+rand(j+7)*1.95,.35+rand(j+2)*.41,.055)
 }else{
  for(let j=0;j<(v.heart?8:4);j++)place(j%2?'@Flower_3_Group':'@Flower_4_Group',-1.83+rand(j)*.7,0,-2+rand(j+3)*1.7,.28+.48*rand(j+1))
 }
 if(v.plant&&theme!=='grove')place('@Bush_Common_Flowers',-1.44,0,-1.86,.84)
 if(v.night&&theme!=='sky')place('cloud_big',.31,1.93,-.98,.8,.035)
 layout={theme,sx,sz,open}
 setView(0)
}
function setView(n){
 mode=n
 const {sx,sz,open}=layout
 const pose=n===2?[-.67,1.52,-.66,Math.PI/2,0]:n===1?[-.58,1.21,.33,-.74,-.24]:[-.94,1.48,1.83,-.46,-.17]
 ctx.camera.position.set(pose[0]*sx,pose[1],pose[2]*sz);angle=pose[3];tilt=pose[4]
 ctx.camera.fov=innerWidth<560?78:68;ctx.camera.updateProjectionMatrix()
 $('angle').lastChild.textContent=['방 안','가까이','문장'][n]
}
function resize(){ctx?.pipeline.setSize(innerWidth,innerHeight)}
window.onresize=resize
function frame(time){
 requestAnimationFrame(frame)
 if(!inside||!ctx)return
 const dt=Math.min(.05,(time-last)/1000);last=time;ctx.time+=dt
 const down=k=>keys[k]||taps[k]>time?1:0
 const dx=Math.max(down('KeyD'),down('ArrowRight'))-Math.max(down('KeyA'),down('ArrowLeft')),dz=Math.max(down('KeyS'),down('ArrowDown'))-Math.max(down('KeyW'),down('ArrowUp'))
 const {camera,scene}=ctx,p=camera.position,{sx,sz}=layout
 p.x=T.MathUtils.clamp(p.x+1.8*dt*(dx*Math.cos(angle)+dz*Math.sin(angle)),-1.82*sx,1.69*sx)
 p.z=T.MathUtils.clamp(p.z+1.8*dt*(dz*Math.cos(angle)-dx*Math.sin(angle)),-1.95*sz,1.95*sz)
 camera.rotation.set(tilt,angle,0,'YXZ')
 for(let fn of ctx.updatables)fn(dt,ctx.time)
 extra.forEach((obj,i)=>{obj.position.y=obj.userData.baseY+obj.userData.speed*Math.sin(ctx.time+i)})
 ctx.pipeline.render()
}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);downAt=[e.clientX,e.clientY,angle,tilt]}
canvas.onpointermove=e=>{if(!downAt)return;angle=downAt[2]-(e.clientX-downAt[0])*.005;tilt=T.MathUtils.clamp(downAt[3]-(e.clientY-downAt[1])*.005,-1.25,1.25)}
canvas.onpointerup=e=>{
 if(downAt&&Math.hypot(e.clientX-downAt[0],e.clientY-downAt[1])<6){
  const ray=new T.Raycaster;ray.layers.enableAll();ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},ctx.camera)
  if(ray.intersectObjects([post,...extra],true).length)$('storyText').click()
 }
 downAt=null
}
canvas.onpointercancel=()=>downAt=null
canvas.onwheel=e=>{ctx.camera.fov=T.MathUtils.clamp(ctx.camera.fov+e.deltaY*.04,35,86);ctx.camera.updateProjectionMatrix()}
function refresh(){
localStorage.grove=JSON.stringify(books);$('count').textContent=books.length+'권';$('count').prepend(createElement(BookOpen));$('quotes').textContent=books.reduce((v,b)=>v+b.q.length,0)+'개';$('quotes').prepend(createElement(Quote))
}
function village(jump=null,reset=false){
clear();$('leave').hidden=true;inside=null;refresh();$('home').lastChild.textContent='마을';$('scale').hidden=false
let list=[...books].sort((a,b)=>a.g.localeCompare(b.g)||a.a.localeCompare(b.a))
let ordered=[];while(list.length){let b=list.shift();ordered.push(b);let j=list.findIndex(o=>o.g===b.g);if(j<0)j=list.findIndex(o=>o.a===b.a);if(j>=0)ordered.push(...list.splice(j,1))}
canvas.hidden=true;trail.pause(false);for(let b of ordered)b.design=design(b);trail.load(ordered)
if(reset||jump)trail.home(ordered.indexOf(jump))
$('angle').lastChild.textContent='산책'
}
window.openVolume=b=>enter(b)
function loadTrail(){village(null,true)}
function enter(b,i=0){
$('modal').close();clear();trail.pause(true);canvas.hidden=false;$('hint').hidden=true;$('leave').hidden=false;inside=b;refresh();$('home').lastChild.textContent='나가기'
const q=b.q[i]||''
furnish(q,b)
$('story').hidden=false;$('titleBtn').textContent=b.t+' · '+b.p+'%  ✎';$('titleBtn').onclick=()=>edit(b)
$('storyText').textContent=q||'첫 문장으로 이 책의 풍경을 만들어 보세요'
$('storyText').onclick=()=>q?detail(b,i):feed('',b)
$('page').textContent=q?(i+1)+' / '+b.q.length:'문장 추가'
for(let [id,step] of [['prev',-1],['next',1]]){$(id).hidden=b.q.length<2;$(id).onclick=()=>enter(b,(i+step+b.q.length)%b.q.length)}
setView(0);resize()
}
$('angle').onclick=()=>{if(inside)setView((mode+1)%3);else $('angle').lastChild.textContent=trail.view()}
$('home').onclick=()=>village()
const movement=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight'])
function keyCode(e){return e.code&&e.code!=='Unidentified'?e.code:({'ㅈ':'KeyW','ㅁ':'KeyA','ㄴ':'KeyS','ㅇ':'KeyD',w:'KeyW',a:'KeyA',s:'KeyS',d:'KeyD'})[e.key.toLowerCase()]||e.key}
function stop(){trail.stop();keys={};taps={};target=null}
window.addEventListener('keydown',e=>{
 if($('modal').open||e.metaKey||e.ctrlKey||e.altKey||e.target.closest?.('input,select,textarea,[contenteditable]'))return
 let code=keyCode(e)
 if(movement.has(code)){if(!inside)trail.key(code,true);
  e.preventDefault();target=null
  if(!keys[code])taps[code]=performance.now()+110
  keys[code]=1
  $('hint').hidden=true
  return
 }
 if(e.key==='Escape'&&inside)village()
 if(!inside&&e.key==='Enter'&&!e.target.closest?.('button'))trail.near()
},true)
window.addEventListener('keyup',e=>{trail.key(keyCode(e),false);delete keys[keyCode(e)]},true)
window.addEventListener('blur',stop)
document.addEventListener('visibilitychange',stop)
$('modal').addEventListener('close',()=>{if(inside)canvas.focus({preventScroll:true})})
$('menu').onclick=()=>{
 show('책마을')
 for(let id of ['shelf','notes','info']){
 let el=row(id==='shelf'?'내 서재 · '+books.length+'권':id==='notes'?'문장함 · '+books.reduce((sum,b)=>sum+b.q.length,0)+'개':'조작 방법',() => $(id).click())
 el.prepend(createElement(icons[$(id).dataset.i]))
 }
 row('마을 처음 위치로',()=>{$('modal').close();loadTrail()})
}
setTimeout(()=>$('hint').hidden=true,5500)
$('leave').onclick=()=>village()
loadTrail();frame(0)
async function fetchSamples(){
 for(let [t,key] of [['코스모스','COSMOS'],['어린 왕자','어린 왕자']]){
  const b=books.find(o=>o.demo&&o.t===t&&!o.summary)
  if(!b)continue
  try{
   const info=key==='COSMOS'?await enrich({key:'/works/OL15829966W',source:'Open Library',url:'https://openlibrary.org/works/OL15829966W'}):await wikiBook(t)
   if(!info?.summary||b.t!==t||b.summary||!books.includes(b))continue
   Object.assign(b,{source:info.source,url:info.url,summary:info.summary,tags:info.tags})
   refresh()
   if(!inside&&!$('modal').open) village()
  }catch{}
 }
}
fetchSamples()

let timer
function toast(t){clearTimeout(timer);$('tip').textContent=t;timer=setTimeout(()=>$('tip').textContent='',3000)}
function show(title,html=''){stop();$('body').innerHTML='<h2></h2>'+html;$('body').firstChild.textContent=title;$('modal').showModal();$('modal').scrollTop=0}
$('close').onclick=()=>$('modal').close()
function row(text,fn,parent=$('body')){let e=document.createElement('button');e.className='row';e.textContent=text;e.onclick=fn;parent.append(e);return e}
$('info').onclick=()=>show('책마을 산책법','<p>방향키나 WASD로 걷고 화면을 드래그해 둘러보세요. 건물을 누르면 방에 들어가요.</p><p>책 추가에서 제목이나 ISBN으로 검색하고 작품을 선택하세요. 소개·주제어와 제목이 건물 종류를, 표지 색이 지붕 계열을, 독서 진도가 건물 높이를 정해요. 서재에서 수정 버튼을 누르면 근거와 출처를 볼 수 있어요.</p><p>오른쪽 아래 버튼으로 문장을 남기거나 글을 끌어 놓으세요. 방에서 문장을 넘기면 가구와 빛이 바뀌고, 벽의 글을 누르면 전문이 열려요. 기록은 현재 브라우저에 저장돼요.</p><p>마을 The Wild Between · 실내 Cozy Room · 건축 KayKit · 식물 Quaternius</p>')
$('shelf').onclick=()=>{show('내 서재');for(let b of books){let line=document.createElement('div');line.className='line';$('body').append(line);let e=row(b.t+' · '+b.a+' ('+b.g+')'+(b.demo?' · 예시':''),()=>enter(b),line);e.style.borderLeft='7px solid '+b.c;row(b.p+'% 수정',()=>edit(b),line).style.width='96px'}row('＋ 책 추가',()=>edit())}
$('notes').onclick=()=>{show('문장함');row('＋ 문장 저장',()=>feed());for(let b of books)b.q.forEach((q,i)=>row(q+'  — '+b.t,()=>detail(b,i)))}
function detail(b,i){show(b.t,'<p id=full></p>');$('full').textContent=b.q[i];row('문장 풍경 보기',()=>enter(b,i));row('문장 삭제',()=>{show('문장을 삭제할까요?');row('삭제하기',()=>{b.q.splice(i,1);enter(b)})})}
function feed(t='',b=inside){if(!books.length)return edit()
show('문장으로 방 바꾸기','<select id=which></select><textarea id=line rows=5 placeholder="기억하고 싶은 문장을 남겨 주세요"></textarea><button class=primary id=save>풍경 만들기</button>')
books.forEach((o,i)=>$('which').add(new Option(o.t,i,false,b===o)));$('line').value=t
$('save').onclick=()=>{let q=$('line').value.trim();if(!q)return $('line').focus();let book=books[$('which').value];book.q.unshift(q);enter(book);$('buddy').animate([{transform:'translateY(-20px) scale(1.2)'},{transform:'none'}],{duration:550});toast('문장을 방에 담았어요')}}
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
<input hidden type=file accept="image/*" capture=environment id=file><small id=status>검색어는 Open Library, Google Books, 한국어 위키백과로 전송돼요.</small><div id=results></div>
<input id=title placeholder="책 제목" maxlength=120><input id=author placeholder="작가"><div class=line><select id=genre><option>소설</option><option>과학</option><option>에세이</option><option>시</option></select><label style="white-space:nowrap">표지 색</label><input type=color id=color style="height:46px;padding:5px" value="#f18252"></div>
<div id=basis style="margin-top:12px"></div><p id=blurb style="font-size:14px;max-height:105px;overflow:auto;margin:8px 0"></p><a id=source target=_blank rel=noopener style="font-size:13px;color:#287456"></a><p>독서 진도 <b id=percent></b><input type=range id=range value=0></p>
<button id=save class=primary>저장하기</button> <button id=remove>책 삭제</button>`)
let status=$('status'),results=$('results'),query=$('query'),paint=$('color'),range=$('range'),scan=false
if(b){query.value=b.t;$('find').textContent='소개 검색';$('title').value=b.t;$('author').value=b.a;$('genre').value=b.g;paint.value=b.c;range.value=b.p}
$('remove').hidden=!b;$('remove').onclick=()=>{show('집과 문장을 모두 지울까요?');row('삭제하기',()=>{books.splice(books.indexOf(b),1);$('modal').close();village()})}
range.oninput=()=>$('percent').textContent=range.value+'%';range.oninput()
$('save').onclick=()=>{let t=$('title').value.trim();if(!t)return $('title').focus();let o=b||{q:[]};Object.assign(o,{summary:"",tags:"",url:"",source:"",...chosen,t,a:$('author').value.trim()||'작가 미상',g:$('genre').value,c:paint.value,p:+range.value});if(!b)books.push(o);$('modal').close();village(o);toast('독서 기록을 저장했어요')}
let chosen={summary:b?.summary||'',tags:b?.tags||'',source:b?.source||'',url:b?.url||''},serial=0
const preview=()=>{
 let d=design({...chosen,t:$('title').value,g:$('genre').value,c:paint.value})
 $('basis').textContent=d.name+' · '+d.words
 $('blurb').textContent=chosen.summary||chosen.tags?.slice(0,240)||'소개가 없으면 제목과 장르로 건물을 선택해요.'
 $('source').hidden=!chosen.source
 $('source').textContent=chosen.source+(chosen.source==='한국어 위키백과'?' · CC BY-SA · 원문':' 원문')
 $('source').href=/^https?:\/\//.test(chosen.url||'')?chosen.url:'#'
}
preview()
$('title').oninput=()=>{chosen={};serial++;$('save').disabled=false;preview()}
$('genre').onchange=preview
let request=0
async function search(){
 const q=query.value.trim()||$('title').value.trim();if(!q)return query.focus()
 const call=++request;serial++;$('save').disabled=false
 results.replaceChildren();status.textContent='작품과 소개를 찾고 있어요…'
 const list=await searchBooks(q)
 if(call!==request||!results.isConnected)return
 status.textContent=list.length?'책을 선택해 소개와 건물을 확인하세요.':'검색 결과가 없어요. 원제나 ISBN으로도 검색해 보세요.'
 list.forEach(o=>row(o.t+' · '+(o.a||o.source)+(o.a?' / '+o.source:''),async()=>{
  if(!results.isConnected)return
  let token=++serial
  results.replaceChildren()
  const old=$('title').value
  const same=b&&old===b.t&&q===old
  $('title').value=same?old:o.t
  if(!same&&(o.a||old!==o.t))$('author').value=o.a
  chosen={};preview();status.textContent='작품 소개를 불러오는 중…';$('save').disabled=true
  try{await enrich(o)}catch{}
  if(token!==serial||!results.isConnected)return
  chosen={summary:o.summary||'',tags:o.tags||'',source:o.source,url:o.url}
  const subjects=o.tags||''
  if(!same)$('genre').value=/science fiction/i.test(subjects)?'소설':/science|과학|astronomy/i.test(subjects)?'과학':/poetry|시집/i.test(subjects)?'시':/essay|에세이/i.test(subjects)?'에세이':'소설'
  status.textContent=o.summary?'작품 소개를 반영했어요.':o.tags?'소개가 없어 주제어를 반영했어요.':'소개가 없어 제목과 장르를 반영했어요.'
  $('save').disabled=false;preview()
  if(o.cover&&!same){let img=new Image;img.crossOrigin='anonymous';img.src=o.cover;try{await img.decode();if(token===serial)paint.value=color(img)}catch{}}
 },results))
}
$('find').onclick=search;query.onkeydown=e=>{if(e.key==='Enter')search()}
$('scan').onclick=()=>{scan=true;$('file').click()};$('photo').onclick=()=>{scan=false;$('file').click()}
$('file').onchange=async e=>{let file=e.target.files[0];if(!file)return;let url=URL.createObjectURL(file);status.textContent='사진을 읽고 있어요…'
try{if(scan){let code=(await new BrowserMultiFormatReader().decodeFromImageUrl(url)).getText();if(!/^97[89]\d{10}$/.test(code))throw Error();query.value=code;search()}else{let img=new Image;img.src=url;await img.decode();paint.value=color(img);status.textContent='표지 색을 적용했어요. 제목을 입력해 주세요.'}}catch{status.textContent='사진을 읽지 못했어요. 다시 찍거나 직접 입력하세요.'}finally{URL.revokeObjectURL(url);e.target.value=''}}
}
