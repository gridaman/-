// 책마을 · 건물, 실내, 문장 세계 구성기
// Every model comes from an open-source kit (KayKit CC0, Quaternius CC0); sky, ocean, sprites and the
// sky gradient follow three.js r128 examples (MIT). See ATTRIBUTION.md.
(function(){
'use strict'
const W=window.__wild
if(!W||!window.THREE)return
const THREE=window.THREE,loader=new THREE.GLTFLoader(),tex=new THREE.TextureLoader()
if(THREE.DRACOLoader)loader.setDRACOLoader(new THREE.DRACOLoader().setDecoderPath('assets/draco/'))
const GLB=new Set(['chest','chest_gold','floor_tile_big_spikes','wall_doorway','wall_doorway_scaffold'])
const templates={}
function url(name){
 const [pack,file]=name.split('/')
 if(pack==='q')return 'assets/quaternius-nature/'+file+'.gltf'
 if(pack==='ph')return 'ph/'+file+'/'+file+'.gltf'
 if(pack==='tm')return 'assets/three-models/'+file+'.glb'
 if(pack==='chars')return 'kit2/chars/'+file+'.glb'
 if(pack==='dungeon')return 'kit2/dungeon/'+file+(GLB.has(file)?'.glb':'.gltf.glb')
 return 'kit2/'+pack+'/'+file+'.gltf'
}
function template(name){
 if(!templates[name])templates[name]=new Promise((ok,no)=>loader.load(url(name),f=>{
  const root=f.scene
  root.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;const ms=Array.isArray(m.material)?m.material:[m.material];ms.forEach(x=>{if(x.map)x.map.anisotropy=Math.min(8,W.renderer.capabilities.getMaxAnisotropy());if(x.transparent||x.alphaTest)x.side=THREE.DoubleSide})}})
  const box=new THREE.Box3().setFromObject(root)
  ok({root,box,size:box.getSize(new THREE.Vector3()),centre:box.getCenter(new THREE.Vector3())})
 },undefined,no))
 return templates[name]
}
// Place a model by real-world size: w = widest footprint, h = height (metres)
async function put(parent,name,x,z,o={}){
 let t
 try{t=await template(name)}catch(e){console.warn('missing model',name);return null}
 const m=t.root.clone(true),hold=new THREE.Group()
 const k=o.s?o.s:o.h?o.h/t.size.y:(o.w||2)/Math.max(t.size.x,t.size.z)
 m.position.set(-t.centre.x,-t.box.min.y,-t.centre.z)
 hold.add(m);hold.scale.set(k,k*(o.sy||1),k)
 hold.position.set(x,o.y||0,z);hold.rotation.y=o.ry||0
 if(o.tint)hold.traverse(c=>{if(c.isMesh){c.material=c.material.clone();c.material.color.multiply(new THREE.Color(o.tint))}})
 if(o.glow)hold.traverse(c=>{if(c.isMesh){c.material=c.material.clone();c.material.emissive=new THREE.Color(o.glow);c.material.emissiveIntensity=o.gi||.6}})
 hold.userData.size=new THREE.Vector3(t.size.x*k,t.size.y*k*(o.sy||1),t.size.z*k)
 if(o.anim)hold.userData.anim=o.anim
 parent.add(hold)
 return hold
}
function seeded(str){let h=1779033703^str.length;for(let i=0;i<str.length;i++){h=Math.imul(h^str.charCodeAt(i),3432918353);h=h<<13|h>>>19}return()=>{h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^=h>>>16)>>>0)/4294967296}}
const sprites={},spriteTex=n=>sprites[n]||(sprites[n]=tex.load('assets/examples/textures/'+n+'.png'))

// three.js webgl_points_sprites: drifting sprite clouds (snow, fireflies, petals, embers, stardust)
function drift(parent,o){
 const n=Math.round(o.count),g=new THREE.BufferGeometry(),p=new Float32Array(n*3),seed=new Float32Array(n)
 const r=o.rand||Math.random
 for(let i=0;i<n;i++){p[i*3]=(r()-.5)*o.w;p[i*3+1]=(o.y0||0)+r()*o.h;p[i*3+2]=(r()-.5)*(o.d||o.w);seed[i]=r()*100}
 g.setAttribute('position',new THREE.BufferAttribute(p,3))
 const m=new THREE.PointsMaterial({size:o.size,map:spriteTex(o.sprite),color:new THREE.Color(o.color),transparent:true,opacity:o.opacity||.9,depthWrite:false,blending:o.add?THREE.AdditiveBlending:THREE.NormalBlending,sizeAttenuation:true,fog:!o.add})
 const pts=new THREE.Points(g,m);pts.frustumCulled=false;pts.position.set(o.x||0,0,o.z||0)
 pts.userData.anim=(dt,t)=>{
  const a=g.attributes.position.array
  for(let i=0;i<n;i++){const s=seed[i]
   a[i*3]+=(Math.sin(t*.7+s)*(o.sway||.6)+(o.wind||0))*dt
   a[i*3+1]+=(o.vy||0)*dt+Math.sin(t*1.3+s*2)*(o.bob||0)*dt
   a[i*3+2]+=Math.cos(t*.5+s)*(o.sway||.6)*dt*.6
   if(a[i*3+1]<(o.y0||0)-2)a[i*3+1]=(o.y0||0)+o.h
   if(a[i*3+1]>(o.y0||0)+o.h+2)a[i*3+1]=(o.y0||0)
   if(a[i*3]>o.w/2)a[i*3]-=o.w;if(a[i*3]<-o.w/2)a[i*3]+=o.w}
  g.attributes.position.needsUpdate=true
  if(o.twinkle)m.opacity=(o.opacity||.9)*(.65+.35*Math.sin(t*2.3))
 }
 parent.add(pts);return pts
}
// three.js webgl_buffergeometry_points, arranged as a spiral galaxy
function galaxy(parent,o){
 const n=o.count,g=new THREE.BufferGeometry(),p=new Float32Array(n*3),c=new Float32Array(n*3),r=o.rand,col=new THREE.Color()
 for(let i=0;i<n;i++){const arm=i%3,d=Math.pow(r(),.6)*o.radius,a=arm*2.094+d*.035+(r()-.5)*.5
  p[i*3]=Math.cos(a)*d;p[i*3+1]=(r()-.5)*o.radius*.08*(1-d/o.radius);p[i*3+2]=Math.sin(a)*d
  col.set(o.inner).lerp(new THREE.Color(o.outer),d/o.radius);c[i*3]=col.r;c[i*3+1]=col.g;c[i*3+2]=col.b}
 g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('color',new THREE.BufferAttribute(c,3))
 const pts=new THREE.Points(g,new THREE.PointsMaterial({size:o.size,map:spriteTex('disc'),vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}))
 pts.position.copy(o.at);pts.rotation.set(o.tilt,0,.3);pts.frustumCulled=false
 pts.userData.anim=(dt)=>{pts.rotation.y+=dt*.02}
 parent.add(pts);return pts
}
function animate(group,dt,t){group.traverse(o=>{const a=o.userData.anim;if(!a)return;if(typeof a==='function')a(dt,t);else{if(a.spin)o.rotation.y+=a.spin*dt;if(a.bob){o.userData.y0??=o.position.y;o.position.y=o.userData.y0+Math.sin(t*a.bob+(a.phase||0))*(a.amp||.6)}if(a.orbit){const q=a.orbit;o.position.set(Math.cos(t*q.speed+q.phase)*q.r,q.y+Math.sin(t*q.speed*1.7+q.phase)*.6,Math.sin(t*q.speed+q.phase)*q.r)}}})}

