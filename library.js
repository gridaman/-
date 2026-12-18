// 내 서재: a 2D home for the reading itself, next to the 3D village.
// 책장 (covers on shelves, today's goal, reading timer), each book's own page (progress, records, rating,
// delete), 기록 (reading calendar and every record in one timeline) and 나 (totals, genres, the year's awards).
import {createElement,X,Plus,Play,Square,Trash2,Pencil,DoorOpen,MapPin,Star,Timer,CalendarDays,ChevronLeft,ChevronRight,Trophy,ArrowLeft,Quote,NotebookPen,ListChecks,ChartNoAxesColumn,KeyRound,UsersRound} from 'lucide'

let C=null
const $=id=>document.getElementById(id)
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
const icon=(I,e)=>{e.prepend(createElement(I));return e}
const btn=(label,fn,cls='',I=null)=>{const b=el('button',cls,label);b.type='button';b.onclick=fn;if(I)icon(I,b);return b}
const dayKey=d=>new Date(d).toLocaleDateString('sv-SE')
const fmt=at=>new Date(at).toLocaleDateString('ko-KR',{year:'numeric',month:'long',day:'numeric'})
const short=at=>new Date(at).toLocaleDateString('ko-KR',{month:'numeric',day:'numeric'})
const mm=s=>{s=Math.max(0,Math.floor(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0')}
const view={tab:'shelf',f:'all',q:'',sort:'recent',month:null,tidy:false,book:null}
const STATUS=[['all','전체',()=>true],['reading','읽는 중',b=>b.p>0&&b.p<100],['done','다 읽은 책',b=>b.p>=100],['todo','읽을 책',b=>!(b.p>0)]]

// ── stored reading data (sessions and goal live with the streak stats)
const S=()=>C.stats
function sessions(){return S().sessions||(S().sessions=[])}
function goal(){return S().goal||20}
function minutesOn(day){return Math.round(sessions().filter(s=>dayKey(s.at)===day).reduce((n,s)=>n+s.min,0))}
function doneAt(b){if(b.p<100)return null;if(b.doneAt)return b.doneAt;const pl=(b.plog||[]).filter(e=>e.p>=100);return pl.length?pl[pl.length-1].at:b.upd||null}
function current(){return C.books.filter(b=>b.p>0&&b.p<100).sort((a,b)=>(b.upd||0)-(a.upd||0))[0]||C.books.filter(b=>!(b.p>=100))[0]||null}
function records(b){
 const out=[]
 for(const e of b.log||[])out.push({at:e.at,kind:e.close?'덮고 한 줄':'감상',text:e.text,page:e.page,b})
 b.q.forEach(q=>{const c=C.cardOf(b,q);out.push({at:c.at||b.upd||0,kind:'문장',text:q,page:c.page,b,quote:true});for(const e of c.log||[])out.push({at:e.at,kind:'문장 메모',text:e.text,page:e.page,b,about:q})})
 for(const [id,v] of Object.entries(b.quests||{}))if(v?.text)out.push({at:v.at,kind:'퀘스트',text:v.text,page:v.page,b})
 for(const p of b.people||[])out.push({at:p.at||0,kind:'인물',text:p.name+(p.note?' · '+p.note:''),b})
 if(b.review)out.push({at:b.reviewAt||doneAt(b)||b.upd||0,kind:'한 줄 평',text:b.review,b})
 return out.sort((x,y)=>(y.at||0)-(x.at||0))
}

// ── covers: the real cover when there is one, otherwise a cover drawn from the book's colour
function cover(b,size='m'){
 const c=el('div','cov '+size);c.style.setProperty('--c',b.c||'#c88')
 const fake=()=>{c.classList.add('drawn');c.replaceChildren(el('b',null,b.t),el('small',null,b.a||''))}
 if(b.cover){const img=new Image();img.alt='';img.loading='lazy';img.referrerPolicy='no-referrer';img.src=b.cover;img.onerror=fake;c.append(img)}else{fake()
  // no cover yet: look one up once, and swap it in when it has loaded
  C.findCover?.(b).then(u=>{if(!u||!c.isConnected&&!c.parentNode)return;const img=new Image();img.alt='';img.referrerPolicy='no-referrer';img.onload=()=>{c.classList.remove('drawn');c.replaceChildren(img);if(b.p>=100)c.append(el('span','badge','완독'))};img.src=u})}
 if(b.p>=100)c.append(el('span','badge','완독'))
 return c
}
function bar(p){const w=el('div','pbar');const f=el('i');f.style.width=Math.max(0,Math.min(100,p))+'%';w.append(f);return w}

// ── the screen
function open(tab){
 if(tab)view.tab=tab
 let root=$('lib')
 if(!root){root=el('div');root.id='lib';root.setAttribute('role','dialog');root.setAttribute('aria-label','내 서재');document.body.append(root)
  root.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();view.book?back():close()}})}
 root.hidden=false;document.body.classList.add('lib-open');draw()
 setTimeout(()=>root.querySelector('.lhead button')?.focus({preventScroll:true}),30)
}
function close(){const r=$('lib');if(r)r.hidden=true;document.body.classList.remove('lib-open');view.book=null;view.tidy=false}
function back(){view.book=null;draw()}
function draw(){
 const root=$('lib');if(!root||root.hidden)return
 const head=el('div','lhead'),tabs=el('div','ltabs'),body=el('div','lbody')
 head.append(btn('마을로',close,'lclose',ArrowLeft),el('h2',null,'내 서재'),btn('책 추가',()=>{close();C.edit()},'primary',Plus))
 for(const [k,label,I] of [['shelf','책장',null],['log','기록',CalendarDays],['me','나',ChartNoAxesColumn]]){const b=btn(label,()=>{view.tab=k;view.book=null;draw()},view.tab===k&&!view.book?'on':'');if(I)icon(I,b);tabs.append(b)}
 root.replaceChildren(head,tabs,body)
 if(view.book&&C.books.includes(view.book))bookPage(body,view.book)
 else{view.book=null;({shelf,log,me}[view.tab])(body)}
 timerPill()
}

