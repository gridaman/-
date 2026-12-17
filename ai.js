// In-browser sentence understanding with transformers.js and a pruned multilingual-e5-small.
// Nothing leaves the browser: the sentence is embedded locally and compared with anchors.json.
import {unpack,readVector,weigh,top} from './reading.js'
import {AXES,CONCEPTS} from './lexicon.js'
const base=new URL('ai/',location.href).href
let anchors=null,extractor=null,booting=null,failed=false
const listeners=new Set()
export const onProgress=fn=>listeners.add(fn)
const report=(p,label)=>listeners.forEach(f=>f(p,label))
export const aiReady=()=>!!extractor
async function joinModel(){
 // The model is served as three parts to stay under the host's file-size limit, then joined in memory.
 const sizes=[12500000,12500000,9533615],total=sizes.reduce((a,b)=>a+b),buf=new Uint8Array(total)
 let offset=0,got=0
 for(let i=0;i<3;i++){
  const res=await nativeFetch(base+'reader/onnx/part'+i+'.bin');if(!res.ok)throw Error('model part '+i+' '+res.status)
  const reader=res.body.getReader()
  for(;;){const {done,value}=await reader.read();if(done)break;buf.set(value,offset);offset+=value.length;got+=value.length;report(Math.min(.99,got/total),'AI 모델을 내려받는 중')}
 }
 return new Response(buf.subarray(0,offset),{headers:{'content-type':'application/octet-stream','content-length':String(offset)}})
}
const nativeFetch=window.fetch.bind(window)
function boot(){
 if(booting)return booting
 booting=(async()=>{
  const json=await nativeFetch(base+'anchors.json').then(r=>r.json())
  anchors=unpack(json)
  const modelUrl=base+'reader/onnx/model_quantized.onnx'
  window.fetch=(input,init)=>{const u=typeof input==='string'?input:input?.url;return u&&u.split('?')[0]===modelUrl?joinModel():nativeFetch(input,init)}
  const T=await import(/* load at runtime, not bundled */ base+'transformers.min.js')
  T.env.allowRemoteModels=false;T.env.allowLocalModels=true;T.env.localModelPath=base;T.env.useBrowserCache=false
  T.env.backends.onnx.wasm.wasmPaths=base;T.env.backends.onnx.wasm.numThreads=1
  report(0,'AI 모델을 준비하는 중')
  extractor=await T.pipeline('feature-extraction','reader',{dtype:'q8',device:'wasm'})
  window.fetch=nativeFetch
  report(1,'AI 준비 완료')
  return true
 })().catch(e=>{failed=true;window.fetch=nativeFetch;console.warn('AI reader unavailable',e);report(1,'AI를 불러오지 못했어요');return false})
 return booting
}
export const warm=boot
async function embed(text){if(!(await boot()))return null;const o=await extractor('query: '+text.slice(0,600),{pooling:'mean',normalize:true});return o.data}

