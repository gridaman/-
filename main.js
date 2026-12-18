import {generateHeight} from './height.js'
import {design,searchBooks,enrich,wikiBook,keys,setKeys,pagesFor,guessGenre} from './books.js'
import {initLibrary} from './library.js'
import {initSound,sound} from './sound.js'
import {initCursor} from './cursor.js'
import {BookOpen,Camera,CircleHelp,Plus,Minus,Library,NotebookPen,House,X,Quote,Bookmark,Flame,Crown,ChartNoAxesColumn,UserRound,Undo2,Search,DoorOpen,Map as MapIcon,ListChecks,PenLine,Feather,Compass,Ellipsis,createElement} from 'lucide'
import {BrowserMultiFormatReader} from '@zxing/library'
import {readSentence,classifyBook,describe,warm,onProgress,aiReady,pickEmblem} from './ai.js'
const $=id=>document.getElementById(id), icons={BookOpen,Camera,CircleHelp,Plus,Minus,Library,NotebookPen,House,X}
document.querySelectorAll('[data-i]').forEach(e=>e.prepend(createElement(icons[e.dataset.i])))
initSound()
initCursor(()=>sound.play('hover'))
// covers for the starter books (and anyone who adds the same title): Aladin's cover images, linked, not copied
const A='https://image.aladin.co.kr/product/'
const PRESET_COVER={'어린 왕자':A+'6853/49/cover500/8932917248_2.jpg','코스모스':A+'54/7/cover500/898371154x_2.jpg','여행의 이유':A+'18827/60/cover500/8954655971_3.jpg',
 '서시':A+'7236/94/cover500/s632636015_1.jpg','데미안':A+'2174/21/cover500/8954620140_3.jpg','이기적 유전자':A+'85/51/cover500/8932471118_1.jpg','노인과 바다':A+'1452/24/cover500/8937462788_3.jpg'}
const DEMO_EM={'어린 왕자':'wateringcan','코스모스':'binocular','여행의 이유':'suitcase','서시':'oillamp','데미안':'bust','이기적 유전자':'chemistry'}
let books=JSON.parse(localStorage.grove||'null')||[
['어린 왕자','앙투안 드 생텍쥐페리','소설','#ed7655',[150,150],['가장 중요한 건 눈에 보이지 않아.','사막이 아름다운 건 어딘가에 우물을 숨기고 있기 때문이야.'],'planet'],
['코스모스','칼 세이건','과학','#608ed4',[533,720],['우리는 별의 물질로 만들어졌다.'],'observatory'],
['여행의 이유','김영하','에세이','#38a68c',[117,220],['낯선 곳에서 나의 일상을 돌아본다.'],'inn'],
['서시','윤동주','시','#e885a2',[160,160],['죽는 날까지 하늘을 우러러 한 점 부끄럼이 없기를.','오늘 밤에도 별이 바람에 스치운다.'],'windmill'],
['데미안','헤르만 헤세','소설','#c9a227',[84,240],['새는 알에서 나오려고 투쟁한다. 알은 세계이다.'],null],
['이기적 유전자','리처드 도킨스','과학','#7a9e3a',[76,632],['우리는 생존 기계다. 유전자라는 이기적인 분자를 보존하도록 맹목적으로 프로그램된 로봇 운반자다.'],null]
].map(([t,a,g,c,[read,total],q,k])=>({t,a,g,c,p:Math.round(read/total*100),read,total,q,k,kBy:k?'preset':null,demo:true,em:DEMO_EM[t],emBy:'preset'}))
// reading progress in pages: total > 0 means pages are tracked, p (%) follows them
const pageOf=b=>b.total>0?Math.min(b.total,Math.max(0,b.read??Math.round(b.total*b.p/100))):null
function pageText(b){const r=pageOf(b);return r==null?b.p+'%':r+' / '+b.total+'쪽'}
function setPages(b,read,total){total=Math.max(0,Math.round(+total||0));if(total>0){read=Math.min(total,Math.max(0,Math.round(+read||0)));b.total=total;b.read=read;b.p=Math.round(read/total*100)}else{delete b.total;delete b.read}}
window.pageText=pageText
const GENRES=['소설','시','에세이','과학','인문','역사','판타지','추리','자기계발','예술']
const play=()=>window.play
// reading journal: dated entries on the book (b.log) and on each saved sentence (card.log), newest first
const esc=t=>String(t??'').replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]))
const fmtDay=at=>new Date(at).toLocaleDateString('ko-KR',{year:'numeric',month:'long',day:'numeric'})
function cardOf(b,q){const c={...(play()?.cards()[play().keyOf(b,q)]||{})};if(!c.log&&c.note)c.log=[{at:c.at||Date.now(),text:c.note}];return c}
function touch(b){b.upd=Date.now()}
function addCardLog(b,q,text,page){const c=cardOf(b,q);play().saveCard(play().keyOf(b,q),{log:[{at:Date.now(),text,page:page||null},...(c.log||[])],note:text});touch(b);markDay();refresh()}
function entryCount(){const all=play()?.cards()||{};let n=0;for(const b of books){n+=(b.log||[]).length;for(const q of b.q){const c=all[play()?.keyOf(b,q)];n+=c?.log?.length||(c?.note?1:0)}}return n}
function timeline(log,el){
 if(!log.length){const s=document.createElement('small');s.className='empty';s.textContent='아직 남긴 감상이 없어요. 다시 읽을 때마다 적어 두면 생각이 바뀐 흔적이 여기 쌓여요.';el.append(s);return}
 for(const e of log){const d=document.createElement('div');d.className='entry';d.innerHTML='<small></small><p></p>';d.firstChild.textContent=fmtDay(e.at)+(e.page?' · '+e.page+'쪽':'');d.lastChild.textContent=e.text;el.append(d)}
}
function entryForm(box,label,save,page){
 const f=document.createElement('div');f.className='entryform'
 f.innerHTML='<textarea rows=3></textarea><div class=line><input type=number inputmode=numeric min=0 placeholder="읽던 쪽"><button class=primary></button></div>'
 const [ta,pg,bt]=[f.querySelector('textarea'),f.querySelector('input'),f.querySelector('button')]
 ta.placeholder=label;if(page)pg.value=page;bt.textContent='기록 남기기'
 bt.onclick=()=>{const t=ta.value.trim();if(!t)return ta.focus();save(t,+pg.value||null)}
 box.append(f);return ta
}
function journal(b){
 const log=b.log||[]
 show('감상 일지',`<p class=sub>『${esc(b.t)}』 · ${esc(b.a||'')} · ${pageText(b)} · 감상 ${log.length}편</p><div id=jform></div><h3>지난 기록</h3><div class=timeline id=jlist></div><h3>벽에 건 문장</h3><div id=jq></div>`)
 entryForm($('jform'),'오늘 읽은 부분에서 남기고 싶은 생각',(t,pg)=>{b.log=[{at:Date.now(),text:t,page:pg},...log];touch(b);markDay();refresh();journal(b);toast('감상 일지에 남겼어요')},pageOf(b))
 timeline(log,$('jlist'))
 b.q.forEach((q,i)=>{const n=(cardOf(b,q).log||[]).length;row('“'+q+'”'+(n?' · 감상 '+n:''),()=>detail(b,i),$('jq'))})
 ico(row('새 문장 걸기',()=>feed('',b),$('jq')),Plus)
}
// reading streak and bookmarks (earned by completing a sentence's world)
let stats=JSON.parse(localStorage['grove-stats']||'null')||{days:[],marks:0}
const today=()=>new Date().toLocaleDateString('sv-SE')
function markDay(){const d=today();if(!stats.days.includes(d)){stats.days.push(d);stats.days=stats.days.slice(-400)}saveStats()}
function streak(){let n=0,d=new Date();if(!stats.days.includes(today()))d.setDate(d.getDate()-1);while(stats.days.includes(d.toLocaleDateString('sv-SE'))){n++;d.setDate(d.getDate()-1)}return n}
function saveStats(){localStorage['grove-stats']=JSON.stringify(stats);renderMarks()}
function renderMarks(){let el=$('marks');if(!el){el=document.createElement('div');el.id='marks';$('menu').after(el)}
 const crown=books.filter(b=>b.p>=100).length
 el.replaceChildren(...[[Bookmark,'감상 '+entryCount(),'남긴 감상'],[Flame,streak()+'일 연속','연속 독서일'],[Crown,'완독 '+crown,'완독한 책']].map(([ic,v,t])=>{const s=document.createElement('span');s.title=t;s.append(createElement(ic),String(v));return s}))}