// ── 책장
function today(body){
 const box=el('div','today'),m=minutesOn(dayKey(Date.now())),g=goal(),b=current()
 const top=el('div','trow');top.append(el('b',null,'오늘'),el('span','tmin',m+'분 / '+g+'분'))
 const set=btn('목표 바꾸기',()=>{const v=prompt('하루 목표 시간(분)',g);if(v&&+v>0){S().goal=Math.round(+v);C.saveStats();draw()}},'link')
 top.append(set);box.append(top,bar(m/g*100))
 box.append(el('small','tnote',m>=g?'오늘 목표를 채웠어요. 남은 시간은 편하게 쉬어도 돼요.':m?'오늘 '+(g-m)+'분 더 읽으면 목표를 채워요.':'타이머를 켜고 읽으면 읽은 시간이 기록돼요.'))
 if(b){const now=el('div','now');now.append(cover(b,'s'));const t=el('div','nt');t.append(el('small',null,'지금 읽는 책'),el('b',null,b.t),el('span',null,C.pageText(b)))
  const pc=C.pace(b);if(pc&&b.p<100)t.append(el('span','muted','하루 '+pc.perDay+'쪽 · '+pc.eta.toLocaleDateString('ko-KR',{month:'long',day:'numeric'})+' 완독 예상'))
  now.append(t);const go=btn(timerOf()?'읽는 중':'독서 시작',()=>timerOf()?finish():start(b),'primary',timerOf()?Timer:Play);now.append(go);box.append(now)}
 body.append(box)
}
function shelf(body){
 today(body)
 const tools=el('div','ltools'),q=el('input');q.type='search';q.placeholder='제목, 작가로 찾기';q.value=view.q
 q.oninput=()=>{view.q=q.value;list()}
 const sort=el('select');[['recent','최근 기록순'],['progress','진도순'],['title','제목순'],['rating','별점순']].forEach(([v,t])=>sort.add(new Option(t,v,false,view.sort===v)));sort.onchange=()=>{view.sort=sort.value;list()}
 const tidy=btn(view.tidy?'정리 끝':'정리하기',()=>{view.tidy=!view.tidy;draw()},view.tidy?'on':'',view.tidy?null:Trash2)
 tools.append(q,sort,tidy)
 const chips=el('div','chips2')
 body.append(tools,chips)
 const grid=el('div','shelfgrid');body.append(grid)
 function list(){
  chips.replaceChildren(...STATUS.map(([k,label,fn])=>btn(label+' '+C.books.filter(fn).length,()=>{view.f=k;list()},view.f===k?'on':'')))
  const fn=STATUS.find(s=>s[0]===view.f)[2],w=view.q.trim().toLowerCase()
  const items=C.books.filter(b=>fn(b)&&(!w||(b.t+' '+(b.a||'')+' '+(b.publisher||'')).toLowerCase().includes(w)))
  const by={recent:(a,b)=>(b.upd||0)-(a.upd||0),progress:(a,b)=>b.p-a.p,title:(a,b)=>a.t.localeCompare(b.t,'ko'),rating:(a,b)=>(b.rating||0)-(a.rating||0)}[view.sort]
  items.sort(by);grid.replaceChildren()
  for(const b of items){
   const card=el('div','bk'),hit=el('button','bkhit');hit.type='button';hit.setAttribute('aria-label',b.t+' 책 기록 열기')
   hit.append(cover(b,'m'));const meta=el('div','bkmeta');meta.append(el('b',null,b.t),el('small',null,b.a||''),bar(b.p),el('span','pg',C.pageText(b)))
   if(b.rating)meta.append(el('span','stars','★'.repeat(b.rating)))
   hit.append(meta);hit.onclick=()=>{if(view.tidy)return ask(b);view.book=b;draw()};card.append(hit)
   if(view.tidy){const x=btn('',()=>ask(b),'bkx',X);x.setAttribute('aria-label',b.t+' 삭제');card.append(x)}
   grid.append(card)
  }
  const add=btn('책 추가',()=>{close();C.edit()},'bkadd',Plus);grid.append(add)
  if(!items.length&&C.books.length)grid.prepend(el('small','empty','조건에 맞는 책이 없어요'))
 }
 list()
}
function ask(b){
 const n=records(b).length
 confirmSheet('『'+b.t+'』을(를) 서재에서 지울까요?',n?'남긴 기록 '+n+'개와 마을의 건물도 함께 지워져요. 되돌릴 수 없어요.':'마을의 건물도 함께 지워져요. 되돌릴 수 없어요.','삭제하기',()=>{C.remove(b);if(view.book===b)view.book=null;C.toast('『'+b.t+'』을(를) 지웠어요');draw()})
}
function confirmSheet(title,text,ok,fn){
 const s=el('div','lsheet'),card=el('div','lcard');card.setAttribute('role','alertdialog')
 card.append(el('b',null,title),el('p',null,text))
 const row=el('div','lrow');row.append(btn('취소',()=>s.remove()),btn(ok,()=>{s.remove();fn()},'danger'));card.append(row);s.append(card)
 s.onclick=e=>{if(e.target===s)s.remove()};$('lib').append(s);row.firstChild.focus()
}

