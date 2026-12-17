import {readFileSync} from 'fs'
import {unpack,readVector,top,weigh} from '../reading.js'
const root=new URL('../../work/',import.meta.url).pathname
const {pipeline,env}=await import(root+'node_modules/@huggingface/transformers/dist/transformers.node.mjs')
env.allowRemoteModels=false;env.localModelPath=root+'models/'
const f=await pipeline('feature-extraction','reader',{dtype:'q8'})
const A=unpack(JSON.parse(readFileSync(new URL('../dist/ai/anchors.json',import.meta.url))))
const S=['가장 중요한 건 눈에 보이지 않아.','우리는 별의 물질로 만들어졌다.','낯선 곳에서 나의 일상을 돌아본다.','죽는 날까지 하늘을 우러러 한 점 부끄럼이 없기를.','비 오는 골목에서 너를 기다렸다','파도가 밀려와 발목을 적셨다','눈 덮인 산길을 홀로 걸었다','불타는 도시를 뒤로하고 도망쳤다','봄날의 꽃잎이 바람에 흩날렸다','사막의 밤하늘엔 별이 너무 많았다']
for(const s of S){const v=(await f('query: '+s,{pooling:'mean',normalize:true})).data;const r=readVector(v,A);console.log(s,'\n  ',Object.entries(r).map(([a,w])=>a+': '+top(w,2).map(([k,x])=>k+' '+(x*100|0)).join(', ')).join(' | '))}
const B=[['어린 왕자','The Little Prince is a novella about a young prince who visits various planets, a rose, a fox. 어린 왕자는 생텍쥐페리의 소설이다.'],['코스모스','Cosmos by Carl Sagan explores the universe, science and civilization. 우주와 과학'],['여행의 이유','김영하의 산문집. 여행에 관한 에세이'],['서시','윤동주의 시. 하늘과 바람과 별과 시'],['셜록 홈즈','Sherlock Holmes detective stories'],['해리 포터','Harry Potter wizard school magic']]
for(const [t,d] of B){const v=(await f('query: '+t+'. '+d,{pooling:'mean',normalize:true})).data;console.log(t,top(weigh(v,A.concepts,.012),3).map(([k,x])=>k+' '+(x*100|0)).join(', '))}
