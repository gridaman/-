// Streets: the village is laid out like an American town. A main avenue runs through it, a cross street
// marks every district boundary (with crosswalks, stop lines, street signs and a traffic light), each
// district is a block with sidewalks, and every plot has its own driveway to the avenue.
;(function(){
const W=window.__wild,THREE=window.THREE
if(!W||!THREE)return
const lin=c=>new THREE.Color(c).convertSRGBToLinear()
const KR='"Pretendard Variable",Pretendard,"Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif'
// streets lie dead flat at the city's ground level (blocks are raised on top of it)
const Y=()=>W.cityY??1.5
const AV=11,SIDE=3.2,CROSS=9   // avenue width, sidewalk width, cross street width

function tex(draw,w=256,h=256,rep=1){const cv=document.createElement('canvas');cv.width=w;cv.height=h;draw(cv.getContext('2d'),w,h);const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
function asphalt(x,w,h){x.fillStyle='#3b3e44';x.fillRect(0,0,w,h);for(let i=0;i<2600;i++){const v=50+Math.random()*30;x.fillStyle=`rgba(${v},${v},${v+4},.5)`;x.fillRect(Math.random()*w,Math.random()*h,1.5,1.5)}}
// avenue: white edge lines, a double yellow centre line, dashed white lane lines
const avenueTex=tex((x,w,h)=>{asphalt(x,w,h);x.fillStyle='#e9e6dc';x.fillRect(w*.05,0,w*.02,h);x.fillRect(w*.93,0,w*.02,h)
 x.fillStyle='#e8b72e';x.fillRect(w*.475,0,w*.018,h);x.fillRect(w*.507,0,w*.018,h)
 x.fillStyle='#e9e6dc';for(const u of [.27,.73])x.fillRect(w*u-w*.008,0,w*.016,h*.5)})
const streetTex=tex((x,w,h)=>{asphalt(x,w,h);x.fillStyle='#e9e6dc';x.fillRect(w*.06,0,w*.025,h);x.fillRect(w*.915,0,w*.025,h);x.fillStyle='#e8b72e';x.fillRect(w*.49,0,w*.02,h*.55)})
const walkTex=tex((x,w,h)=>{x.fillStyle='#cfccc4';x.fillRect(0,0,w,h);for(let i=0;i<1200;i++){const v=185+Math.random()*30;x.fillStyle=`rgba(${v},${v-2},${v-6},.5)`;x.fillRect(Math.random()*w,Math.random()*h,2,2)}
 x.strokeStyle='rgba(90,85,78,.45)';x.lineWidth=3;x.beginPath();x.moveTo(0,1);x.lineTo(w,1);x.stroke();x.fillStyle='#a9a59c';x.fillRect(w*.9,0,w*.1,h)})
const driveTex=tex((x,w,h)=>{x.fillStyle='#d6d2c8';x.fillRect(0,0,w,h);for(let i=0;i<900;i++){const v=190+Math.random()*25;x.fillStyle=`rgba(${v},${v-2},${v-6},.6)`;x.fillRect(Math.random()*w,Math.random()*h,2,2)}x.strokeStyle='rgba(90,85,78,.35)';x.lineWidth=2;x.strokeRect(1,1,w-2,h-2)})
const zebraTex=tex((x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='#f1eee6';for(let i=0;i<8;i++)x.fillRect(i*w/8+w/32,0,w/16,h)})

const mats={avenue:new THREE.MeshStandardMaterial({map:avenueTex,roughness:.85}),
 street:new THREE.MeshStandardMaterial({map:streetTex,roughness:.85}),
 walk:new THREE.MeshStandardMaterial({map:walkTex,roughness:.9,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),
 drive:new THREE.MeshStandardMaterial({map:driveTex,roughness:.9,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),
 zebra:new THREE.MeshStandardMaterial({map:zebraTex,transparent:true,roughness:.7,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4})}

// each district's block has its own paving, so the blocks read as different places, not only different colours
// each block is paved in one clear colour of its own with a wide, soft grid (fine patterns shimmer into
// stripes from above); poetry is a lawn and essays a wooden deck. One texture covers 8 m.
const pastel=(c,k)=>'#'+new THREE.Color(c).lerp(new THREE.Color('#ffffff'),k).getHexString()
const BASE={시:'#8fcf62',에세이:'#d9b27a'}
function paveTex(g,col){return tex((x,w,h)=>{x.fillStyle=BASE[g]||pastel(col,.12);x.fillRect(0,0,w,h);x.fillStyle='rgba(255,255,255,.3)';x.fillRect(0,0,w,6);x.fillRect(0,0,6,h)})}
const paveMats={}
const paveMat=(g,col)=>{if(paveMats[g])return paveMats[g];const t=paveTex(g,col);t.repeat.set(1/8,1/8);return paveMats[g]=new THREE.MeshStandardMaterial({map:t,color:new THREE.Color(.82,.82,.82),roughness:.85})}
function roundRect(w,d,r){const s=new THREE.Shape(),x=-w/2,y=-d/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+d-r);s.quadraticCurveTo(x+w,y+d,x+w-r,y+d);s.lineTo(x+r,y+d);s.quadraticCurveTo(x,y+d,x,y+d-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s}
const curbMat=new THREE.MeshStandardMaterial({color:lin('#f6f4ef'),roughness:.45})
function block(b,g,col){const w=b.x1-b.x0,d=b.z1-b.z0,cy=W.cityY??1.5,H=W.block??.6
 // the slab: white top (it shows as the curb round the edge) and sides in the district colour
 const side=new THREE.MeshStandardMaterial({color:new THREE.Color(col).lerp(new THREE.Color('#ffffff'),.12).convertSRGBToLinear(),roughness:.55})
 const geo=new THREE.ExtrudeGeometry(roundRect(w,d,3),{depth:H+.15,bevelEnabled:true,bevelSize:.2,bevelThickness:.15,bevelSegments:2,curveSegments:8});geo.rotateX(-Math.PI/2)
 const m=new THREE.Mesh(geo,[curbMat,side]);m.position.set((b.x0+b.x1)/2,cy-.3,(b.z0+b.z1)/2);m.receiveShadow=true
 // the paving inset on top
 const pg=new THREE.ShapeGeometry(roundRect(w-1.3,d-1.3,2.4),8);pg.rotateX(-Math.PI/2)
 const pave=new THREE.Mesh(pg,paveMat(g,col));pave.position.set(m.position.x,cy+H+.15,m.position.z);pave.receiveShadow=true
 const grp=new THREE.Group();grp.add(m,pave);return grp}
// a ribbon laid on the ground along a polyline: u runs across it, v along it (one texture tile per `tile` metres)
function ribbon(pts,width,mat,{lift=.16,tile=width,off=0,cols=1,square=false}={}){
 // cols splits the ribbon across its width so a wide one follows the ground; square tiles the texture in both directions
 const pos=[],uv=[],idx=[];let dist=0,W1=cols+1
 for(let i=0;i<pts.length;i++){const p=pts[i],a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],tx=b[0]-a[0],tz=b[1]-a[1],l=Math.hypot(tx,tz)||1,nx=-tz/l,nz=tx/l
  if(i)dist+=Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1])
  for(let c=0;c<=cols;c++){const s=c/cols-.5,x=p[0]+nx*(s*width+off),z=p[1]+nz*(s*width+off);pos.push(x,Y(x,z)+lift,z);uv.push(square?(s+.5)*width/tile:s+.5,dist/tile)}
  if(i)for(let c=0;c<cols;c++){const k=i*W1+c,q=k-W1;idx.push(q,q+1,k,q+1,k+1,k)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
 const m=new THREE.Mesh(g,mat);m.receiveShadow=true;return m}
const line=(x0,z0,x1,z1,step=2)=>{const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,z1-z0)/step));return Array.from({length:n+1},(_,i)=>[x0+(x1-x0)*i/n,z0+(z1-z0)*i/n])}

function signBlade(text,col){const cv=document.createElement('canvas');cv.width=512;cv.height=112;const x=cv.getContext('2d');x.fillStyle='#1f6b45';x.fillRect(0,0,512,112);x.strokeStyle='#f1eee6';x.lineWidth=6;x.strokeRect(8,8,496,96)
 x.fillStyle=col;x.fillRect(20,22,14,68);x.fillStyle='#f6f3ea';x.font='800 56px '+KR;x.textBaseline='middle';x.fillText(text,52,60)
 const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;return new THREE.Mesh(new THREE.BoxGeometry(3.4,.75,.08),[0,1,2,3].map(()=>new THREE.MeshStandardMaterial({color:0x1f6b45,roughness:.5})).concat([new THREE.MeshStandardMaterial({map:t,roughness:.45}),new THREE.MeshStandardMaterial({map:t,roughness:.45})]))}
function streetSign(a,b,col){const g=new THREE.Group(),pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.11,5.4,12),new THREE.MeshStandardMaterial({color:0x5a5e66,roughness:.4,metalness:.7}));pole.position.y=2.7;pole.castShadow=true;g.add(pole)
 const s1=signBlade(a,col);s1.position.y=5;g.add(s1);const s2=signBlade(b,'#f1eee6');s2.position.y=5.8;s2.rotation.y=Math.PI/2;g.add(s2);return g}