// ───────────────────────── 1. Buildings in the village
const HUE={red:'red',blue:'blue',green:'green',yellow:'yellow'}
const NAMES={planet:'작은 별의 집',observatory:'별을 보는 관측소',spacebase:'미래의 우주 기지',inn:'여행자의 여관',windmill:'바람이 머무는 언덕',castle:'왕국의 성',crypt:'안개 낀 묘지',watchtower:'탐정의 망루',city:'도시의 빌딩',kitchen:'골목 식당',watermill:'물가의 물레방앗간',lumbermill:'숲속 오두막',fortress:'요새',church:'작은 예배당',workshop:'장인의 공방',cottage:'연인의 집',farmhouse:'가족의 집',market:'시장 거리'}
const FROM_RULE={castle:'castle',tower_A:'observatory',watermill:'watermill',tower_B:'watchtower',lumbermill:'lumbermill',tavern:'inn',market:'market',barracks:'fortress',church:'church',blacksmith:'workshop',home_B:'cottage',windmill:'windmill',home_A:'farmhouse'}
function ring(n,r,start=0){return Array.from({length:n},(_,i)=>{const a=start+i/n*Math.PI*2;return[Math.cos(a)*r,Math.sin(a)*r]})}
// Each recipe: main building (footprint, height) + concept props. Door faces +z.
const RECIPES={
 planet:async(g,c)=>{
  const main=await put(g,'medieval/building_tower_A_'+c.hue,0,-1,{w:10,sy:c.grow})
  await put(g,'medieval/mountain_A',-9,1,{w:5,h:3.2});await put(g,'medieval/mountain_B',-8,-6,{w:4,h:2.4})
  await put(g,'q/TwistedTree_4',8.5,-4,{h:12});await put(g,'q/TwistedTree_2',10,4,{h:7})
  await put(g,'q/Flower_3_Group',3.6,7.5,{w:2.4});await put(g,'halloween/lantern_standing',-4,7,{h:2.2,glow:0xffb54a})
  await put(g,'halloween/bench',4.5,4,{w:2.4,ry:-.4})
  for(const [x,z] of ring(4,13,c.r()*6)){const ast=await put(g,'space/rock_A',x,z,{w:1.6+c.r()*1.8,y:7+c.r()*6,anim:{spin:.4+c.r(),orbit:{r:12+c.r()*3,speed:.12+c.r()*.1,phase:c.r()*6,y:8+c.r()*5}}})}
  sparkle(g,c,{color:0xfff2b0,h:22,w:34,count:70})
  return main
 },
 observatory:async(g,c)=>{
  const main=window.buildObservatory?window.buildObservatory(g,c):await put(g,'space/basemodule_E',0,-1,{w:12,sy:c.grow})
  const t=await put(g,'space/structure_tall',-9,-4,{w:6});await put(g,'space/roofmodule_solarpanels',-9,-4,{w:5,y:t.userData.size.y})
  await put(g,'space/windturbine_tall',9,-5,{h:13});await put(g,'space/lights',6,6,{h:4.5,glow:0xffffff,gi:.3})
  await put(g,'space/landingpad_small',-8,6,{w:6});await put(g,'space/lander_A',-8,6,{w:3.6,y:1.2,anim:{bob:.8,amp:.25}})
  await put(g,'space/solarpanel',9,4,{w:4,ry:.5})
  for(let i=0;i<3;i++)await put(g,'space/rock_A',0,0,{w:1.5+i*.9,anim:{spin:.3,orbit:{r:9+i*3.5,speed:.18-i*.04,phase:i*2.1,y:15+i*1.5}}})
  sparkle(g,c,{color:0xbfd8ff,h:26,w:34,count:90})
  return main
 },
 spacebase:async(g,c)=>{
  const main=await put(g,'space/basemodule_A',0,-1,{w:11,sy:c.grow})
  await put(g,'space/basemodule_garage',-10,-2,{w:8});await put(g,'space/landingpad_large',10,0,{w:9});await put(g,'space/lander_B',10,0,{w:4.5,y:2,anim:{bob:.6,amp:.4}})
  await put(g,'space/spacetruck',-4,7,{w:3.4,ry:.6});await put(g,'space/cargo_A_stacked',6,-7,{w:2.6});await put(g,'space/drill_structure',-9,-9,{h:8});await put(g,'space/windturbine_low',3,-9,{h:6})
  return main
 },
 inn:async(g,c)=>{
  const main=await put(g,'medieval/building_tavern_'+c.hue,0,-1,{w:13,sy:c.grow})
  await put(g,'medieval/tent',-10,3,{w:5.5,ry:.6});await put(g,'medieval/wheelbarrow',7,6,{w:2.6,ry:-.8})
  for(const [x,z] of [[5,5],[6,4],[-5.5,6]])await put(g,'medieval/barrel',x,z,{w:1.3})
  await put(g,'medieval/crate_A_big',-7,-6,{w:1.8});await put(g,'medieval/sack',-6,6.5,{w:1.3});await put(g,'dungeon/trunk_large_A',3.5,7,{w:1.7,ry:.3})
  await put(g,'medieval/flag_'+c.hue,9,-3,{h:7});await put(g,'halloween/post_lantern',-3.5,7.5,{h:4,glow:0xffb54a})
  await put(g,'medieval/building_stage_A',10,-9,{w:5})
  return main
 },
 windmill:async(g,c)=>{
  const main=await put(g,'medieval/building_windmill_'+c.hue,0,-1,{w:12,sy:c.grow,anim:null})
  await put(g,'medieval/building_well_'+c.hue,-8,5,{w:4});await put(g,'halloween/bench',6,6,{w:2.6,ry:-.5})
  for(let i=0;i<9;i++){const a=i/9*Math.PI*2+c.r();await put(g,'q/'+(i%2?'Flower_3_Group':'Flower_4_Group'),Math.cos(a)*(10+c.r()*3),Math.sin(a)*(10+c.r()*3)+2,{w:2+c.r()})}
  await put(g,'medieval/flag_'+c.hue,-9,-5,{h:6})
  sparkle(g,c,{color:0xfff6c8,h:24,w:30,count:60})
  return main
 },
 castle:async(g,c)=>{
  const main=await put(g,'medieval/building_castle_'+c.hue,0,-2,{w:15,sy:c.grow})
  await put(g,'medieval/building_tower_B_'+c.hue,-11,-5,{w:5});await put(g,'medieval/building_tower_B_'+c.hue,11,-5,{w:5})
  await put(g,'medieval/flag_'+c.hue,-6,7,{h:7});await put(g,'medieval/flag_'+c.hue,6,7,{h:7})
  await put(g,'dungeon/chest_gold',3,8,{w:1.6,ry:-.3});await put(g,'dungeon/sword_shield',-3,8,{w:1.5})
  sparkle(g,c,{color:0xffe3ff,h:24,w:36,count:60})
  return main
 },
 crypt:async(g,c)=>{
  const main=await put(g,'halloween/crypt',0,-2,{w:10,sy:c.grow})
  for(const [x,z,n] of [[-8,3,'grave_A'],[-10,-2,'gravestone'],[8,3,'gravestone'],[10,-3,'grave_A'],[-6,8,'gravemarker_A'],[7,8,'gravemarker_A']])await put(g,'halloween/'+n,x,z,{h:2,ry:(c.r()-.5)*.5})
  await put(g,'halloween/tree_dead_large_decorated',-10,-8,{h:10});await put(g,'halloween/tree_dead_large',10,-8,{h:9})
  await put(g,'halloween/post_lantern',-4,7,{h:4,glow:0xffb54a});await put(g,'halloween/post_lantern',4,7,{h:4,ry:Math.PI,glow:0xffb54a})
  await put(g,'halloween/pumpkin_orange_jackolantern',3,10,{w:1.2,glow:0xff7a1a,gi:.4})
  sparkle(g,c,{color:0xb8ffcf,h:10,w:30,count:50})
  return main
 },
 watchtower:async(g,c)=>{
  const main=await put(g,'medieval/building_tower_B_'+c.hue,0,-1,{w:9,sy:c.grow*1.1})
  await put(g,'medieval/building_home_A_'+c.hue,-9,-3,{w:7});await put(g,'city/streetlight',5,6,{h:6,glow:0xffd08a,gi:.3});await put(g,'city/streetlight',-5,6,{h:6,glow:0xffd08a,gi:.3})
  await put(g,'halloween/tree_dead_medium',9,-6,{h:8});await put(g,'medieval/crate_long_A',7,3,{w:2.4,ry:.4});await put(g,'dungeon/keyring_hanging',-3,7,{h:1.4})
  await put(g,'halloween/lantern_standing',2.5,7.5,{h:1.6,glow:0xffc060})
  return main
 },
 city:async(g,c)=>{
  const main=await put(g,'city/building_'+['G','H','C','D'][Math.floor(c.r()*4)],0,-2,{w:10,sy:c.grow})
  await put(g,'city/building_'+['E','F'][Math.floor(c.r()*2)],-10,-2,{w:9});await put(g,'city/building_'+['A','B'][Math.floor(c.r()*2)],10,-2,{w:9})
  await put(g,'city/streetlight',-5,6,{h:6});await put(g,'city/streetlight',5,6,{h:6,ry:Math.PI})
  await put(g,'city/car_taxi',-8,8,{w:4.6,ry:Math.PI/2});await put(g,'city/bench',3,7,{w:2.4});await put(g,'city/trafficlight_A',8,7,{h:4.5});await put(g,'city/firehydrant',-2,7.5,{h:1})
  return main
 },
 kitchen:async(g,c)=>{
  const main=await put(g,'medieval/building_home_B_'+c.hue,0,-1,{w:11,sy:c.grow})
  for(const x of [-6,6]){await put(g,'restaurant/table_round_A_decorated',x,6,{w:2.2});await put(g,'restaurant/chair_A',x-1.6,6,{w:1,ry:Math.PI/2});await put(g,'restaurant/chair_A',x+1.6,6,{w:1,ry:-Math.PI/2})}
  await put(g,'restaurant/crate_tomatoes',-9,1,{w:1.4});await put(g,'restaurant/crate_carrots',-9,-1,{w:1.4});await put(g,'restaurant/crate_cheese',9,1,{w:1.4});await put(g,'restaurant/menu',2.5,7.5,{h:1.8})
  await put(g,'medieval/barrel',9,-2,{w:1.3});await put(g,'halloween/post_lantern',0,8.5,{h:4,glow:0xffb54a})
  return main
 },
 watermill:async(g,c)=>{
  const main=await put(g,'medieval/building_watermill_'+c.hue,0,-1,{w:13,sy:c.grow})
  pond(g,-9,3,5.5);for(const [x,z,n] of [[-9,1,'waterlily_A'],[-7,4,'waterlily_B'],[-11,4,'waterplant_A'],[-12,1,'waterplant_B']])await put(g,'medieval/'+n,x,z,{w:1.6,y:-.1})
  await put(g,'medieval/bucket_water',5,6,{w:1});await put(g,'dungeon/barrel_small_stack',7,4,{w:1.8});await put(g,'medieval/building_bridge_A',9,-6,{w:6})
  return main
 },
 lumbermill:async(g,c)=>{
  const main=await put(g,'medieval/building_lumbermill_'+c.hue,0,-1,{w:13,sy:c.grow})
  await put(g,'medieval/resource_lumber',-8,5,{w:3.4});await put(g,'medieval/tree_single_A_cut',7,6,{w:2.4})
  for(const [x,z] of [[-11,-6],[11,-5],[12,3],[-12,0]])await put(g,'q/CommonTree_'+(3+Math.floor(c.r()*3)),x,z,{h:11+c.r()*4})
  for(let i=0;i<6;i++)await put(g,'q/'+(i%2?'Mushroom_Common':'Fern_1'),-6+c.r()*12,6+c.r()*3,{w:1+c.r()})
  return main
 },
 fortress:async(g,c)=>{
  const main=await put(g,'medieval/building_barracks_'+c.hue,0,-1,{w:12,sy:c.grow})
  await put(g,'medieval/building_tower_catapult_'+c.hue,-10,-4,{w:6});await put(g,'medieval/building_archeryrange_'+c.hue,10,-2,{w:8})
  await put(g,'medieval/weaponrack',-5,7,{w:2.6});await put(g,'medieval/target',6,7,{w:2.2});await put(g,'medieval/flag_'+c.hue,0,8.5,{h:7})
  return main
 },
 church:async(g,c)=>{
  const main=await put(g,'medieval/building_church_'+c.hue,0,-1,{w:13,sy:c.grow})
  await put(g,'halloween/pillar',-3.5,7.5,{h:5});await put(g,'halloween/pillar',3.5,7.5,{h:5})
  await put(g,'halloween/shrine_candles',-8,5,{h:2.6,glow:0xffd28a,gi:.3});await put(g,'halloween/shrine_candles',8,5,{h:2.6,glow:0xffd28a,gi:.3})
  await put(g,'q/CommonTree_3',-11,-5,{h:12});await put(g,'q/CommonTree_5',11,-5,{h:12})
  sparkle(g,c,{color:0xfff0c0,h:20,w:26,count:50})
  return main
 },
 workshop:async(g,c)=>{
  const main=await put(g,'medieval/building_blacksmith_'+c.hue,0,-1,{w:12,sy:c.grow})
  await put(g,'medieval/building_scaffolding',-10,-3,{w:6});await put(g,'medieval/resource_stone',8,5,{w:2.6});await put(g,'medieval/crate_open',-6,6,{w:1.8})
  await put(g,'space/windturbine_low',10,-5,{h:6});await put(g,'medieval/ladder',-3,6,{h:3,ry:.3});await put(g,'dungeon/keg',5,7,{w:1.6})
  return main
 },
 cottage:async(g,c)=>{
  const main=await put(g,'medieval/building_home_B_'+c.hue,0,-1,{w:11,sy:c.grow})
  await put(g,'halloween/arch',0,9,{w:5.5})
  for(let i=0;i<12;i++){const s=i%2?-1:1;await put(g,'q/'+['Flower_3_Group','Flower_4_Group','Bush_Common_Flowers'][i%3],s*(4+c.r()*7),2+c.r()*7,{w:1.8+c.r()})}
  await put(g,'halloween/lantern_standing',-3.5,9,{h:1.8,glow:0xffb0c0});await put(g,'halloween/lantern_standing',3.5,9,{h:1.8,glow:0xffb0c0});await put(g,'halloween/bench_decorated',8,6,{w:2.6,ry:-.6})
  sparkle(g,c,{color:0xffc6dc,h:14,w:28,count:50,sprite:'disc'})
  return main
 },
 farmhouse:async(g,c)=>{
  const main=await put(g,'medieval/building_home_A_'+c.hue,0,-1,{w:11,sy:c.grow})
  await put(g,'medieval/building_well_'+c.hue,-8,5,{w:4});await put(g,'medieval/building_grain',9,-4,{w:5});await put(g,'medieval/tree_single_A',10,5,{w:4.6})
  for(const x of [-12,-8,-4])await put(g,'medieval/fence_wood_straight',x,-9,{w:4});await put(g,'medieval/sack',6,6,{w:1.3});await put(g,'medieval/bucket_water',-5,7,{w:1})
  return main
 },
 market:async(g,c)=>{
  const main=await put(g,'medieval/building_market_'+c.hue,0,-1,{w:13,sy:c.grow})
  await put(g,'medieval/tent',-10,2,{w:5,ry:.4});await put(g,'medieval/tent',10,2,{w:5,ry:-.4})
  for(const [x,z,n] of [[-6,7,'restaurant/crate_cheese'],[-4.5,7,'restaurant/crate_potatoes'],[5,7,'medieval/crate_B_big'],[6.5,6,'medieval/sack'],[-8,6,'medieval/barrel']])await put(g,n,x,z,{w:1.4})
  return main
 }
}
function pond(g,x,z,r){const m=new THREE.Mesh(new THREE.CircleGeometry(r,40),W.waterMat.clone());const d=[];for(let i=0;i<m.geometry.attributes.position.count;i++)d.push(i?.8:2.2);m.geometry.setAttribute('aDepth',new THREE.Float32BufferAttribute(d,1));m.material.uniforms=W.waterMat.uniforms;m.rotation.x=-Math.PI/2;m.position.set(x,.25,z);g.add(m)}
function sparkle(g,c,o){drift(g,{count:W.weakGPU?o.count*.5:o.count,w:o.w,h:o.h,y0:2,sprite:o.sprite||'spark1',size:o.size||.9,color:o.color,add:true,opacity:.8,vy:.25,bob:.4,sway:.3,twinkle:true,rand:c.r})}
// Surroundings echo what the book is about (AI weights over places, from the book's own description).
async function surroundings(g,c,places){
 if(!places)return
 const top=Object.entries(places).filter(([k])=>k[0]!=='_').sort((a,b)=>b[1]-a[1]).slice(0,2).filter(([,w])=>w>.18).map(([k])=>k)
 for(const k of top){
  const spots=ring(5,15.5,c.r()*6).filter(([,z])=>z<7)
  for(const [x,z] of spots){const r=c.r()
   if(k==='desert')await put(g,'furniture/cactus_medium_'+(r>.5?'A':'B'),x,z,{h:3+r*2.5})
   else if(k==='forest')await put(g,'q/Pine_'+[1,3,4][Math.floor(r*3)],x,z,{h:10+r*5})
   else if(k==='garden'||k==='meadow')await put(g,'q/Flower_'+(r>.5?3:4)+'_Group',x,z,{w:2.4})
   else if(k==='ruin')await put(g,'halloween/gravestone',x,z,{h:1.8,ry:r})
   else if(k==='city')await put(g,'city/streetlight',x,z,{h:6})
   else if(k==='sky')await put(g,'medieval/cloud_small',x,z,{w:5,y:14+r*6,anim:{bob:.5,amp:.8,phase:r*6}})
   else if(k==='cosmos')await put(g,'space/rock_A',x,z,{w:1.4,y:9+r*6,anim:{spin:.5,bob:.7,amp:.7,phase:r*6}})
   else if(k==='sea'||k==='lake')await put(g,'medieval/waterplant_'+['A','B','C'][Math.floor(r*3)],x,z,{w:1.8})
   else if(k==='mountain')await put(g,'medieval/rock_single_'+'ABCDE'[Math.floor(r*5)],x,z,{w:2.5})
   else if(k==='home')await put(g,'medieval/fence_wood_straight',x,z,{w:3.6,ry:r*3})
  }
 }
}
const villageGroups=new Set()
window.composeBuilding=async function(book){
 const r=seeded(book.t+'|'+(book.a||''))
 const key=conceptOf(book)
 const level=window.bookLevel?window.bookLevel(book.p):0
 const c={hue:HUE[book.design?.hue]||'blue',r,level,grow:.8}
 const g=new THREE.Group()
 // only the house itself: the book's meaning is carried by its emblem, not by scattered props
 // the recipe builds the concept's whole scene (house + scenery); the diorama sets it on a concept base
 // a book with a hand-modelled landmark (landmarks.js, from its concept art) gets that instead of a kit house
 const scratch=new THREE.Group(),lm=window.bookLandmark?.(window.signatureOf?window.signatureOf(book):null)
 let main
 if(lm){scratch.add(lm);main=lm}
 else{main=await (RECIPES[key]||RECIPES.farmhouse)(scratch,c)
 // every house has the same modest height (avatar is 4.6 m); a level makes the diorama around it richer, not the house taller
 if(main){const cap=5.4,h=main.userData.size.y;if(h>cap){const k=cap/h;main.scale.multiplyScalar(k);main.userData.size.multiplyScalar(k)}}}
 const s=main?main.userData.size:new THREE.Vector3(10,10,10)
 let dress=null
 if(window.dressBuilding)dress=await window.dressBuilding(g,book,c,main,s,scratch,key).catch(e=>{console.warn('dress',e);return null})
 if(!scratch.parent)g.add(scratch)
 villageGroups.add(g)
 return {group:g,hx:dress?dress.side:s.x/2,hz:dress?dress.front-2:s.z/2,height:s.y,name:lm?.userData.name||(dress?.emblem?dress.emblem+'의 집':NAMES[key]||'책의 집'),level,main}
}
window.conceptName=k=>NAMES[k]||'책의 집'
window.__dream={put,template,drift,sparkle,seeded,ring,animate,spriteTex,env:()=>roomEnv()}
window.conceptFromRule=id=>FROM_RULE[id]
// a book whose content has its own signature also gets that signature's building, so two science books
// or two tower books no longer look alike
const SIGKEY={cosmos:'observatory',dna:'spacebase',egg:'church',marlin:'watchtower',rose:'planet',wind:'windmill',balloon:'inn'}
function conceptOf(book){const sig=window.signatureOf?window.signatureOf(book):null;return SIGKEY[sig]||book.k||FROM_RULE[book.design?.id]||'farmhouse'}
window.conceptOf=conceptOf

