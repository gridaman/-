const rules=[
 ['castle','성',/왕자|왕녀|왕국|왕실|궁전|마법|판타지|요정|prince|kingdom|royal|princess|fairy|magic|fantasy/gi],
 ['tower_A','별탑',/우주|과학|천문|은하|행성|별빛|코스모스|cosmos|galax|universe|astronom|science|planet|space/gi],
 ['watermill','물레방앗간',/바다|강물|섬에|고래|항해|호수|파도|선원|ocean|\bsea\b|island|river|whale|sailor|water/gi],
 ['tower_B','망루',/비밀|살인|탐정|사건|추리|범죄|미스터리|detective|murder|mystery|crime|secret/gi],
 ['lumbermill','숲속 작업실',/숲|나무|동물|산속|자연|여우|숲속|forest|fox|nature|woods|tree|animals/gi],
 ['tavern','여행자의 여관',/여행|낯선|모험|기차|여정|탐험|떠나|travel|adventure|journey|expedition/gi],
 ['market','시장',/상점|장사|경제|돈을|시장|금융|회사|거래|market|business|money|econom/gi],
 ['barracks','요새',/전쟁|군인|전투|군대|병사|\bwar\b|battle|military|army/gi],
 ['church','예배당',/믿음|종교|기도|신앙|교회|철학|깨달음|religio|prayer|faith|philosophy/gi],
 ['blacksmith','공방',/발명|공예|기술|만들기|제작|엔지니어|technology|engineering|craft|invention/gi],
 ['home_B','연인의 집',/사랑|연인|결혼|로맨스|첫사랑|love|romance|marriage/gi],
 ['windmill','풍차',/바람|들판|꽃|정원|봄날|하늘|농장|시집|poetry|wind|garden|flower|farm/gi],
 ['home_A','가족의 집',/가족|유년|어머니|아버지|친구|아이들|mother|family|father|friendship|childhood/gi]]