// ── one book's page
function bookPage(body,b){
 const top=el('div','bhead');top.append(btn('책장',back,'link',ChevronLeft));body.append(top)
 const hero=el('div','bhero');hero.append(cover(b,'l'))
 const info=el('div','binfo');info.append(el('h3',null,b.t),el('p','by',[b.a,b.publisher,b.year].filter(Boolean).join(' · ')))
 const st=b.p>=100?'다 읽은 책'+(doneAt(b)?' · '+fmt(doneAt(b)):''):b.p>0?'읽는 중':'읽을 책'
 info.append(el('span','stat',st+' · '+b.g),bar(b.p),el('span','pg',C.pageText(b)+' · Lv.'+(window.bookLevel?.(b.p)??0)))
 const pc=C.pace(b);if(pc&&b.p<100)info.append(el('small','muted','하루 '+pc.perDay+'쪽씩 읽는 중 · '+pc.eta.toLocaleDateString('ko-KR',{month:'long',day:'numeric'})+' 완독 예상'))
 // rating
 const stars=el('div','rate');stars.setAttribute('aria-label','별점');for(let i=1;i<=5;i++){const s=btn('★',()=>{b.rating=b.rating===i?0:i;C.touch(b);C.save();draw()},i<=(b.rating||0)?'on':'');s.setAttribute('aria-label','별 '+i+'개');stars.append(s)}
 info.append(stars)
 hero.append(info);body.append(hero)
 const acts=el('div','bacts')
 acts.append(btn(timerOf()?.t===b.t?'읽는 중 · 끝내기':'독서 시작',()=>timerOf()?.t===b.t?finish():start(b),'primary',timerOf()?.t===b.t?Square:Play),
  btn('진도 기록',()=>{close();C.progress(b)},'',ChartNoAxesColumn),btn('감상 쓰기',()=>{close();C.journal(b)},'',NotebookPen),btn('문장 남기기',()=>{close();C.feed('',b)},'',Quote),
  btn('읽기 퀘스트',()=>{close();C.quests(b)},'',ListChecks),btn('인물 수첩',()=>{close();C.people(b)},'',UsersRound),
  btn('마을에서 보기',()=>{close();C.village(b)},'',MapPin),btn('건물 들어가기',()=>{close();C.goRoom(b)},'',DoorOpen),
  btn('정보 수정',()=>{close();C.edit(b)},'',Pencil),btn('삭제',()=>ask(b),'danger',Trash2))
 body.append(acts)
 // one-line review, asked when the book is finished (recall before re-reading the summary)
 const rv=el('div','review');rv.append(el('b',null,b.p>=100?'이 책에서 내가 건진 것':'한 줄 평'))
 const ta=el('textarea');ta.rows=2;ta.value=b.review||'';ta.placeholder=b.p>=100?'줄거리를 다시 보기 전에, 먼저 떠올려 한 줄로 남겨요':'읽으면서 지금까지의 느낌을 한 줄로'
 const sv=btn('저장',()=>{b.review=ta.value.trim();b.reviewAt=Date.now();C.touch(b);C.save();C.toast('한 줄 평을 남겼어요');draw()},'primary')
 rv.append(ta,sv);body.append(rv)
 if(b.summary&&(b.p>=100||!b.review)){const d=el('details','about');d.append(el('summary',null,'책 소개'+(b.source?' · '+b.source:'')),el('p',null,b.summary));body.append(d)}
 // reading sessions for this book
 const ss=sessions().filter(s=>s.t===b.t)
 if(ss.length){const h=el('h4',null,'읽은 시간 · '+Math.round(ss.reduce((n,s)=>n+s.min,0))+'분 · '+ss.length+'번');body.append(h)}
 const recs=records(b);body.append(el('h4',null,'내 기록 · '+recs.length+'개'))
 const tl=el('div','ltl');recs.forEach(r=>tl.append(recRow(r,false)));if(!recs.length)tl.append(el('small','empty','아직 남긴 기록이 없어요. 문장이나 감상, 덮고 한 줄을 남기면 여기 모여요.'));body.append(tl)
}
function recRow(r,withBook){
 const d=el('div','rec'+(r.quote?' q':''))
 const meta=el('small',null,[r.at?short(r.at):'',r.kind,r.page?r.page+'쪽':''].filter(Boolean).join(' · '))
 if(withBook){const t=el('button','rb',r.b.t);t.type='button';t.onclick=()=>{view.book=r.b;draw()};d.append(t)}
 d.append(meta,el('p',null,r.quote?'“'+r.text+'”':r.text));if(r.about)d.append(el('small','about2','“'+r.about.slice(0,40)+(r.about.length>40?'…':'')+'”에 대해'))
 return d
}