let group=null,lastKey=''
async function build(){
 const D=W.districts?.()||[],L=W.labels?.()||[];if(!D.length||D[0].z0==null)return
 const key=D.map(d=>d.g+d.z0+d.z1).join('|')+L.length;if(key===lastKey)return;lastKey=key
 if(group){group.parent?.remove(group);group=null}
 // streets belong to the village world (hidden with it inside rooms)
 const world=L.find(el=>el.holder)?.holder.parent||W.scene;group=new THREE.Group();group.name='streets';world.add(group);placeLandmark(world)
 const top=D[0].z0+48,bottom=D[D.length-1].z1-10,avPts=[];for(let z=top;z>=bottom;z-=2)avPts.push([W.pathX(z),z])
 group.add(ribbon(avPts,AV,mats.avenue,{tile:AV*1.6}))
 // sidewalks along both sides of the avenue, broken at each cross street
 const gaps=D.flatMap((d,k)=>k===D.length-1?[d.z0,d.z1]:[d.z0])
 const open=z=>!gaps.some(g=>Math.abs(z-g)<CROSS/2+1)
 for(const side of [-1,1]){let run=[];for(const p of avPts){if(open(p[1]))run.push(p);else if(run.length){if(run.length>1)group.add(ribbon(run,SIDE,mats.walk,{lift:.24,off:side*(AV/2+SIDE/2),tile:SIDE}));run=[]}}if(run.length>1)group.add(ribbon(run,SIDE,mats.walk,{lift:.24,off:side*(AV/2+SIDE/2),tile:SIDE}))}
 const D3=window.__dream,jobs=[]
 // cross streets at every district boundary, with crosswalks on both sides of the junction
 gaps.forEach((z,k)=>{const cx=W.pathX(z),d=D.find(dd=>Math.abs(dd.z0-z)<.1)||D[D.length-1],info=window.genreInfo?.(d.g)||{name:d.g,color:'#888'}
  group.add(ribbon(line(cx-58,z,cx-AV/2,z),CROSS,mats.street,{tile:CROSS*1.6}),ribbon(line(cx+AV/2,z,cx+64,z),CROSS,mats.street,{tile:CROSS*1.6}))
  // zebra crossings: across the avenue just before and after the junction, and across the street mouths
  for(const dz of [CROSS/2+1.6,-(CROSS/2+1.6)]){const zz=z+dz;group.add(ribbon(line(W.pathX(zz)-AV/2+.4,zz,W.pathX(zz)+AV/2-.4,zz),2.6,mats.zebra,{lift:.2,tile:AV}))}
  for(const dx of [AV/2+1.6,-(AV/2+1.6)]){const xx=cx+dx;group.add(ribbon(line(xx,z-CROSS/2+.4,xx,z+CROSS/2-.4),2.6,mats.zebra,{lift:.2,tile:CROSS}))}
  // street sign on the corner: the district's street and the avenue; a traffic light opposite
  const name=k===gaps.length-1&&!D.find(dd=>Math.abs(dd.z0-z)<.1)?'책마을 끝길':info.name,sx=cx+AV/2+SIDE*.6,sz=z+CROSS/2+1.2
  const sg=streetSign(name,'책마을 중앙로',info.color);sg.position.set(sx,Y(sx,sz),sz);sg.rotation.y=Math.PI/2;group.add(sg)
  if(D3){const tx=cx-AV/2-SIDE*.6,tz=z-CROSS/2-1.2;jobs.push(D3.put(group,'city/trafficlight_A',tx,tz,{h:6.2,y:Y(tx,tz),ry:Math.PI/2}))
   const hx=cx-AV/2-SIDE*.5,hz=z+CROSS/2+2.4;jobs.push(D3.put(group,'city/firehydrant',hx,hz,{h:1,y:Y(hx,hz)}))}
  for(let x=cx-56;x<cx+62;x+=12)W.clearZone?.(x,z,7)})
 // district blocks: crisp raised slabs with their own paving, a white curb and sides in the district colour
 D.forEach(d=>{const info=window.genreInfo?.(d.g)||{color:'#888'};(d.blocks||[]).forEach(b=>group.add(block(b,d.g,info.color)))})
 // driveways from each plot's front to the avenue sidewalk, and a mailbox at the curb
 L.forEach((el,i)=>{if(!el.door)return;const dz=el.door.z,cx=W.pathX(dz),side=Math.sign(el.door.x-cx)||1,curb=cx+side*(AV/2+SIDE)
  const pts=line(el.door.x,el.door.z,curb,dz,1.5);if(pts.length>1)group.add(ribbon(pts,4.2,mats.drive,{lift:(W.block??.6)+.04,tile:4.2}))})
 // streetlights down both sides of the avenue and a few parked cars
 if(D3){let n=0;for(let i=4;i<avPts.length;i+=11){const [x,z]=avPts[i];if(!open(z))continue;const s=n%2?1:-1,lx=x+s*(AV/2+SIDE*.75);jobs.push(D3.put(group,'city/streetlight',lx,z,{h:6.5,y:Y(lx,z),ry:s>0?-Math.PI/2:Math.PI/2}));n++}
  const cars=['car_sedan','car_hatchback','car_stationwagon','car_taxi'];let c=0
  for(let i=9;i<avPts.length;i+=23){const [x,z]=avPts[i];if(!open(z)||!open(z+6)||!open(z-6))continue;const s=c%2?1:-1,px=x+s*(AV/2-1.6);jobs.push(D3.put(group,'city/'+cars[c%cars.length],px,z,{w:4.4,y:Y(px,z)+.12,ry:s>0?0:Math.PI}));c++}}
 for(let i=0;i<avPts.length;i+=6)W.clearZone?.(avPts[i][0],avPts[i][1],10)
 // the district hedges are replaced by the streets
 W.scene.traverse(o=>{if(o.name==='district-hedges')o.visible=false})
 await Promise.all(jobs.map(j=>Promise.resolve(j).catch(()=>null)))
 group.traverse(o=>{if(o.isMesh&&o.material&&!Array.isArray(o.material)&&o.material.map!==zebraTex)o.castShadow=o.castShadow&&!o.material.map})
}
// the village landmark at the entrance: three.js' "Littlest Tokyo" (Glen Fox, CC BY 4.0), its train still running
let landmark=null
function placeLandmark(world){
 if(landmark||!THREE.GLTFLoader)return;landmark=new THREE.Group();landmark.name='landmark';world.add(landmark)
 const D=W.districts(),z=D[0].z0+26,x=W.pathX(z)-(AV/2+SIDE+19),y=Y(W.pathX(z),z)
for(const [dx,dz] of [[0,0],[-12,0],[12,0],[0,-10],[0,10]])W.clearZone?.(x+dx,z+dz,14)
 const base=new THREE.Mesh(new THREE.CylinderGeometry(15,15.6,2.2,64),new THREE.MeshStandardMaterial({color:lin('#2a2b30'),roughness:.5}));base.position.set(x,y-.6,z);base.receiveShadow=base.castShadow=true;landmark.add(base)
 const rim=new THREE.Mesh(new THREE.TorusGeometry(15.2,.22,8,96),new THREE.MeshStandardMaterial({color:lin('#f1eee6'),emissive:lin('#f1eee6'),emissiveIntensity:.2}));rim.rotation.x=Math.PI/2;rim.position.set(x,y+.5,z);landmark.add(rim)
 const plaque=signBlade('책마을 광장','#e8b72e');plaque.position.set(x+15.8,y+.9,z);plaque.rotation.y=Math.PI/2;plaque.scale.setScalar(1.4);landmark.add(plaque)
 const gl=new THREE.GLTFLoader();if(THREE.DRACOLoader)gl.setDRACOLoader(new THREE.DRACOLoader().setDecoderPath('assets/draco/'))
 gl.load('assets/three-models/LittlestTokyo.glb',f=>{const m=f.scene,b=new THREE.Box3().setFromObject(m),sz=b.getSize(new THREE.Vector3()),k=26/Math.max(sz.x,sz.z)
  m.scale.setScalar(k);m.position.set(x-(b.min.x+sz.x/2)*k,y+.5-b.min.y*k,z-(b.min.z+sz.z/2)*k);m.rotation.y=0
  m.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}});landmark.add(m)
  if(f.animations.length){const mix=new THREE.AnimationMixer(m);mix.clipAction(f.animations[0]).play();W.hooks.push(dt=>{if(landmark.visible)mix.update(dt)})}
  window.__dream?.env?.().then(env=>{if(env)m.traverse(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial){o.material.envMap=env;o.material.envMapIntensity=.6;o.material.needsUpdate=true}})})},undefined,e=>console.warn('landmark',e))}
// lay the streets once the plots have been placed (their driveways need the final ground)
let tries=0;const wait=setInterval(()=>{tries++;const L=W.labels?.()||[];const ready=L.length&&L.every(el=>el.built);if(ready||tries>80){clearInterval(wait);build()}},500)
setInterval(()=>{if(W.excursion?.())return;const L=W.labels?.()||[];if(L.length&&L.every(el=>el.built))build()},4000)
window.rebuildStreets=()=>{lastKey='';build()}
window.__streets={ribbon,line,mats,Y,AV,SIDE,CROSS,built:()=>!!group&&lastKey!==''}
})();
