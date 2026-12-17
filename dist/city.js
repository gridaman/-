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
 // a skyline of city buildings, in rows beyond the side streets and past both ends of the avenue
 const r=(i=>()=>(i=(i*16807)%2147483647)/2147483647)(7),types='ABCDEFGH'.split(''),spots={}
 const put=(x,z,ry)=>{const t=types[Math.floor(r()*types.length)];(spots[t]=spots[t]||[]).push({x,y:cy,z,ry,w:13+r()*5,sy:.9+r()*1.4})}
 for(let z=top+10;z>=bottom-10;z-=19)for(const [x0,dir] of [[-84,-1],[90,1]])for(let k=0;k<3;k++)if(r()>.12)put(x0+dir*k*21,z+(r()-.5)*3,dir>0?-Math.PI/2:Math.PI/2)
 for(const [z0,dir] of [[top+22,1],[bottom-22,-1]])for(let x=-160;x<=170;x+=21)for(let k=0;k<2;k++)if(Math.abs(x)>14||k)if(r()>.1)put(x+(r()-.5)*3,z0+dir*k*21,dir>0?Math.PI:0)
 const jobs=Object.entries(spots).map(([t,list])=>instanced(D3,'city/building_'+t,list,root))
 // round street trees in white planters along the edges of the blocks
 const trees=[],gates=D.map(d=>d.z),doors=L.filter(e=>e.door).map(e=>e.door.z)
 D.forEach(d=>(d.blocks||[]).forEach(b=>{for(const x of [b.x0+1.6,b.x1-1.6])for(let z=b.z1-3;z>b.z0+2;z-=9){if(gates.some(g=>Math.abs(z-g)<5)||doors.some(g=>Math.abs(z-g)<4.5))continue;trees.push([x,z])}}))
 const by=cy+(W.block??.6),o=new THREE.Object3D()
 const pot=new THREE.InstancedMesh(new THREE.CylinderGeometry(.75,.6,.7,16),new THREE.MeshStandardMaterial({color:lin('#f6f4ef'),roughness:.4}),trees.length)
 const trunk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.12,.16,2,8),new THREE.MeshStandardMaterial({color:lin('#8a6a4f'),roughness:.8}),trees.length)
 const crown=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.5,2),new THREE.MeshStandardMaterial({color:lin('#ffffff'),roughness:.7}),trees.length)
 const greens=['#7ccf5a','#5fbf6a','#9bd86a','#6cc28a'].map(lin)
 trees.forEach(([x,z],i)=>{o.rotation.set(0,0,0);o.scale.set(1,1,1);o.position.set(x,by+.35,z);o.updateMatrix();pot.setMatrixAt(i,o.matrix)
  o.position.set(x,by+1.6,z);o.updateMatrix();trunk.setMatrixAt(i,o.matrix)
  const s=.9+r()*.35;o.position.set(x,by+3.2+s*.4,z);o.scale.set(s,s*1.1,s);o.updateMatrix();crown.setMatrixAt(i,o.matrix);crown.setColorAt(i,greens[i%greens.length])})
 for(const m of [pot,trunk,crown]){m.castShadow=true;m.receiveShadow=true;m.userData.city=true;root.add(m)}
 await Promise.all(jobs)
}
const tick=setInterval(()=>{if(W.excursion?.())return;const S=window.__streets;if(S?.built())build()},1200)
window.rebuildCity=()=>{done='';build()}
})();
