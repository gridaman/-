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
 function flag(d){const grp=new THREE.Group(),h=Math.max(8,d.h*.62)
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.13,.16,h,8),toon('#fbf7ee'));pole.position.y=h/2;grp.add(pole)
  const knob=new THREE.Mesh(new THREE.SphereGeometry(.3,12,8),toon('#f2c14e'));knob.position.y=h+.2;grp.add(knob)
  const f=new THREE.Mesh(flagGeometry(),toon(d.col,{side:THREE.DoubleSide,morphTargets:true}));f.position.y=h-1.2;f.castShadow=true;grp.add(f)
  grp.position.set(d.x0+1.3,0,d.z0+1.3);grp.rotation.y=-.6;d.g.add(grp)
  play(f,flagClip,Math.random())}

 // ── birds: a low-poly body with two wings; wing tips are a morph target
 let birdGeo=null
 function birdGeometry(){if(birdGeo)return birdGeo
  const v=[0,0,.7, -.18,0,-.5, .18,0,-.5,  0,0,.7, .18,0,-.5, 0,-.2,-.3,  0,0,.7, 0,-.2,-.3, -.18,0,-.5,
   0,0,.25, -1.1,.05,-.15, 0,0,-.35,  0,0,.25, 0,0,-.35, 1.1,.05,-.15]
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3))
  const up=v.slice();[30,40].forEach(i=>{up[i+1]=.75;up[i]*=.75});g.morphAttributes.position=[new THREE.Float32BufferAttribute(up,3)]
  g.computeVertexNormals();return birdGeo=g}
 const flap=new THREE.AnimationClip('flap',.5,[new THREE.NumberKeyframeTrack('.morphTargetInfluences[0]',[0,.25,.5],[0,1,0])])
 function circleClip(cx,cz,y,r,dur,dir){const n=16,T=[],P=[],R=[]
  for(let i=0;i<=n;i++){const t=i/n,a=dir*t*Math.PI*2,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r
   T.push(t*dur);P.push(x,y+Math.sin(t*Math.PI*4)*1.5,z)
   const tx=-Math.sin(a)*dir,tz=Math.cos(a)*dir;R.push(...Q(UP,Math.atan2(tx,tz)))}
  return new THREE.AnimationClip('circle',dur,[new THREE.VectorKeyframeTrack('.position',T,P),new THREE.QuaternionKeyframeTrack('.quaternion',T,R)])}
 let flock=null,lastD=null
 function birds(D){if(flock){flock.traverse(o=>{if(o.isMesh)o.material.dispose()});W.scene.remove(flock);mixers.forEach(m=>{if(m.userData.bird)mixers.delete(m)})}
  flock=new THREE.Group();flock.name='birds';W.scene.add(flock)
  const mat=toon('#fbf7ee',{side:THREE.DoubleSide,morphTargets:true})
  D.forEach((d,k)=>{const zm=(d.z0+d.z1)/2,cx=W.pathX(zm)+6,y=(W.surfaceY?.(cx,zm)||0)+24+k%2*4
   for(let i=0;i<3;i++){const b=new THREE.Mesh(birdGeometry(),mat);b.scale.setScalar(1.3);flock.add(b)
    const m=play(b,circleClip(cx,zm,y+i*1.2,22+i*3,22+i*2,k%2?1:-1),i*.12+k*.3);m.userData.bird=true
    const a=m.clipAction(flap);a.time=i*.17;a.timeScale=.9+i*.12;a.play()}})}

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