// ───────────────────────── shared mood (sky, light, fog) applied after trail.js each frame
let mood=null,active=null
const tmpC=new THREE.Color()
W.hooks.push((dt,t)=>{
 if(!W.excursion()){villageGroups.forEach(g=>{if(g.parent)animate(g,dt,t);else villageGroups.delete(g)});doorWatch();return}
 if(active)animate(active,dt,t)
 if(!mood)return
 W.scene.background.copy(mood.bg);W.scene.fog.color.copy(mood.fog);W.scene.fog.density=mood.fogDensity
 W.hemi.color.copy(mood.hemi);W.hemi.groundColor.copy(mood.ground);W.hemi.intensity=mood.hemiI
 W.sun.color.copy(mood.sun);W.sun.intensity=mood.sunI*(mood.flash?1+mood.flash(t):1)
 W.sun.position.copy(W.player.position).addScaledVector(mood.sunDir,140);W.sun.target.position.copy(W.player.position);W.sun.target.updateMatrixWorld()
 W.env.sunDir.value.copy(mood.sunDir);W.env.sunColor.value.copy(mood.sun);W.env.skyColor.value.copy(mood.hemi);W.env.groundColor.value.copy(mood.ground);W.env.fogColor.value.copy(mood.fog);W.env.fogDensity.value=mood.fogDensity
 W.fill.intensity=mood.fillI;W.skyDome.visible=!!mood.starDome;W.sunDisc.visible=!!mood.disc;W.moon.visible=!!mood.moon
 if(mood.disc){W.sunDisc.position.copy(W.camera.position).addScaledVector(mood.sunDir,380);W.sunDisc.material.color.copy(mood.discColor)}
 if(mood.moon){W.moon.position.copy(W.camera.position).addScaledVector(mood.moonDir,380);W.moon.scale.setScalar(mood.moonSize)}
 if(mood.sky)mood.sky.position.copy(W.camera.position)
 if(mood.stars)mood.stars.position.copy(W.camera.position)
 if(mood.water)mood.water.material.uniforms.time.value+=dt*.6
 W.lightShafts.visible=!!mood.shafts
 document.getElementById('sunflare').style.opacity=mood.flare
})
function resetMood(){setGrade(null);W.skyDome.visible=true;W.lightShafts.visible=true;W.hemi.intensity=.92}
function setGrade(g){const el=document.getElementById('grade'),v=document.getElementById('vignette');if(!g){el.style.background='';el.style.opacity='';v.style.background='';return}el.style.background=`linear-gradient(160deg,${g[0]},${g[1]} 55%,${g[2]})`;el.style.opacity=g[3];v.style.background=`radial-gradient(ellipse at center,transparent 40%,${g[4]} 130%)`}

// ───────────────────────── 2. Door prompt (village)
let doorCooldown=-1
function doorWatch(){
 const labels=W.labels(),p=W.player.position
 if(document.getElementById('modal')?.open||document.getElementById('door')?.dataset.open||document.body.classList.contains('lib-open'))return
 let best=-1,bd=1e9
 labels.forEach((el,i)=>{if(!el.door||!el.facing||!el.book)return;const d=Math.hypot(el.door.x-p.x,el.door.z-p.z);if(d<bd){bd=d;best=i}})
 if(bd>9){doorCooldown=-1;return}
 if(bd<4.2&&doorCooldown!==best){doorCooldown=best;window.openVolume?.(labels[best].book)}
}
window.doorPose=function(book){
 const el=W.labels().find(e=>e.book===book);if(!el)return
 const d=el.facing,p=W.player
 if(!d||!el.door)return
 p.position.copy(el.door).addScaledVector(d,2.5);p.position.y=W.surfaceY(p.position.x,p.position.z)+W.offset;p.rotation.y=Math.atan2(-d.x,-d.z)
 W.yaw(Math.atan2(d.x,d.z)+.35);W.pitch(.12);W.zoomLevel(1.55);W.halt()
 doorCooldown=W.labels().indexOf(el)
}