// ── 기록: calendar + all records
function log(body){
 const now=new Date(),m=view.month||new Date(now.getFullYear(),now.getMonth(),1),y=m.getFullYear(),mo=m.getMonth()
 const cal=el('div','cal'),head=el('div','calhead')
 head.append(btn('',()=>{view.month=new Date(y,mo-1,1);draw()},'icon',ChevronLeft),el('b',null,y+'년 '+(mo+1)+'월'),btn('',()=>{view.month=new Date(y,mo+1,1);draw()},'icon',ChevronRight))
 cal.append(head);const grid=el('div','calgrid');'일월화수목금토'.split('').forEach(d=>grid.append(el('span','dow',d)))
 const first=new Date(y,mo,1).getDay(),days=new Date(y,mo+1,0).getDate(),g=goal(),read=new Set(S().days||[])
 let met=0,active=0
 for(let i=0;i<first;i++)grid.append(el('span'))
 for(let d=1;d<=days;d++){const k=dayKey(new Date(y,mo,d)),min=minutesOn(k),c=el('span','day',String(d))
  if(read.has(k)||min){c.classList.add('read');active++}if(min>=g){c.classList.add('met');met++}if(k===dayKey(Date.now()))c.classList.add('today')
  c.title=k+(min?' · '+min+'분':'')+(read.has(k)?' · 기록함':'');grid.append(c)}
 cal.append(grid,el('small','muted','읽거나 기록한 날 '+active+'일 · 목표('+g+'분)를 채운 날 '+met+'일 · 연속 '+C.streak()+'일'))
 body.append(cal)
 const all=C.books.flatMap(b=>records(b)).filter(r=>r.at).sort((a,b)=>b.at-a.at)
 const ss=sessions().slice(-200).map(s=>({at:s.at,kind:'독서 '+Math.round(s.min)+'분',text:s.to!=null&&s.from!=null?s.from+'쪽 → '+s.to+'쪽':'타이머로 읽은 시간',b:C.books.find(b=>b.t===s.t)})).filter(r=>r.b)
 const merged=[...all,...ss].sort((a,b)=>b.at-a.at).slice(0,120)
 body.append(el('h4',null,'모든 기록'))
 const tl=el('div','ltl');let last=''
 for(const r of merged){const k=fmt(r.at);if(k!==last){tl.append(el('div','tday',k));last=k}tl.append(recRow(r,true))}
 if(!merged.length)tl.append(el('small','empty','아직 기록이 없어요.'));body.append(tl)
}

