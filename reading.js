// Turns a sentence embedding into continuous weights over every semantic axis.
// Shared by the browser (ai.js) and the tuning script (tools/try.mjs).
export function unpack(json){
 const dec=b64=>{const s=typeof atob==='function'?atob(b64):Buffer.from(b64,'base64').toString('binary');const v=new Float32Array(s.length);let n=0;for(let i=0;i<s.length;i++){let x=s.charCodeAt(i);if(x>127)x-=256;v[i]=x;n+=x*x}n=Math.sqrt(n)||1;for(let i=0;i<v.length;i++)v[i]/=n;return v}
 const axes={};for(const [a,list] of Object.entries(json.axes))axes[a]=list.map(([k,b])=>[k,dec(b)])
 const bias=json.bias||{}
 for(const [a,list] of Object.entries(axes))list.forEach((e,i)=>e.push(bias[a]?.[i]||0))
 return {axes,concepts:json.concepts.map(([k,b])=>[k,dec(b),0])}
}
const dot=(a,b)=>{let s=0;for(let i=0;i<a.length;i++)s+=a[i]*b[i];return s}
// Similarities of e5 sit in a narrow band (≈0.78–0.93), so each axis is centred before a sharp softmax.
export function weigh(vec,list,temp=.012){
 const sims=list.map(([k,v,b])=>[k,dot(vec,v)-(b||0)])
 const mean=sims.reduce((s,[,x])=>s+x,0)/sims.length
 const ex=sims.map(([k,x])=>[k,Math.exp((x-mean)/temp)])
 const sum=ex.reduce((s,[,x])=>s+x,0)
 const out={};for(const [k,x] of ex)out[k]=x/sum
 out._raw=Object.fromEntries(sims);return out
}
export function readVector(vec,anchors){
 const r={};for(const [a,list] of Object.entries(anchors.axes))r[a]=weigh(vec,list,a==='pace'?.008:.012)
 return r
}
export function top(w,n=1){return Object.entries(w).filter(([k])=>k[0]!=='_').sort((a,b)=>b[1]-a[1]).slice(0,n)}