// ───────────────────────── 3. Interiors
const ROOMS={
 planet:{shell:'wood',light:0xffe2b0,bg:0x18203a,open:true,items:[['furniture/rug_oval_A',0,1,{w:6}],['q/Flower_3_Group',0,-3,{w:2}],['furniture/lamp_standing',-7,-4,{h:2.6,glow:0xffd8a0}],['furniture/armchair_pillows',-4,2,{w:2,ry:.6}],['halloween/lantern_standing',5,-4,{h:1.4,glow:0xffb54a}],['furniture/cactus_medium_A',7,2,{h:1.4}],['furniture/book_set',3,-5.5,{w:.9}],['furniture/shelf_B_large_decorated',7,-6.3,{w:2.4}]],float:['space/rock_A','space/rock_A','medieval/cloud_small']},
 observatory:{shell:'stone',light:0xbfd8ff,bg:0x0b1026,open:true,items:[['dungeon/table_long_decorated_A',0,-1,{w:2.6,ry:Math.PI/2}],['furniture/book_set',-6,-5.5,{w:1}],['furniture/shelf_B_large_decorated',-7,-6.3,{w:2.6}],['furniture/shelf_B_large_decorated',7,-6.3,{w:2.6}],['space/lights',7,1,{h:3,glow:0xffffff,gi:.4}],['furniture/armchair',-5,2,{w:1.9,ry:.5}],['space/solarpanel',5,-3,{w:2}],['dungeon/candle_triple',2,-1,{h:.7,glow:0xffd28a,y:1.9}]],float:['space/rock_A','space/rock_A','space/rock_A']},
 spacebase:{shell:'stone',light:0xc8f0ff,bg:0x07111c,items:[['space/cargo_A_stacked',-7,-5,{w:2.2}],['space/containers_A',6,-5,{w:2}],['space/lights',7,2,{h:3,glow:0xffffff}],['furniture/chair_stool',0,1,{w:.9}],['furniture/table_medium',0,-1,{w:2.4}],['space/cargo_B',-6,2,{w:1.2}]]},
 inn:{shell:'wood',light:0xffc27a,bg:0x24150c,items:[['dungeon/table_long_tablecloth_decorated_A',0,-1,{w:2.4,ry:Math.PI/2}],['dungeon/stool',-2,1,{w:.9}],['dungeon/stool',2,1,{w:.9}],['dungeon/keg_decorated',-7,-5.5,{w:3}],['dungeon/barrel_large',7,-5.5,{w:1.8}],['dungeon/trunk_large_A',6,2,{w:1.6,ry:-.4}],['dungeon/trunk_medium_B',7.5,3.5,{w:1.2}],['medieval/sack',-7,2,{w:1.2}],['dungeon/torch_mounted',-4,-6.6,{h:1.1,y:2.2,glow:0xffa040}],['dungeon/torch_mounted',4,-6.6,{h:1.1,y:2.2,glow:0xffa040}]]},
 windmill:{shell:'wood',light:0xfff0c8,bg:0x1b2440,open:true,items:[['furniture/rug_rectangle_stripes_A',0,0,{w:5}],['furniture/table_low',0,-1,{w:2.4}],['furniture/book_set',0,-1,{w:.8,y:.55}],['furniture/armchair_pillows',-4,1,{w:2,ry:.5}],['q/Flower_4_Group',6,-5,{w:2}],['q/Flower_3_Group',-7,-5,{w:2}],['furniture/lamp_standing',6,1,{h:2.6,glow:0xfff0c0}],['furniture/shelf_B_large_decorated',-2,-6.3,{w:2.6}]]},
 castle:{shell:'stone',light:0xffd08a,bg:0x1a0f10,items:[['dungeon/pillar_decorated',-6,-4,{h:4}],['dungeon/pillar_decorated',6,-4,{h:4}],['dungeon/table_long_decorated_C',0,0,{w:2.4,ry:Math.PI/2}],['dungeon/chest_gold',-7,2,{w:1.7,ry:.5}],['dungeon/sword_shield_gold',7,2,{w:1.6,ry:-.5}],['dungeon/torch_mounted',-2,-6.6,{h:1.1,y:2.2,glow:0xffa040}],['dungeon/torch_mounted',2,-6.6,{h:1.1,y:2.2,glow:0xffa040}],['dungeon/banner_patternA_COL',-9.4,-2,{h:3,y:.6,ry:Math.PI/2}],['dungeon/banner_patternA_COL',9.4,-2,{h:3,y:.6,ry:-Math.PI/2}]]},
 crypt:{shell:'stone',light:0x9fd8b0,bg:0x070b0a,items:[['halloween/coffin_decorated',0,-1,{w:2.2}],['halloween/candle_triple',-2,-3,{h:.9,glow:0xffc070}],['halloween/candle_triple',2,-3,{h:.9,glow:0xffc070}],['halloween/skull_candle',-6,-5,{h:1.1,glow:0xffc070}],['halloween/shrine_candles',6,-5,{h:2,glow:0xffc070,gi:.3}],['dungeon/bottle_A_labeled_green',5,2,{h:.6}],['halloween/pumpkin_orange_jackolantern',-7,2,{w:1.2,glow:0xff7a1a,gi:.5}]]},
 watchtower:{shell:'wood',light:0xffcf8a,bg:0x12100e,items:[['dungeon/table_medium_decorated_A',0,-2,{w:2.4}],['dungeon/chair',0,0,{w:1,ry:Math.PI}],['dungeon/keyring_hanging',-6,-6.4,{h:1.2,y:1.8}],['dungeon/shelf_small_candles',6,-6.4,{w:2,y:1.4,glow:0xffc070,gi:.2}],['dungeon/bottle_B_brown',1,-2,{h:.5,y:1.3}],['furniture/lamp_table',-1,-2.4,{h:.8,y:1.3,glow:0xffe0a0}],['furniture/cabinet_medium_decorated',-7,1,{w:2,ry:Math.PI/2}],['dungeon/trunk_small_A',6,2,{w:1.2}]]},
 city:{shell:'plaster',light:0xfff4e0,bg:0x1d2230,items:[['furniture/couch_pillows',0,1,{w:3.4,ry:Math.PI}],['furniture/table_low',0,-1.5,{w:2.2}],['furniture/lamp_standing',-4,-5,{h:2.6,glow:0xfff0d0}],['furniture/cabinet_medium_decorated',5,-6,{w:2.2}],['furniture/rug_rectangle_A',0,-.5,{w:5}],['furniture/cactus_medium_B',-7,-5,{h:1.2}],['furniture/chair_B',5,1,{w:1,ry:-.6}]]},
 kitchen:{shell:'plaster',light:0xffe6b8,bg:0x2a1a10,items:[['restaurant/kitchencounter_straight_A_decorated',-4,-6,{w:2.4}],['restaurant/stove_multi_decorated',-1.5,-6,{w:2.2}],['restaurant/kitchencounter_sink',1,-6,{w:2.4}],['restaurant/fridge_A_decorated',4,-6,{w:1.6}],['restaurant/table_round_A_decorated',0,1,{w:2.4}],['restaurant/chair_A',-2,1,{w:1,ry:Math.PI/2}],['restaurant/chair_A',2,1,{w:1,ry:-Math.PI/2}],['restaurant/crate_tomatoes',7,0,{w:1.2}],['restaurant/pot_A_stew',-1.5,-6,{w:.8,y:1.6}]]},
 watermill:{shell:'wood',light:0xd8f0ff,bg:0x10202a,items:[['dungeon/barrel_small_stack',-7,-5,{w:2}],['medieval/bucket_water',6,-5,{w:1}],['furniture/table_medium',0,-1,{w:2.4}],['furniture/chair_A_wood',0,.6,{w:.9,ry:Math.PI}],['medieval/waterplant_A',6,2,{w:1.2}],['dungeon/keg',-6,2,{w:1.8}]]},
 lumbermill:{shell:'wood',light:0xffd49a,bg:0x14200e,items:[['medieval/resource_lumber',-6,-5,{w:3}],['dungeon/table_medium',0,-1,{w:2.4}],['dungeon/stool',0,1,{w:.9}],['q/Fern_1',7,-5,{w:2}],['q/Mushroom_Common',6,2,{w:1.2}],['furniture/lamp_standing',-7,2,{h:2.6,glow:0xffd8a0}],['medieval/tree_single_A_cut',3,-5,{w:1.6}]]},
 fortress:{shell:'stone',light:0xffb070,bg:0x1a1010,items:[['medieval/weaponrack',-6,-6,{w:2.4}],['dungeon/sword_shield',6,-6,{w:1.6}],['dungeon/table_long',0,-1,{w:2.4,ry:Math.PI/2}],['medieval/target',7,1,{w:1.6,ry:-.6}],['dungeon/barrel_small',-7,1,{w:1}],['dungeon/torch_mounted',0,-6.6,{h:1.1,y:2.2,glow:0xffa040}]]},
 church:{shell:'stone',light:0xfff0c8,bg:0x1c1a28,items:[['halloween/shrine_candles',0,-5,{h:2.2,glow:0xffd28a,gi:.3}],['halloween/bench',-3,0,{w:2.6}],['halloween/bench',3,0,{w:2.6}],['halloween/bench',-3,3,{w:2.6}],['halloween/bench',3,3,{w:2.6}],['dungeon/candle_triple',-7,-5,{h:.9,glow:0xffd28a}],['dungeon/candle_triple',7,-5,{h:.9,glow:0xffd28a}],['dungeon/pillar',-8,-2,{h:4}],['dungeon/pillar',8,-2,{h:4}]]},
 workshop:{shell:'stone',light:0xffa860,bg:0x1c140e,items:[['dungeon/table_long_broken',-3,-3,{w:2.4,ry:Math.PI/2}],['medieval/resource_stone',6,-5,{w:2}],['medieval/crate_open',-7,2,{w:1.6}],['dungeon/shelves',4,-6.4,{w:2.4}],['dungeon/box_stacked',7,1,{w:1.6}],['space/windturbine_low',-7,-5,{h:3}]]},
 cottage:{shell:'plaster',light:0xffd6dc,bg:0x2a1420,items:[['furniture/bed_double_A',-5,-4,{w:3.2}],['furniture/rug_oval_A',0,0,{w:4.6}],['furniture/couch_pillows',4,-4.6,{w:3.2}],['furniture/lamp_table',-7.5,-6,{h:1,glow:0xffd0d8}],['q/Flower_4_Group',7,1,{w:1.6}],['q/Flower_3_Group',-7,2,{w:1.6}],['furniture/pictureframe_standing_A',2,-1,{h:.7}]]},
 farmhouse:{shell:'wood',light:0xffdca8,bg:0x1e1810,items:[['dungeon/table_long_tablecloth',0,-1,{w:2.4,ry:Math.PI/2}],['dungeon/chair',-2,-1,{w:1,ry:Math.PI/2}],['dungeon/chair',2,-1,{w:1,ry:-Math.PI/2}],['furniture/bed_single_A',-6,-4,{w:2}],['furniture/cabinet_small_decorated',6,-6,{w:1.6}],['dungeon/plate_food_A',0,-1,{w:.6,y:1.05}],['furniture/rug_rectangle_B',0,2,{w:4}]]},
 market:{shell:'wood',light:0xffd8a0,bg:0x20180c,items:[['dungeon/crates_stacked',-7,-5,{w:2.4}],['restaurant/crate_cheese',-3,-5,{w:1.2}],['restaurant/crate_potatoes',-1.5,-5,{w:1.2}],['dungeon/coin_stack_large',2,-1,{h:.5,y:1}],['dungeon/table_medium',2,-1,{w:2.2}],['dungeon/barrel_large',7,-4,{w:1.6}],['medieval/sack',6,1,{w:1.2}]]}
}
const COLORS={red:'red',blue:'blue',green:'green',yellow:'yellow'}
function wrap(ctx,text,max){const out=[];let line='';for(const ch of Array.from(text)){const t=line+ch;if(ctx.measureText(t).width>max&&line){out.push(line);line=ch.trim()?ch:''}else line=t}if(line)out.push(line);return out}
const KR='"Pretendard Variable",Pretendard,"Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif'
function quoteTexture(text,page,accent,aspect=768/460){
 const cv=document.createElement('canvas');cv.width=768;cv.height=Math.max(300,Math.round(768/aspect));const x=cv.getContext('2d'),H=cv.height
 x.fillStyle='#f6f0e2';x.fillRect(0,0,768,H)
 x.fillStyle=accent;x.globalAlpha=.85;x.fillRect(56,56,4,H-150);x.globalAlpha=1
 x.fillStyle='#2a221b';x.textBaseline='top'
 const room=H-190;let size=58,lines
 for(;size>28;size-=2){x.font='600 '+size+'px '+KR;lines=wrap(x,text||'',600);if(lines.length*size*1.42<=room)break}
 lines=lines.slice(0,Math.max(1,Math.floor(room/(size*1.42))));const lh=size*1.42,top=56+(room-lines.length*lh)/2
 lines.forEach((l,i)=>x.fillText(l,92,top+i*lh))
 x.font='500 24px '+KR;x.fillStyle='#7b7266';x.fillText(page,92,H-82)
 const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t
}
function noteTexture(title,sub){
 const cv=document.createElement('canvas');cv.width=512;cv.height=362;const x=cv.getContext('2d')
 x.fillStyle='#efe6d2';x.fillRect(0,0,512,362);x.fillStyle='#d9ccb0';x.fillRect(254,0,4,362)
 x.strokeStyle='rgba(31,27,22,.12)';x.lineWidth=2;for(let y=130;y<340;y+=30){x.beginPath();x.moveTo(30,y);x.lineTo(228,y);x.moveTo(284,y);x.lineTo(482,y);x.stroke()}
 x.textBaseline='alphabetic';x.fillStyle='#2a221b';x.font='700 32px '+KR;x.fillText(title,30,80);x.font='500 19px '+KR;x.fillStyle='#7b7266';x.fillText(sub,284,80)
 const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t
}
// the room's quest board: progress on the reading quests and the people noted so far, in chalk
function boardTexture(book,old,ratio=1.3){
 const cv=old?.image||document.createElement('canvas'),Wd=520,Hd=Math.round(520*(old?.userData?.ratio||ratio));cv.width=Wd;cv.height=Hd;const x=cv.getContext('2d')
 x.fillStyle='#2f4a3c';x.fillRect(0,0,Wd,Hd)
 const st=window.questState?.(book)||[],n=st.filter(q=>q.done).length,line=Math.min(58,(Hd-260)/Math.max(7,st.length+4))
 x.fillStyle='#f4efe2';x.font='700 40px '+KR;x.fillText('읽기 퀘스트',34,70);x.fillStyle='#ffd84a';x.fillText(n+'/'+(st.length||6),Wd-34-x.measureText(n+'/6').width,70)
 x.font='500 30px '+KR
 st.forEach((q,i)=>{const y=130+i*line;x.fillStyle=q.done?'#ffd84a':q.open?'#f4efe2':'rgba(244,239,226,.36)';x.fillText((q.done?'✓  ':q.open?'○  ':'·  ')+q.title+(q.open||q.done?'':'  · Lv.'+q.lv),34,y)})
 let y=130+st.length*line+20;x.strokeStyle='rgba(244,239,226,.35)';x.lineWidth=2;x.beginPath();x.moveTo(34,y);x.lineTo(Wd-34,y);x.stroke()
 x.fillStyle='#f4efe2';x.font='700 32px '+KR;x.fillText('인물 수첩',34,y+52)
 x.font='500 27px '+KR;const ppl=(book.people||[]).slice(0,4)
 if(!ppl.length){x.fillStyle='rgba(244,239,226,.55)';x.fillText('아직 적은 인물이 없어요',34,y+98)}
 ppl.forEach((p,i)=>{x.fillStyle='#f4efe2';x.fillText('· '+p.name.slice(0,12),34,y+98+i*42)})
 x.fillStyle='rgba(244,239,226,.62)';x.font='500 24px '+KR;x.fillText('눌러서 퀘스트 하기',34,Hd-34)
 if(old){old.needsUpdate=true;return old}
 const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;t.userData={ratio};return t
}
// Poly Haven HDRI (CC0) through three.js RGBELoader + PMREMGenerator, as in the r128 glTF examples
let envP=null
function roomEnv(){
 if(envP)return envP
 if(!THREE.RGBELoader)return Promise.resolve(null)
 envP=new Promise(ok=>new THREE.RGBELoader().setDataType(THREE.UnsignedByteType).load('ph/kloofendal_1k.hdr',t=>{const pm=new THREE.PMREMGenerator(W.renderer);const e=pm.fromEquirectangular(t).texture;t.dispose();pm.dispose();ok(e)},undefined,()=>ok(null)))
 return envP
}
window.__roomEnv=roomEnv
let roomState=null
function shell(g,kind,colour){
 // KayKit Dungeon / Restaurant walls around a 20 × 14 m floor, front left open like a doll's house.
 const floor=kind==='stone'?'dungeon/floor_tile_large':'dungeon/floor_wood_large'
 const wall=kind==='plaster'?'restaurant/wall':'dungeon/wall',win=wall
 const jobs=[]
 for(let x=-8;x<=8;x+=4)for(let z=-5;z<=7;z+=4)jobs.push(put(g,floor,x,z,{w:4.02}))
 for(let x=-8;x<=8;x+=4)jobs.push(put(g,Math.abs(x)===4?win:wall,x,-7.3,{w:4.02,tint:kind==='plaster'?colour:null}))
 for(const s of [-1,1])for(let z=-5;z<=7;z+=4)jobs.push(put(g,z===3?win:wall,s*10.3,z,{w:4.02,ry:Math.PI/2,tint:kind==='plaster'?colour:null}))
 return Promise.all(jobs)
}
function roomCamera(dt,camera,player,target){
 const p=player.position,want=new THREE.Vector3(p.x*.45,11.5,18.5+p.z*.3)
 camera.position.lerp(want,1-Math.exp(-dt*4));target.lerp(new THREE.Vector3(p.x*.55,2.6,p.z*.5-2.8),1-Math.exp(-dt*5));camera.lookAt(target)
 return true
}
// fetch the archive room's furniture while the village is idle, one model at a time, so entering is quick
const ROOM_BASE=['dungeon/floor_wood_large','dungeon/floor_tile_large','dungeon/wall','restaurant/wall','ph/painted_wooden_table','ph/fancy_picture_frame_01','ph/hanging_picture_frame_02','ph/hanging_picture_frame_01','ph/standing_chalkboard_01','ph/painted_wooden_chair_01','ph/desk_lamp_arm_01','ph/book_encyclopedia_set_01','ph/painted_wooden_shelves','ph/Shelf_01','ph/ArmChair_01','ph/Rockingchair_01','ph/Lantern_01','ph/potted_plant_04']
let prefetched=false
window.prefetchRoom=async function(){if(prefetched)return;prefetched=true
 const idle=()=>new Promise(r=>(window.requestIdleCallback||((f)=>setTimeout(f,200)))(r,{timeout:1500}))
 for(const n of ROOM_BASE){await idle();await template(n).catch(()=>null)}
 await idle();roomEnv()}