// ── 나: totals, genres and the year's awards
function me(body){
 const B=C.books,done=B.filter(b=>b.p>=100),year=new Date().getFullYear()
 const pages=B.reduce((n,b)=>n+(C.pageOf(b)||0),0),mins=Math.round(sessions().reduce((n,s)=>n+s.min,0))
 const recs=B.reduce((n,b)=>n+records(b).length,0)
 const grid=el('div','totals')
 for(const [v,t] of [[(S().days||[]).length+'일','읽은 날'],[C.streak()+'일','연속 기록'],[done.length+'권','다 읽은 책'],[pages.toLocaleString()+'쪽','읽은 쪽'],[(mins>=60?Math.floor(mins/60)+'시간 ':'')+mins%60+'분','타이머로 읽은 시간'],[recs+'개','남긴 기록']]){const c=el('div','tot');c.append(el('b',null,v),el('small',null,t));grid.append(c)}
 body.append(grid)
 body.append(el('h4',null,'읽은 분야'))
 const by={};B.forEach(b=>by[b.g]=(by[b.g]||0)+1);const max=Math.max(1,...Object.values(by)),gl=el('div','genres')
 Object.entries(by).sort((a,b)=>b[1]-a[1]).forEach(([g,n])=>{const r=el('div','gr');r.append(el('span',null,g));const w=el('div','gbar');const f=el('i');f.style.width=n/max*100+'%';w.append(f);r.append(w,el('small',null,n+'권'));gl.append(r)})
 body.append(gl)
 // awards for the year, as on 곁읽기: perfect attendance, night owl, best of each genre, then the book of the year
 body.append(icon(Trophy,el('h4','award-h',year+' 나의 독서 시상식')))
 const yd=(S().days||[]).filter(d=>d.startsWith(String(year))),owl=sessions().filter(s=>new Date(s.at).getFullYear()===year&&(new Date(s.at).getHours()>=22||new Date(s.at).getHours()<4)).length
 const yDone=done.filter(b=>new Date(doneAt(b)||0).getFullYear()===year)
 const aw=el('div','awards'),award=(name,what,why)=>{const a=el('div','aw');a.append(el('small',null,name),el('b',null,what),el('span',null,why));aw.append(a)}
 award('개근상',yd.length+'일','올해 책을 펴거나 기록한 날')
 if(owl)award('올빼미상',owl+'번','밤 10시 넘어 켠 독서 타이머')
 const best={};yDone.forEach(b=>{if(!best[b.g]||(b.rating||0)>(best[b.g].rating||0))best[b.g]=b})
 Object.entries(best).forEach(([g,b])=>award(g+' 분야상','『'+b.t+'』',b.rating?'별점 '+b.rating+'점':'올해 다 읽은 '+g))
 body.append(aw)
 const aws=S().awards||(S().awards={}),pick=aws[year]||{}
 const yb=el('div','yearpick'),sel=el('select');sel.add(new Option('올해의 책 고르기',''));(yDone.length?yDone:B).forEach(b=>sel.add(new Option(b.t,b.t,false,pick.book===b.t)))
 sel.onchange=()=>{aws[year]={...pick,book:sel.value};C.saveStats();draw()}
 const qs=B.flatMap(b=>b.q.map(q=>[b,q])),qsel=el('select');qsel.add(new Option('올해의 문장 고르기',''));qs.forEach(([b,q])=>qsel.add(new Option(q.slice(0,60)+' · '+b.t,q,false,pick.line===q)))
 qsel.onchange=()=>{aws[year]={...pick,line:qsel.value};C.saveStats();draw()}
 yb.append(el('b',null,'올해의 책'),sel,el('b',null,'올해의 문장'),qsel)
 if(pick.book){const b=B.find(o=>o.t===pick.book);if(b){const card=el('div','yearcard');card.append(cover(b,'m'));const t=el('div');t.append(el('small',null,year+' 올해의 책'),el('b',null,b.t),el('span',null,b.a||''));if(pick.line)t.append(el('p',null,'“'+pick.line+'”'));card.append(t);yb.append(card)}}
 body.append(yb)
 body.append(el('h4',null,'책 검색 연결'));const k=btn('카카오·국립중앙도서관 검색 키 연결',()=>{close();C.keys()},'',KeyRound);body.append(k)
}

