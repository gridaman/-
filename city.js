// The city around the book town: a flat, light concrete ground in place of the hills, forest, lake and
// mountains; side streets along the outer edge of the blocks; a skyline of city buildings beyond them; and
// round street trees in white planters along the block edges.
;(function(){
const W=window.__wild,THREE=window.THREE
if(!W||!THREE)return
const lin=c=>new THREE.Color(c).convertSRGBToLinear()
let done='',root=null

function groundTex(){const cv=document.createElement('canvas');cv.width=cv.height=256;const x=cv.getContext('2d')
 x.fillStyle='#e3e5e9';x.fillRect(0,0,256,256)
 for(let i=0;i<500;i++){const v=215+Math.random()*20;x.fillStyle=`rgba(${v},${v+1},${v+4},.5)`;x.fillRect(Math.random()*256,Math.random()*256,2,2)}
 x.fillStyle='#cdd1d8';x.fillRect(0,0,256,3);x.fillRect(0,0,3,256);x.fillStyle='#d7dae0';x.fillRect(0,128,256,2);x.fillRect(128,0,2,256)
 const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}

function hideNature(){const P=W.parts||{};['terrain','grassNear','grassFar','assetForest','lake','stream','mountains'].forEach(k=>{if(P[k])P[k].visible=false})
 // the trees, rocks and flowers of the nature pack, instanced straight into the world
 const world=W.parts?.terrain?.parent;if(world)world.children.forEach(o=>{if(o.isInstancedMesh&&!o.userData.city)o.visible=false})}

async function instanced(D3,name,spots,parent){const t=await D3.template(name).catch(()=>null);if(!t)return
 let mesh=null;t.root.traverse(o=>{if(o.isMesh&&!mesh)mesh=o});if(!mesh)return
 const geo=mesh.geometry.clone();mesh.updateWorldMatrix(true,false);geo.applyMatrix4(mesh.matrixWorld)
 geo.computeBoundingBox();const b=geo.boundingBox,sz=b.getSize(new THREE.Vector3());geo.translate(-(b.min.x+sz.x/2),-b.min.y,-(b.min.z+sz.z/2))
 const im=new THREE.InstancedMesh(geo,mesh.material,spots.length),o=new THREE.Object3D()
 spots.forEach((s,i)=>{const k=s.w/Math.max(sz.x,sz.z);o.position.set(s.x,s.y,s.z);o.rotation.set(0,s.ry,0);o.scale.set(k,k*s.sy,k);o.updateMatrix();im.setMatrixAt(i,o.matrix)})
 im.castShadow=true;im.receiveShadow=true;im.userData.city=true;parent.add(im)}

// ── procedural buildings, merged into a handful of meshes (one per material)
function canvasTex(draw,w=256,h=256){const cv=document.createElement('canvas');cv.width=w;cv.height=h;draw(cv.getContext('2d'),w,h);const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
// one tile = one 3 m bay by one 3.2 m floor
const facadeTex=()=>canvasTex((x,w,h)=>{x.fillStyle='#ffffff';x.fillRect(0,0,w,h)
 const g=x.createLinearGradient(0,56,0,206);g.addColorStop(0,'#8fa6b6');g.addColorStop(.55,'#b7c8d3');g.addColorStop(1,'#9fb3c0');x.fillStyle=g;x.fillRect(46,56,164,150)
 x.fillStyle='rgba(255,255,255,.55)';x.fillRect(126,56,4,150);x.fillStyle='rgba(255,255,255,.25)';x.beginPath();x.moveTo(46,56);x.lineTo(110,56);x.lineTo(46,140);x.fill()
 x.fillStyle='#d9d6d0';x.fillRect(40,206,176,8);x.fillStyle='rgba(0,0,0,.06)';x.fillRect(0,h-6,w,6)})
const glassTex=()=>canvasTex((x,w,h)=>{const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#a9c2d2');g.addColorStop(.5,'#cddbe4');g.addColorStop(1,'#9db6c7');x.fillStyle=g;x.fillRect(0,0,w,h)
 x.fillStyle='rgba(255,255,255,.7)';x.fillRect(0,0,4,h);x.fillRect(w/2-2,0,4,h);x.fillStyle='#e8ecee';x.fillRect(0,h-26,w,26);x.fillStyle='rgba(255,255,255,.35)';x.fillRect(0,0,w,3)})
// one tile = one 3 m bay of a 4.5 m ground floor
const shopTex=()=>canvasTex((x,w,h)=>{x.fillStyle='#ffffff';x.fillRect(0,0,w,h);x.fillStyle='#7f96a6';x.fillRect(20,40,216,200);x.fillStyle='rgba(255,236,200,.55)';x.fillRect(20,150,216,90)
 x.fillStyle='rgba(255,255,255,.6)';x.fillRect(126,40,4,200);x.fillStyle='#c9b8a6';x.fillRect(12,24,232,22)})
const roofTex=()=>canvasTex((x,w,h)=>{x.fillStyle='#dcdad5';x.fillRect(0,0,w,h);x.fillStyle='rgba(0,0,0,.05)';for(let i=0;i<=4;i++){x.fillRect(i*64,0,2,h);x.fillRect(0,i*64,w,2)}})
function G(){return{p:[],n:[],u:[],c:[],i:[]}}
function quad(g,a,b,c,d,n,uv,col){const k=g.p.length/3;[a,b,c,d].forEach((v,j)=>{g.p.push(v[0],v[1],v[2]);g.n.push(n[0],n[1],n[2]);g.u.push(uv[j][0],uv[j][1]);g.c.push(col.r,col.g,col.b)});g.i.push(k,k+1,k+2,k,k+2,k+3)}
// four walls into `side` (u in bays, v in floors) and the roof into `top`
function box(side,top,x,y,z,w,h,d,col,bay=3,floor=3.2){const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2,y1=y+h,v=h/floor,U=w/bay,V=d/bay,o=(x*.13+z*.07)%1
 quad(side,[x0,y,z1],[x1,y,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],[[o,0],[o+U,0],[o+U,v],[o,v]],col)
 quad(side,[x1,y,z0],[x0,y,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1],[[o,0],[o+U,0],[o+U,v],[o,v]],col)
 quad(side,[x1,y,z1],[x1,y,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0],[[o,0],[o+V,0],[o+V,v],[o,v]],col)
 quad(side,[x0,y,z0],[x0,y,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],[[o,0],[o+V,0],[o+V,v],[o,v]],col)
 if(top)quad(top,[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0],[[x0/16,z1/16],[x1/16,z1/16],[x1/16,z0/16],[x0/16,z0/16]],col)}
function mesh(g,mat){const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(g.p,3));b.setAttribute('normal',new THREE.Float32BufferAttribute(g.n,3));b.setAttribute('uv',new THREE.Float32BufferAttribute(g.u,2));b.setAttribute('color',new THREE.Float32BufferAttribute(g.c,3));b.setIndex(g.i)
 const m=new THREE.Mesh(b,mat);m.castShadow=true;m.receiveShadow=true;m.userData.city=true;return m}
const WALLS=['#efe6d8','#e2d3bf','#d9dfe2','#e6d2c4','#d3ddd2','#eadbd6','#f4f0e8','#ddd5c8'].map(lin)
const ACCENT=['#c99a84','#b9c9b5','#b8c6d2'].map(lin),TINT=['#ffffff','#eef3f6','#f4f1ec','#e9eff2'].map(lin)

function buildSkyline(root,top,bottom,cy,S){
 const fac=G(),gl=G(),shop=G(),roof=G(),green=G(),trees=[]
 const r=(i=>()=>(i=(i*16807)%2147483647)/2147483647)(11),pick=a=>a[Math.floor(r()*a.length)]
 const white=lin('#ffffff'),grass=lin('#a9d48a')
 // a mid-rise: a shopfront podium, a stone body with punched windows, sometimes a setback top floor and a roof garden
 const midrise=(x,z,w,d,fl)=>{const col=r()<.12?pick(ACCENT):pick(WALLS)
  box(shop,null,x,cy,z,w,4.5,d,col,3,4.5);box(fac,roof,x,cy+4.5,z,w,fl*3.2,d,col)
  let y=cy+4.5+fl*3.2
  if(r()<.5){box(fac,roof,x,y,z,w*.7,3.2,d*.7,col);y+=3.2}
  if(r()<.35)quad(green,[x-w*.3,y+.06,z+d*.3],[x+w*.3,y+.06,z+d*.3],[x+w*.3,y+.06,z-d*.3],[x-w*.3,y+.06,z-d*.3],[0,1,0],[[0,0],[1,0],[1,1],[0,1]],grass)
  else box(roof,roof,x+(r()-.5)*w*.3,y,z+(r()-.5)*d*.3,3,1.6,3,white)}
 // a glass tower: podium, slender curtain-wall shaft, one or two setbacks, and a plant room on top
 const tower=(x,z,w,d,fl)=>{const tint=pick(TINT),stone=pick(WALLS)
  box(shop,roof,x,cy,z,w+4,4.5,d+4,stone,3,4.5);let y=cy+4.5,k=1
  const tiers=r()<.6?2:3;for(let t=0;t<tiers;t++){const f=Math.max(3,Math.round(fl*(t===0?.6:.4/(tiers-1))));box(gl,roof,x,y,z,w*k,f*3.2,d*k,tint);y+=f*3.2;k*=.78}
  box(fac,roof,x,y,z,w*k*.6,3.2,d*k*.6,stone)}
 // a row of narrow townhouses in alternating soft colours
 const row=(x,z,w,d,alongZ)=>{const n=Math.max(2,Math.round((alongZ?d:w)/7));for(let i=0;i<n;i++){const f=3+Math.floor(r()*2),col=pick(WALLS),t=(i+.5)/n-.5
  const bx=alongZ?x:x+t*w,bz=alongZ?z+t*d:z,bw=alongZ?w:w/n-.3,bd=alongZ?d/n-.3:d;box(shop,null,bx,cy,bz,bw,4.5,bd,col,3,4.5);box(fac,roof,bx,cy+4.5,bz,bw,f*3.2,bd,col)}}
 const park=(x,z,w,d)=>{quad(green,[x-w/2,cy+.05,z+d/2],[x+w/2,cy+.05,z+d/2],[x+w/2,cy+.05,z-d/2],[x-w/2,cy+.05,z-d/2],[0,1,0],[[0,0],[1,0],[1,1],[0,1]],grass)
  for(let i=0;i<Math.round(w*d/60);i++)trees.push([x+(r()-.5)*(w-4),z+(r()-.5)*(d-4),cy-(W.block??.6)])}
 // three bands either side of the town, separated by streets: low-rise near, mid-rise, then towers
 const bands=[[80,108,'low'],[118,150,'mid'],[160,205,'tall']]
 for(const sgn of [-1,1]){const off=sgn>0?6:0
  for(const [a,b,kind] of bands){let z=top+16
   while(z>bottom-16){const dz=14+r()*12,zc=z-dz/2,xa=sgn*(a+off),xb=sgn*(b+off),xc=(xa+xb)/2,w=Math.abs(xb-xa)
    const roll=r()
    if(roll<.12)park(xc,zc,w,dz)
    else if(kind==='low')(roll<.55?row(xc,zc,w*.9,dz-3,true):midrise(xc,zc,w*.85,dz-3,2+Math.floor(r()*3)))
    else if(kind==='mid')(roll<.7?midrise(xc,zc,w*.8,dz-3,4+Math.floor(r()*5)):tower(xc,zc,Math.min(18,w*.55),Math.min(16,dz*.6),10+Math.floor(r()*8)))
    else if(roll<.8)tower(xc+(r()-.5)*8,zc,12+r()*8,10+r()*6,14+Math.floor(r()*16))
    z-=dz}}
  for(const x of [113,155])root.add(S.ribbon(S.line(sgn*(x+off),top+16,sgn*(x+off),bottom-16,2),8,S.mats.street,{tile:8*1.6}))}
 // the far ends of the avenue: low buildings framing it, towers further back
 for(const [z0,dir] of [[top+24,1],[bottom-24,-1]])for(let x=-200;x<=200;x+=24){if(Math.abs(x)<18)continue
  const near=Math.abs(x)<70;near?midrise(x,z0+dir*8,18,14,2+Math.floor(r()*3)):(r()<.6?tower(x,z0+dir*(14+r()*20),12+r()*6,12,12+Math.floor(r()*14)):midrise(x,z0+dir*10,18,16,5+Math.floor(r()*4)))}
 const mk=(map,o)=>new THREE.MeshStandardMaterial({map,vertexColors:true,...o})
 const mats={fac:mk(facadeTex(),{roughness:.75,color:new THREE.Color(.8,.8,.8)}),gl:mk(glassTex(),{roughness:.18,metalness:.35}),shop:mk(shopTex(),{roughness:.6,color:new THREE.Color(.8,.8,.8)}),roof:mk(roofTex(),{roughness:.9,color:new THREE.Color(.8,.8,.8)}),green:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95})}
 root.add(mesh(fac,mats.fac),mesh(gl,mats.gl),mesh(shop,mats.shop),mesh(roof,mats.roof),mesh(green,mats.green))
 // glass and windows pick up the sky
 window.__dream?.env?.().then(env=>{if(!env)return;mats.gl.envMap=env;mats.gl.envMapIntensity=1.1;mats.fac.envMap=env;mats.fac.envMapIntensity=.35;mats.shop.envMap=env;mats.shop.envMapIntensity=.4;Object.values(mats).forEach(m=>m.needsUpdate=true)})
 return trees}