setTimeout(()=>window.prefetchRoom(),8000)
window.enterRoom=async function(book,opts={}){
 const key=conceptOf(book),spec=ROOMS[key]||ROOMS.farmhouse,r=seeded(book.t+'room'),col=COLORS[book.design?.hue]||'red'
 const g=new THREE.Group(),frames=[],cover=new THREE.Color(book.c||'#c88')
 const tint=cover.clone().lerp(new THREE.Color(0xffffff),.55).getHex()
 // The archive: Poly Haven (CC0) furniture in real metres, scaled to the 4.6 m avatar
 const S=3,hits=[]
 // a book with a hand-modelled interior (landmarks.js) gets its own walls and furniture; the reading tools stay
 const IN=window.bookInterior?.(window.signatureOf?.(book)),light=IN?IN.light:spec.light
 // walls and floor first; the furniture fills in as it arrives (it is usually prefetched already)
 const later=IN?[]:[put(g,'ph/painted_wooden_shelves',-9.2,5.4,{s:S,ry:Math.PI/2}),
  put(g,'ph/Shelf_01',9.3,5.6,{s:S,ry:-Math.PI/2}),
  put(g,'ph/ArmChair_01',5.2,2.2,{s:S,ry:-.55}),
].map(p=>p.catch(()=>null))
 // the rest of the room is the book's own: a model of its signature on a low plinth, and its props in the corners
 const BP=window.bookProps,sig=window.signatureOf?.(book)
 if(window.bookSignature&&!IN){const sg=new THREE.Group();sg.position.set(0,0,-4.2);g.add(sg)
  const pl=new THREE.Mesh(new THREE.CylinderGeometry(1.9,2.05,.5,48),new THREE.MeshStandardMaterial({color:new THREE.Color(book.c||'#c88').lerp(new THREE.Color(0x1d1f26),.55),roughness:.35,metalness:.2}));pl.position.y=.25;pl.castShadow=pl.receiveShadow=true;sg.add(pl)
  const mini=new THREE.Group();mini.position.y=.5;mini.scale.setScalar(.42);sg.add(mini);window.bookSignature(mini,book,{B:0,cx:0,cz:0,top:3,sideX:0,backZ:0,seaX:0});if(sig==='cosmos'&&window.buildObservatory){const ob=window.buildObservatory(mini,{grow:.8});ob.position.set(0,0,0)}
  const spot=new THREE.SpotLight(0xfff2dc,1.4,14,.5,.6,1.5);spot.position.set(0,8,1);spot.target=sg;sg.add(spot)}
 if(BP&&!IN){const set=BP.set(sig),spots=[['tall',-8.4,-5.4],[set.hero?'hero':'mid',8.2,-5.2],['small',2.4,3.6],['light',7.8,3.9],['small',-1.8,-2],['mid',-8.3,3.6]]
  spots.forEach(([kind,x,z],i)=>{const list=kind==='hero'?[set.hero]:set[kind]||set.small,spec=list[i%list.length]
   later.push(Promise.resolve(BP.make(spec)).then(o=>{if(!o)return;if(!spec.model)o.scale.multiplyScalar(1.8);o.position.set(x,0,z);o.rotation.y=(i*1.7)%6.28;o.userData.anim=(dt,t)=>BP.animate(o,t);g.add(o)}).catch(()=>null))})}
 if(IN)g.add(IN.group);else await shell(g,spec.shell,tint)
 // writing desk with the reading journal
 const desk=new THREE.Group();desk.position.set(-4.6,0,1.2);g.add(desk)
 const table=await put(desk,'ph/painted_wooden_table',0,0,{s:S})
 const top=table?table.userData.size.y:1.9
 later.push(put(desk,'ph/painted_wooden_chair_01',0,2.5,{s:S,ry:Math.PI}).catch(()=>null),
  put(desk,'ph/desk_lamp_arm_01',-1.7,-.5,{s:S*.7,y:top,ry:.7,glow:0xffe2a8,gi:.25}).catch(()=>null),
  put(desk,'ph/book_encyclopedia_set_01',1.5,-.4,{s:S*.9,y:top,ry:-.2}).catch(()=>null))
 const log=book.log||[]
 const journal=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.06),new THREE.MeshBasicMaterial({map:noteTexture(log.length?'감상 일지 · '+log.length+'편':'감상 일지',log.length?new Date(log[0].at).toLocaleDateString('ko-KR')+' 마지막 기록':'첫 감상을 적어 보세요'),toneMapped:false}))
 journal.rotation.x=-Math.PI/2+.25;journal.position.set(-.1,top+.04,.15);desk.add(journal)
 const deskLight=new THREE.PointLight(0xffd9a0,.9,9,2);deskLight.position.set(-1.2,top+2.2,0);desk.add(deskLight)
 const deskHit=new THREE.Mesh(new THREE.BoxGeometry(5,top+1,3),new THREE.MeshBasicMaterial({visible:false}));deskHit.position.y=(top+1)/2;deskHit.userData.frame=-2;desk.add(deskHit);hits.push(deskHit)
 // Saved sentences are mounted in real picture frames; the frame's own artwork is replaced by the sentence
 const qs=book.q.length?book.q:[]
 const slots=[[0,-6.95,0],[-6.3,-6.95,0],[6.3,-6.95,0],[-9.95,-3,Math.PI/2],[9.95,-3,-Math.PI/2],[-9.95,1.4,Math.PI/2],[9.95,1.4,-Math.PI/2]]
 const kinds=['ph/fancy_picture_frame_01','ph/hanging_picture_frame_02','ph/hanging_picture_frame_01']
 const n=Math.min(slots.length,qs.length+1)
 const frameModels=Array.from({length:n},(_,i)=>template(kinds[i%kinds.length]).catch(()=>null))
 await Promise.all(frameModels)
 for(let i=0;i<n;i++){
  const [x,z,ry]=slots[i],empty=i===qs.length,f=new THREE.Group();f.position.set(x,0,z);f.rotation.y=ry;g.add(f)
  const fr=await put(f,kinds[i%kinds.length],0,0,{h:i===0?3.6:3.2})
  if(fr)fr.position.y=2.75-fr.userData.size.y/2
  f.updateMatrixWorld(true)
  let art=null
  fr?.traverse(m=>{if(!m.isMesh)return;const nm=(m.material.name||'').toLowerCase();if(nm.includes('glass'))m.visible=false;if(nm.includes('artwork')||nm.includes('canvas'))art=m})
  // the sentence goes on a sheet laid over the frame's own artwork, sized to it
  const inv=new THREE.Matrix4().copy(f.matrixWorld).invert()
  const ab=new THREE.Box3().setFromObject(art||fr||f).applyMatrix4(inv),as=ab.getSize(new THREE.Vector3()),ac=ab.getCenter(new THREE.Vector3())
  const sheet=new THREE.Mesh(new THREE.PlaneGeometry(as.x*.97,as.y*.97),new THREE.MeshBasicMaterial({map:quoteTexture(empty?'새 문장을 걸어 두세요':qs[i],empty?'문장 남기기':(i+1)+' / '+qs.length+' · 눌러서 기록 보기',book.c||'#c88',as.x/as.y),toneMapped:false}))
  sheet.material.color.setScalar(1.5);sheet.position.set(ac.x,ac.y,ab.max.z+.03);f.add(sheet)
  if(art)art.visible=false
  const fb=new THREE.Box3().setFromObject(fr||f).applyMatrix4(inv),fs=fb.getSize(new THREE.Vector3())
  const hit=new THREE.Mesh(new THREE.PlaneGeometry(fs.x,fs.y),new THREE.MeshBasicMaterial({visible:false}))
  hit.position.copy(fb.getCenter(new THREE.Vector3()));hit.position.z=fb.max.z+.3;hit.userData.frame=empty?-1:i;f.add(hit);frames.push(hit)
  if(!empty){const glow=new THREE.PointLight(light,.5,7,2);glow.position.set(0,3,1.8);f.add(glow)}
 }
 // the book's emblem, the same object that stands beside its house in the village
 const E=window.emblemOf?.(book)
 if(E&&!IN){const ped=new THREE.Group();ped.position.set(5.6,0,-3.8);g.add(ped)
  const stone=new THREE.Mesh(new THREE.CylinderGeometry(1.25,1.4,1.3,40),new THREE.MeshStandardMaterial({color:cover.clone().lerp(new THREE.Color(0xf4efe6),.55),roughness:.6}));stone.position.y=.65;stone.castShadow=stone.receiveShadow=true;ped.add(stone)
  const em=await put(ped,'ph/'+E.model,0,0,{h:1.6,y:1.3,ry:-.5});if(em){const sz=em.userData.size,wide=Math.max(sz.x,sz.z);if(wide>2.2)em.scale.multiplyScalar(2.2/wide)};if(em)window.lightEmblem?.(em)
  const spot=new THREE.PointLight(0xfff0d8,.9,8,2);spot.position.set(0,5,1.5);ped.add(spot)
  const tag=new THREE.Mesh(new THREE.PlaneGeometry(1.9,.62),new THREE.MeshBasicMaterial({map:noteTexture(E.label,E.desc),toneMapped:false}));tag.position.set(0,.7,1.42);ped.add(tag)}
 // quest board on its stand, angled toward the middle of the room
 const qb=new THREE.Group();qb.position.set(-7.4,0,-3.2);qb.rotation.y=.62;g.add(qb)
 const stand=await put(qb,'ph/standing_chalkboard_01',0,0,{h:5.2})
 const bs=stand?stand.userData.size:new THREE.Vector3(3,5.2,1),map=boardTexture(book)
 // the chalk sheet is laid on the front face of the model's own board: its four front-most corners
 const board={material:{map}}
 let bm=null;stand?.traverse(m=>{if(m.isMesh&&/board$/.test(m.material.name||''))bm=m})
 if(bm){qb.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(qb.matrixWorld).invert(),P=bm.geometry.attributes.position,pts=[]
  // the board is a thin box: its big faces lie across its thinnest axis; take the face that looks into the room
  bm.geometry.computeBoundingBox();const gs=bm.geometry.boundingBox.getSize(new THREE.Vector3()),ax=gs.x<gs.y?(gs.x<gs.z?'x':'z'):(gs.y<gs.z?'y':'z')
  const toQ=v=>v.clone().applyMatrix4(bm.matrixWorld).applyMatrix4(inv)
  // corners of the board's own bounding box, on each side of its thin axis
  const bb=bm.geometry.boundingBox,o=['x','y','z'].filter(k=>k!==ax),face=v=>[[0,0],[1,0],[0,1],[1,1]].map(([a,b])=>{const p=new THREE.Vector3();p[ax]=v;p[o[0]]=a?bb.max[o[0]]:bb.min[o[0]];p[o[1]]=b?bb.max[o[1]]:bb.min[o[1]];return toQ(p)})
  const A=face(bb.max[ax]),B=face(bb.min[ax]),zA=A.reduce((s,p)=>s+p.z,0)/4,zB=B.reduce((s,p)=>s+p.z,0)/4
  const front=(zA>zB?A:B).slice(0,4),top=front.slice().sort((a,b)=>b.y-a.y),[t1,t2]=top.slice(0,2).sort((a,b)=>a.x-b.x),[b1,b2]=top.slice(2).sort((a,b)=>a.x-b.x)
  const n=new THREE.Vector3().subVectors(t2,t1).cross(new THREE.Vector3().subVectors(b1,t1)).normalize();if(n.z<0)n.negate()
  const inset=(p,c)=>p.clone().lerp(c,.06).addScaledVector(n,.03),ctr=t1.clone().add(t2).add(b1).add(b2).multiplyScalar(.25)
  const ratio=t1.distanceTo(b1)/t1.distanceTo(t2);if(Math.abs(ratio-map.userData.ratio)>.02){map.userData.ratio=ratio;boardTexture(book,map)}
  const q=[inset(t1,ctr),inset(t2,ctr),inset(b1,ctr),inset(b2,ctr)],geo=new THREE.BufferGeometry()
  geo.setAttribute('position',new THREE.Float32BufferAttribute(q.flatMap(v=>[v.x,v.y,v.z]),3));geo.setAttribute('uv',new THREE.Float32BufferAttribute([0,1,1,1,0,0,1,0],2));geo.setIndex([0,2,1,1,2,3])
  qb.add(new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map,toneMapped:false,side:THREE.DoubleSide})))}
 const qhit=new THREE.Mesh(new THREE.BoxGeometry(bs.x,bs.y,1.6),new THREE.MeshBasicMaterial({visible:false}));qhit.position.y=bs.y/2;qhit.userData.frame=-3;qb.add(qhit);hits.push(qhit)
 window.refreshRoomBoard=b=>{if(roomState?.book===b)boardTexture(b,board.material.map)}
 frames.push(...hits)
 const lamp=new THREE.PointLight(light,1.2,26,1.6);lamp.position.set(0,6,1);g.add(lamp)
 const lamp2=new THREE.PointLight(light,.6,20,2);lamp2.position.set(-6,3,-3);g.add(lamp2)
 const env=await Promise.race([roomEnv(),new Promise(r=>setTimeout(()=>r(null),1200))])
 roomState={book,frames,group:g}
 const bg=new THREE.Color(IN?IN.bg:spec.bg)
 const stars=null
 W.arrive({indoor:true,noMountains:true,night:true,weather:0,
  height:()=>0,
  walk:(x,z)=>Math.abs(x)<9.2&&z>-6.2&&z<9.5,
  start:{x:0,z:opts.fromFrame!=null?1:7.5,rot:Math.PI,yaw:0,pitch:-.2},
  build:f=>{f.add(g);if(stars)f.add(stars);active=f;if(env)W.scene.environment=env},
  dispose:()=>{active=null;mood=null;W.cam=null;roomState=null;W.scene.environment=null;resetMood();dropPointer()}
 })
 W.cam=roomCamera
 mood={bg,fog:bg.clone(),fogDensity:.004,hemi:new THREE.Color(spec.light).lerp(new THREE.Color(0x8899aa),.4),ground:new THREE.Color(0x3a2c22),hemiI:.75,sun:new THREE.Color(spec.light),sunI:.55,fillI:.25,sunDir:new THREE.Vector3(.3,1,.6).normalize(),flare:'0',starDome:false,stars}
 setGrade(['rgba(255,190,120,.10)','rgba(0,0,0,0)','rgba(40,20,60,.12)',.5,'rgba(10,5,0,.55)'])
 addPointer()
 return {name:NAMES[key]}
}
let pointerOn=null
function addPointer(){
 dropPointer();const canvas=document.getElementById('world'),ray=new THREE.Raycaster();let down=null
 const pd=e=>{down=[e.clientX,e.clientY]}
 const pu=e=>{if(!down||!roomState)return;const moved=Math.hypot(e.clientX-down[0],e.clientY-down[1]);down=null;if(moved>6)return
  ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},W.camera);const hit=ray.intersectObjects(roomState.frames,false)[0]
  if(hit){e.stopImmediatePropagation();W.halt();window.onFrame?.(roomState.book,hit.object.userData.frame)}}
 const pm=e=>{if(!roomState)return;ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},W.camera);canvas.style.cursor=ray.intersectObjects(roomState.frames,false).length?'pointer':''}
 canvas.addEventListener('pointerdown',pd,true);canvas.addEventListener('pointerup',pu,true);canvas.addEventListener('pointermove',pm)
 pointerOn=()=>{canvas.removeEventListener('pointerdown',pd,true);canvas.removeEventListener('pointerup',pu,true);canvas.removeEventListener('pointermove',pm);canvas.style.cursor=''}
}
function dropPointer(){if(pointerOn)pointerOn();pointerOn=null}
window.nearFrame=function(){if(!roomState)return null;const p=W.player.position;let best=null,bd=4.2;roomState.frames.forEach(f=>{const w=f.getWorldPosition(new THREE.Vector3()),d=Math.hypot(w.x-p.x,w.z-p.z);if(d<bd){bd=d;best=f.userData.frame}});return best}

