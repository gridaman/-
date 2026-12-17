import {generateHeight} from './height.js'
import {design,searchBooks,enrich,wikiBook} from './books.js'
import {BookOpen,Camera,CircleHelp,Plus,Minus,Library,NotebookPen,House,X,Quote,createElement} from 'lucide'
import {BrowserMultiFormatReader} from '@zxing/library'
import {readSentence,classifyBook,describe,warm,onProgress,aiReady} from './ai.js'
const $=id=>document.getElementById(id), icons={BookOpen,Camera,CircleHelp,Plus,Minus,Library,NotebookPen,House,X}
document.querySelectorAll('[data-i]').forEach(e=>e.prepend(createElement(icons[e.dataset.i])))
let books=JSON.parse(localStorage.grove||'null')||[
['어린 왕자','앙투안 드 생텍쥐페리','소설','#ed7655',100,['가장 중요한 건 눈에 보이지 않아.','사막이 아름다운 건 어딘가에 우물을 숨기고 있기 때문이야.'],'planet'],
['코스모스','칼 세이건','과학','#608ed4',74,['우리는 별의 물질로 만들어졌다.'],'observatory'],
['여행의 이유','김영하','에세이','#38a68c',53,['낯선 곳에서 나의 일상을 돌아본다.'],'inn'],
['서시','윤동주','시','#e885a2',100,['죽는 날까지 하늘을 우러러 한 점 부끄럼이 없기를.','오늘 밤에도 별이 바람에 스치운다.'],'windmill']
].map(([t,a,g,c,p,q,k])=>({t,a,g,c,p,q,k,kBy:'preset',demo:true}))
let inside=null
const canvas=$('world')
canvas.tabIndex=0
$('portrait').remove();$('buddy').replaceChildren(createElement(NotebookPen));$('buddy').style.padding='13px'
function clear(){stop();$('story').hidden=true;$('labels').replaceChildren()}
let travel=0
async function walk(q,b){
 const text=q||b.summary||b.t,ticket=++travel
 busy(aiReady()?'AI가 문장의 맥락과 분위기를 읽고 있어요…':'AI 모델을 처음 불러오는 중이에요…')
 const R=await readSentence(text)
 if(ticket!==travel)return null
 const seed=Array.from(text).reduce((s,c)=>(s*31+c.codePointAt(0))>>>0,71)
 window.enterWorld(R,text,generateHeight(101,101,seed))
 busy()
 $('angle').lastChild.textContent='산책'
 return {...describe(R),by:R.by}
}
let busyTimer
function busy(text){clearTimeout(busyTimer);const el=$('busy');if(!text){el.hidden=true;return}busyTimer=setTimeout(()=>{el.hidden=false},120);$('busyText').textContent=text}
onProgress((p,label)=>{const el=$('busyBar');if(el)el.style.width=Math.round(p*100)+'%';if(!$('busy').hidden&&label)$('busyText').textContent=label+(p<1?' '+Math.round(p*100)+'%':'')})
function refresh(){
localStorage.grove=JSON.stringify(books);$('count').textContent=books.length+'권';$('count').prepend(createElement(BookOpen));$('quotes').textContent=books.reduce((v,b)=>v+b.q.length,0)+'개';$('quotes').prepend(createElement(Quote))
}
function village(jump=null,reset=false){
clear();closeDoor();travel++;busy();$('leave').hidden=true;inside=null;room=null;refresh();$('home').lastChild.textContent='마을';$('scale').hidden=false
let list=[...books].sort((a,b)=>a.g.localeCompare(b.g)||a.a.localeCompare(b.a))
let ordered=[];while(list.length){let b=list.shift();ordered.push(b);let j=list.findIndex(o=>o.g===b.g);if(j<0)j=list.findIndex(o=>o.a===b.a);if(j>=0)ordered.push(...list.splice(j,1))}
trail.leave();for(let b of ordered)b.design=design(b);trail.load(ordered)
if(reset||jump)trail.home(ordered.indexOf(jump))
$('angle').lastChild.textContent=trail.viewName()
}
window.openVolume=b=>askDoor(b)
window.onFrame=(b,i)=>i<0?feed('',b):enter(b,i)
function loadTrail(){village(null,true)}
// AI reads each book once to choose its building and surroundings
async function readBooks(){
 let changed=false
 for(const b of books){if(b.kBy==='ai'||!books.includes(b))continue
  const r=await classifyBook(b).catch(()=>null);if(!r)break
  if(b.kBy!=='preset')b.k=r.k
  b.kp=r.kp;b.ks=r.ks;b.kBy='ai';changed=true
 }
 if(!changed)return
 refresh()
 if(!inside&&!$('modal').open&&$('door').hidden)village()
}
setTimeout(()=>warm().then(ok=>ok&&readBooks()),2500)
let room=null
function closeDoor(){const d=$('door');d.hidden=true;delete d.dataset.open}
function askDoor(b){
 if(!b||inside)return
 window.doorPose?.(b)
 const d=$('door');d.hidden=false;d.dataset.open=1
 $('doorTitle').textContent='『'+b.t+'』 · '+(window.conceptName?.(b.k||window.conceptFromRule?.(design(b).id))||'책의 집')
 $('doorText').textContent=b.q.length?'문장 '+b.q.length+'개가 벽에 걸려 있어요.':'아직 걸린 문장이 없어요.'
 $('doorYes').onclick=()=>{closeDoor();goRoom(b,null,true)}
 $('doorNo').onclick=()=>{closeDoor();canvas.focus({preventScroll:true})}
 setTimeout(()=>$('doorYes').focus({preventScroll:true}),30)
}
async function goRoom(b,from=null,opening=false){
 $('modal').close();clear();closeDoor();travel++;$('hint').hidden=true;$('leave').hidden=false;inside=b;room=b;refresh();$('home').lastChild.textContent='마을로'
 if(opening){const f=$('fade');f.hidden=false;f.classList.add('on');await new Promise(r=>setTimeout(r,420))}
 const info=await window.enterRoom(b,{fromFrame:from})
 if(opening){const f=$('fade');f.classList.remove('on');setTimeout(()=>f.hidden=true,500)}
 $('story').hidden=false;$('titleBtn').textContent=b.t+' · '+info.name+'  ✎';$('titleBtn').onclick=()=>edit(b)
 $('storyText').textContent=b.q.length?'벽에 걸린 문장 액자를 누르면, 그 문장이 그리는 세계로 들어가요':'액자를 눌러 첫 문장을 걸어 보세요'
 $('storyText').onclick=()=>b.q.length?enter(b,0):feed('',b)
 $('page').textContent='방 안 · 문장 '+b.q.length+'개 · Esc 또는 나가기로 마을로'
 $('chips').replaceChildren();$('prev').hidden=$('next').hidden=true
}
async function enter(b,i=0){
 $('modal').close();clear();closeDoor();$('hint').hidden=true;$('leave').hidden=false;inside=b;room=null;refresh();$('home').lastChild.textContent='방으로'
 const q=b.q[i]||''
 $('story').hidden=false;$('titleBtn').textContent=b.t+' · '+b.p+'%  ✎';$('titleBtn').onclick=()=>edit(b)
 $('storyText').textContent=q||'첫 문장을 남겨 풍경을 바꿔 보세요'
 $('storyText').onclick=()=>q?detail(b,i):feed('',b)
 $('page').textContent='AI가 읽는 중…';$('chips').replaceChildren()
 for(let [id,step] of [['prev',-1],['next',1]]){$(id).hidden=b.q.length<2;$(id).onclick=()=>enter(b,(i+step+b.q.length)%b.q.length)}
 const where=await walk(q,b)
 if(!where||inside!==b)return
 $('page').textContent=where.name+' · '+(q?(i+1)+' / '+b.q.length:'문장 추가')
 $('chips').replaceChildren(...[(where.by==='ai'?'AI 해석':'단어 해석'),...where.chips].map((t,j)=>{const e=document.createElement('span');e.textContent=t;if(!j)e.className='lead';return e}))
}
$('angle').onclick=()=>{$('angle').lastChild.textContent=trail.view()}
$('home').onclick=()=>room===null&&inside?goRoom(inside):village(inside||null)
const movement=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight'])
function keyCode(e){return e.code&&e.code!=='Unidentified'?e.code:({'ㅈ':'KeyW','ㅁ':'KeyA','ㄴ':'KeyS','ㅇ':'KeyD',w:'KeyW',a:'KeyA',s:'KeyS',d:'KeyD'})[e.key.toLowerCase()]||e.key}
function stop(){trail.stop()}
window.addEventListener('keydown',e=>{
 if($('modal').open||e.metaKey||e.ctrlKey||e.altKey||e.target.closest?.('input,select,textarea,[contenteditable]'))return
 let code=keyCode(e)
 if(e.code==='ShiftLeft'||e.code==='ShiftRight')trail.key('Shift',true)
 if(movement.has(code)){trail.key(code,true);
  e.preventDefault()
  $('hint').hidden=true
  return
 }
 if(e.key==='Escape'&&!$('door').hidden){closeDoor();return}
 if(e.key==='Escape'&&inside){room?village(room):goRoom(inside);return}
 if(room&&e.key==='Enter'&&!e.target.closest?.('button')){const f=window.nearFrame?.();if(f!=null)return f<0?feed('',room):enter(room,f);return $('storyText').click()}
 if(inside&&e.key==='Enter'&&!e.target.closest?.('button'))$('storyText').click()
 if(!inside&&e.key==='Enter'&&!e.target.closest?.('button'))trail.near()
},true)
window.addEventListener('keyup',e=>{trail.key(e.key==='Shift'?'Shift':keyCode(e),false)},true)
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
$('leave').onclick=()=>room?village(room):goRoom(inside)
loadTrail()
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
$('info').onclick=()=>show('책마을 산책법','<p>방향키나 WASD로 걷고 화면을 드래그해 둘러보세요. 건물 문 앞에 서거나 건물을 누르면 “문 안으로 들어갈까요?”가 떠요. 들어가면 책의 내용으로 꾸민 방이 있고, 벽에는 남긴 문장이 액자로 걸려 있어요.</p><p>액자를 누르면 AI가 그 문장의 맥락과 분위기(장소·시간·날씨·계절·감정·속도)를 읽어 문장마다 다른 세계를 만들어요. AI는 브라우저 안에서만 실행되고 문장은 어디에도 전송되지 않아요.</p><p>책을 추가하면 AI가 제목·소개·주제어를 읽어 건물의 콘셉트를 정해요. 표지 색은 깃발과 지붕 계열을, 독서 진도는 건물 높이를 정해요.</p><p>마을 The Wild Between · 하늘·바다·스프라이트 three.js 예제 · 건축·가구 KayKit · 식물 Quaternius · 문장 AI multilingual-e5-small</p>')
$('shelf').onclick=()=>{show('내 서재');for(let b of books){let line=document.createElement('div');line.className='line';$('body').append(line);let e=row(b.t+' · '+b.a+' ('+b.g+')'+(b.demo?' · 예시':''),()=>enter(b),line);e.style.borderLeft='7px solid '+b.c;row(b.p+'% 수정',()=>edit(b),line).style.width='96px'}row('＋ 책 추가',()=>edit())}
$('notes').onclick=()=>{show('문장함');row('＋ 문장 저장',()=>feed());for(let b of books)b.q.forEach((q,i)=>row(q+'  — '+b.t,()=>detail(b,i)))}
function detail(b,i){show(b.t,'<p id=full></p>');$('full').textContent=b.q[i];row('문장 풍경 보기',()=>enter(b,i));row('문장 삭제',()=>{show('문장을 삭제할까요?');row('삭제하기',()=>{b.q.splice(i,1);enter(b)})})}
function feed(t='',b=inside){if(!books.length)return edit()
show('문장 속으로 떠나기','<select id=which></select><textarea id=line rows=5 placeholder="기억하고 싶은 문장을 남겨 주세요"></textarea><button class=primary id=save>풍경 만들기</button>')
books.forEach((o,i)=>$('which').add(new Option(o.t,i,false,b===o)));$('line').value=t
$('save').onclick=()=>{let q=$('line').value.trim();if(!q)return $('line').focus();let book=books[$('which').value];book.q.unshift(q);refresh();enter(book,0);$('buddy').animate([{transform:'translateY(-20px) scale(1.2)'},{transform:'none'}],{duration:550});toast('문장을 저장했어요')}}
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
$('save').onclick=()=>{let t=$('title').value.trim();if(!t)return $('title').focus();let o=b||{q:[]};Object.assign(o,{summary:"",tags:"",url:"",source:"",...chosen,t,a:$('author').value.trim()||'작가 미상',g:$('genre').value,c:paint.value,p:+range.value});if(!b)books.push(o);if(!b||o.t!==b.t||chosen.summary)o.kBy=null;$('modal').close();village(o);toast('독서 기록을 저장했어요');readBooks()}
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
