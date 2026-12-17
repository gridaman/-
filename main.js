import {generateHeight} from './height.js'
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
return {hash,night:has(/밤|어둠|어두|우주|별(?!로|명|안간|반|다른|것|일)|달빛|달이|초승달|보름달|새벽|그리움|night|moon|star/i),sea:has(/바다|파도|호수|강물|물결|배를|해변|눈물|고래|ocean|sea|water/i),heart:has(/사랑|마음|소중|중요|그립|그리|보고 싶|연인|행복|따뜻|좋아|love/i),plant:has(/꽃|장미|봄|잎|나무|정원|씨앗|숲|피어|자라|희망|forest|flower/i),trip:has(/길|여행|낯선|기차|모험|떠나|걸어|걷|도시|꿈|자유|날아|journey|dream/i),rain:has(/빗|비가|비를|슬프|슬픔|울었|소나기|rain/i),snow:has(/눈이 내|눈송|겨울|눈꽃|첫눈|눈밭|snow/i),sun:has(/노을|하늘|태양|햇|아침|일몰|해가|sun/i),moon:has(/달[을빛이과은]|초승달|보름달|moon/i)}
}
let inside=null
const canvas=$('world')
canvas.tabIndex=0
$('portrait').remove();$('buddy').replaceChildren(createElement(NotebookPen));$('buddy').style.padding='13px'
function clear(){stop();$('story').hidden=true;$('labels').replaceChildren()}
function walk(q,b){
 const text=q||b.summary||b.t
 const v=read(text)
 const wet=/호숫|호수|강둑|강을|강이|냇가|개울|계곡물|물안개|물속|물 위|모래사장|해안가|부두|선착장|저수지|나루터|갈대밭|물새|바닷|바다|연못|파도|강가|강변|강물|시냇|해변|물가|물결|여울|물안개|고래|해안|물빛|수평선|ocean|lake|river|beach|pond|\bsea\b|shore/i.test(text)
 const forest=/솔밭|수풀|산책로|녹음이|가로수|삼림|숲|나무|고목|오솔길|잎|산림|솔향|밀림|forest|woods|tree/i.test(text)
 const mountain=/정상에|바위산|산을|산이|설산|골짜기|산길|산맥|산정|봉우리|산꼭대기|산에|절벽|능선|언덕|고개|mountain|ridge|peak|cliff/i.test(text)
 const type=wet?'lake':forest?'forest':mountain||v.snow?'ridge':v.plant||v.sun||v.heart||/초원|들판|들꽃|풀밭|꽃밭|들녘|벌판|평원|meadow|prairie/i.test(text)?'meadow':v.trip?'forest':v.night?'ridge':['forest','meadow','ridge'][v.hash%3]
 const night=v.night||v.moon||/달밤|자정|달 아래|별이|별을/.test(text)
 trail.arrive({...v,type,wet,night},generateHeight(101,101,v.hash))
 $('angle').lastChild.textContent='산책'
 return (v.rain?'비 내리는 ':v.snow?'눈 덮인 ':night?'별빛 아래 ':'')+({lake:'호숫가',forest:'숲길',ridge:'산등성이',meadow:'꽃들판'})[type]
}
function refresh(){
localStorage.grove=JSON.stringify(books);$('count').textContent=books.length+'권';$('count').prepend(createElement(BookOpen));$('quotes').textContent=books.reduce((v,b)=>v+b.q.length,0)+'개';$('quotes').prepend(createElement(Quote))
}
function village(jump=null,reset=false){
clear();$('leave').hidden=true;inside=null;refresh();$('home').lastChild.textContent='마을';$('scale').hidden=false
let list=[...books].sort((a,b)=>a.g.localeCompare(b.g)||a.a.localeCompare(b.a))
let ordered=[];while(list.length){let b=list.shift();ordered.push(b);let j=list.findIndex(o=>o.g===b.g);if(j<0)j=list.findIndex(o=>o.a===b.a);if(j>=0)ordered.push(...list.splice(j,1))}
trail.leave();for(let b of ordered)b.design=design(b);trail.load(ordered)
if(reset||jump)trail.home(ordered.indexOf(jump))
$('angle').lastChild.textContent=trail.viewName()
}
window.openVolume=b=>enter(b)
function loadTrail(){village(null,true)}
function enter(b,i=0){
$('modal').close();clear();$('hint').hidden=true;$('leave').hidden=false;inside=b;refresh();$('home').lastChild.textContent='나가기'
const q=b.q[i]||''
const where=walk(q,b)
$('story').hidden=false;$('titleBtn').textContent=b.t+' · '+b.p+'%  ✎';$('titleBtn').onclick=()=>edit(b)
$('storyText').textContent=q||'첫 문장을 남겨 풍경을 바꿔 보세요'
$('storyText').onclick=()=>q?detail(b,i):feed('',b)
$('page').textContent=where+' · '+(q?(i+1)+' / '+b.q.length:'문장 추가')
for(let [id,step] of [['prev',-1],['next',1]]){$(id).hidden=b.q.length<2;$(id).onclick=()=>enter(b,(i+step+b.q.length)%b.q.length)}

}
$('angle').onclick=()=>{$('angle').lastChild.textContent=trail.view()}
$('home').onclick=()=>village()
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
 if(e.key==='Escape'&&inside)village()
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
$('leave').onclick=()=>village()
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
$('info').onclick=()=>show('책마을 산책법','<p>방향키나 WASD로 걷고 화면을 드래그해 둘러보세요. 건물을 누르면 저장한 문장 속 풍경으로 이동해요. 길을 누르거나 WASD로 걷고 Shift로 달려 보세요.</p><p>책 추가에서 제목이나 ISBN으로 검색하고 작품을 선택하세요. 소개·주제어와 제목이 건물 종류를, 표지 색이 지붕 계열을, 독서 진도가 건물 높이를 정해요. 서재에서 수정 버튼을 누르면 근거와 출처를 볼 수 있어요.</p><p>오른쪽 아래 버튼으로 문장을 남기거나 글을 끌어 놓으세요. 문장을 넘기면 지형과 날씨가 바뀌고 문장을 누르면 전문이 열려요. 나가기 또는 Esc로 마을에 돌아와요. 기록은 현재 브라우저에 저장돼요.</p><p>마을 The Wild Between · 지형 Three.js Terrain · 건축 KayKit · 식물 Quaternius</p>')
$('shelf').onclick=()=>{show('내 서재');for(let b of books){let line=document.createElement('div');line.className='line';$('body').append(line);let e=row(b.t+' · '+b.a+' ('+b.g+')'+(b.demo?' · 예시':''),()=>enter(b),line);e.style.borderLeft='7px solid '+b.c;row(b.p+'% 수정',()=>edit(b),line).style.width='96px'}row('＋ 책 추가',()=>edit())}
$('notes').onclick=()=>{show('문장함');row('＋ 문장 저장',()=>feed());for(let b of books)b.q.forEach((q,i)=>row(q+'  — '+b.t,()=>detail(b,i)))}
function detail(b,i){show(b.t,'<p id=full></p>');$('full').textContent=b.q[i];row('문장 풍경 보기',()=>enter(b,i));row('문장 삭제',()=>{show('문장을 삭제할까요?');row('삭제하기',()=>{b.q.splice(i,1);enter(b)})})}
function feed(t='',b=inside){if(!books.length)return edit()
show('문장 속으로 떠나기','<select id=which></select><textarea id=line rows=5 placeholder="기억하고 싶은 문장을 남겨 주세요"></textarea><button class=primary id=save>풍경 만들기</button>')
books.forEach((o,i)=>$('which').add(new Option(o.t,i,false,b===o)));$('line').value=t
$('save').onclick=()=>{let q=$('line').value.trim();if(!q)return $('line').focus();let book=books[$('which').value];book.q.unshift(q);enter(book);$('buddy').animate([{transform:'translateY(-20px) scale(1.2)'},{transform:'none'}],{duration:550});toast('문장을 저장했어요')}}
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