// ───────────────────────── 4. Sentence worlds
function starDome(r,color,n,size){
 const g=new THREE.BufferGeometry(),p=new Float32Array(n*3)
 for(let i=0;i<n;i++){const u=r()*2-1,a=r()*Math.PI*2,y=Math.abs(u)*.92+.08,s=Math.sqrt(1-y*y);p[i*3]=Math.cos(a)*s*600;p[i*3+1]=y*600;p[i*3+2]=Math.sin(a)*s*600}
 g.setAttribute('position',new THREE.BufferAttribute(p,3))
 const pts=new THREE.Points(g,new THREE.PointsMaterial({size:size*3.2,map:spriteTex('disc'),color,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,sizeAttenuation:true}));pts.frustumCulled=false;pts.renderOrder=-1
 pts.userData.anim=(dt,t)=>{pts.material.opacity=.75+.25*Math.sin(t*1.7)}
 return pts
}
// three.js webgl_lights_hemisphere sky gradient
function gradientSky(top,bottom,exponent){
 return new THREE.Mesh(new THREE.SphereGeometry(700,32,15),new THREE.ShaderMaterial({uniforms:{topColor:{value:top},bottomColor:{value:bottom},offset:{value:40},exponent:{value:exponent}},side:THREE.BackSide,depthWrite:false,fog:false,
  vertexShader:'varying vec3 vWorldPosition;void main(){vec4 worldPosition=modelMatrix*vec4(position,1.0);vWorldPosition=worldPosition.xyz-cameraPosition;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:'uniform vec3 topColor;uniform vec3 bottomColor;uniform float offset;uniform float exponent;varying vec3 vWorldPosition;void main(){float h=normalize(vWorldPosition+vec3(0.,offset,0.)).y;gl_FragColor=vec4(mix(bottomColor,topColor,max(pow(max(h,0.0),exponent),0.0)),1.0);}'}))
}
// three.js webgl_shaders_sky (Preetham). Output converted to the linear buffer the post pass expects.
let skyPatched=false
function preethamSky(o){
 if(!THREE.Sky)return null
 if(!skyPatched){THREE.Sky.SkyShader.uniforms.uExposure={value:1};THREE.Sky.SkyShader.uniforms.uTint={value:new THREE.Color(1,1,1)};THREE.Sky.SkyShader.fragmentShader=THREE.Sky.SkyShader.fragmentShader.replace('uniform vec3 up;','uniform vec3 up;uniform float uExposure;uniform vec3 uTint;').replace('gl_FragColor = vec4( retColor, 1.0 );','gl_FragColor = vec4( pow( retColor, vec3( 2.0 ) ) * uExposure * uTint, 1.0 );');skyPatched=true}
 const sky=new THREE.Sky();sky.scale.setScalar(760);sky.material.fog=false;sky.frustumCulled=false
 const u=sky.material.uniforms;u.turbidity.value=o.turbidity;u.rayleigh.value=o.rayleigh;u.mieCoefficient.value=o.mie;u.mieDirectionalG.value=.82;u.sunPosition.value.copy(o.sunDir);u.uExposure.value=o.exposure;u.uTint.value.copy(o.tint)
 return sky
}
// three.js webgl_shaders_ocean
let waterNormals=null
function ocean(level,size,o){
 if(!THREE.Water)return null
 waterNormals=waterNormals||tex.load('assets/examples/textures/waternormals.jpg',t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping})
 const res=W.weakGPU?256:512
 const water=new THREE.Water(new THREE.PlaneGeometry(size,size),{textureWidth:res,textureHeight:res,waterNormals,sunDirection:o.sunDir.clone(),sunColor:o.sunColor,waterColor:o.color,distortionScale:o.distortion,fog:true})
 water.rotation.x=-Math.PI/2;water.position.y=level;water.material.uniforms.size.value=o.ripple
 return water
}
const PAL={ // sky top, horizon, ground tint, light, grade
 joy:['#3d9bff','#ffe6a3','#8cc84f','#fff0c0'],sad:['#3e556e','#9eabb8','#5d7563','#c8d4e2'],longing:['#5c4f9a','#f2b2c4','#6d8c62','#ffd4e2'],love:['#e07aa5','#ffd2c4','#7fae5d','#ffc8d8'],
 fear:['#14211c','#4d5c4c','#2e3f2d','#a8c89c'],anger:['#5c140e','#ff6e35','#5d3b22','#ffad66'],calm:['#6fbcd2','#e6f3ea','#6caa6c','#f2fff4'],hope:['#ffa86c','#fff0c2','#8fc45d','#ffe6ae'],
 lonely:['#55667e','#c4c9cf','#6a7966','#dde3ea'],awe:['#22246e','#b088ff','#4d7c6c','#d6c6ff'],shame:['#36476a','#e8c69c','#677d55','#ffe0b6']
}
const GROUND={sea:['#cdb98a','#e6d6a8'],lake:['#4c7a38','#89a356'],forest:['#2a4f22','#5c7a36'],mountain:['#5f6152','#b2aa94'],meadow:['#6fa040','#c2cf6a'],desert:['#c99a5c','#f0d29a'],city:['#5e5c58','#8d8981'],cosmos:['#24223e','#6a5aa0'],sky:['#7fb7a0','#e8f2f0'],ruin:['#4d4a3e','#7d7660'],home:['#5f8c42','#a6b766'],garden:['#4f8a38','#d996b2']}
function blend(weights,table,idx){const c=new THREE.Color(0,0,0);let s=0;for(const [k,w] of Object.entries(weights)){if(k[0]==='_'||!table[k])continue;c.add(new THREE.Color(table[k][idx]).multiplyScalar(w));s+=w}return s?c.multiplyScalar(1/s):c}
function lift(w,amt){const o={};let s=0;for(const [k,v] of Object.entries(w)){if(k[0]==='_')continue;o[k]=Math.pow(v,amt);s+=o[k]}for(const k in o)o[k]/=s;return o}
const SCATTER={ // Quaternius kit: how strongly each place/feel calls for each model
 CommonTree_3:{forest:40,meadow:6,home:10,garden:8,lake:10,hope:6},CommonTree_4:{forest:40,lake:8,home:8,joy:5},CommonTree_5:{forest:34,meadow:5,calm:6,love:4},
 Pine_1:{mountain:34,winter:26,forest:14,lonely:6},Pine_3:{mountain:30,winter:22,forest:12},Pine_4:{mountain:26,winter:22,fear:6},
 TwistedTree_2:{fear:6,awe:4,ruin:4,forest:3},TwistedTree_4:{fear:5,awe:4,longing:3},TwistedTree_5:{fear:5,ruin:4,awe:3},DeadTree_2:{ruin:8,sad:5,winter:4,desert:3,fear:4},
 Flower_3_Group:{garden:110,meadow:70,spring:60,love:40,joy:28,hope:20},Flower_4_Group:{garden:110,meadow:60,spring:50,love:30,joy:30},Bush_Common_Flowers:{garden:40,home:16,spring:20,love:14},Bush_Common:{forest:30,home:14,lake:10,summer:12},
 Fern_1:{forest:60,lake:20,summer:14,fear:10},Plant_1_Big:{forest:20,lake:16,summer:16},Clover_1:{meadow:30,home:10,spring:14},Clover_2:{meadow:30,garden:12},
 Grass_Common_Tall:{meadow:80,lake:40,summer:24,wind:30},Grass_Wispy_Tall:{meadow:70,lake:30,autumn:30,wind:40,lonely:16},Grass_Wispy_Short:{meadow:60,home:20,mountain:20},
 Mushroom_Common:{forest:18,fear:10,awe:8,autumn:10},Mushroom_Laetiporus:{forest:10,autumn:8},Rock_Medium_1:{mountain:30,desert:24,sea:14,ruin:12},Rock_Medium_2:{mountain:30,desert:20,sea:12,cosmos:10},
 Petal_1:{garden:40,love:40,spring:30},Petal_5:{garden:30,love:30,spring:24,joy:10}
}
let worldVersion=0
window.buildWorld=function(R,seedText,heights){
 const text=seedText||''
 const version=++worldVersion,rand=seeded(seedText)
 const P=R.place,Tm=R.time,Wt=R.weather,S=R.season,F=lift(R.feel,1.6),pace=R.pace?.wild||0
 const w=k=>P[k]||0
 // time of day
 const night=(Tm.night>=Math.max(Tm.dawn,Tm.day,Tm.dusk)&&Tm.night>.3)||(P.cosmos||0)>.55,dusk=Tm.dusk,dawn=Tm.dawn
 const elev=night?-.2:(Tm.day*52+dusk*3+dawn*6)/(Tm.day+dusk+dawn||1)
 const azim=dawn>dusk?.35:-.25+rand()*.5
 const sunDir=new THREE.Vector3().setFromSphericalCoords(1,THREE.MathUtils.degToRad(90-Math.max(elev,2)),Math.PI+azim)
 const strong=(v,t=.3)=>Math.max(0,(v-t)/(1-t))
 const rain=strong(Wt.rain+Wt.storm*.6),snow=Math.max(strong(Wt.snow),strong(S.winter,.5)*.8),fog=strong(Wt.fog+Wt.cloud*.25,.25),storm=strong(Wt.storm,.4)
 const winter=S.winter,autumn=S.autumn,spring=S.spring
 // palette from feeling, coloured by time
 const top=blend(F,PAL,0),hor=blend(F,PAL,1),tint=blend(F,PAL,2),light=blend(F,PAL,3)
 if(dusk>.3){hor.lerp(new THREE.Color('#ff8a4c'),dusk*.55);light.lerp(new THREE.Color('#ffb070'),dusk*.5)}
 if(dawn>.3){hor.lerp(new THREE.Color('#ffc2a8'),dawn*.45);top.lerp(new THREE.Color('#8fa8e0'),dawn*.3)}
 if(night){top.multiplyScalar(.16);hor.multiplyScalar(.28);light.lerp(new THREE.Color('#9fb6ff'),.5)}
 const grey=new THREE.Color('#7f8a92');top.lerp(grey.clone().multiplyScalar(night?.2:.7),Math.min(.8,rain*.8+fog*.5));hor.lerp(grey.clone().multiplyScalar(night?.3:1),Math.min(.85,rain*.7+fog*.7))
 // land shape: continuous blend of landforms
 const cosmos=w('cosmos'),sky=w('sky'),island=Math.max(cosmos,sky*.8)
 const sea=w('sea'),lake=w('lake'),wet=Math.max(sea,lake*.9),desert=w('desert'),mountain=w('mountain'),city=w('city'),meadow=w('meadow'),forest=w('forest')
 const amp=1.2+mountain*30+forest*7+desert*5+w('ruin')*6+meadow*2.2+pace*4
 const waterLevel=wet>.16?-.4:-99
 const low=blend(P,GROUND,0).lerp(tint,.22),high=blend(P,GROUND,1).lerp(tint,.18)
 if(autumn>.3){low.lerp(new THREE.Color('#8a6a2a'),autumn*.4);high.lerp(new THREE.Color('#d8963c'),autumn*.45)}
 if(spring>.35)high.lerp(new THREE.Color('#b4d870'),spring*.25)
 const snowCol=new THREE.Color('#f2f7ff'),sand=new THREE.Color('#e4d2a2')
 const H=(x,z,i)=>{
  const r=Math.hypot(x,z),n=heights?heights[i]/90:W.noise(x*.03,z*.03)
  // rugged worlds stay walkable where you arrive: the relief eases to a gentle swell along the path from the spawn
  // point (0, 22) to the still-life (0, -14), and rises to full height from about 28 m away from it
  const seg=Math.hypot(x,z-THREE.MathUtils.clamp(z,-14,22)),near=THREE.MathUtils.smoothstep(seg,22,70)
  let h=n*THREE.MathUtils.lerp(Math.min(amp,5),amp,near)
  h+=desert*Math.sin(x*.07+Math.sin(z*.025)*2.4)*3.4
  h+=mountain*Math.max(0,r-42)*.42+Math.max(0,r-110)*.3
  h*=1-city*.75
  if(wet>.16){if(sea>=lake)h=THREE.MathUtils.lerp(h,(z+8)*.16+n*1.2,Math.min(1,sea*1.8));else h=Math.min(h,(Math.hypot(x/1.35,z+58)-34)*.35+n*1.5)}
  if(island>.3){const edge=Math.max(0,r-46);h=edge>0?h-Math.pow(edge,1.35)*1.6*island:h}
  return h
 }
 const paint=(x,z,h,out)=>{
  out.copy(low).lerp(high,THREE.MathUtils.clamp(h*.045+W.hash(x,z)*.3,0,1))
  if(wet>.16&&h<waterLevel+1.4)out.lerp(sand,.7)
  if(snow>.25)out.lerp(snowCol,Math.min(.92,snow*1.1)*THREE.MathUtils.clamp(.6+h*.05,0,1))
  if(city>.3&&Math.abs(x)<7)out.lerp(new THREE.Color('#4a4a4e'),city*.8)
  if(island>.3&&Math.hypot(x,z)>46)out.lerp(new THREE.Color(cosmos>sky?'#4b3d6a':'#e9eef2'),.7)
  out.offsetHSL(0,.06,(W.hash(z,x)-.5)*.05);out.multiplyScalar(.5)
 }
 const walk=(x,z)=>{const r=Math.hypot(x,z);if(Math.abs(x)>104||z<-140||z>86)return false;if(island>.3&&r>47)return false;if(waterLevel>-90&&W.surfaceY(x,z)<waterLevel+.15)return false;return true}
 const place=(rng,clear)=>{for(let k=0;k<16;k++){const x=(rng()-.5)*190,z=30-rng()*170;if(Math.hypot(x,z-22)<clear)continue;if(!walk(x,z))continue;return[x,z]}return null}
 const g=new THREE.Group(),jobs=[]
 // sky
 let skyMesh=null,stars=null,preetham=false
 if(night||island>.5&&cosmos>sky){skyMesh=gradientSky(top.clone(),hor.clone(),.55+F.lonely*.6);stars=starDome(rand,blend(F,PAL,3).lerp(new THREE.Color(1,1,1),.6),W.weakGPU?700:1500,1+cosmos+F.awe)}
else{preetham=true;skyMesh=preethamSky({turbidity:2+fog*10+rain*8+desert*6,rayleigh:.6+F.awe*2.6+F.longing*1.8+dusk*1.2+F.calm,mie:.004+fog*.02+desert*.01,sunDir,exposure:.55+F.joy*.25+F.hope*.2-F.sad*.15,tint:new THREE.Color(1,1,1).lerp(hor,.28)})}
 if(skyMesh)g.add(skyMesh);if(stars)g.add(stars)
 // water: three.js ocean for the sea, the depth shader for lakes
 let water=null
 if(waterLevel>-90){
  if(sea>=lake&&THREE.Water)water=ocean(waterLevel,900,{sunDir,sunColor:light.clone(),color:new THREE.Color('#0d3a4a').lerp(top,.25).multiplyScalar(night?.4:1),distortion:2+pace*5+storm*6,ripple:1+pace})
  else{water=new THREE.Mesh(new THREE.PlaneGeometry(420,420),W.waterMat);water.geometry.setAttribute('aDepth',new THREE.Float32BufferAttribute(new Array(water.geometry.attributes.position.count).fill(2.4),1));water.rotation.x=-Math.PI/2;water.position.y=waterLevel}
  if(water)g.add(water)
 }
 // galaxy / cosmos
 if(cosmos>.25)galaxy(g,{count:W.weakGPU?2500:6000,radius:220,inner:'#ffe8c8',outer:blend(F,PAL,1).getStyle(),size:2.2,rand,at:new THREE.Vector3(-60,140,-320),tilt:1.1})
 // weather sprites
 if(snow>.2)drift(g,{count:(W.weakGPU?500:1200)*Math.min(1,snow*1.4),w:120,d:120,h:45,y0:-2,sprite:'snowflake'+(1+Math.floor(rand()*3)),size:.9,color:'#ffffff',add:true,vy:-2.2-pace*3,sway:1.2,wind:pace*4,opacity:.95,rand})
 if(night&&(F.love+F.hope+F.calm+F.awe+F.longing+forest+lake)>.35)drift(g,{count:W.weakGPU?120:260,w:90,d:90,h:9,y0:0,sprite:'spark1',size:1.1,color:light.clone().lerp(new THREE.Color('#ffe9a0'),.6).getStyle(),add:true,vy:0,bob:.9,sway:.8,twinkle:true,rand})
 if(spring+F.love+w('garden')>.55&&!night)drift(g,{count:W.weakGPU?160:380,w:90,d:90,h:24,y0:0,sprite:'disc',size:.45,color:'#ffc4d8',vy:-.9,sway:1.6,wind:1.4+pace*3,opacity:.9,rand})
 if(autumn>.35)drift(g,{count:W.weakGPU?160:320,w:90,d:90,h:24,y0:0,sprite:'disc',size:.55,color:'#d8762c',vy:-1.4,sway:2,wind:2+pace*4,opacity:.95,rand})
 if(F.anger>.18)drift(g,{count:W.weakGPU?200:500,w:80,d:80,h:30,y0:0,sprite:'spark1',size:.8,color:'#ff7a2a',add:true,vy:3.2,sway:1.4,twinkle:true,rand})
 if(desert>.3)drift(g,{count:W.weakGPU?200:500,w:120,d:120,h:8,y0:0,sprite:'disc',size:.25,color:'#e8c890',vy:0,sway:.4,wind:6+pace*8,opacity:.55,rand})
 if(cosmos+F.awe>.5)drift(g,{count:W.weakGPU?200:500,w:110,d:110,h:40,y0:2,sprite:'spark1',size:.7,color:'#cfd8ff',add:true,vy:.15,bob:.3,sway:.15,twinkle:true,rand})
 // KayKit landmarks and props by place
 const kit=[],fires=[]
 const props=()=>{
 const add=(name,count,o,clear=14)=>{for(let i=0;i<count;i++){const p=place(rand,clear);if(p)kit.push([name,p[0],p[1],typeof o==='function'?o(i):o])}}
 if(city>.32){const n=Math.round(4+city*12),layout=/골목|뒷길/.test(text)?'alley':/광장|분수/.test(text)?'plaza':/빌딩|고층|마천루/.test(text)?'skyline':/거리|대로|도로/.test(text)?'avenue':['alley','avenue','plaza','skyline'][Math.floor(rand()*4)],broken=w('ruin')+F.anger+F.fear*.5
  for(let i=0;i<n;i++){let x,z,ry,wd=11+rand()*3,sy=1+city*rand()*1.2
   if(layout==='plaza'){const a=Math.PI*.15+i/n*Math.PI*1.7;x=Math.sin(a)*34;z=-18+Math.cos(a)*30;ry=Math.atan2(-x,-(z+18))}
   else if(layout==='skyline'){x=(i%2?1:-1)*(16+Math.floor(i/6)*14+rand()*6);z=-30-Math.floor((i%6)/2)*18;ry=x>0?-Math.PI/2:Math.PI/2;sy=1.8+rand()*2.2}
   else{const s=i%2?1:-1,gap=layout==='alley'?9.5:17;x=s*(gap+rand()*2);z=12-Math.floor(i/2)*(layout==='alley'?12:18);ry=s>0?-Math.PI/2:Math.PI/2}
   const ruined=broken>.35&&rand()<broken*.6
   kit.push([ruined?'medieval/building_destroyed':'city/building_'+'ABCDEFGH'[Math.floor(rand()*8)],x,z,{w:ruined?wd*1.1:wd,ry,sy:ruined?1:sy,glow:night&&!ruined?0x4a3418:null,gi:.5}])
   if(ruined&&F.anger>.15)fires.push([x,z])}
  if(layout==='plaza')kit.push(['medieval/building_well_blue',0,-18,{w:6}],['city/bench',-6,-10,{w:3,ry:.6}],['city/bench',6,-10,{w:3,ry:-.6}])
  if(layout!=='plaza')for(let i=0;i<n/2;i++){kit.push(['city/streetlight',(i%2?1:-1)*(layout==='alley'?5:9),10-i*14,{h:6,ry:i%2?Math.PI:0,glow:night?0xffd08a:null,gi:.6}])}add('city/car_'+['taxi','sedan','hatchback'][Math.floor(rand()*3)],Math.round(city*4),()=>({w:4.6,ry:rand()*6}),10)}
 if(cosmos>.35){add('space/rock_A',Math.round(4+cosmos*10),()=>({w:2+rand()*7,y:8+rand()*30,anim:{spin:.1+rand()*.3,bob:.3+rand()*.4,amp:1.5,phase:rand()*6}}),8);add('space/rocks_A',Math.round(cosmos*8),()=>({w:3+rand()*3}))}
 if(sky>.35||Wt.cloud>.45){add('medieval/cloud_'+(rand()>.5?'big':'small'),Math.round(6+sky*14+Wt.cloud*10),()=>({w:10+rand()*14,y:island>.3?-8-rand()*20:26+rand()*30,anim:{bob:.15+rand()*.2,amp:1.2,phase:rand()*6}}),4)}
 if(w('ruin')>.32){add('halloween/gravestone',Math.round(4+w('ruin')*14),()=>({h:1.6+rand(),ry:rand()-.5}),10);add('halloween/arch',2,{w:6,ry:rand()*3},14);add('medieval/building_destroyed',2,()=>({w:9,ry:rand()*6}),20);add('halloween/tree_dead_large',Math.round(3+w('ruin')*6),()=>({h:8+rand()*4,ry:rand()*6}),10)}
 if(w('home')>.32){add('medieval/building_home_'+(rand()>.5?'A':'B')+'_'+['red','blue','green','yellow'][Math.floor(rand()*4)],Math.round(2+w('home')*6),()=>({w:9,ry:rand()*6,glow:night?0x553311:null,gi:.4}),18);add('medieval/building_well_blue',1,{w:4},12);add('medieval/fence_wood_straight',6,()=>({w:4,ry:rand()*3}),8)}
 if(w('garden')>.32){kit.push(['halloween/arch',0,-6,{w:6}],['halloween/bench_decorated',5,-12,{w:2.6,ry:-.6}],['medieval/building_well_green',-9,-16,{w:4}])}
 if(desert>.32){add('furniture/cactus_medium_'+(rand()>.5?'A':'B'),Math.round(5+desert*16),()=>{const h=3+rand()*4;return{h,y:-h*.3}},8);add('medieval/tent',Math.round(desert*3),()=>({w:6,ry:rand()*6}),14)}
 if(mountain>.32)add('medieval/mountain_'+'ABC'[Math.floor(rand()*3)]+(winter>.3?'':'_grass'),Math.round(3+mountain*5),()=>({w:40+rand()*40,y:-2}),48)
 if(meadow>.45&&!night)add('medieval/building_windmill_'+['red','blue','green','yellow'][Math.floor(rand()*4)],1,{w:12,ry:rand()*6},30)
 if(F.fear>.35||F.lonely>.4)add('halloween/post_lantern',Math.round(2+F.fear*6+F.lonely*3),()=>({h:4.2,ry:rand()*6,glow:0xffb54a,gi:.8}),6)
 if(F.love>.4||F.longing>.45)add('halloween/lantern_standing',Math.round(3+F.love*6),()=>({h:1.6,glow:0xffc6d0,gi:.8}),5)
 if(F.lonely>.25)kit.push(['halloween/bench',0,-14,{w:2.6}])
 if(false)add('medieval/flag_'+['red','blue','green','yellow'][Math.floor(rand()*4)],3,()=>({h:6}),10)
 if(lake>.2)for(let i=0;i<Math.round(6+lake*10);i++){const x=(rand()-.5)*60,z=-58+(rand()-.5)*34;if(W.surfaceY(x,z)<waterLevel-.2)kit.push(['medieval/waterlily_'+(rand()>.5?'A':'B'),x,z,{w:1.6,y:waterLevel+.05-W.surfaceY(x,z)}])}
 const NOUNS=[[/우물|\bwell\b/i,'medieval/building_well_'+['blue','green','red','yellow'][Math.floor(rand()*4)],{w:6}],[/장미|꽃 한 송이|rose/i,'q/Flower_3_Group',{w:4}],[/의자|벤치|bench/i,'halloween/bench_decorated',{w:3}],[/등불|등잔|가로등|램프|lantern|lamp/i,'halloween/post_lantern',{h:5,glow:0xffb54a,gi:.9}],[/무덤|묘비|grave/i,'halloween/grave_A',{h:2.4}],[/성[을이에은]|궁전|castle|palace/i,'medieval/building_castle_'+['blue','red'][Math.floor(rand()*2)],{w:22}],[/풍차|windmill/i,'medieval/building_windmill_yellow',{w:14}],[/텐트|캠핑|tent/i,'medieval/tent',{w:7}],[/자동차|택시|\bcar\b|taxi/i,'city/car_taxi',{w:5}],[/로켓|우주선|rocket|spaceship/i,'space/lander_B',{w:7}],[/탑|타워|tower/i,'medieval/building_tower_B_blue',{w:9}],[/다리를|다리 위|bridge/i,'medieval/building_bridge_A',{w:10}],[/교회|성당|church/i,'medieval/building_church_red',{w:14}],[/집[이을에으]|house|home/i,'medieval/building_home_B_red',{w:11}],[/관|coffin/i,'halloween/coffin_decorated',{w:3}],[/촛불|candle/i,'halloween/candle_triple',{h:1.2,glow:0xffc070}],[/호박|pumpkin/i,'halloween/pumpkin_orange_jackolantern',{w:2,glow:0xff7a1a,gi:.5}],[/책|book/i,'furniture/book_set',{w:2.2}]]
 let focal=0;for(const [re,name,o] of NOUNS){if(!re.test(text)||focal>2)continue;const x=(focal%2?1:-1)*(7+focal*3)+(rand()-.5)*2,z=2-focal*7;if(walk(x,z)){kit.push([name,x,z,{...o,ry:(rand()-.5)*.8}]);focal++}}
 // a giant still-life of whatever the sentence names (a key, a clock, tea, a lamp…) at the centre of the world
 // the objects the sentence names stand together as a still-life in front of you; nothing else is invented
 // a sentence with its own hand-modelled scene (landmarks.js) shows that instead of the generic still-life
 const scene=window.sentenceScene?.(text,{Y:(x,z)=>W.surfaceY(x,z)||0,night,wl:waterLevel});if(scene)g.add(scene)
 // keep the generic city/kit pieces off the ground a scene claims for itself
 const F0=scene?.userData.foot,avoid=F0?(x,z,pad)=>{const s=scene.scale.x,lx=(x-scene.position.x)/s,lz=(z-scene.position.z)/s,p=pad/s;return lx>F0[0]-p&&lx<F0[1]+p&&lz>F0[2]-p&&lz<F0[3]+p}:null
 if(avoid)for(let i=kit.length-1;i>=0;i--){const [n,x,z,o]=kit[i];const half=(o.w||8)*.5;if(!avoid(x,z,/building/.test(n)?half:1.5))continue
  if(/building/.test(n)){const edge=scene.position.x+(x<0?F0[0]:F0[1])*scene.scale.x;kit[i]=[n,edge+(x<0?-1:1)*(half+1),z,o]}else kit.splice(i,1)}
 const things=scene?[]:(R.things||[])
 const surface=things.find(t=>/table|Shelf/.test(t.model)),rest=things.filter(t=>t!==surface)
 if(surface){ // a table holds the other things, like a still-life
  const tz=-6,ty=W.surfaceY(0,tz)||0,hold=new THREE.Group();hold.position.set(0,ty,tz);hold.rotation.y=(rand()-.5)*.5;g.add(hold)
  jobs.push(put(hold,'ph/'+surface.model,0,0,{s:6.5}).then(tb=>{const top=tb?tb.userData.size.y:2.3
   return Promise.all(rest.map((t,k)=>put(hold,'ph/'+t.model,rest.length>1?(k?2.4:-2.4):0,0,{h:2.8,y:top,ry:(rand()-.5)*1.2})))}))
 }else rest.forEach((t,k)=>{const x=[0,-8,8][k],z=[-12,-7,-7][k];kit.push(['ph/'+t.model,x,z,{h:[8,5,5][k],ry:(rand()-.5)*.9}])})
 const E=surface||things[0]
 if(E){const x=0,z=-12;const spot=new THREE.PointLight(light.clone().lerp(new THREE.Color(1,1,1),.5),night?2.2:1.2,30,1.6);spot.position.set(0,W.surfaceY(x,z)+12,z+6);g.add(spot)
  drift(g,{count:60,w:14,d:14,h:12,y0:W.surfaceY(x,z),x,z,sprite:'spark1',size:.8,color:'#fff1c2',add:true,vy:.3,bob:.4,sway:.3,twinkle:true,rand})}
 fires.forEach(([x,z])=>{const l=new THREE.PointLight(0xff6a2a,2.2,34,1.6);l.position.set(x,W.surfaceY(x,z)+4,z);l.userData.anim=(dt,t)=>{l.intensity=1.6+Math.sin(t*9+x)*.5+Math.sin(t*23+z)*.3};g.add(l);drift(g,{count:120,w:10,d:10,h:16,y0:W.surfaceY(x,z),x,z,sprite:'spark1',size:1.1,color:'#ff8a3a',add:true,vy:3.5,sway:1.2,twinkle:true,rand})})
 kit.forEach(([n,x,z,o])=>{jobs.push(put(g,n,x,z,{...o,y:(o.y||0)+(W.surfaceY(x,z)||0)}))})
 // the hand-modelled set of the landform(s) the sentence reads as, from the concept art (landmarks.js)
 if(window.worldSet)Object.entries(P).filter(([k,v])=>k[0]!=='_'&&v>.3).sort((a,b)=>b[1]-a[1]).slice(0,2).forEach(([k])=>{const s=window.worldSet(k,{Y:(x,z)=>W.surfaceY(x,z)||0,walk,night,wl:waterLevel,snow:snow>.25,seed:text,avoid});if(s)g.add(s)})
 }
 // Quaternius vegetation
 const weights={...P,...S,...F,wind:Wt.wind}
 const plant=src=>{
  if(version!==worldVersion)return
  const spec=SCATTER[src.name];if(!spec)return
  let want=0;for(const [k,v] of Object.entries(spec))want+=v*(weights[k]||0)
  if(snow>.4&&/Flower|Petal|Clover/.test(src.name))want*=.15
  if(desert>.4&&/Fern|Clover|Flower|Mushroom|CommonTree/.test(src.name))want*=.2
  if(island>.3)want*=.55
  want=Math.round(want*(W.weakGPU?.55:1));if(want<1)return
  const im=new THREE.InstancedMesh(src.geometry,src.material,want);im.name='dream:'+src.name;im.frustumCulled=false;im.castShadow=/Tree|Pine/.test(src.name);im.receiveShadow=true
  const d=new THREE.Object3D(),rng=seeded(seedText+src.name),tree=/Tree|Pine/.test(src.name),flower=/Flower|Petal|Clover/.test(src.name);let used=0
  const tintC=new THREE.Color()
  for(let i=0;i<want;i++){let x,z,ok=false
   for(let k=0;k<10&&!ok;k++){x=(rng()-.5)*(tree?200:120);z=(tree?40:30)-rng()*(tree?180:120);ok=walk(x,z)&&Math.hypot(x,z-22)>(tree?9:3.5)&&!(city>.3&&Math.abs(x)<10)}
   if(!ok)continue
   d.position.set(x,W.surfaceY(x,z)-(tree?.15:0),z);d.rotation.set(0,rng()*6.28,0);d.scale.setScalar((tree?.9+rng()*.7:flower?.9+rng()*.6:.8+rng()*.6)*(mountain>.4&&tree?1.2:1));d.updateMatrix();im.setMatrixAt(used,d.matrix)
   if(src.instanceColor||tree||flower){tintC.setHSL(0,0,1);if(autumn>.3&&tree&&!/Pine/.test(src.name))tintC.setRGB(1,.62+rng()*.2,.35);if(snow>.4&&tree)tintC.setRGB(.9,.95,1);if(F.fear>.3)tintC.multiplyScalar(.7);im.setColorAt(used,tintC)}
   used++}
  im.count=used;if(im.instanceColor)im.instanceColor.needsUpdate=true;if(used)g.add(im)
 }
 // lighting mood
 const fogBase=night?.011:.0045
 const m={
  bg:night?top.clone():hor.clone(),fog:hor.clone().lerp(top,.15),fogDensity:fogBase+fog*.02+rain*.006+snow*.004+desert*.004+(island>.3?-.002:0),
  hemi:light.clone().lerp(top,.35).lerp(new THREE.Color('#a9c4b8'),.35).multiplyScalar(night?.6:1),ground:tint.clone().multiplyScalar(.45),hemiI:night?.55:.66+F.joy*.15-rain*.2,
  sun:light.clone().lerp(new THREE.Color(night?'#9fb6ff':'#ffc979'),.45),sunI:night?.35:Math.max(.25,(1.3-rain*.7-fog*.5)*(elev<8?.8:1)),fillI:night?.7:.38,sunDir,
  starDome:false,disc:!night&&rain<.4&&fog<.5&&!preetham,discColor:light.clone(),moon:night&&rain<.6,moonDir:new THREE.Vector3(-.35,.42,-1).normalize(),moonSize:1.6+F.longing*2.5+F.lonely*1.5+F.awe*2,
  sky:skyMesh,stars,water:water&&water.material.uniforms.time?water:null,flare:night?'0':String(Math.max(0,.9-rain-fog)*(.4+F.hope+F.joy)),shafts:!night&&(F.hope+F.awe)>.25,
  flash:storm>.25?(t=>{const k=Math.sin(t*1.7)*Math.sin(t*3.1+1)*Math.sin(t*.37);return k>.82?6:0}):null
 }
 const grade=[top.clone().lerp(hor,.4).getStyle().replace('rgb','rgba').replace(')',',.22)'),'rgba(0,0,0,0)',tint.getStyle().replace('rgb','rgba').replace(')',',.14)'),.55+F.awe*.2,night?'rgba(0,4,16,.62)':F.fear>.25?'rgba(0,10,5,.66)':'rgba(10,8,4,.42)']
 // Name the world from what was read
 return {
  v:{noMountains:island>.3||city>.5,night,frozen:true,snowCover:Math.min(.7,snow*.8),wet:Math.min(1,rain*1.2+wet*.2),dry:THREE.MathUtils.clamp(.45+desert*.5+S.summer*.2+autumn*.3-rain*.4-spring*.2,0,1),weather:Math.min(.97,rain*1.05+storm*.3),height:H,paint,walk,
   start:{x:0,z:22,rot:Math.PI,yaw:.05,pitch:night?-.06:-.1,zoom:1},
   build:f=>{props();f.add(g);active=f;mood=m;setGrade(grade);Promise.all(jobs).catch(()=>{})},
   plant,dispose:()=>{active=null;mood=null;resetMood();g.traverse(o=>{if(o.isInstancedMesh)o.dispose?.()});if(water&&water.material.uniforms.mirrorSampler)water.material.dispose()}},
  palette:{top:top.getStyle(),hor:hor.getStyle()}
 }
}
window.enterWorld=function(R,seedText,heights){const w=window.buildWorld(R,seedText,heights);W.cam=null;W.arrive(w.v);return w}
})()