let inside=null
const canvas=$('world')
canvas.tabIndex=0
$('portrait').remove();$('buddy').replaceChildren(createElement(NotebookPen));$('buddy').style.padding='13px'
function clear(){stop();play()?.stopHunt();$('story').hidden=true;$('hunt').hidden=true;$('labels').replaceChildren()}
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
localStorage.grove=JSON.stringify(books);renderMarks();$('count').textContent=books.length+'권';$('count').prepend(createElement(BookOpen));$('quotes').textContent=books.reduce((v,b)=>v+b.q.length,0)+'개';$('quotes').prepend(createElement(Quote));renderDock()
}
function village(jump=null,reset=false){
if(inside)sound.play('home');sound.scene('village');clear();closeDoor();travel++;busy();$('leave').hidden=true;inside=null;room=null;refresh();$('home').lastChild.textContent='마을';$('scale').hidden=false
let list=[...books].sort((a,b)=>a.g.localeCompare(b.g)||a.a.localeCompare(b.a))
let ordered=[];while(list.length){let b=list.shift();ordered.push(b);let j=list.findIndex(o=>o.g===b.g);if(j<0)j=list.findIndex(o=>o.a===b.a);if(j>=0)ordered.push(...list.splice(j,1))}
trail.leave();for(let b of ordered)b.design=design(b);trail.load(ordered)
if(reset||jump)trail.home(ordered.indexOf(jump))
$('angle').lastChild.textContent=trail.viewName()
}
window.openVolume=b=>askDoor(b)
// Reading quests: small prompts that open as the book's level rises, so reading becomes something you do,
// not only something you record. Answers are kept on the book (b.quests) and in its journal.
const QUESTS=[
 {id:'first',lv:0,title:'첫인상',ask:'이 책을 펼친 이유, 또는 첫 장을 읽은 느낌을 한 줄로 남겨요.'},
 {id:'person',lv:1,title:'인물 수첩',ask:'가장 마음이 쓰이는 인물(또는 저자의 목소리)과 그 이유를 적어요. 인물 수첩에도 함께 남아요.'},
 {id:'question',lv:2,title:'질문 하나',ask:'읽다가 생긴 질문 하나를 적어 두세요. 다 읽은 뒤 스스로 답하게 돼요.'},
 {id:'against',lv:3,title:'반대편에 서기',ask:'동의하기 어렵거나 불편했던 대목과, 왜 그렇게 느꼈는지 적어요.'},
 {id:'life',lv:4,title:'내 삶에 비추기',ask:'이 책이 떠올리게 한 나의 경험이나 사람을 적어요.'},
 {id:'catch',lv:5,title:'건진 것 한 줄',ask:'줄거리를 다시 보기 전에, 이 책에서 내가 건진 것을 먼저 한 줄로 떠올려 적어요.'}
]
window.readingQuests=QUESTS
function questsOf(b){return b.quests||(b.quests={})}
function questState(b){const L=window.bookLevel?.(b.p)??0,q=questsOf(b);return QUESTS.map(x=>({...x,done:!!q[x.id],open:L>=x.lv,ans:q[x.id]}))}
window.questState=questState
// Reading quests as a card game: one card at a time, flipped open, answered in one or two small taps,
// then stamped. Every stamp also adds a piece to the book's street corner in the village.
const PLAY={
 first:{hint:'첫 장을 넘긴 마음을 기록해요',steps:[{type:'chips',key:'mood',ask:'이 책의 첫 느낌은?',opts:['설렘','궁금함','낯섦','편안함','먹먹함','웃김','어려움','지루함']},{type:'text',key:'text',ask:'왜 그렇게 느꼈는지 한 줄로',ph:'예: 첫 문장부터 …',optional:true}]},
 person:{hint:'책 속 한 사람을 수첩에 붙잡아 둬요',steps:[{type:'input',key:'name',ask:'가장 마음이 쓰이는 인물은?',ph:'인물 이름 (저자도 좋아요)'},{type:'chips',key:'feel',ask:'그 인물에게 나는…',opts:['응원해요','궁금해요','불편해요','닮았어요','안쓰러워요']},{type:'text',key:'text',ask:'그 인물을 한 줄로 소개해요',ph:'예: 늘 길을 묻는 사람',optional:true}]},
 question:{hint:'읽으며 생긴 질문 하나를 남겨요',steps:[{type:'starter',key:'start',ask:'어떤 질문으로 시작할까요?',opts:['왜 …했을까?','만약 …였다면?','…는 무엇을 뜻할까?','나라면 어땠을까?']},{type:'text',key:'text',ask:'질문을 완성해요'}]},
 against:{hint:'한 문장을 반대편에서 읽어 봐요',steps:[{type:'scale',key:'agree',ask:'이 문장에 얼마나 동의해요?'},{type:'text',key:'text',ask:'반대편 사람이라면 뭐라고 말할까요?'}]},
 life:{hint:'책과 내 삶이 겹친 곳을 찾아요',steps:[{type:'chips',key:'what',ask:'이 책이 무엇을 떠올리게 했나요?',opts:['어떤 사람','어떤 장소','어떤 시절','내 선택','내 습관']},{type:'text',key:'text',ask:'그 이야기를 한 줄로'}]},
 catch:{hint:'줄거리를 다시 보기 전에 먼저 떠올려요',steps:[{type:'recall',key:'answered',ask:'처음 남긴 질문, 지금은 답할 수 있나요?',opts:['답할 수 있어요','아직 모르겠어요']},{type:'text',key:'text',ask:'이 책에서 건진 것 한 줄'}]}
}
function compose(id,d){return id==='first'?d.mood+(d.text?' — '+d.text:''):id==='person'?d.name+' · '+d.feel+(d.text?' — '+d.text:''):id==='against'?'동의 '+d.agree+'/5 — '+d.text:id==='life'?d.what+' — '+d.text:id==='catch'?(d.answered?'('+d.answered+') ':'')+d.text:d.text}
function quizFor(b){const qs=(b.q||[]).filter(q=>q.replace(/\s/g,'').length>=6);if(!qs.length)return null
 const q=qs[Math.floor(Math.random()*qs.length)],words=q.split(/\s+/),cand=words.map((w,i)=>({w:w.replace(/[.,!?…"'“”‘’]/g,''),i})).filter(o=>o.w.length>=2)
 if(!cand.length)return null
 const pick=cand.sort((a,c)=>c.w.length-a.w.length)[Math.floor(Math.random()*Math.min(2,cand.length))]
 const pool=[...new Set(books.flatMap(o=>o.q||[]).join(' ').split(/\s+/).map(w=>w.replace(/[.,!?…"'“”‘’]/g,'')).filter(w=>w.length>=2&&w!==pick.w)),'마음','시간','바다','사람','하늘','눈물','약속']
 const opts=[pick.w];while(opts.length<3){const w=pool[Math.floor(Math.random()*pool.length)];if(!opts.includes(w))opts.push(w)}
 opts.sort(()=>Math.random()-.5)
 return {q,blank:words.map((w,i)=>i===pick.i?w.replace(pick.w,'＿＿＿'):w).join(' '),answer:pick.w,opts}}
function quests(b,focus=null){
 $('modal').close();document.getElementById('qgame')?.remove();stop()
 const st=()=>questState(b)
 let idx=focus!=null?focus:Math.max(0,st().findIndex(x=>x.open&&!x.done)),step=0,data={},flipped=false
 if(idx<0)idx=0
 const box=document.createElement('div');box.id='qgame';box.style.setProperty('--bc',b.c||'#b0492a')
 box.innerHTML=`<div class=qsheet role=dialog aria-modal=true aria-label="읽기 퀘스트"><div class=qhead><div><small>읽기 퀘스트</small><b></b></div><button class=qx aria-label="닫기">닫기</button></div><div class=stamps></div><div class=stage></div><div class=qfoot><button class=ppl></button><span class=qprog></span></div></div>`
 document.body.append(box);box.querySelector('.qhead b').textContent='『'+b.t+'』'
 const close=()=>{box.remove();removeEventListener('keydown',key,true);if(inside)canvas.focus({preventScroll:true});else if(window.__questsChanged){window.__questsChanged=false;village(b)}}
 const key=e=>{if(e.key==='Escape'){e.stopPropagation();close()}}
 addEventListener('keydown',key,true);box.querySelector('.qx').onclick=close;box.onclick=e=>{if(e.target===box)close()}
 box.querySelector('.ppl').onclick=()=>{close();peopleBook(b)}
 function stamps(){const nav=box.querySelector('.stamps');nav.replaceChildren()
  st().forEach((x,i)=>{const s=document.createElement('button');s.className='stamp'+(x.done?' done':'')+(x.open?'':' locked')+(i===idx?' on':'');s.innerHTML='<i></i><span></span>';s.querySelector('span').textContent=x.title;s.querySelector('i').textContent=x.done?'✓':x.open?String(i+1):'Lv'+x.lv;s.onclick=()=>{idx=i;step=0;data={};flipped=false;draw()};nav.append(s)})
  const z=document.createElement('button');z.className='stamp quiz'+(idx==='quiz'?' on':'');z.innerHTML='<i>?</i><span>빈칸 퀴즈</span>';z.onclick=()=>{idx='quiz';draw()};nav.append(z)
  const n=st().filter(x=>x.done).length;box.querySelector('.qprog').textContent='도장 '+n+' / '+QUESTS.length+(b.quiz?' · 퀴즈 '+b.quiz+'회 정답':'')
  box.querySelector('.ppl').textContent='인물 수첩 '+((b.people||[]).length)+'명'}
 function card(cls,html){const stage=box.querySelector('.stage'),c=document.createElement('div');c.className='qcard '+cls;c.innerHTML=html;stage.replaceChildren(c);return c}
 function draw(){stamps()
  if(idx==='quiz')return quiz()
  const x=st()[idx],P=PLAY[x.id]
  if(!x.open){const c=card('locked',`<small class=tag>Lv.${x.lv}에 열려요</small><h3></h3><p></p><button class=primary>진도 기록하러 가기</button>`);c.querySelector('h3').textContent=x.title;c.querySelector('p').textContent='지금 Lv.'+(window.bookLevel?.(b.p)??0)+' · '+pageText(b)+' 읽었어요. 진도를 기록하면 이 카드가 열려요.';c.querySelector('button').onclick=()=>{close();progress(b)};return}
  if(x.done){const c=card('done',`<small class=tag></small><h3></h3><blockquote></blockquote><div class=seal></div><p class=reward></p>`);c.querySelector('.tag').textContent=fmtDay(x.ans.at)+(x.ans.page?' · '+x.ans.page+'쪽':'');c.querySelector('h3').textContent=x.title;c.querySelector('blockquote').textContent=x.ans.text;c.querySelector('.seal').textContent=x.title;c.querySelector('.reward').textContent='마을의 건물에 '+(window.questReward?.(x.id)||'장식')+'이 달려 있어요';return}
  if(!flipped){const c=card('front',`<small class=tag>퀘스트 ${idx+1}</small><h3></h3><p></p><button class=primary>카드 뒤집기</button>`);c.querySelector('h3').textContent=x.title;c.querySelector('p').textContent=P.hint;c.querySelector('button').onclick=()=>{c.classList.add('flip');setTimeout(()=>{flipped=true;draw()},260)};c.querySelector('button').focus();return}
  const S=P.steps[step],c=card('play',`<div class=steps></div><h3></h3><div class=body></div><div class=act><button class=back>이전</button><button class=primary>다음</button></div>`)
  c.querySelector('.steps').innerHTML=P.steps.map((_,i)=>`<i class="${i<step?'d':i===step?'o':''}"></i>`).join('');c.querySelector('h3').textContent=S.ask
  const body=c.querySelector('.body'),next=c.querySelector('.primary'),back=c.querySelector('.back');back.hidden=step===0;back.onclick=()=>{step--;draw()}
  const last=step===P.steps.length-1;next.textContent=last?'도장 찍기':'다음'
  const ok=()=>{next.disabled=!(S.optional||(data[S.key]!=null&&String(data[S.key]).trim()))};
  if(S.type==='chips'||S.type==='recall'){
   if(S.type==='recall'){const prev=questsOf(b).question;if(!prev){step++;return draw()}const qq=document.createElement('blockquote');qq.textContent=prev.text;body.append(qq)}
   const wrap=document.createElement('div');wrap.className='chips';S.opts.forEach(o=>{const e=document.createElement('button');e.className='chip'+(data[S.key]===o?' on':'');e.textContent=o;e.onclick=()=>{data[S.key]=o;sfxTap();if(!last){step++;draw()}else{wrap.querySelectorAll('.chip').forEach(z=>z.classList.toggle('on',z===e));ok()}};wrap.append(e)});body.append(wrap)}
  if(S.type==='scale'){const s=(b.q||[])[Math.floor(Math.random()*(b.q||[]).length)]||b.summary?.slice(0,60)||'이 책이 말하려는 것';data.sentence=data.sentence||s
   const qq=document.createElement('blockquote');qq.textContent=data.sentence;body.append(qq)
   const row=document.createElement('div');row.className='scale';['전혀','조금','반반','꽤','완전히'].forEach((t,i)=>{const e=document.createElement('button');e.className='chip'+(data.agree===i+1?' on':'');e.innerHTML='<b></b><small></small>';e.firstChild.textContent=i+1;e.lastChild.textContent=t;e.onclick=()=>{data.agree=i+1;sfxTap();step++;draw()};row.append(e)});body.append(row)}
  if(S.type==='starter'){const wrap=document.createElement('div');wrap.className='chips';S.opts.forEach(o=>{const e=document.createElement('button');e.className='chip';e.textContent=o;e.onclick=()=>{data.text=o.replace('…','');data.start=o;sfxTap();step++;draw()};wrap.append(e)});body.append(wrap);next.disabled=false;next.onclick=()=>{data.start='직접';step++;draw()};next.textContent='직접 쓸게요';return}
  if(S.type==='input'||S.type==='text'){const f=document.createElement(S.type==='input'?'input':'textarea');f.placeholder=S.ph||(x.id==='question'?'예: 왜 그는 떠나야만 했을까?':'한 줄이면 충분해요');f.value=data[S.key]||'';if(S.type==='text')f.rows=3;f.oninput=()=>{data[S.key]=f.value;ok()};body.append(f);setTimeout(()=>{f.focus();const n=f.value.length;f.setSelectionRange?.(n,n)},30)
   f.onkeydown=e=>{if(e.key==='Enter'&&(S.type==='input'||e.metaKey||e.ctrlKey)){e.preventDefault();if(!next.disabled)next.click()}}}
  ok()
  next.onclick=()=>{if(!last){step++;return draw()}finish(x)}
 }
 function finish(x){const text=compose(x.id,data).trim(),pg=pageOf(b)
  questsOf(b)[x.id]={at:Date.now(),text,page:pg,data:{...data}}
  if(x.id==='person'&&data.name)b.people=[{name:data.name.trim().slice(0,16),note:(data.feel||'')+(data.text?' · '+data.text:''),at:Date.now()},...(b.people||[])]
  b.log=[{at:Date.now(),text:'['+x.title+'] '+text,page:pg,quest:x.id},...(b.log||[])];touch(b);markDay();refresh();window.refreshRoomBoard?.(b);window.__questsChanged=true
  const c=card('stamped',`<h3></h3><blockquote></blockquote><div class=seal></div><p class=reward></p><button class=primary>다음 카드</button>`)
  c.querySelector('h3').textContent=x.title;c.querySelector('blockquote').textContent=text;c.querySelector('.seal').textContent=x.title
  c.querySelector('.reward').textContent='마을의 건물에 '+(window.questReward?.(x.id)||'장식')+'이 생겼어요'
  play()?.sfx?.level?.();stamps()
  const nx=st().findIndex(q=>q.open&&!q.done),btn=c.querySelector('button')
  if(nx<0){btn.textContent=(b.q||[]).length?'빈칸 퀴즈 하기':'닫기';btn.onclick=()=>{if((b.q||[]).length){idx='quiz';draw()}else close()}}
  else btn.onclick=()=>{idx=nx;step=0;data={};flipped=false;draw()}
  btn.focus()}
 function quiz(){const Q=quizFor(b)
  if(!Q){const c=card('locked',`<small class=tag>빈칸 퀴즈</small><h3>먼저 문장을 남겨요</h3><p>남긴 문장에서 한 단어를 가리고 맞혀 보는 퀴즈예요. 문장이 생기면 열려요.</p><button class=primary>문장 남기기</button>`);c.querySelector('button').onclick=()=>{close();feed('',b)};return}
  const c=card('play quizc',`<small class=tag>빈칸 퀴즈 · 내가 남긴 문장</small><h3>빈칸에 들어갈 말은?</h3><blockquote></blockquote><div class=chips></div><p class=result></p><div class=act><button class=primary hidden>한 번 더</button></div>`)
  c.querySelector('blockquote').textContent=Q.blank
  Q.opts.forEach(o=>{const e=document.createElement('button');e.className='chip';e.textContent=o;e.onclick=()=>{c.querySelectorAll('.chips .chip').forEach(z=>{z.disabled=true;if(z.textContent===Q.answer)z.classList.add('right')})
   if(o===Q.answer){b.quiz=(b.quiz||0)+1;touch(b);refresh();c.querySelector('.result').textContent='정답이에요. 이 문장, 잘 기억하고 있네요.';play()?.sfx?.done?.();stamps()}
   else{e.classList.add('wrong');c.classList.add('shake');c.querySelector('.result').textContent='원래 문장: '+Q.q}
   const again=c.querySelector('.act .primary');again.hidden=false;again.onclick=quiz;again.focus()};c.querySelector('.chips').append(e)})}
 function sfxTap(){play()?.sfx?.pick?.(step+2)}
 draw()
}
function peopleBook(b){
 show('인물 수첩','<p class=sub>『'+esc(b.t)+'』 · 헷갈리는 인물을 이름과 한 줄로 적어 두면 읽다가 바로 찾아볼 수 있어요.</p><div id=plist></div>')
 const pl=$('plist'),people=b.people||[]
 people.forEach((p,k)=>{const d=document.createElement('div');d.className='entry person';d.innerHTML='<small></small><p></p><button class=x aria-label="지우기">지우기</button>';d.firstChild.textContent=p.name;d.children[1].textContent=p.note;d.lastChild.onclick=()=>{b.people.splice(k,1);touch(b);refresh();window.refreshRoomBoard?.(b);peopleBook(b)};pl.append(d)})
 const f=document.createElement('div');f.className='line pform';f.innerHTML='<input placeholder="인물 이름"><input placeholder="한 줄 설명"><button class=primary>추가</button>'
 const [nm,nt,bt]=f.children;bt.onclick=()=>{if(!nm.value.trim())return nm.focus();b.people=[{name:nm.value.trim(),note:nt.value.trim(),at:Date.now()},...(b.people||[])];touch(b);refresh();window.refreshRoomBoard?.(b);peopleBook(b)};pl.append(f)
}
window.onFrame=(b,i)=>i===-3?quests(b):i===-2?journal(b):i<0?feed('',b):detail(b,i)
function loadTrail(){village(null,true)}
// AI reads each book once to choose its building and surroundings
async function readBooks(){
 let changed=false
 for(const b of books){if(b.emBy||!books.includes(b)||!window.bookEmblems)continue
  if(b.demo&&DEMO_EM[b.t]){b.em=DEMO_EM[b.t];b.emBy='preset';changed=true;continue}
  const e=await pickEmblem(b,window.bookEmblems).catch(()=>null);if(!e)break
  b.em=e.id;b.emBy=e.by;changed=true
 }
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
 const d=$('door');if(d.hidden)sound.play('door');d.hidden=false;d.dataset.open=1
 $('doorTitle').textContent='『'+b.t+'』 · '+(window.conceptName?.(b.k||window.conceptFromRule?.(design(b).id))||'책의 집')
 $('doorText').textContent=pageText(b)+' 읽음 · '+(b.q.length?'문장 '+b.q.length+'개가 벽에 걸려 있어요.':'아직 걸린 문장이 없어요.')
 const away=b.upd?Math.floor((Date.now()-b.upd)/864e5):0
 if(away>=3&&b.p<100&&((b.log||[]).length||b.q.length)){$('doorText').textContent=away+'일 만이에요. '+(b.read?'지난번 '+b.read+'쪽까지 읽었어요. ':'');const a=document.createElement('button');a.className='linkish';a.textContent='지난 이야기 보기';a.onclick=()=>{closeDoor();recap(b)};$('doorText').append(a)}
 {const open=questState(b).filter(q=>q.open&&!q.done);if(open.length){const a=document.createElement('button');a.className='linkish quest-nudge';a.textContent='읽기 퀘스트 '+open.length+'개가 기다려요 · '+open[0].title;a.onclick=()=>{closeDoor();quests(b)};$('doorText').append(a)}}
 $('doorYes').onclick=()=>{closeDoor();goRoom(b,null,true)}
 $('doorNo').onclick=()=>{closeDoor();canvas.focus({preventScroll:true})}
 $('doorLv').onclick=()=>{closeDoor();progress(b)}
 $('doorLv').textContent='진도 기록 · Lv.'+(window.bookLevel?.(b.p)??0)
 setTimeout(()=>$('doorYes').focus({preventScroll:true}),30)
}
async function goRoom(b,from=null,opening=false){
 window.__roomTour?.()
 sound.play('room');sound.scene('room');$('modal').close();clear();closeDoor();travel++;$('hint').hidden=true;$('leave').hidden=false;inside=b;room=b;refresh();$('home').lastChild.textContent='마을로'
 if(opening){const f=$('fade');f.hidden=false;f.classList.add('on');await new Promise(r=>setTimeout(r,420))}
 const info=await window.enterRoom(b,{fromFrame:from})
 if(opening){const f=$('fade');f.classList.remove('on');setTimeout(()=>f.hidden=true,500)}
 $('story').hidden=false;$('titleBtn').textContent=b.t+' · '+info.name;$('titleBtn').onclick=()=>edit(b)
 $('storyText').textContent='액자를 누르면 그 문장의 감상 기록이, 책상은 감상 일지, 칠판은 읽기 퀘스트예요'
 $('storyText').onclick=()=>journal(b)
 $('page').textContent='기록 보관실 · 문장 '+b.q.length+'개 · 감상 '+((b.log||[]).length+b.q.reduce((n,q)=>n+(cardOf(b,q).log||[]).length,0))+'편'
 $('chips').replaceChildren();$('prev').hidden=$('next').hidden=true
}
async function enter(b,i=0){
 sound.play('world');sound.scene('world');$('modal').close();clear();closeDoor();$('hint').hidden=true;$('leave').hidden=false;inside=b;room=null;refresh();$('home').lastChild.textContent='방으로'
 const q=b.q[i]||''
 $('story').hidden=false;$('titleBtn').textContent=b.t+' · '+pageText(b);$('titleBtn').onclick=()=>edit(b)
 $('storyText').textContent=q||'첫 문장을 남겨 풍경을 바꿔 보세요'
 $('storyText').onclick=()=>q?detail(b,i):feed('',b)
 $('page').textContent='AI가 읽는 중…';$('chips').replaceChildren()
 for(let [id,step] of [['prev',-1],['next',1]]){$(id).hidden=b.q.length<2;$(id).onclick=()=>enter(b,(i+step+b.q.length)%b.q.length)}
 const where=await walk(q,b)
 if(!where||inside!==b)return
 $('page').textContent=where.name+' · '+(q?(i+1)+' / '+b.q.length:'문장 추가')
 $('chips').replaceChildren(...[(where.found?.length?'문장에서 찾은 것':where.by==='ai'?'AI 해석':'단어 해석'),...where.chips].map((t,j)=>{const e=document.createElement('span');e.textContent=t;if(!j)e.className='lead';return e}))
 if(!q||!play())return
 const key=play().keyOf(b,q),old=play().cards()[key]||{}
 play().saveCard(key,{name:where.name,chips:where.chips,at:old.at||Date.now()})
 setTimeout(()=>{if(inside!==b||room)return;const shot=play().snap();if(shot)play().saveCard(key,{shot})},2600)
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
 if(room&&e.key==='Enter'&&!e.target.closest?.('button')){const f=window.nearFrame?.();if(f!=null)return window.onFrame(room,f);return $('storyText').click()}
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
 ico(row('독서 진도 기록',()=>{show('어떤 책을 기록할까요?');books.forEach(b=>ico(row(b.t+' · '+pageText(b)+' · Lv.'+(window.bookLevel?.(b.p)??0),()=>progress(b)),null,b.c))}),ChartNoAxesColumn)
 ico(row('책 검색 연결'+(keys().kakao||keys().nl?' · 연결됨':''),keysDialog),Search)
 ico(row('아바타 바꾸기',avatarPicker),UserRound)
 ico(row('마을 배경 · '+((window.villageThemes||[]).find(t=>t.key===window.villageTheme?.())?.name||''),()=>{show('마을 배경','<p class=sub>책의 건물이 잘 보이도록 바닥과 하늘을 골라요.</p><div class=themes id=themes></div>')
  ;(window.villageThemes||[]).forEach(t=>{const b=document.createElement('button');b.className='theme'+(window.villageTheme()===t.key?' on':'');b.dataset.k=t.key;b.innerHTML='<i></i><span></span>';b.lastChild.textContent=t.name;b.onclick=()=>{window.villageTheme(t.key);$('modal').close();toast('마을 배경을 '+t.name+'(으)로 바꿨어요')};$('themes').append(b)})}),MapIcon)
 ico(row('마을 처음 위치로',()=>{$('modal').close();loadTrail()}),Undo2)
 ico(row('처음 안내 다시 보기',()=>{$('modal').close();tour(inside?'room':'village',true)}),Compass)
 ico(row('3D 모델 출처',()=>show('3D 모델 출처','<p class=sub>three.js 예제 모델을 빌려 썼어요.</p><p class=sub>마을 광장 「Littlest Tokyo」 glenatron (Glen Fox) · CC BY 4.0<br>코스모스 「Primary Ion Drive」 indierocktopus · CC BY 4.0<br>여행의 이유 「Steampunk Camera」 lumoize · CC BY 4.0<br>서시 테니슨 흉상 · Three D Scans<br>이기적 유전자 톱니바퀴 · three.js 예제</p><p class=sub><a href="assets/three-models/CREDITS.md" target=_blank rel=noopener>원본 링크와 라이선스 보기</a></p>')),Compass)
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
function toast(t){if(t)sound.play('save');clearTimeout(timer);$('tip').textContent=t;timer=setTimeout(()=>$('tip').textContent='',3000)}
function show(title,html=''){stop();$('body').innerHTML='<h2></h2>'+html;$('body').firstChild.textContent=title;$('modal').showModal();$('modal').scrollTop=0}
$('close').onclick=()=>$('modal').close()
function ico(e,icon,dot){if(icon)e.prepend(createElement(icon));else if(dot){const d=document.createElement('span');d.className='dot';d.style.background=dot;e.prepend(d)}return e}
function row(text,fn,parent=$('body')){let e=document.createElement('button');e.className='row';e.textContent=text;e.onclick=fn;parent.append(e);return e}
function avatarPicker(){show('아바타 바꾸기','<div class=avatars id=avs></div><p style="font-size:12px;color:var(--muted)">캐릭터 KayKit Adventurers (CC0)</p>');(window.avatars?.()||[]).forEach(a=>{const e=document.createElement('button');e.className=a.on?'on':'';e.innerHTML='<b></b><small></small>';e.querySelector('b').textContent=a.name;e.querySelector('small').textContent=a.note;e.onclick=()=>{window.setAvatar(a.key);$('modal').close();toast(a.name+'(으)로 바꿨어요')};$('avs').append(e)})}
$('info').onclick=()=>show('책마을 산책법','<p>책은 장르마다 색이 다른 구역에 모여 있어요. 구역마다 바닥 색과 낮은 울타리가 달라서, 들어서면 위쪽에 구역 이름이 떠요. 지도 버튼을 누르면 마을 전체가 한 섬으로 그려지고, 구역이나 건물을 누르면 그곳으로 가요. 메뉴의 마을 배경에서 마을 광장, 파스텔 정원, 풀밭 중에 고를 수 있어요.</p><p>건물 안의 칠판은 읽기 퀘스트예요. 레벨이 오를 때마다 첫인상, 인물 수첩, 질문 하나, 반대편에 서기, 내 삶에 비추기, 건진 것 한 줄이 차례로 열려요.</p><p>문장 세계에는 문장이 직접 말한 것만 나타나요. 찻잔, 편지, 탁자처럼 문장 속 물건은 그대로 놓이고, 비·밤·바다 같은 말은 풍경이 돼요.</p><p>진도를 기록할 때 덮으며 한 줄을 남겨 두면, 사흘 넘게 쉬었다 다시 찾을 때 \'지난 이야기\'로 내가 남긴 기록을 보여 드려요. 기록이 쌓이면 완독 예상일도 알려 드려요.</p><p>집 옆의 커다란 물건은 그 책을 상징해요. 진도를 기록하면 Lv.0부터 Lv.5까지 오르며 물건이 커지고, 완독하면 금빛으로 빛나요.</p><p>건물 안은 그 책의 기록 보관실이에요. 벽의 액자에는 남긴 문장이 걸려 있고, 액자를 누르면 그 문장에 날짜와 쪽수를 붙여 감상을 덧붙일 수 있어요. 다시 읽을 때마다 적으면 생각이 바뀐 흔적이 시간순으로 쌓여요. 책상에 놓인 감상 일지에는 책 전체에 대한 생각을 남겨요.</p><p>내 서재에서 책을 검색하고 읽는 중·완독으로 나눠 보거나 구역별로 찾아 바로 그 건물로 갈 수 있어요.</p><p>방향키나 WASD로 걷고 화면을 드래그해 둘러보세요. 건물 문 앞에 서거나 건물을 누르면 “문 안으로 들어갈까요?”가 떠요. 들어가면 책의 내용으로 꾸민 방이 있고, 벽에는 남긴 문장이 액자로 걸려 있어요.</p><p>액자를 누르면 AI가 그 문장의 맥락과 분위기(장소·시간·날씨·계절·감정·속도)를 읽어 문장마다 다른 세계를 만들어요. AI는 브라우저 안에서만 실행되고 문장은 어디에도 전송되지 않아요.</p><p>책을 추가하면 AI가 제목·소개·주제어를 읽어 건물의 콘셉트를 정해요. 표지 색은 깃발과 지붕 계열을, 독서 진도는 건물 높이를 정해요.</p><p>마을 The Wild Between · 하늘·바다·스프라이트 three.js 예제 · 건축·가구 KayKit · 식물 Quaternius · 문장 AI multilingual-e5-small</p>')
$('shelf').onclick=()=>shelf()
// bookshelf: search, status filter, sort, grouped by district (genre); jump straight to a building or into its archive
function shelf(){lib.open('shelf')}
// real covers for books saved without one: ask the book search once per book (Kakao first when its key is set),
// keep a result whose title matches, and remember the try so a missing cover isn't asked for again for a week
const coverJobs=new Map();let coverQueue=Promise.resolve()
function findCover(b){
 if(!b.cover&&PRESET_COVER[b.t]){b.cover=PRESET_COVER[b.t];localStorage.grove=JSON.stringify(books)}
 if(b.cover)return Promise.resolve(b.cover)
 // a try without the Kakao key doesn't count once the key is connected
 if(b.coverTry&&Date.now()-b.coverTry<7*864e5&&(b.coverTryK||!keys().kakao))return Promise.resolve('')
 if(coverJobs.has(b))return coverJobs.get(b)
 const norm=s=>(s||'').toLowerCase().replace(/[\s.,:;'"!?·()\[\]{}<>《》「」『』-]/g,'')
 const job=coverQueue=coverQueue.then(async()=>{
  let list=[];try{list=await searchBooks(b.a?b.t+' '+b.a.split(/[ ,]/)[0]:b.t);if(!list.some(o=>o.cover))list=list.concat(await searchBooks(b.t))}catch{}
  const t=norm(b.t),a=norm(b.a).slice(0,2),ok=o=>o.cover&&(norm(o.t)===t||norm(o.t).startsWith(t)||t.startsWith(norm(o.t))&&norm(o.t).length>1)
  const pick=list.find(o=>ok(o)&&(!a||norm(o.a).includes(a)))||list.find(ok)
  if(list.length){b.coverTry=Date.now();b.coverTryK=!!keys().kakao}if(pick){b.cover=pick.cover;if(!b.isbn&&pick.isbn)b.isbn=pick.isbn}
  localStorage.grove=JSON.stringify(books);return b.cover||''})
 coverJobs.set(b,job);return job}
{const fb=document.createElement('button');fb.id='find';fb.setAttribute('aria-label','내 서재');fb.append(createElement(Search),'서재');fb.onclick=()=>shelf();$('add').before(fb)}
// village map: one tidy island, each genre district a plot on it, each book a small building with a name tag.
// Drag to move, wheel to zoom, click a plot or a building to travel there.
function villageMap(){
 const W=window.__wild,D=W?.districts?.()||[]
 if(!D.length)return toast('마을을 불러오는 중이에요')
 const VW=1200,VH=820,ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg')
 svg.setAttribute('viewBox',`0 0 ${VW} ${VH}`)
 const el=(t,a,p=svg)=>{const e=document.createElementNS(ns,t);for(const k in a)e.setAttribute(k,a[k]);p.append(e);return e}
 const tone=(hex,k)=>{const c=parseInt(hex.slice(1),16),m=v=>Math.round(k<1?v*k:v+(255-v)*(k-1));return '#'+[c>>16,c>>8&255,c&255].map(v=>Math.max(0,Math.min(255,m(v))).toString(16).padStart(2,'0')).join('')}
 const textW=(t,px)=>Array.from(t).reduce((s,ch)=>s+(/[ㄱ-힝]/.test(ch)?px*.98:px*.56),0)
 // grid of plots
 const n=D.length,cols=n<=2?n:n<=4?2:3,rows=Math.ceil(n/cols),gap=46,X0=150,Y0=150,AW=900,AH=500
 const pw=(AW-gap*(cols-1))/cols,ph=Math.min(280,(AH-gap*(rows-1))/rows),top=Y0+(AH-(ph*rows+gap*(rows-1)))/2
 const plots=D.map((d,i)=>{const c=i%cols,r=Math.floor(i/cols),inRow=Math.min(cols,n-r*cols),off=(cols-inRow)*(pw+gap)/2;return {d,x:X0+off+c*(pw+gap),y:top+r*(ph+gap),w:pw,h:ph}})
 const minX=Math.min(...plots.map(p=>p.x))-70,maxX=Math.max(...plots.map(p=>p.x+p.w))+70,minY=Math.min(...plots.map(p=>p.y))-80,maxY=Math.max(...plots.map(p=>p.y+p.h))+60
 const world=el('g',{})
 // island: earth side, grass top, a lighter rim
 const isl=`M${minX+80} ${minY} H${maxX-80} Q${maxX} ${minY} ${maxX} ${minY+80} V${maxY-80} Q${maxX} ${maxY} ${maxX-80} ${maxY} H${minX+80} Q${minX} ${maxY} ${minX} ${maxY-80} V${minY+80} Q${minX} ${minY} ${minX+80} ${minY}Z`
 el('path',{d:isl,class:'earth',transform:'translate(0 34)'},world)
 el('path',{d:isl,class:'cliff',transform:'translate(0 14)'},world)
 el('path',{d:isl,class:'grass'},world)
 // roads along the gaps and round the plots
 const roads=el('g',{class:'roads'},world)
 el('rect',{x:minX+34,y:minY+40,width:maxX-minX-68,height:maxY-minY-74,rx:58},roads)
 for(let c=1;c<cols;c++){const x=X0+c*(pw+gap)-gap/2;el('line',{x1:x,y1:minY+40,x2:x,y2:maxY-34},roads)}
 for(let r=1;r<rows;r++){const y=top+r*(ph+gap)-gap/2;el('line',{x1:minX+34,y1:y,x2:maxX-34,y2:y},roads)}
 // a few tidy trees on the rim
 const tr=[];for(let x=minX+60;x<maxX-40;x+=92)tr.push([x,minY+18],[x+46,maxY-14]);for(let y=minY+110;y<maxY-60;y+=96)tr.push([minX+14,y],[maxX-14,y+40])
 tr.forEach(([x,y],k)=>{const g=el('g',{class:'tree',transform:`translate(${x} ${y})`},world);el('ellipse',{cx:0,cy:12,rx:11,ry:4,class:'shade'},g);el('rect',{x:-2,y:0,width:4,height:11,class:'trunk'},g);el('circle',{cx:0,cy:-4,r:k%3?11:13,class:k%2?'leaf2':'leaf'},g)})
 const p=W.player.position,here=D.find(d=>p.z<=d.z0&&p.z>=d.z1)
 let dragged=false
 for(const pl of plots){const info=window.genreInfo?.(pl.d.g)||{name:pl.d.g,color:'#888'},col=info.color,g=el('g',{class:'plot'},world)
  g.onclick=()=>{if(!dragged){close();village(pl.d.books[0])}}
  el('rect',{x:pl.x,y:pl.y,width:pl.w,height:pl.h,rx:26,fill:tone(col,1.62),stroke:tone(col,.92),'stroke-width':3},g)
  // district name tag
  const nm=info.name,tw=textW(nm,17)+30,tag=el('g',{transform:`translate(${pl.x+18} ${pl.y-16})`},g)
  el('rect',{width:tw,height:32,rx:16,fill:col},tag);const tt=el('text',{x:tw/2,y:21,class:'ptag'},tag);tt.textContent=nm
  const ct=el('text',{x:pl.x+pl.w-18,y:pl.y+26,class:'pcount'},g);ct.textContent=pl.d.books.length+'권'
  if(pl.d===here){const me=el('g',{class:'me',transform:`translate(${pl.x+pl.w-30} ${pl.y+pl.h-22})`},g);el('circle',{r:13},me);const mt=el('text',{y:4.5},me);mt.textContent='나'}
  // buildings
  const bs=pl.d.books,k=bs.length,bc=Math.min(k,3),br=Math.ceil(k/bc),cw=pl.w/bc,rh=(pl.h-40)/br
  bs.forEach((b,i)=>{const cx=pl.x+cw*(i%bc+.5),cy=pl.y+48+rh*(Math.floor(i/bc)+.5)+14,lv=window.bookLevel?.(b.p)??0,c=b.c||col,s=Math.min(1.15,rh/120+.25)
   const h=el('g',{class:'bld',transform:`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(${s.toFixed(2)})`},g)
   h.onclick=e=>{e.stopPropagation();if(!dragged){close();village(b)}}
   el('ellipse',{cx:4,cy:26,rx:34,ry:7,class:'shade'},h)
   // flat isometric house: front, side, roof
   el('path',{d:'M-22 -6 H14 V24 H-22Z',fill:'#fbf4e8'},h)
   el('path',{d:'M14 -6 L26 -14 V16 L14 24Z',fill:'#e4d6c2'},h)
   el('path',{d:'M-27 -4 L-4 -28 L19 -4Z',fill:c},h)
   el('path',{d:'M-4 -28 L8 -36 L31 -12 L19 -4Z',fill:tone(c,.72)},h)
   el('rect',{x:-8,y:8,width:9,height:16,rx:2,fill:tone(c,.6)},h)
   el('rect',{x:-18,y:2,width:7,height:7,rx:1.5,class:'win'},h);el('rect',{x:4,y:2,width:7,height:7,rx:1.5,class:'win'},h)
   if(lv>=5){const st=el('path',{d:'M36 -30 l3 6 6 1 -4.5 4 1 6.5 -5.5 -3 -5.5 3 1 -6.5 -4.5 -4 6 -1z',class:'star'},h)}
   // name tag with pointer
   const label=b.t.length>9?b.t.slice(0,9)+'…':b.t,sub='Lv.'+lv+' · '+(window.emblemOf?.(b).label||''),lw=Math.max(textW(label,14),textW(sub,11))+24,ty=-62
   const t=el('g',{class:'tag',transform:`translate(0 ${ty})`},h)
   el('rect',{x:-lw/2,y:-22,width:lw,height:40,rx:10},t);el('path',{d:'M-6 18 L0 25 L6 18Z'},t)
   const t1=el('text',{y:-5,class:'t1'},t);t1.textContent=label;const t2=el('text',{y:11,class:'t2'},t);t2.textContent=sub})
 }
 // drag to move, wheel to zoom
 let vb={x:0,y:0,w:VW,h:VH};const setVB=()=>svg.setAttribute('viewBox',`${vb.x} ${vb.y} ${vb.w} ${vb.h}`)
 svg.addEventListener('wheel',e=>{e.preventDefault();const r=svg.getBoundingClientRect(),k=Math.exp(e.deltaY*.0015),nw=Math.min(VW*1.2,Math.max(VW*.35,vb.w*k)),f=nw/vb.w
  const mx=vb.x+(e.clientX-r.left)/r.width*vb.w,my=vb.y+(e.clientY-r.top)/r.height*vb.h;vb={x:mx-(mx-vb.x)*f,y:my-(my-vb.y)*f,w:nw,h:vb.h*f};setVB()},{passive:false})
 let start=null;svg.onpointerdown=e=>{start={x:e.clientX,y:e.clientY,vb:{...vb}};dragged=false}
 svg.onpointermove=e=>{if(!start)return;const r=svg.getBoundingClientRect(),dx=e.clientX-start.x,dy=e.clientY-start.y;if(Math.hypot(dx,dy)>5)dragged=true;if(!dragged)return
  vb.x=start.vb.x-dx/r.width*vb.w;vb.y=start.vb.y-dy/r.height*vb.h;setVB()}
 svg.onpointerup=svg.onpointerleave=()=>{start=null;setTimeout(()=>dragged=false,0)}
 const box=document.createElement('div');box.id='map';box.innerHTML='<header><b>책마을 지도</b><span>구역이나 건물을 누르면 그곳으로 가요</span><button aria-label="닫기">닫기</button></header>'
 box.append(svg);document.body.append(box);stop()
 function close(){box.remove();removeEventListener('keydown',esc,true)}
 const esc=e=>{if(e.key==='Escape'){e.stopPropagation();close()}};addEventListener('keydown',esc,true)
 box.querySelector('button').onclick=close
}
{const mb=document.createElement('button');mb.id='mapBtn';mb.setAttribute('aria-label','마을 지도');mb.append(createElement(MapIcon),'지도');mb.onclick=()=>inside?toast('마을에서 볼 수 있어요'):villageMap();$('find').before(mb)}
$('notes').onclick=()=>gallery()
function gallery(only=null){
 const all=play()?.cards()||{},list=books.flatMap(b=>b.q.map((q,i)=>({b,q,i,c:all[play()?.keyOf(b,q)]||{}}))).filter(o=>!only||o.b===only)
 const done=list.reduce((n,o)=>n+(o.c.log?.length||(o.c.note?1:0)),0)
 show('문장 도감',`<p style="margin:4px 0 0;color:var(--muted);font-size:14px">문장 ${list.length}개 · 감상 ${done}편. 카드를 눌러 감상을 덧붙이고 이미지로 저장할 수 있어요.</p><div class=line id=filters style="flex-wrap:wrap;margin-top:8px"></div><div class=cards id=cards></div>`)
 row('전체',()=>gallery(),$('filters'));books.forEach(b=>{if(b.q.length)ico(row(b.t,()=>gallery(b),$('filters')),null,b.c)})
 const add=document.createElement('button');add.className='card blank add';add.style.setProperty('--c','#3c8a64');add.innerHTML='<div><b style="font-size:16px">새 문장 남기기</b><small>읽다가 마음에 남은 문장</small></div>';add.onclick=()=>feed('',only||inside||books[0]);$('cards').append(add)
 for(const o of list){const e=document.createElement('button');e.className='card'+(o.c.shot?'':' blank');e.style.setProperty('--c',o.b.c)
  if(o.c.shot){const im=new Image;im.src=o.c.shot;im.alt='';e.append(im)}
  {const n=o.c.log?.length||(o.c.note?1:0);if(n){const st=document.createElement('span');st.className='star';st.textContent='감상 '+n;e.append(st)}}
  const d=document.createElement('div'),qq=document.createElement('q'),sm=document.createElement('small');qq.textContent=o.q;sm.textContent=o.b.t+(o.c.name?' · '+o.c.name:' · 아직 가 보지 않은 세계');d.append(qq,sm);e.append(d)
  e.onclick=()=>detail(o.b,o.i);$('cards').append(e)}
}
function detail(b,i){
 const q=b.q[i],key=play()?.keyOf(b,q),c=cardOf(b,q),log=c.log||[]
 show('문장 기록','<div id=cardView></div>')
 const box=$('cardView')
 if(c.shot){const im=new Image;im.src=c.shot;im.alt='문장 세계 사진';box.append(im)}
 const p=document.createElement('p');p.className='quote';p.textContent='“'+q+'”';box.append(p)
 const m=document.createElement('small');m.className='meta';m.textContent=['『'+b.t+'』',c.page&&c.page+'쪽',c.at&&fmtDay(c.at)+'에 남김',c.name].filter(Boolean).join(' · ');box.append(m)
 entryForm(box,'지금 이 문장 앞에서 드는 생각',(t,pg)=>{addCardLog(b,q,t,pg);detail(b,i);toast('감상을 덧붙였어요')},pageOf(b))
 const h=document.createElement('h3');h.textContent='감상 기록 '+log.length+'편';box.append(h)
 const tl=document.createElement('div');tl.className='timeline';box.append(tl);timeline(log,tl)
 row('문장 세계로 가기',()=>enter(b,i))
 row('카드 이미지 만들기',async()=>{const url=await play().cardImage(b,q);let im=$('cardOut');if(!im){im=new Image;im.id='cardOut';im.alt='문장 카드';im.style.cssText='width:100%;border-radius:10px;margin-top:12px';$('body').append(im)}im.src=url;try{const a=document.createElement('a');a.href=url;a.download=b.t+' 문장 카드.jpg';a.click()}catch{}})
 row('책 감상 일지',()=>journal(b))
 row('문장 삭제',()=>{show('문장을 삭제할까요?','<p>이 문장에 남긴 감상 기록도 함께 보이지 않게 돼요.</p>');row('삭제하기',()=>{b.q.splice(i,1);refresh();gallery()});row('취소',()=>detail(b,i))})
}
// quick reading-progress record → the building upgrades in front of you
// "지난 이야기": only what you wrote yourself, so nothing is spoiled
function recap(b){
 const away=b.upd?Math.floor((Date.now()-b.upd)/864e5):0,log=b.log||[],notes=b.q.flatMap(q=>(cardOf(b,q).log||[]).map(e=>({...e,q}))).sort((x,y)=>y.at-x.at)
 show('지난 이야기',`<p class=sub>『${esc(b.t)}』 · ${away?away+'일 전에 덮었어요':'오늘 읽었어요'}</p><div class=lvhero><b>${b.read?b.read+'쪽':b.p+'%'}</b><span>${b.read?'지난번 여기까지 읽었어요':'까지 읽었어요'}</span></div><h3>덮으며 남긴 말</h3><div class=timeline id=rlog></div><h3>마음에 남긴 문장</h3><div id=rq></div><button class=primary id=rgo>이어서 읽기 기록하기</button>`)
 timeline(log.slice(0,3),$('rlog'))
 if(!b.q.length){const e=document.createElement('small');e.className='empty';e.textContent='아직 남긴 문장이 없어요.';$('rq').append(e)}
 b.q.slice(0,3).forEach(q=>{const c=cardOf(b,q),d=document.createElement('div');d.className='entry';d.innerHTML='<small></small><p></p>';d.firstChild.textContent=(c.page?c.page+'쪽':'문장')+(c.log?.[0]?' · '+c.log[0].text:'');d.lastChild.textContent='“'+q+'”';$('rq').append(d)})
 $('rgo').onclick=()=>progress(b)
}
// reading pace from your own page records → a finish date, never a goal you didn't set
function pace(b){const pl=(b.plog||[]).filter(e=>e.read!=null);if(pl.length<2||!(b.total>0))return null
 const first=pl[pl.length-1],last=pl[0],days=Math.max(1,(last.at-first.at)/864e5),perDay=(last.read-first.read)/days
 if(perDay<=0)return null;const left=b.total-(b.read||0),eta=new Date(Date.now()+left/perDay*864e5)
 return {perDay:Math.max(1,Math.round(perDay)),left,eta}}
function progress(b){
 const L=play()?.levels||[],lv=p=>window.bookLevel?.(p)??0,T=b.total>0?b.total:0
 show('독서 진도 기록',`<p class=sub>『${esc(b.t)}』</p>
 <div class=lvhero><b id=plvnum></b><span id=plvname></span></div><div class=steps id=psteps></div><small class=pnext id=pnext></small>
 <div class=pageform><div class=line><input type=number inputmode=numeric id=pread min=0 placeholder="읽은 쪽"><span>/</span><input type=number inputmode=numeric id=ptotal min=0 placeholder="총 쪽수"><span>쪽</span></div><span id=pof></span></div>
 <div class=line id=pquick style="flex-wrap:wrap;gap:4px"></div><input type=range id=prange min=0 max=100 value=${b.p}><span id=pnow hidden></span><small class=pnext id=ppace></small><textarea id=pclose rows=2 placeholder="(선택) 덮으며 한 줄 · 오늘 읽은 부분을 한 줄로 남기면, 며칠 뒤 다시 펼칠 때 '지난 이야기'로 보여 드려요"></textarea><button class=primary id=psave>기록하기</button>`)
 const pc=pace(b);$('ppace').textContent=pc&&b.p<100?'하루 '+pc.perDay+'쪽씩 읽고 있어요 · 이대로면 '+pc.eta.toLocaleDateString('ko-KR',{month:'long',day:'numeric'})+'에 다 읽어요':''
 const R=$('pread'),Tt=$('ptotal'),G=$('prange')
 if(T){Tt.value=T;R.value=pageOf(b)}
 const pct=()=>+Tt.value>0?Math.round(Math.min(+Tt.value,Math.max(0,+R.value||0))/+Tt.value*100):+G.value
 const draw=()=>{const v=pct(),l=lv(v),t=+Tt.value,r=Math.min(t,Math.max(0,+R.value||0));G.value=v;G.hidden=t>0
  $('plvnum').textContent='Lv.'+l;$('plvname').textContent=L[l]?.name||''
  $('psteps').replaceChildren(...L.slice(1).map((x,k)=>{const lo=L[k].at,hi=x.at,f=Math.max(0,Math.min(1,(v-lo)/Math.max(1,hi-lo)));const d=document.createElement('i');d.style.setProperty('--f',(l>=k+1?1:f)*100+'%');d.title='Lv.'+(k+1)+' '+x.name;return d}))
  $('pnext').textContent=L[l+1]?'Lv.'+(l+1)+'까지 '+(t>0?Math.max(0,Math.ceil(t*L[l+1].at/100)-r)+'쪽':(L[l+1].at-v)+'%')+' 남았어요':'완독했어요'
  $('pof').textContent=t>0?v+'%':'총 쪽수를 넣으면 쪽 단위로 기록해요'
  $('psave').textContent=l>lv(b.p)?'기록하고 Lv.'+l+'로 올리기':'기록하기'}
 G.oninput=()=>{if(+Tt.value>0)R.value=Math.round(+Tt.value*G.value/100);draw()}
 R.oninput=Tt.oninput=draw
 for(const [label,fn] of [['+10쪽',()=>R.value=(+R.value||0)+10],['+30쪽',()=>R.value=(+R.value||0)+30],['+50쪽',()=>R.value=(+R.value||0)+50],['다 읽었어요',()=>{if(+Tt.value>0)R.value=Tt.value;else G.value=100}]]){const e=row(label,()=>{fn();if(+Tt.value>0)R.value=Math.min(+Tt.value,+R.value);draw()},$('pquick'));e.style.cssText='width:auto;flex:none;padding:7px 12px;font-size:13px;margin:0'}
 draw()
 $('psave').onclick=()=>{const from=lv(b.p);if(+Tt.value>0)setPages(b,R.value,Tt.value);else{setPages(b,0,0);b.p=+G.value}
  b.plog=[{at:Date.now(),read:b.read??null,p:b.p},...(b.plog||[])].slice(0,200)
  if(b.p>=100&&!b.doneAt)b.doneAt=Date.now()
  const line=$('pclose').value.trim();if(line)b.log=[{at:Date.now(),text:line,page:b.read||null,close:true},...(b.log||[])]
  touch(b);markDay();$('modal').close();refresh();village(b);const to=lv(b.p);if(to>from)window.celebrate?.(b,from,to);else toast('독서 진도를 '+pageText(b)+'로 기록했어요')}
}
function feed(t='',b=inside){if(!books.length)return edit()
show('문장 속으로 떠나기','<select id=which></select><textarea id=line rows=4 placeholder="기억하고 싶은 문장을 남겨 주세요"></textarea><input type=number inputmode=numeric min=0 id=qpage placeholder="몇 쪽에 있던 문장인가요 (선택)"><textarea id=memo rows=2 placeholder="(선택) 이 문장에서 떠오른 내 생각"></textarea><button class=primary id=save>문장 세계 만들기</button>')
books.forEach((o,i)=>$('which').add(new Option(o.t,i,false,b===o)));$('line').value=t
$('save').onclick=()=>{let q=$('line').value.trim();if(!q)return $('line').focus();let book=books[$('which').value];book.q=book.q.filter(o=>o!==q);book.q.unshift(q);const memo=$('memo').value.trim(),pg=+$('qpage').value||null;if(play()){play().saveCard(play().keyOf(book,q),{at:Date.now(),page:pg});if(memo)addCardLog(book,q,memo,pg)}touch(book);markDay();refresh();enter(book,0);$('buddy').animate([{transform:'translateY(-20px) scale(1.2)'},{transform:'none'}],{duration:550});toast('문장을 저장했어요')}}
$('buddy').onclick=()=>feed()
window.ondragover=e=>{if(!$('modal').open){e.preventDefault();$('buddy').style.scale='1.12'}}
window.ondragleave=()=> $('buddy').style.scale=''
window.ondrop=e=>{if($('modal').open)return;e.preventDefault();$('buddy').style.scale='';let t=e.dataTransfer.getData('text/plain');if(t)feed(t)}
$('add').onclick=()=>edit()
function color(img){let cv=document.createElement('canvas');cv.width=cv.height=48;let ctx=cv.getContext('2d');ctx.drawImage(img,0,0,48,48);let d=ctx.getImageData(0,0,48,48).data,hist={},best=0,hex='#6699aa'
for(let i=0;i<d.length;i+=4){let rgb=[...d.slice(i,i+3)],k=rgb.map(x=>x>>5).join(''),w=1+Math.max(...rgb)-Math.min(...rgb);hist[k]=(hist[k]||0)+w;if(hist[k]>best){best=hist[k];hex='#'+rgb.map(x=>x.toString(16).padStart(2,'0')).join('')}}return hex}
function edit(b){
show(b?'독서 기록 수정':'책 추가',`<div class=line><input id=query placeholder="책 제목이나 ISBN을 적으면 나머지를 채워요"><button id=find class=primary style="white-space:nowrap">검색</button></div>
<div class=line><button class=row id=scan>ISBN 촬영</button><button class=row id=photo>표지 사진 넣기</button></div>
<input hidden type=file accept="image/*" capture=environment id=file><small id=status></small><div id=results></div>
<input id=title placeholder="책 제목" maxlength=120><input id=author placeholder="작가"><div class=line><select id=genre>${GENRES.map(g=>'<option>'+g+'</option>').join('')}</select><label style="white-space:nowrap">표지 색</label><input type=color id=color style="height:46px;padding:5px" value="#f18252"></div>
<div id=basis style="margin-top:12px"></div><p id=blurb style="font-size:14px;max-height:105px;overflow:auto;margin:8px 0"></p><a id=source target=_blank rel=noopener style="font-size:13px;color:#287456"></a><p style="margin-bottom:4px">독서 진도 <b id=percent></b></p><div class=line style="align-items:center;gap:6px"><input type=number inputmode=numeric id=readPages min=0 placeholder="읽은 쪽" style="width:7em"><span>/</span><input type=number inputmode=numeric id=totalPages min=0 placeholder="총 쪽수" style="width:7em"><span>쪽</span></div><input type=range id=range value=0>
<button id=save class=primary>저장하기</button> <button id=remove>책 삭제</button>`)
let status=$('status'),results=$('results'),query=$('query'),paint=$('color'),range=$('range'),scan=false
status.textContent='검색어는 '+[keys().kakao&&'카카오 책',keys().nl&&'국립중앙도서관','Open Library','Google Books','한국어 위키백과'].filter(Boolean).join(', ')+'로 전송돼요.';if(!keys().kakao&&!keys().nl)keyHint(results)
if(b){query.value=b.t;$('find').textContent='소개 검색';$('title').value=b.t;$('author').value=b.a;if(!GENRES.includes(b.g))$('genre').add(new Option(b.g));$('genre').value=b.g;paint.value=b.c;range.value=b.p;if(b.total>0){$('totalPages').value=b.total;$('readPages').value=pageOf(b)}}
$('remove').hidden=!b;$('remove').onclick=()=>{show('집과 문장을 모두 지울까요?');row('삭제하기',()=>{books.splice(books.indexOf(b),1);$('modal').close();village()})}
const RP=$('readPages'),TP=$('totalPages')
const syncPct=()=>{if(+TP.value>0)range.value=Math.round(Math.min(+TP.value,Math.max(0,+RP.value||0))/+TP.value*100);$('percent').textContent=+TP.value>0?Math.min(+TP.value,+RP.value||0)+' / '+TP.value+'쪽 · '+range.value+'%':range.value+'%'}
RP.oninput=TP.oninput=syncPct
range.oninput=()=>{if(+TP.value>0)RP.value=Math.round(+TP.value*range.value/100);syncPct()};syncPct()
$('save').onclick=()=>{let t=$('title').value.trim();if(!t)return $('title').focus();let o=b||{q:[]},from=b?(window.bookLevel?.(b.p)??0):null;Object.assign(o,{summary:"",tags:"",url:"",source:"",...chosen,t,a:$('author').value.trim()||'작가 미상',g:$('genre').value,c:paint.value,p:+range.value});setPages(o,RP.value,TP.value);o.upd=Date.now();if(!o.demo){delete o.em;delete o.emBy;setTimeout(()=>readBooks(),300)}if(!(+TP.value>0))o.p=+range.value;if(!b)books.push(o);if(!b||o.t!==b.t||chosen.summary)o.kBy=null;markDay();$('modal').close();village(o);const to=window.bookLevel?.(o.p)??0;if(from==null||to>from)window.celebrate?.(o,from,to);else toast('독서 기록을 저장했어요');readBooks()}
let chosen={summary:b?.summary||'',tags:b?.tags||'',source:b?.source||'',url:b?.url||'',cover:b?.cover||'',isbn:b?.isbn||'',publisher:b?.publisher||'',year:b?.year||''},serial=0
const preview=()=>{
 let d=design({...chosen,t:$('title').value,g:$('genre').value,c:paint.value})
 $('basis').textContent=d.name+' · '+d.words;let pc=$('pcover');if(!pc){pc=document.createElement('img');pc.id='pcover';pc.alt='';pc.referrerPolicy='no-referrer';$('basis').before(pc)}pc.hidden=!chosen.cover;if(chosen.cover)pc.src=chosen.cover
 $('blurb').textContent=chosen.summary||chosen.tags?.slice(0,240)||'소개가 없으면 제목과 장르로 건물을 선택해요.'
 $('source').hidden=!chosen.source
 $('source').textContent=chosen.source+(chosen.source==='한국어 위키백과'?' · CC BY-SA · 원문':' 원문')
 $('source').href=/^https?:\/\//.test(chosen.url||'')?chosen.url:'#'
}
preview()
$('title').oninput=()=>{chosen={cover:chosen.cover||''};serial++;$('save').disabled=false;preview()}
$('genre').onchange=preview
let request=0,picked=null
const norm=x=>(x||'').toLowerCase().replace(/[\s.,:;'"!?·()\[\]{}<>《》「」『』~-]/g,'')
// choose one edition: title, author, cover, blurb, publisher, pages and genre all come from it
async function pick(o,{auto=false,list=[]}={}){
 if(!results.isConnected)return
 let token=++serial;picked=o
 results.querySelectorAll('.rcard').forEach(e=>e.classList.toggle('on',e._o===o))
 const old=$('title').value,same=b&&old===b.t&&norm(query.value)===norm(old)
 $('title').value=same?old:o.t
 if(!same&&o.a)$('author').value=o.a
 chosen={};preview();status.textContent='작품 정보를 불러오는 중…';$('save').disabled=true
 try{await enrich(o)}catch{}
 // borrow what this edition lacks from another result for the same book
 const twin=list.filter(x=>x!==o&&norm(x.t)===norm(o.t))
 for(const k of ['summary','tags','pages','publisher','year'])if(!o[k])o[k]=twin.find(x=>x[k])?.[k]||''
 if(!o.pages)o.pages=await pagesFor(o).catch(()=>0)
 if(token!==serial||!results.isConnected)return
 chosen={summary:o.summary||'',tags:o.tags||'',source:o.source,url:o.url,cover:o.cover||chosen.cover||'',isbn:o.isbn||'',publisher:o.publisher||'',year:o.year||''}
 if(o.pages&&(!(+TP.value>0)||!b)){TP.value=o.pages;TP.oninput()}
 if(!same)$('genre').value=guessGenre(o)
 const got=[o.a&&'작가',o.cover&&'표지',o.pages&&'쪽수','장르',o.summary&&'소개'].filter(Boolean).join(', ')
 status.textContent=(auto?'가장 비슷한 책으로 ':'')+got+'를 채웠어요.'+(auto&&list.length>1?' 다른 판이면 아래에서 골라 주세요.':'')
 $('save').disabled=false;preview()
 if(o.cover&&!same){let img=new Image;img.crossOrigin='anonymous';img.src=o.cover;try{await img.decode();if(token===serial)paint.value=color(img)}catch{}}
}
async function search({auto=false}={}){
 const q=query.value.trim()||$('title').value.trim();if(!q)return query.focus()
 const call=++request;if(!auto){serial++;$('save').disabled=false}
 results.replaceChildren();status.textContent='책을 찾고 있어요…'
 const list=await searchBooks(q,{onKeyError:k=>toast((k==='kakao'?'카카오':'국립중앙도서관')+' 검색 키가 맞지 않아요. 메뉴의 책 검색 연결에서 확인해 주세요')})
 if(call!==request||!results.isConnected)return
 status.textContent=list.length?'책을 고르면 정보를 채워요.':'검색 결과가 없어요. '+(keys().kakao||keys().nl?'원제나 ISBN으로도 검색해 보세요.':'카카오 검색 키를 연결하면 한국 책이 훨씬 잘 나와요.');if(!keys().kakao&&!keys().nl)keyHint(results)
 list.forEach(o=>{const e=resultCard(o,()=>pick(o,{list}),results);e._o=o})
 // typing alone fills the form with the closest match; a click on another result replaces it
 if(auto&&list.length){const n=norm(q),isbn=/^\d{10,13}$/.test(n)
  const best=isbn?list[0]:list.find(o=>norm(o.t)===n&&o.cover)||list.find(o=>norm(o.t)===n)||list.find(o=>norm(o.t).startsWith(n)&&o.cover)||list[0]
  pick(best,{auto:true,list})}
}
// search as you type (new books only, so editing a saved book never overwrites it by surprise)
let typing=0
const autoSearch=()=>{clearTimeout(typing);const q=query.value.trim();if(b||q.length<2)return;typing=setTimeout(()=>search({auto:true}),650)}
query.addEventListener('input',autoSearch)
$('find').onclick=search;query.onkeydown=e=>{if(e.key==='Enter')search()}
$('scan').onclick=()=>{scan=true;$('file').click()};$('photo').onclick=()=>{scan=false;$('file').click()}
$('file').onchange=async e=>{let file=e.target.files[0];if(!file)return;let url=URL.createObjectURL(file);status.textContent='사진을 읽고 있어요…'
try{if(scan){let code=(await new BrowserMultiFormatReader().decodeFromImageUrl(url)).getText();if(!/^97[89]\d{10}$/.test(code))throw Error();query.value=code;search()}else{let img=new Image;img.src=url;await img.decode();paint.value=color(img);chosen.cover=thumb(img);status.textContent='표지 사진과 색을 적용했어요.';preview()}}catch{status.textContent='사진을 읽지 못했어요. 다시 찍거나 직접 입력하세요.'}finally{URL.revokeObjectURL(url);e.target.value=''}}
}

// ── Action dock: every main thing you can do, always visible with a label.
// In the village it holds the map, shelf, quests, sentence box and "leave a sentence";
// inside a building it turns into that book's journal, quests, progress and sentence.
function openQuestCount(b){return questState(b).filter(q=>q.open&&!q.done).length}
function questBoard(){
 const list=books.map(b=>({b,n:openQuestCount(b),st:questState(b)})).sort((x,y)=>y.n-x.n)
 const total=list.reduce((s,o)=>s+o.n,0)
 show('읽기 퀘스트','<p class=sub>'+(total?'지금 할 수 있는 퀘스트가 '+total+'개 있어요. 책을 고르면 바로 시작해요.':'열린 퀘스트를 다 했어요. 진도를 기록하면 다음 퀘스트가 열려요.')+'</p><div id=qbl></div>')
 list.forEach(({b,n,st})=>{const next=st.find(q=>q.open&&!q.done),locked=st.find(q=>!q.open),done=st.filter(q=>q.done).length
  const e=row('',()=>quests(b),$('qbl'));e.classList.add('qrow');e.innerHTML='<span class=dot></span><b></b><small></small><em></em>'
  e.querySelector('.dot').style.background=b.c;e.querySelector('b').textContent=b.t
  e.querySelector('small').textContent=next?'다음: '+next.title:locked?'Lv.'+locked.lv+'에 '+locked.title+' 열림':'모두 완료'
  e.querySelector('em').textContent=n?n+'개 열림':done+'/'+st.length+' 완료';if(n)e.classList.add('hot')})
}
function dockBtn(icon,label,fn,{primary=false,id='',badge=0}={}){
 const b=document.createElement('button');if(id)b.id=id;if(primary)b.className='primary';b.setAttribute('aria-label',label+(badge?' · '+badge:''))
 b.append(createElement(icon));const s=document.createElement('span');s.textContent=label;b.append(s)
 if(badge){const i=document.createElement('i');i.textContent=badge;b.append(i)}
 b.onclick=fn;return b
}
// the dock keeps two or three plain choices; the rest wait behind 더보기 so a first visit isn't a wall of buttons
function moreMenu(btn,entries){
 const old=$('more');if(old){old.remove();return}
 const m=document.createElement('div');m.id='more';m.setAttribute('role','menu')
 entries.forEach(([icon,label,fn,badge])=>{const b=document.createElement('button');b.setAttribute('role','menuitem');b.append(createElement(icon));const s=document.createElement('span');s.textContent=label;b.append(s)
  if(badge){const i=document.createElement('i');i.textContent=badge;b.append(i)}b.onclick=()=>{m.remove();fn()};m.append(b)})
 document.body.append(m);const r=btn.getBoundingClientRect(),mob=innerWidth<=760
 if(mob){m.style.right='12px';m.style.bottom=innerHeight-r.top+10+'px'}else{m.style.right=Math.max(12,innerWidth-r.right)+'px';m.style.top=r.bottom+10+'px'}
 setTimeout(()=>{const off=e=>{if(!m.contains(e.target)&&!btn.contains(e.target)){m.remove();removeEventListener('pointerdown',off,true)}};addEventListener('pointerdown',off,true)})
}
function renderDock(){
 let d=$('dock');if(!d){d=document.createElement('nav');d.id='dock';d.setAttribute('aria-label','할 수 있는 것');document.body.append(d)}
 $('more')?.remove()
 const b=inside,items=[]
 if(!b){const n=books.filter(o=>openQuestCount(o)).length
  const more=dockBtn(Ellipsis,'더보기',()=>moreMenu(more,[[PenLine,'문장 남기기',()=>feed()],[ListChecks,'읽기 퀘스트',questBoard,n],[Quote,'문장함',()=>gallery()]]),{id:'dMore',badge:n})
  items.push(dockBtn(Library,'내 서재',()=>shelf(),{id:'dShelf'}),dockBtn(MapIcon,'지도',()=>villageMap(),{id:'dMap'}),more)}
 else{const n=openQuestCount(b)
  const more=dockBtn(Ellipsis,'더보기',()=>moreMenu(more,[[ListChecks,'읽기 퀘스트',()=>quests(b),n],[Quote,'이 책 문장',()=>gallery(b)],[PenLine,'문장 남기기',()=>feed('',b)]]),{id:'dMore',badge:n})
  items.push(dockBtn(ChartNoAxesColumn,'진도 기록',()=>progress(b),{id:'dProgress',primary:true}),dockBtn(NotebookPen,'감상 쓰기',()=>journal(b),{id:'dJournal'}),more)}
 d.replaceChildren(...items);document.body.classList.toggle('in-room',!!b)
}

// ── First-visit tour: a few coach marks pointing at the real controls. Shown once per place; the menu can replay it.
const TOURS={
 village:[
  {t:'책마을에 온 걸 환영해요',d:'읽는 책 한 권이 건물 한 채가 돼요. 기록을 남길수록 건물 주변이 꽃, 나무, 불빛으로 채워져요.'},
  {el:()=>$('add'),t:'1. 책 추가',d:'읽고 있는 책을 제목이나 ISBN으로 추가하면 마을에 건물이 생겨요.'},
  {el:()=>$('dShelf'),t:'2. 내 서재',d:'읽은 쪽수, 별점, 한 줄 평을 기록하는 곳이에요. 나머지 기능은 더보기에 있어요.'}],
 room:[
  {t:'책의 방',d:'이 책만을 위한 방이에요. 벽의 액자, 책상, 칠판을 눌러 볼 수 있어요.'},
  {el:()=>$('dProgress'),t:'진도 기록',d:'읽은 쪽수를 적으면 레벨이 오르고 마을의 건물 주변이 더 풍성해져요.'},
  {el:()=>$('leave'),t:'나가기',d:'다 둘러봤으면 여기서 마을로 돌아가요.'}]
}
function tour(kind,force=false){
 const seen=JSON.parse(localStorage['grove-tour']||'{}');if(seen[kind]&&!force)return
 if(document.getElementById('coach')||$('modal').open)return
 const steps=TOURS[kind];let i=0
 const box=document.createElement('div');box.id='coach';box.innerHTML='<div class=hole></div><div class=tip role=dialog aria-live=polite><small></small><b></b><p></p><div><button class=skip>건너뛰기</button><button class=next>다음</button></div></div>'
 document.body.append(box);stop()
 const hole=box.querySelector('.hole'),tip=box.querySelector('.tip')
 const follow=setInterval(()=>draw(),300)
 const end=()=>{clearInterval(follow);seen[kind]=1;localStorage['grove-tour']=JSON.stringify(seen);box.remove();removeEventListener('resize',draw);removeEventListener('keydown',key,true)}
 const key=e=>{if(e.key==='Escape'){e.stopPropagation();end()}else if(e.key==='Enter'||e.key==='ArrowRight'){e.preventDefault();e.stopPropagation();next()}}
 function draw(){const st=steps[i],el=st.el?.(),r=el?.getBoundingClientRect()
  tip.querySelector('small').textContent=(i+1)+' / '+steps.length;tip.querySelector('b').textContent=st.t;tip.querySelector('p').textContent=st.d
  tip.querySelector('.next').textContent=i===steps.length-1?'시작하기':'다음'
  if(r&&r.width){const p=8;Object.assign(hole.style,{left:r.left-p+'px',top:r.top-p+'px',width:r.width+p*2+'px',height:r.height+p*2+'px',opacity:1})
   const tw=Math.min(320,innerWidth-24),below=r.top<innerHeight/2;tip.style.left=Math.max(12,Math.min(innerWidth-tw-12,r.left+r.width/2-tw/2))+'px'
   tip.style.top=below?r.bottom+p+14+'px':'';tip.style.bottom=below?'':innerHeight-r.top+p+14+'px';tip.classList.remove('center')}
  else{Object.assign(hole.style,{left:innerWidth/2+'px',top:innerHeight/2+'px',width:'0px',height:'0px',opacity:1});tip.style.left=tip.style.top=tip.style.bottom='';tip.classList.add('center')}
 }
 function next(){i++;if(i>=steps.length)return end();draw()}
 tip.querySelector('.next').onclick=next;tip.querySelector('.skip').onclick=end
 addEventListener('resize',draw);addEventListener('keydown',key,true);draw();tip.querySelector('.next').focus({preventScroll:true})
}
window.bookTour=tour
// show the village tour once the village has its labels, the room tour on the first visit to a room
{let tries=0;const t=setInterval(()=>{tries++;const ready=[...document.querySelectorAll('#labels button')].some(e=>!e.hidden&&e.getBoundingClientRect().width)&&$('busy').hidden
 if(inside||tries>60){clearInterval(t);return}if(ready&&!$('modal').open){clearInterval(t);setTimeout(()=>tour('village'),600)}},1000)}
window.__roomTour=()=>{let n=0;const t=setInterval(()=>{n++;if(n>40||!inside){clearInterval(t);return}if(room&&$('busy').hidden&&$('fade').hidden){clearInterval(t);setTimeout(()=>room&&tour('room'),900)}},500)}
renderDock()

// search result card: cover, title, author, publisher and year, source
function resultCard(o,fn,parent){const e=document.createElement('button');e.className='row rcard';e.type='button'
 const im=document.createElement('img');im.alt='';im.referrerPolicy='no-referrer';im.loading='lazy';if(o.cover){im.src=o.cover;im.onerror=()=>im.replaceWith(Object.assign(document.createElement('i'),{className:'nocov'}))}else{const i=document.createElement('i');i.className='nocov';e.append(i)}
 if(o.cover)e.append(im)
 const t=document.createElement('span');t.innerHTML='<b></b><small></small><em></em>';t.children[0].textContent=o.t;t.children[1].textContent=[o.a,o.publisher,o.year].filter(Boolean).join(' · ')||'작가 정보 없음';t.children[2].textContent=o.source+(o.pages?' · '+o.pages+'쪽':'')
 e.append(t);e.onclick=fn;parent.append(e);return e}
function thumb(img){const cv=document.createElement('canvas'),w=240,h=Math.round(240*img.naturalHeight/img.naturalWidth);cv.width=w;cv.height=Math.min(h,400);cv.getContext('2d').drawImage(img,0,0,w,h);return cv.toDataURL('image/jpeg',.8)}
function keyHint(parent){const d=document.createElement('div');d.className='keyhint';d.innerHTML='<span>한국 책은 카카오 책 검색을 연결하면 표지까지 잘 나와요.</span>';const b=document.createElement('button');b.textContent='연결하기';b.onclick=keysDialog;d.append(b);parent.append(d)}
// search keys: Kakao REST API key and the National Library of Korea key, stored only in this browser
function keysDialog(){const k=keys()
 show('책 검색 연결',`<p class=sub>한국 책 검색은 카카오와 국립중앙도서관이 열어 둔 API를 써요. 둘 다 무료이고, 키는 이 브라우저에만 저장돼요(서버로 올라가지 않아요).</p>
 <h3>카카오 책 검색 <small>추천 · 바로 발급</small></h3><ol class=howto><li><a href="https://developers.kakao.com/console/app" target=_blank rel=noopener>카카오 developers</a>에서 로그인하고 애플리케이션을 하나 만들어요.</li><li>앱 설정 › 앱 키에서 <b>REST API 키</b>를 복사해요.</li><li>아래 칸에 붙여 넣고 저장해요.</li></ol><input id=kkey placeholder="카카오 REST API 키" autocomplete=off spellcheck=false>
 <h3>국립중앙도서관 <small>선택</small></h3><ol class=howto><li><a href="https://www.nl.go.kr/NL/contents/N31101030000.do" target=_blank rel=noopener>국립중앙도서관 Open API</a>에서 인증키를 신청해요(승인까지 시간이 걸릴 수 있어요).</li></ol><input id=nkey placeholder="국립중앙도서관 인증키" autocomplete=off spellcheck=false>
 <div class=line><button class=primary id=ksave>저장하고 확인하기</button></div><small id=kstat></small>`)
 $('kkey').value=k.kakao||'';$('nkey').value=k.nl||''
 $('ksave').onclick=async()=>{const nk={kakao:$('kkey').value.trim(),nl:$('nkey').value.trim()};setKeys(nk);$('kstat').textContent='확인하는 중…'
  let bad=[];const list=await searchBooks('어린 왕자',{onKeyError:x=>bad.push(x==='kakao'?'카카오':'국립중앙도서관')})
  const kr=list.filter(o=>o.source==='카카오 책'||o.source==='국립중앙도서관').length
  $('kstat').textContent=bad.length?bad.join(', ')+' 키가 맞지 않아요. 다시 확인해 주세요.':nk.kakao||nk.nl?'연결됐어요. 시험 검색에서 '+kr+'권을 찾았어요.':'키를 지웠어요.'}
}
const lib=initLibrary({findCover,books,get stats(){return stats},saveStats,cardOf,pageText,pageOf,pace,setPages,touch,markDay,streak,toast,save:refresh,
 edit:b=>edit(b),progress,journal,feed,quests:b=>quests(b),people:b=>peopleBook(b),village:b=>village(b),goRoom:b=>goRoom(b,null,true),keys:keysDialog,
 remove:b=>{const i=books.indexOf(b);if(i<0)return;books.splice(i,1);refresh();village()}})
window.openLibrary=t=>lib.open(t)