async function build(){
 const D=W.districts?.()||[],L=W.labels?.()||[],S=window.__streets,D3=window.__dream;if(!D.length||!D[0].blocks||!S||!D3)return
 const key=D.map(d=>d.g+d.z0+d.z1).join('|')+L.filter(e=>e.door).length;if(key===done)return;done=key
 if(root)root.parent?.remove(root)
 const world=L.find(el=>el.holder)?.holder.parent||W.scene;root=new THREE.Group();root.name='city';root.userData.city=true;world.add(root)
 const cy=W.cityY??1.5,top=D[0].z0+48,bottom=D[D.length-1].z1-10
 hideNature()
 const gt=groundTex();gt.repeat.set(900/16,900/16)
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(900,900),new THREE.MeshStandardMaterial({map:gt,roughness:.92}));ground.rotation.x=-Math.PI/2;ground.position.set(0,cy-.02,(top+bottom)/2);ground.receiveShadow=true;root.add(ground)
 // side streets along the outer edges of the blocks; the cross streets run into them
 for(const x of [-62.5,68.5])root.add(S.ribbon(S.line(x,top,x,bottom-6,2),S.CROSS,S.mats.street,{tile:S.CROSS*1.6}))
 // the city around: calm, varied buildings (mid-rise blocks with shopfronts, glass towers with setbacks,
 // townhouse rows) in soft stone and glass colours, separated by streets and small parks
 const parkTrees=buildSkyline(root,top,bottom,cy,S)
 const jobs=[],r=(i=>()=>(i=(i*16807)%2147483647)/2147483647)(7)
 // round street trees in white planters along the edges of the blocks
 const trees=parkTrees.slice(),gates=D.map(d=>d.z),doors=L.filter(e=>e.door).map(e=>e.door.z)
 D.forEach(d=>(d.blocks||[]).forEach(b=>{for(const x of [b.x0+1.6,b.x1-1.6])for(let z=b.z1-3;z>b.z0+2;z-=9){if(gates.some(g=>Math.abs(z-g)<5)||doors.some(g=>Math.abs(z-g)<4.5))continue;trees.push([x,z])}}))
 const by=cy+(W.block??.6),o=new THREE.Object3D()
 const pot=new THREE.InstancedMesh(new THREE.CylinderGeometry(.75,.6,.7,16),new THREE.MeshStandardMaterial({color:lin('#f6f4ef'),roughness:.4}),trees.length)
 const trunk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.12,.16,2,8),new THREE.MeshStandardMaterial({color:lin('#8a6a4f'),roughness:.8}),trees.length)
 const crown=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.5,2),new THREE.MeshStandardMaterial({color:lin('#ffffff'),roughness:.7}),trees.length)
 const greens=['#7ccf5a','#5fbf6a','#9bd86a','#6cc28a'].map(lin)
 trees.forEach(([x,z,y0],i)=>{const B=y0!=null?y0+(W.block??.6):by;o.rotation.set(0,0,0);o.scale.set(1,1,1);o.position.set(x,B+.35,z);o.updateMatrix();pot.setMatrixAt(i,o.matrix)
  o.position.set(x,B+1.6,z);o.updateMatrix();trunk.setMatrixAt(i,o.matrix)
  const s=.9+r()*.35;o.position.set(x,B+3.2+s*.4,z);o.scale.set(s,s*1.1,s);o.updateMatrix();crown.setMatrixAt(i,o.matrix);crown.setColorAt(i,greens[i%greens.length])})
 for(const m of [pot,trunk,crown]){m.castShadow=true;m.receiveShadow=true;m.userData.city=true;root.add(m)}
 await Promise.all(jobs)
}
const tick=setInterval(()=>{if(W.excursion?.())return;const S=window.__streets;if(S?.built())build()},1200)
window.rebuildCity=()=>{done='';build()}
})();