export function design(b){
 let best=0,chosen,words=[]
 for(let [id,name,re] of rules){
  let d=(b.summary||'').match(re)||[],t=b.t.match(re)||[],tags=(b.tags||'').match(re)||[]
  let score=Math.min(d.length,6)*4+Math.min(tags.length,3)+Math.min(t.length,2)*3
  if(score>best){best=score;chosen={id,name};words=[...new Set([...d,...t,...tags])].slice(0,3)}
 }
 const fallback={'소설':'home_A','과학':'tower_A','시':'windmill','에세이':'tavern'}[b.g]||'home_A'
 let [,name]=rules.find(x=>x[0]===fallback)
 let [h,s,l]=[parseInt(b.c.slice(1,3),16),parseInt(b.c.slice(3,5),16),parseInt(b.c.slice(5),16)]
 let hue=l>h&&l>=s?'blue':s>h?'green':s>h*.62&&s>l?'yellow':'red'
 return {...(chosen||{id:fallback,name}),words:words.join(' · ')||b.g,hue}
}
async function get(url){
 const res=await fetch(url,{signal:AbortSignal.timeout(7500)})
 if(!res.ok)throw Error(res.status)
 return res.json()
}
const enc=encodeURIComponent
const base='https://openlibrary.org'
const wiki='https://ko.wikipedia.org/api/rest_v1/page/summary/'
function clean(s){return String(s?.value||s||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim().slice(0,2200)}
const alias={'어린 왕자':'The Little Prince','코스모스':'Cosmos','노인과 바다':'The Old Man and the Sea','데미안':'Demian','이방인':'The Stranger','동물농장':'Animal Farm','해리 포터와 마법사의 돌':"Harry Potter and the Philosopher's Stone"}
export async function wikiBook(q){
 let w=await get(wiki+enc(q.replaceAll(' ','_')))
 if(w.type==='disambiguation'||!w.extract||!/(소설|장편|작품|산문|수필|시집|도서|동화|저서|글을|출간|출판|저작|에세이|책이다|시이다|책으로)/.test(w.extract))return
 const a=w.extract.match(/(?:소설가|작가|시인|작가인|저자) (?:인 )?([가-힣· ]{2,26}?)(?:의 |이 |가 )/)?.[1]?.trim()||''
 return {t:w.title,a,source:'한국어 위키백과',url:w.content_urls?.desktop?.page,summary:clean(w.extract),tags:w.description||''}
}
// Korean book search. Kakao (daum) book search and the National Library of Korea answer browsers directly
// (CORS), but each needs the reader's own free key, kept only in this browser (localStorage grove-keys).
export const keys=()=>{try{return JSON.parse(localStorage['grove-keys']||'{}')}catch{return {}}}
export function setKeys(k){localStorage['grove-keys']=JSON.stringify(k)}
const https=u=>u?String(u).replace(/^http:/,'https:'):''
async function kakao(q,isbn,key){
 const r=await fetch('https://dapi.kakao.com/v3/search/book?size=12&query='+enc(isbn?q.replace(/[ -]/g,''):q)+(isbn?'&target=isbn':''),{headers:{Authorization:'KakaoAK '+key},signal:AbortSignal.timeout(7500)})
 if(r.status===401||r.status===403)throw Object.assign(Error('key'),{key:'kakao'})
 if(!r.ok)throw Error(r.status)
 const d=await r.json()
 return d.documents.map(v=>({t:v.title,a:(v.authors||[]).join(', '),summary:clean(v.contents),publisher:v.publisher||'',year:(v.datetime||'').slice(0,4),isbn:(v.isbn||'').split(' ').pop(),url:v.url,source:'카카오 책',cover:https(v.thumbnail)}))
}
async function nlk(q,isbn,key){
 const d=await get('https://www.nl.go.kr/NL/search/openApi/search.do?apiType=json&pageSize=10&key='+enc(key)+(isbn?'&srchTarget=total&kwd='+enc(q.replace(/[ -]/g,'')):'&srchTarget=title&kwd='+enc(q)))
 if(d.errorCode)throw Object.assign(Error('key'),{key:'nl'})
 const img=u=>!u?'':/^https?:/.test(u)?https(u):'https://cover.nl.go.kr/'+u.replace(/^\/+/,'')
 return (d.result||[]).filter(v=>/도서|book/i.test(v.typeName||'도서')).map(v=>({t:clean(v.titleInfo),a:clean(v.authorInfo).replace(/\s*(지음|글|저|옮김|역|그림|지은이)[^,;]*/g,'').trim(),publisher:clean(v.pubInfo),year:clean(v.pubYearInfo).slice(0,4),isbn:v.isbn||'',url:v.detailLink?'https://www.nl.go.kr'+v.detailLink:'',source:'국립중앙도서관',cover:img(v.imageUrl),tags:clean(v.kdcName1s)}))
}
export async function searchBooks(q,{onKeyError}={}){
 let n=q.replace(/[ -]/g,''),isbn=/^(\d{13}|\d{9}[\dX])$/i.test(n),k=keys(),korean=[]
 const keyed=[]
 if(k.kakao)keyed.push(kakao(q,isbn,k.kakao).catch(e=>{if(e.key)onKeyError?.(e.key);return []}))
 if(k.nl)keyed.push(nlk(q,isbn,k.nl).catch(e=>{if(e.key)onKeyError?.(e.key);return []}))
 korean=(await Promise.all(keyed)).flat()
 let tasks=[get(base+'/search.json?limit=6&'+(isbn?'isbn=':'title=')+enc(isbn?n:alias[q]||q)+(q==='코스모스'?'&author=Carl%20Sagan':'')).then(d=>d.docs.map(v=>({t:v.title,a:v.author_name?.join(', ')||'',key:v.key,source:'Open Library',url:base+v.key,pages:v.number_of_pages_median||0,year:v.first_publish_year?String(v.first_publish_year):'',cover:v.cover_i&&'https://covers.openlibrary.org/b/id/'+v.cover_i+'-M.jpg'}))).catch(()=>[]),
 get('https://www.googleapis.com/books/v1/volumes?maxResults=6&printType=books&q='+enc(isbn?'isbn:'+n:q)).then(d=>(d.items||[]).map(({volumeInfo:v})=>({t:v.title,a:v.authors?.join(', ')||'',summary:clean(v.description),tags:v.categories?.join(', ')||'',url:v.infoLink,pages:v.pageCount||0,publisher:v.publisher||'',year:(v.publishedDate||'').slice(0,4),source:'Google Books',cover:https(v.imageLinks?.thumbnail)}))).catch(()=>[])]
 if(!isbn&&/[가-힣]/.test(q))tasks.unshift(wikiBook(q).catch(()=>null))
 // with a Korean source, keep its results first and only top up with the others
 const rest=korean.length>=6?[]:(await Promise.all(tasks)).flat().filter(o=>o?.t)
 const seen=new Set(),out=[]
 for(const o of [...korean,...rest]){const id=(o.isbn||'')||(o.t+'|'+o.a).replace(/\s/g,'');if(!o?.t||seen.has(id))continue;seen.add(id);out.push(o)}
 return out.slice(0,14)
}
export async function enrich(o){
 if(o.key&&/^\/works\/OL\d+W$/.test(o.key)){
  let d=await get(base+o.key+'.json')
  o.summary=clean(d.description);o.tags=(d.subjects||[]).slice(0,30).join(', ')
 }
 return o
}

// page count for a chosen edition: Kakao has none, so ask Open Library and Google Books by ISBN
export async function pagesFor(o){
 if(o.pages)return o.pages
 const n=(o.isbn||'').replace(/[^0-9X]/gi,'')
 if(n){
  const ol=await get('https://openlibrary.org/isbn/'+n+'.json').catch(()=>null);if(ol?.number_of_pages)return ol.number_of_pages
  const g=await get('https://www.googleapis.com/books/v1/volumes?q=isbn:'+n).catch(()=>null);const pc=g?.items?.[0]?.volumeInfo?.pageCount;if(pc)return pc
 }
 return 0
}
// genre from what the search gave: subjects, the blurb, the title and the publisher's series name
const GENRE_WORDS=[
 ['시',/시집|시선|poetry|poems|\b시인\b|동시|시조/i],
 ['에세이',/에세이|산문|수필|essay|memoir|여행기|일기/i],
 ['과학',/과학|science|우주|천문|물리|생물|진화|유전자|화학|astronomy|biology|physics|수학/i],
 ['역사',/역사|history|왕조|전쟁사|조선|고대|근현대사/i],
 ['인문',/철학|인문|philosophy|사회학|심리학|sociology|psychology|윤리|사상/i],
 ['판타지',/판타지|fantasy|마법|용과|science fiction|\bSF\b/i],
 ['추리',/추리|미스터리|mystery|detective|crime|thriller|스릴러|살인|탐정/i],
 ['자기계발',/자기계발|self-help|성공|습관|부자|재테크|리더십/i],
 ['예술',/예술|미술|음악|\bart\b|painting|디자인|건축|사진/i],
 ['소설',/소설|장편|단편|novel|fiction|세계문학|문학전집/i]]
export function guessGenre(o){
 const text=[o.tags,o.t,o.publisher,o.summary].filter(Boolean).join(' ')
 let best='소설',score=0
 for(const [g,re] of GENRE_WORDS){const m=text.match(new RegExp(re.source,'gi'));const s=(m?m.length:0)*(g==='소설'?.8:1);if(s>score){best=g;score=s}}
 return best
}