// Explicit words nudge the reading (e.g. "눈이 내린다" must snow even if the mood says otherwise).
const CUES={
 place:{sea:/바다|파도|해변|수평선|바닷|ocean|\bsea\b|wave/i,lake:/호수|강물|강가|냇물|시냇|연못|lake|river|pond/i,forest:/숲|나무|오솔길|forest|woods|tree/i,mountain:/산[이을에길마]|산꼭대기|정상에|절벽|봉우리|능선|고개|mountain|cliff|peak/i,meadow:/들판|초원|풀밭|들꽃|meadow|field/i,desert:/사막|모래|desert|sand/i,city:/도시|거리|골목|빌딩|지하철|city|street|downtown/i,cosmos:/우주|은하|행성|별의|별들|cosmos|galaxy|planet|universe/i,sky:/하늘|구름|날아|날개|sky|cloud|wing|fly/i,ruin:/폐허|무덤|죽음|죽는|묘지|grave|ruin|death|tomb/i,home:/집|마을|창가|방 안|부엌|home|house|village/i,garden:/정원|장미|꽃밭|화단|garden|rose/i},
 time:{dawn:/새벽|동틀|여명|dawn/i,day:/한낮|대낮|정오|햇살|햇빛|noon|sunlight/i,dusk:/노을|해질|해 질|저녁|황혼|석양|sunset|dusk|evening/i,night:/밤|자정|달빛|별빛|어둠|어두|night|midnight|moon|dark/i},
 weather:{rain:/비가|비를|비 내|비 오|비에 젖|빗|소나기|장마|우산|rain|umbrella/i,snow:/눈이 내|눈송이|눈 덮|눈밭|첫눈|눈보라|함박눈|snow/i,fog:/안개|fog|mist|haze/i,storm:/폭풍|천둥|번개|태풍|storm|thunder|lightning/i,wind:/바람|wind|breeze/i,cloud:/흐린|구름|cloud|overcast/i},
 season:{spring:/봄|벚꽃|spring|blossom/i,summer:/여름|매미|summer/i,autumn:/가을|낙엽|단풍|autumn|fall leaves/i,winter:/겨울|얼어|추위|입김|winter|frozen/i},
 feel:{love:/사랑|연인|설레|love/i,sad:/슬픔|슬프|눈물|울었|울고|sad|tears|cry/i,longing:/그리|보고 싶|추억|miss|nostalg/i,joy:/기쁘|행복|웃음|웃었|신나|happy|joy|laugh/i,fear:/무서|두려|공포|불안|fear|afraid|dread/i,anger:/분노|화가|화를|증오|anger|rage|hate/i,hope:/희망|용기|다시|시작|hope|courage/i,lonely:/외로|혼자|홀로|고독|alone|lonely/i,shame:/부끄|양심|성찰|shame|conscience/i,awe:/경이|신비|놀라운|wonder|awe/i,calm:/고요|평온|조용|쉼|calm|peace|quiet/i},
 pace:{wild:/달리|질주|몰아|격렬|터지|부서|rush|run|crash/i,still:/멈춘|고요|가만히|still|silent/i}
}
function nudge(R,text){
 for(const [axis,cues] of Object.entries(CUES)){const w=R[axis];let hit=false
  for(const [k,re] of Object.entries(cues))if(re.test(text)&&w[k]!=null){w[k]*=6;hit=true}
  if(hit){let s=0;for(const k in w)if(k[0]!=='_')s+=w[k];for(const k in w)if(k[0]!=='_')w[k]/=s}}
 return R
}
function uniform(){const R={};for(const [a,list] of Object.entries(AXES)){R[a]={};for(const [k] of list)R[a][k]=1/list.length}return R}
// Reads a sentence into weights for place, time, weather, season, feeling and pace.
export async function readSentence(text,{timeout=20000}={}){
 let vec=null
 try{vec=await Promise.race([embed(text),new Promise(r=>setTimeout(()=>r(null),timeout))])}catch(e){console.warn(e)}
 const R=vec?readVector(vec,anchors):uniform()
 R.by=vec?'ai':'words'
 return nudge(R,text)
}
// Picks the building concept for a book from its title, description and subjects.
export async function classifyBook(b){
 const text=[b.t,b.a,b.g,b.tags,b.summary].filter(Boolean).join('. ').slice(0,900)
 const vec=await embed(text);if(!vec)return null
 const c=weigh(vec,anchors.concepts,.012),R=readVector(vec,anchors)
 const [[k,score]]=top(c,1)
 return {k,score,kp:Object.fromEntries(top(R.place,4)),ks:top(c,3)}
}
export function describe(R){
 const lab=(axis,k)=>AXES[axis].find(x=>x[0]===k)?.[1]
 const [feel]=top(R.feel,1),[time]=top(R.time,1),[place]=top(R.place,1),[weather]=top(R.weather,1)
 const wx=weather[1]>.45&&weather[0]!=='clear'?lab('weather',weather[0])+' ':''
 const name=lab('feel',feel[0])+' '+wx+lab('time',time[0])+'의 '+lab('place',place[0])
 const chips=[['feel',feel],['place',place],['time',time],['weather',weather],['season',top(R.season,1)[0]]].map(([a,[k,w]])=>lab(a,k).replace(/(이|가|을|를|은|는)? ?(넘치는|고인|번지는|머무는|깃든|타오르는|움트는|남은|비추는)$/,'')+' '+Math.round(w*100)+'%')
 return {name,chips}
}

// Picks the giant emblem for a book: explicit words first, otherwise the closest description by meaning.
const emblemVecs=new Map()
export async function pickEmblem(b,list){
 const text=[b.t,b.a,b.tags,b.summary,...(b.q||[]).slice(0,3)].filter(Boolean).join('. ')
 const hit=list.find(e=>e.re.test([b.t,b.tags,b.summary].filter(Boolean).join(' ')))
 if(hit)return {id:hit.id,by:'words'}
 const v=await embed(text.slice(0,900));if(!v)return null
 let best=null,bs=-1
 for(const e of list){let ev=emblemVecs.get(e.id);if(!ev){ev=await embed(e.label+': '+e.desc);if(!ev)return null;emblemVecs.set(e.id,ev)}
  let d=0;for(let i=0;i<v.length;i++)d+=v[i]*ev[i];if(d>bs){bs=d;best=e.id}}
 return {id:best,by:'ai',score:bs}
}
