// keyframe animation for the village, in the manner of three.js webgl_animation_keyframes:
// every moving part is an AnimationClip played by an AnimationMixer, not hand-written per-frame code.
// - each book's object floats and sways on its plinth
// - a flag in the book colour waves on the plinth corner (morph-target keyframes)
// - a few birds circle above every district (path + heading + wing-flap keyframes)
;(function(){
 const W=window.__wild;if(!W||!window.THREE)return
 const mixers=new Set(),inScene=o=>{while(o.parent)o=o.parent;return o===W.scene}
 const lin=c=>new THREE.Color(c).convertSRGBToLinear()
 const toon=(c,o={})=>W.styleToon&&W.toonRamp?W.styleToon(new THREE.MeshToonMaterial({color:lin(c),gradientMap:W.toonRamp,...o}),false,true):new THREE.MeshLambertMaterial({color:lin(c),...o})
 const play=(root,clip,offset)=>{const m=new THREE.AnimationMixer(root),a=m.clipAction(clip);a.play();m.setTime(offset*clip.duration);m.userData={root};mixers.add(m);return m}
 const Q=(ax,ang)=>new THREE.Quaternion().setFromAxisAngle(ax,ang).toArray()
 const UP=new THREE.Vector3(0,1,0)

 // ── emblem: float and sway
 function floatClip(em){const y=em.position.y,r=em.rotation.y,T=[0,1.6,3.2,4.8,6.4]
  return new THREE.AnimationClip('float',6.4,[
   new THREE.VectorKeyframeTrack('.position',T,[0,1,2,1,0].flatMap(k=>[em.position.x,y+k*.22,em.position.z])),
   new THREE.QuaternionKeyframeTrack('.quaternion',T,[0,1,0,-1,0].flatMap(k=>Q(UP,r+k*.07)))])}

 // ── flag: a plane with two bent shapes; keyframes blend between them
 let flagGeo=null
 function flagGeometry(){if(flagGeo)return flagGeo
  const g=new THREE.PlaneGeometry(3.4,2,10,2);g.translate(1.7,0,0)
  const P=g.attributes.position,a=P.array.slice(),b=P.array.slice()
  for(let i=0;i<P.count;i++){const x=P.getX(i),k=x/3.4;a[i*3+2]=Math.sin(k*Math.PI*1.6)*.42*k;b[i*3+2]=-Math.sin(k*Math.PI*1.6+.9)*.42*k;a[i*3+1]+=-.12*k;b[i*3+1]+=-.2*k}
  g.morphAttributes.position=[new THREE.Float32BufferAttribute(a,3),new THREE.Float32BufferAttribute(b,3)];return flagGeo=g}
 const flagClip=new THREE.AnimationClip('wave',1.6,[
  new THREE.NumberKeyframeTrack('.morphTargetInfluences[0]',[0,.4,.8,1.2,1.6],[1,0,0,1,1].map((v,i)=>[1,.5,0,.5,1][i])),
  new THREE.NumberKeyframeTrack('.morphTargetInfluences[1]',[0,.4,.8,1.2,1.6],[0,.5,1,.5,0])])
 function flag(d){const grp=new THREE.Group(),h=d.flagY!=null?5.5:Math.max(8,d.h*.62)
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.13,.16,h,8),toon('#fbf7ee'));pole.position.y=h/2;grp.add(pole)
  const knob=new THREE.Mesh(new THREE.SphereGeometry(.3,12,8),toon('#f2c14e'));knob.position.y=h+.2;grp.add(knob)
  const f=new THREE.Mesh(flagGeometry(),toon(d.col,{side:THREE.DoubleSide,morphTargets:true}));f.position.y=h-1.2;f.castShadow=true;grp.add(f)
  grp.position.set(d.x0+1.3,d.flagY||0,d.z0+1.3);grp.rotation.y=-.6;d.g.add(grp)
  play(f,flagClip,Math.random())}

 // ── birds and a horse from the three.js examples (Parrot, Flamingo, Stork, Horse by mirada, ro.me, CC BY-NC-SA 3.0).
 // Each carries its own keyframe morph animation (wing flap, gallop); a path clip moves it around.
 const gl=new THREE.GLTFLoader(),models={}
 const model=n=>models[n]||(models[n]=new Promise((ok,no)=>gl.load('assets/three-models/'+n+'.glb',ok,undefined,no)))
 function animal(gltf,size){const src=gltf.scene.getObjectByProperty('isMesh',true),mesh=new THREE.Mesh(src.geometry,src.material)
  mesh.name=src.name;mesh.morphTargetInfluences=src.morphTargetInfluences.slice();mesh.morphTargetDictionary=src.morphTargetDictionary
  if(!src.userData.toon){const ca=src.geometry.attributes.color
   // flat-shaded Phong as in the three.js bird examples; colours lifted a touch for the bright village
   if(ca){const c=new THREE.Color();for(let n=0;n<ca.count;n++){c.setRGB(ca.getX(n),ca.getY(n),ca.getZ(n)).convertSRGBToLinear().lerp(new THREE.Color(ca.getX(n),ca.getY(n),ca.getZ(n)),.55);ca.setXYZ(n,c.r,c.g,c.b)}}
   src.userData.toon=new THREE.MeshPhongMaterial({vertexColors:!!ca,morphTargets:true,flatShading:true,shininess:8,specular:0x222222,side:THREE.DoubleSide})}
  mesh.material=src.userData.toon;mesh.castShadow=true;mesh.frustumCulled=false
  const sz=new THREE.Box3().setFromBufferAttribute(src.geometry.attributes.position).getSize(new THREE.Vector3()),k=size/Math.max(sz.x,sz.y,sz.z)
  const hold=new THREE.Group(),inner=new THREE.Group();inner.add(mesh);mesh.scale.setScalar(k);hold.add(inner)
  const m=new THREE.AnimationMixer(mesh),a=m.clipAction(gltf.animations[0]);a.play();m.setTime(Math.random()*gltf.animations[0].duration);m.userData={root:mesh,bird:true};mixers.add(m)
  return {hold,inner,action:a}}
 function pathClip(pts,speed){const T=[],P=[],R=[];let t=0
  pts.forEach((p,i)=>{if(i)t+=p.distanceTo(pts[i-1])/speed;T.push(t);P.push(p.x,p.y,p.z)
   const q=pts[Math.min(i+1,pts.length-1)],o=pts[Math.max(i-1,0)];R.push(...Q(UP,Math.atan2(q.x-o.x,q.z-o.z)))})
  return new THREE.AnimationClip('path',t,[new THREE.VectorKeyframeTrack('.position',T,P),new THREE.QuaternionKeyframeTrack('.quaternion',T,R)])}
 let flock=null,lastD=null,birdsBuilt=0
 async function birds(D){const build=++birdsBuilt
  let G;try{G=await Promise.all(['Parrot','Flamingo','Stork','Horse'].map(model))}catch(e){console.warn('animals',e);return}
  if(build!==birdsBuilt)return
  if(flock){W.scene.remove(flock);mixers.forEach(m=>{if(m.userData.bird)mixers.delete(m)})}
  flock=new THREE.Group();flock.name='birds';W.scene.add(flock)
  D.forEach((d,k)=>{const zm=(d.z0+d.z1)/2,cx=W.pathX(zm)+6,y=(W.surfaceY?.(cx,zm)||0)+24+k%2*4
   for(let i=0;i<3;i++){const kind=(i+k)%3,b=animal(G[kind],[2.6,3.6,3.4][kind]);flock.add(b.hold)
    const r=22+i*3,dir=k%2?1:-1,pts=[];for(let s=0;s<=24;s++){const a=dir*s/24*Math.PI*2;pts.push(new THREE.Vector3(cx+Math.cos(a)*r,y+i*1.6+Math.sin(s/24*Math.PI*4)*1.4,zm+Math.sin(a)*r))}
    play(b.hold,pathClip(pts,7+i),Math.random()).userData.bird=true}})
  // the horse gallops down one side of the village road and back up the other
  const zs=D[0].z0+20,ze=D[D.length-1].z1-10,go=[],back=[]
  for(let z=zs;z>=ze;z-=6){const x=W.pathX(z)+11;go.push(new THREE.Vector3(x,W.surfaceY(x,z),z))}
  for(let z=ze;z<=zs;z+=6){const x=W.pathX(z)-11;back.push(new THREE.Vector3(x,W.surfaceY(x,z),z))}
  const h=animal(G[3],5.2);flock.add(h.hold);h.action.timeScale=1.1
  play(h.hold,pathClip([...go,...back,go[0].clone()],11),0).userData.bird=true
 }

 const dressed=new WeakSet()
 W.hooks.push(dt=>{
  const list=window.__dressed||[]
  for(let i=list.length-1;i>=0;i--){const d=list[i]
   if(!inScene(d.g)){if(d.g.parent==null&&d.seen)list.splice(i,1);continue}
   d.seen=true;if(dressed.has(d.g))continue;dressed.add(d.g)
   if(d.em)play(d.em,floatClip(d.em),Math.random())
   flag(d)}
  const D=W.districts?.()
  if(D!==lastD&&D?.length&&D[0].z0!=null){lastD=D;birds(D)}
  if(flock)flock.visible=!W.excursion?.()
  for(const m of mixers){if(!inScene(m.userData.root)){if(!m.userData.bird)mixers.delete(m);continue}m.update(Math.min(dt,.1))}
 })
})();