// ── reading timer: a small pill that stays over the village and rooms
function timerOf(){try{return JSON.parse(localStorage['grove-timer']||'null')}catch{return null}}
function start(b){
 if(timerOf())return finish()
 localStorage['grove-timer']=JSON.stringify({t:b.t,at:Date.now(),from:C.pageOf(b)})
 C.toast('『'+b.t+'』 독서 타이머를 켰어요');timerPill();draw()
}
let tick=null
function timerPill(){
 const t=timerOf();let p=$('rtimer')
 if(!t){p?.remove();clearInterval(tick);tick=null;return}
 if(!p){p=el('div');p.id='rtimer';document.body.append(p)}
 p.replaceChildren();const lab=el('span','rt-t');const time=el('b','rt-c');p.append(icon(Timer,lab),time,btn('끝내기',finish,'primary',Square))
 lab.append(document.createTextNode(t.t))
 const upd=()=>{time.textContent=mm((Date.now()-t.at)/1000)};upd();clearInterval(tick);tick=setInterval(upd,1000)
}
function finish(){
 const t=timerOf();if(!t)return;const b=C.books.find(o=>o.t===t.t),min=(Date.now()-t.at)/60000
 const s=el('div','lsheet'),card=el('div','lcard');s.append(card);(($('lib')&&!$('lib').hidden)?$('lib'):document.body).append(s)
 card.append(el('b',null,'『'+t.t+'』 '+mm(min*60)+' 읽었어요'))
 const T=b?.total>0
 const pg=el('input');pg.type='number';pg.inputMode='numeric';pg.min=0;pg.placeholder=T?'지금 몇 쪽까지 읽었나요 (총 '+b.total+'쪽)':'지금 몇 쪽까지 읽었나요 (선택)';if(t.from!=null)pg.value=t.from
 const line=el('textarea');line.rows=2;line.placeholder='(선택) 덮고 한 줄 · 며칠 뒤 다시 펼칠 때 \'지난 이야기\'로 보여 드려요'
 const row=el('div','lrow')
 row.append(btn('기록 안 함',()=>{localStorage.removeItem('grove-timer');s.remove();timerPill();draw()}),btn('기록하기',()=>{
  localStorage.removeItem('grove-timer');s.remove()
  if(min>=.5){sessions().push({at:t.at,end:Date.now(),t:t.t,min:Math.round(min*10)/10,from:t.from??null,to:+pg.value||null});S().sessions=sessions().slice(-2000)}
  if(b){const from=window.bookLevel?.(b.p)??0
   if(+pg.value>0){const was=b.p;if(T)C.setPages(b,+pg.value,b.total);else C.setPages(b,+pg.value,0);if(!T)b.read=+pg.value
    b.plog=[{at:Date.now(),read:b.read??null,p:b.p},...(b.plog||[])].slice(0,200);if(b.p>=100&&was<100)b.doneAt=Date.now()}
   const l=line.value.trim();if(l)b.log=[{at:Date.now(),text:l,page:+pg.value||null,close:true},...(b.log||[])]
   C.touch(b);C.markDay();C.saveStats();C.save()
   const to=window.bookLevel?.(b.p)??0;if(to>from){close();C.village(b);window.celebrate?.(b,from,to)}else C.toast(Math.max(1,Math.round(min))+'분 읽은 기록을 남겼어요')}
  else{C.markDay();C.saveStats()}
  timerPill();draw()},'primary'))
 card.append(pg,line,row);pg.focus()
}

export function initLibrary(ctx){C=ctx;timerPill();return {open,close,start,finish,isOpen:()=>!$('lib')?.hidden&&!!$('lib')}}
