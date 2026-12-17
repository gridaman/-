// Precompute anchor embeddings with the same pruned model the browser uses.
// node tools/anchors.mjs  (needs ../work/node_modules/@huggingface/transformers and ../work/models/reader)
import {AXES,CONCEPTS} from '../lexicon.js'
import {writeFileSync} from 'fs'
const root=new URL('../../work/',import.meta.url).pathname
const {pipeline,env}=await import(root+'node_modules/@huggingface/transformers/dist/transformers.node.mjs')
env.allowRemoteModels=false;env.localModelPath=root+'models/'
const f=await pipeline('feature-extraction','reader',{dtype:'q8'})
const embed=async t=>Array.from((await f('query: '+t,{pooling:'mean',normalize:true})).data)
const out={dim:384,axes:{},concepts:[]}
const q=v=>Buffer.from(Int8Array.from(v.map(x=>Math.max(-127,Math.min(127,Math.round(x*400))))).buffer).toString('base64')
for(const [axis,list] of Object.entries(AXES)){out.axes[axis]=[];for(const [k,,d] of list)out.axes[axis].push([k,q(await embed(d))])}
for(const [k,,d] of CONCEPTS)out.concepts.push([k,q(await embed(d))])
// Calibration: the average similarity of each anchor over varied sentences is subtracted later,
// so anchors that are close to everything (e.g. dawn, winter) stop dominating.
const corpus=['그는 아무 말 없이 창밖을 보았다','오늘 점심은 김치찌개였다','회의는 세 시간 동안 이어졌다','아이들이 운동장에서 공을 찼다','편지를 다 쓰고 우표를 붙였다','시험이 끝나자 모두 웃었다','그녀는 오래된 사진을 꺼냈다','기차가 역에 도착했다','강아지가 꼬리를 흔들었다','그 책은 생각보다 두꺼웠다','어머니는 부엌에서 노래를 불렀다','우리는 다시 만나기로 약속했다','문이 천천히 열렸다','나는 그 이름을 잊지 못한다','바다는 오늘도 푸르렀다','도시의 불빛이 하나둘 켜졌다','숲에서 새소리가 들렸다','비가 그치고 무지개가 떴다','눈이 소복이 쌓였다','별이 쏟아지는 밤이었다','사막을 건너는 낙타','전쟁이 끝나고 폐허만 남았다','그는 분노로 주먹을 쥐었다','너무 무서워서 숨을 죽였다','따뜻한 차 한 잔의 여유','I could not sleep that night','The meeting was cancelled','She laughed at the joke','We walked along the river','The garden was full of roses','A storm hit the coast','He felt completely alone','The rocket launched into space','Autumn leaves covered the road','The market was crowded and loud','It was the happiest day of my life','The old house smelled of dust','Fog rolled over the hills','Summer heat made everything slow','The mountain peak was covered in clouds','사랑한다고 말하지 못했다','희망은 늘 작은 곳에서 시작된다','삶의 의미를 묻는 질문','낯선 도시의 골목을 헤맸다','할머니의 정원에는 장미가 피었다','시간이 멈춘 것 같았다','그날의 하늘은 유난히 높았다','모든 것이 부끄러웠다']
const bias={};const vecs=[];for(const c of corpus)vecs.push(await embed(c))
const dec=b=>{const v=Int8Array.from(Buffer.from(b,'base64'));let n=Math.hypot(...v);return Array.from(v,x=>x/n)}
for(const [axis,list] of Object.entries(out.axes))bias[axis]=list.map(([k,b])=>{const a=dec(b);return +(vecs.reduce((s,v)=>s+v.reduce((t,x,i)=>t+x*a[i],0),0)/vecs.length).toFixed(5)})
out.bias=bias
writeFileSync(new URL('../dist/ai/anchors.json',import.meta.url),JSON.stringify(out))
// quick self-test
const test=process.argv.slice(2)
for(const s of test){const v=await embed(s);const r={};for(const [axis,list] of Object.entries(AXES)){const sims=[];for(const [k,,d] of list)sims.push([k,v.reduce((a,x,i)=>a+x*(out._c?.[d]||0),0)])}}
console.log('anchors written',Object.keys(out.axes).map(a=>a+':'+out.axes[a].length).join(' '),'concepts:'+out.concepts.length)
