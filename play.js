// 책마을 · 놀이 계층: 독서 진도 레벨과 업그레이드 연출, 장르 구역, 아바타, 글자 조각 찾기, 문장 카드
// Models: KayKit (CC0) incl. Adventurers character pack, Quaternius (CC0). Sprites: three.js r128 examples (MIT).
(function(){
'use strict'
const W=window.__wild,D=window.__dream,THREE=window.THREE
if(!W||!D||!THREE)return
const {put,drift,seeded,ring,spriteTex}=D
const FONT=()=>getComputedStyle(document.body).fontFamily||'sans-serif'
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))

// ───────────────────────── style for overlays
const css=document.createElement('style');css.textContent=`
#levelup{position:fixed;left:50%;top:13%;transform:translateX(-50%);z-index:6;pointer-events:none;text-align:center;color:#fff;text-shadow:0 3px 18px #3a1d0099}
#levelup b{display:block;font-size:76px;letter-spacing:-3px;line-height:1;background:linear-gradient(#fff6c8,#ffb445);-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 4px 0 #7a3d0a)}
#levelup strong{display:block;font-size:26px;margin-top:6px}#levelup span{display:block;font-size:16px;margin-top:6px;opacity:.95}
#levelup i{display:block;width:260px;height:9px;border-radius:9px;background:#ffffff40;margin:14px auto 0;overflow:hidden}#levelup i em{display:block;height:100%;background:linear-gradient(90deg,#ffe07a,#ff9a3c);border-radius:9px;transition:width 1.6s cubic-bezier(.2,.9,.2,1)}
#levelup.show{animation:lvIn .7s cubic-bezier(.2,1.6,.4,1) both}#levelup.hide{animation:lvOut .5s ease both}
@keyframes lvIn{from{opacity:0;transform:translate(-50%,30px) scale(.6)}}@keyframes lvOut{to{opacity:0;transform:translate(-50%,-20px) scale(.9)}}
#hunt{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:5px;font-size:12.5px;font-weight:700;color:#8a5a22}
#hunt[hidden]{display:none}#huntArrow{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;background:#ffcf6b;color:#5a3300;font-size:15px;transition:transform .15s linear}
#hunt .pips{display:flex;gap:3px}#hunt .pips i{width:9px;height:9px;border-radius:50%;background:#e8dcc0}#hunt .pips i.on{background:#ffb02e;box-shadow:0 0 6px #ffb02e}
#storyText .gap{display:inline-block;min-width:2.2em;border-bottom:2px dashed #d6b07a;color:transparent;margin:0 2px;line-height:1.1}
#storyText .got{color:#a35b12;animation:got .6s ease}@keyframes got{from{color:#ffb02e;text-shadow:0 0 12px #ffcf6b}}
#marks{display:flex;align-items:center;gap:10px;padding:9px 14px;border-radius:30px;background:#fffbef;box-shadow:0 2px 9px #4c392829;font-size:13.5px;font-weight:700;color:#6a4a2c;margin-right:auto}
#marks span{display:flex;align-items:center;gap:4px}#marks svg{width:16px;height:16px}
#filters{display:flex;flex-wrap:wrap;gap:6px}#filters button{width:auto;flex:none;padding:6px 12px;font-size:13px;margin:0;min-height:0;border-radius:14px}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px;margin-top:12px}
.card{position:relative;border:0;padding:0;border-radius:16px;overflow:hidden;background:#2a211b;color:#fff;text-align:left;aspect-ratio:3/4;display:flex;flex-direction:column;justify-content:flex-end;box-shadow:0 4px 14px #3b2a1d33}
.card img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.card::after{content:'';position:absolute;inset:0;background:linear-gradient(transparent 35%,#1d1410e6)}
.card div{position:relative;z-index:1;padding:12px}.card q{display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden;font-size:14px;line-height:1.45;font-weight:600}.card small{display:block;margin-top:6px;font-size:11px;opacity:.8}
.card .star{position:absolute;top:8px;right:8px;z-index:1;background:#ffcf6b;color:#5a3300;border-radius:12px;padding:2px 8px;font-size:11px;font-weight:800}
.card.blank{background:linear-gradient(160deg,var(--c,#7a6),#2a211b)}
.avatars{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px;margin-top:10px}.avatars button{padding:14px 10px;border-radius:16px;display:flex;flex-direction:column;gap:4px;align-items:center}.avatars button.on{outline:3px solid #3c8a64}
.avatars b{font-size:15px}.avatars small{font-size:12px;color:#7a6656}
#cardView img{width:100%;border-radius:14px;display:block}#cardView textarea{margin-top:10px}
.pagebig{margin:4px 0 2px;font-size:15px;color:#7a6656}.pagebig b{font-size:34px;letter-spacing:-1px;color:#3a2a1c;margin-right:2px}
.lvbar{height:10px;border-radius:10px;background:#efe6cf;overflow:hidden;margin:8px 0 2px}.lvbar i{display:block;height:100%;background:linear-gradient(90deg,#7cc48f,#3c8a64)}
.lvlist{display:grid;gap:4px;margin:10px 0;font-size:13.5px}.lvlist div{display:flex;gap:8px;align-items:center;color:#9b8a78}.lvlist div.on{color:#3a2a1c;font-weight:600}.lvlist div.next{color:#c26a12;font-weight:700}
`;document.head.append(css)

// ───────────────────────── sound (WebAudio, generated)
let ac=null
function audio(){if(window.__snd){if(window.__snd.mode()==='off')return null;return window.__snd.ctx()}try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();return ac}catch{return null}}
function tone(f,t0,dur,type='triangle',vol=.12){const a=audio();if(!a)return;const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,a.currentTime+t0);g.gain.linearRampToValueAtTime(vol,a.currentTime+t0+.015);g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+t0+dur);o.connect(g).connect(window.__snd?.bus()||a.destination);o.start(a.currentTime+t0);o.stop(a.currentTime+t0+dur+.05)}
const PENTA=[523.25,587.33,659.25,783.99,880,1046.5,1174.66,1318.5]
const sfx={
 pick(i){tone(PENTA[i%PENTA.length],0,.5,'sine',.14);tone(PENTA[i%PENTA.length]*2,.04,.35,'triangle',.04)},
 done(){[0,2,4,5,7].forEach((n,i)=>tone(PENTA[n],i*.09,.7,'triangle',.11))},
 level(){[[523.25,0],[659.25,.12],[783.99,.24],[1046.5,.38],[1318.5,.52]].forEach(([f,t])=>{tone(f,t,.9,'square',.035);tone(f,t,1.1,'sine',.1)})},
 boom(){const a=audio();if(!a)return;const n=a.sampleRate*.5,b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);const s=a.createBufferSource(),g=a.createGain();g.gain.value=.12;s.buffer=b;s.connect(g).connect(window.__snd?.bus()||a.destination);s.start()}
}

// ───────────────────────── reading levels
const LEVELS=[
 {at:0,name:'터 다지기',gain:'공사가 시작됐어요 · 비계와 목재'},
 {at:1,name:'첫 벽돌',gain:'건물이 올라섰어요'},
 {at:25,name:'정원과 등불',gain:'돌길 · 울타리 · 등불이 생겼어요'},
 {at:50,name:'깃발과 별채',gain:'깃발 · 꽃밭 · 별채가 생겼어요'},
 {at:75,name:'빛나는 서재 탑',gain:'서재 탑이 솟고 반딧불이 모였어요'},
 {at:100,name:'완독의 왕관',gain:'황금 책 왕관과 금빛 반짝임이 생겼어요'}]
const level=p=>{p=+p||0;let l=0;LEVELS.forEach((v,i)=>{if(p>=v.at)l=i});return l}
window.bookLevel=level

// ───────────────────────── text boards (canvas textures on plain planes)
function board(lines,o={}){
 const cv=document.createElement('canvas');cv.width=o.w||768;cv.height=o.h||384
 const x=cv.getContext('2d'),R=40
 x.fillStyle=o.bg||'#fffbef';x.beginPath();x.roundRect?x.roundRect(8,8,cv.width-16,cv.height-16,R):x.rect(8,8,cv.width-16,cv.height-16);x.fill()
 x.lineWidth=12;x.strokeStyle=o.edge||'#7a4f2c';x.stroke()
 let y=o.top||70
 for(const l of lines){x.font=`${l.weight||700} ${l.size}px ${FONT()}`;x.fillStyle=l.color||'#3a2a1c';x.textAlign='center';x.textBaseline='middle'
  let s=l.text;while(x.measureText(s).width>cv.width-80&&s.length>2)s=s.slice(0,-2)+'…'
  x.fillText(s,cv.width/2,y+l.size/2);y+=l.size*1.35}
 const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;t.anisotropy=8
 const m=new THREE.Mesh(new THREE.PlaneGeometry(o.size||4,(o.size||4)*cv.height/cv.width),new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide,toneMapped:false,fog:true,transparent:true}))
 m.material.color.setScalar(o.bright||1.5)
 return m
}
// soft round glow for sprites
let glowTex=null
function glow(){if(glowTex)return glowTex;const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.55)');g.addColorStop(.6,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);glowTex=new THREE.CanvasTexture(cv);return glowTex}
// light pillar: fades upward and toward its silhouette edges
function beamMat(color,opacity){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{uColor:{value:new THREE.Color(color)},uOpacity:{value:opacity}},
 vertexShader:'varying vec2 vUv;varying float vEdge;void main(){vUv=uv;vec3 n=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.0);vEdge=abs(dot(n,normalize(-mv.xyz)));gl_Position=projectionMatrix*mv;}',
 fragmentShader:'uniform vec3 uColor;uniform float uOpacity;varying vec2 vUv;varying float vEdge;void main(){float a=smoothstep(0.0,0.12,vUv.y)*pow(1.0-vUv.y,1.6)*smoothstep(0.0,0.7,vEdge)*uOpacity;gl_FragColor=vec4(uColor*a,a);}'})}
function lighten(hex,k){return '#'+new THREE.Color(hex).lerp(new THREE.Color('#ffffff'),k).getHexString()}

// Book emblems: one giant real object (Poly Haven, CC0) that says what the book is about.
// id, model, label, description the AI compares with the book, explicit words that settle it
const BOOK_EMBLEMS=[
 ['suitcase','vintage_suitcase','여행 가방','여행, 떠남, 낯선 곳, 길 위, 이동, 여정, 휴가',/여행|떠나|여정|이방인|낯선 곳|travel|journey|trip/i],
 ['compass','seadogs_compass','나침반','모험, 탐험, 항해, 방향, 길 찾기, 선택, 미지의 세계',/모험|탐험|항해|나침|adventure|explor|voyage/i],
 ['magnifier','magnifying_glass_01','돋보기','추리, 탐정, 수수께끼, 범죄, 단서, 사건, 미스터리, 수사',/추리|탐정|미스터리|살인|범인|수사|단서|detective|mystery|murder|crime/i],
 ['chemistry','chemistry_set','실험 도구','과학, 실험, 화학, 생물학, 유전자, 진화, 연구, 분자',/유전자|진화|생물학|화학|실험|분자|DNA|gene|evolution|biolog|chemi/i],
 ['pocketwatch','vintage_pocket_watch','회중시계','시간, 기억, 과거, 회상, 순간, 세월, 잃어버린 날들',/시간|세월|회상|추억|time|memory|memoir/i],
 ['grandclock','vintage_grandfather_clock_01','괘종시계','역사, 세대, 가문, 오래된 집, 시대, 왕조, 연대기',/역사|세대|가문|왕조|연대기|history|dynasty|century/i],
 ['cake','strawberry_chocolate_cake','케이크','요리, 음식, 맛, 부엌, 디저트, 식탁, 빵, 레시피',/요리|음식|맛집|식탁|레시피|빵|디저트|food|cook|recipe|kitchen/i],
 ['bust','marble_bust_01','대리석 흉상','철학, 사유, 고전, 지혜, 인간, 자아, 내면, 성장, 깨달음',/철학|사유|자아|내면|깨달|고전|지혜|philosoph|wisdom|self/i],
 ['ukulele','Ukulele_01','우쿨렐레','음악, 노래, 리듬, 밴드, 축제, 가수, 악기',/음악|노래|가수|밴드|악기|music|song|band/i],
 ['camera','Camera_01','카메라','사진, 시선, 장면, 기록, 풍경, 예술, 관찰',/사진|카메라|photo|camera/i],
 ['oillamp','vintage_oil_lamp','기름 램프','시, 밤, 별, 고요, 그리움, 서정, 부끄러움, 기도, 불빛',/시집|시인|그리움|서정|poem|poet|poetry/i],
 ['spinningwheel','spinning_wheel_01','물레','동화, 옛이야기, 마법, 공주, 전설, 요정, 운명',/동화|공주|마법|전설|요정|옛이야기|fairy|tale|legend|magic/i],
 ['shell','lambis_shell','소라','바다, 섬, 파도, 해변, 여름, 바닷가, 물결',/바다|섬|파도|해변|바닷|ocean|sea|island|beach/i],
 ['whale','bronze_whale_statue','고래 조각','고래, 거대한 존재, 깊은 바다, 집착, 항해, 선원',/고래|심해|whale|moby/i],
 ['binocular','vintage_binocular','쌍안경','우주, 별, 천문, 관측, 은하, 하늘, 탐사, 과학 교양',/우주|천문|은하|행성|별의|관측|cosmos|universe|galaxy|astronom|planet/i],
 ['postcard','postcard_set_01','엽서','편지, 사랑, 연애, 안부, 그리운 사람, 고백',/편지|연애|고백|letter|romance|love/i],
 ['lightbulb','lightbulb_01','전구','아이디어, 혁신, 발명, 창의, 자기계발, 성공, 생각의 힘',/아이디어|혁신|발명|창의|성공|자기계발|idea|innovat|invent|creativ/i],
 ['laptop','classic_laptop','노트북','기술, 컴퓨터, 인공지능, 디지털, 미래, 스타트업, 데이터',/인공지능|컴퓨터|디지털|코딩|데이터|스타트업|computer|digital|software|startup|\bAI\b/i],
 ['alarm','alarm_clock_01','자명종','습관, 아침, 일상, 루틴, 생산성, 시간 관리',/습관|아침|루틴|생산성|habit|routine|productiv/i],
 ['shield','kite_shield','기사의 방패','전쟁, 기사, 용기, 판타지, 영웅, 전투, 왕국, 용',/전쟁|기사|영웅|전투|판타지|왕국|용사|war|knight|hero|fantasy|battle|dragon/i],
 ['horse','horse_statue_01','말 조각','말, 초원, 자유, 질주, 서부, 기마',/말을 타|초원|기수|카우보이|horse|cowboy/i],
 ['teaset','tea_set_01','찻주전자','에세이, 일상, 위로, 대화, 쉼, 오후, 산문, 마음',/위로|에세이|산문|쉼|대화|essay|comfort/i],
 ['wateringcan','watering_can_metal_01','물뿌리개','돌봄, 꽃, 장미, 정원, 길들임, 어린 마음, 소중한 것',/장미|정원|돌보|길들|어린 왕자|rose|garden|petit prince/i],
 ['lion','lion_head','사자 조각','권력, 왕, 정치, 지도자, 제국, 위엄',/권력|정치|지도자|군주|제국|power|politic|empire|king/i],
 ['duck','rubber_duck_toy','고무 오리','어린이, 동심, 놀이, 유머, 웃음, 그림책',/동심|어린이|그림책|유머|child|kids|humor/i],
 ['cat','concrete_cat_statue','고양이 조각','고양이, 반려동물, 고독, 도시의 밤, 관찰자',/고양이|cat\b|cats/i],
 ['elephant','carved_wooden_elephant','코끼리 조각','동물, 자연, 생태, 아시아, 거대한 생명, 기억',/코끼리|동물|생태|elephant|animal|wildlife/i],
 ['projector','filmstrip_projector_8mm','영사기','영화, 극장, 영상, 연극, 무대, 감독',/영화|극장|연극|무대|감독|cinema|movie|film|theater/i],
 ['chalkboard','standing_chalkboard_01','칠판','배움, 학교, 교육, 수학, 공부, 경제, 강의, 지식',/학교|교육|수학|공부|경제|강의|선생|school|math|econom|lesson/i]]
const EMBLEM_BY=Object.fromEntries(BOOK_EMBLEMS.map(e=>[e[0],e]))
const GENRE_EMBLEM={소설:'postcard',시:'oillamp',에세이:'teaset',과학:'chemistry',인문:'bust',역사:'grandclock',판타지:'shield',추리:'magnifier',자기계발:'lightbulb',예술:'camera'}
function emblemOf(book){
 if(book.em&&EMBLEM_BY[book.em])return EMBLEM_BY[book.em]
 const text=[book.t,book.tags,book.summary].filter(Boolean).join(' ')
 return BOOK_EMBLEMS.find(e=>e[4].test(text))||EMBLEM_BY[GENRE_EMBLEM[book.g]]||EMBLEM_BY.postcard
}
window.bookEmblems=BOOK_EMBLEMS.map(([id,model,label,desc,re])=>({id,model,label,desc,re}))
window.emblemOf=b=>{const e=emblemOf(b);return {id:e[0],model:e[1],label:e[2],desc:e[3]}}
window.lightEmblem=em=>lightEmblem(em)
// shared studio lighting for the Poly Haven emblems, as in the three.js glTF examples
function lightEmblem(o){window.__roomEnv?.().then(env=>{if(!env)return;o.traverse(m=>{if(m.isMesh)[].concat(m.material).forEach(x=>{x.envMap=env;x.envMapIntensity=.9;x.needsUpdate=true})})})}

// ───────────────────────── 1. a building as a small diorama: plinth, house, one giant emblem, level sign
function plinth(w,d,col){
 const r=Math.min(w,d)*.22,s=new THREE.Shape(),x=-w/2,y=-d/2
 s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+d-r);s.quadraticCurveTo(x+w,y+d,x+w-r,y+d);s.lineTo(x+r,y+d);s.quadraticCurveTo(x,y+d,x,y+d-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y)
 const geo=new THREE.ExtrudeGeometry(s,{depth:6,bevelEnabled:true,bevelThickness:.25,bevelSize:.25,bevelSegments:3,curveSegments:10})
 geo.rotateX(-Math.PI/2);geo.translate(0,-5.2,0)
 const top=new THREE.Color(col),mat=W.styleToon&&W.toonRamp?W.styleToon(new THREE.MeshToonMaterial({color:top.clone().convertSRGBToLinear(),gradientMap:W.toonRamp}),false,true):new THREE.MeshStandardMaterial({color:top,roughness:.9}),m=new THREE.Mesh(geo,mat)
 m.receiveShadow=true;m.castShadow=true;m.userData.plinth=true;return m
}
window.dressBuilding=async function(g,book,c,main,s){
 const L=c.level,r=seeded(book.t+'#dress'),hx=s.x/2,hz=s.z/2,col=book.c||'#e08a52',jobs=[]
 const E=emblemOf(book)
 // giant emblem beside the house, growing with the level (capped so it never swallows the house)
 const eh=Math.max(5,s.y*[.4,.55,.62,.7,.78,.86][L])
 let em=await put(g,'ph/'+E[1],0,0,{h:eh,ry:-.5+(r()-.5)*.3}),ew=6,ed=6
 if(em){let es=em.userData.size;const cap=Math.max(s.x,s.z)*1.7,big=Math.max(es.x,es.z);if(big>cap){const k=cap/big;em.scale.multiplyScalar(k);es=es.clone().multiplyScalar(k)}
  ew=es.x;ed=es.z;em.position.set(hx+ew/2+.5,0,-hz*.1)
  lightEmblem(em);if(L>=5){em.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.emissive=new THREE.Color(0xffb84a);m.material.emissiveIntensity=.18}})}}
 // plinth enclosing house, emblem and the sign in front, in the book colour
 const x0=-hx-4,x1=hx+ew+3.5,z0=-Math.max(hz,ed/2)-3.5,z1=hz+9
 const W2=x1-x0,D2=z1-z0,base=plinth(W2,D2,col);base.position.set((x0+x1)/2,0,(z0+z1)/2);g.add(base)
 ;(window.__dressed||(window.__dressed=[])).push({g,em,book,col,h:s.y,x0,x1,z0,z1})
 // level sign: title, then one big level number and five pips
 const sign=new THREE.Group();sign.position.set(-hx+1,0,hz+5);sign.rotation.y=.2;g.add(sign)
 jobs.push(put(sign,'halloween/post',0,0,{h:6.4}))
 const plate=board([{text:book.t,size:64},{text:'Lv.'+L,size:120,color:L>=5?'#c27a0c':'#b0492a'},{text:'●'.repeat(L)+'○'.repeat(5-L),size:46,weight:500,color:'#5e554a'}],{bg:'#fdfbf7',edge:col,size:6,h:460,top:44})
 plate.position.set(0,5.4,.35);sign.add(plate)
 if(L===0)jobs.push(put(g,'medieval/building_scaffolding',0,-1,{w:s.x*1.15,h:s.y*1.05}))
 if(L>=5){
  const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:glow(),color:0xffc84a,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));halo.scale.set(eh*.9,eh*.9,1);halo.position.copy(em?em.position:new THREE.Vector3(hx+3,0,0));halo.position.y=eh*.55;halo.userData.anim=(dt,t)=>{halo.material.opacity=.55+Math.sin(t*2)*.15};g.add(halo)
  drift(g,{count:W.weakGPU?30:80,w:W2,d:D2,h:s.y+8,y0:0,sprite:'spark1',size:1,color:'#ffd56a',add:true,vy:1.2,sway:.4,twinkle:true,rand:r,z:0})
 }
 // one lantern for each saved sentence that carries a note
 const noted=(book.q||[]).filter(q=>{const k=cards()[keyOf(book,q)];return k?.log?.length||k?.note}).length
 for(let k=0;k<Math.min(noted,8);k++){const ph=k/Math.max(1,noted)*Math.PI*2
  jobs.push(put(g,'halloween/lantern_hanging',0,0,{h:1.4,glow:0xffc46a,gi:1.2,anim:{orbit:{r:hx+5,speed:.18,phase:ph,y:s.y*.55+k%3}}}))}
 await Promise.all(jobs)
 return {plinth:base,emblem:E[2],front:z1,side:Math.max(-x0,x1)}
}

// ───────────────────────── 2. genre districts
const GENRES={
 소설:{name:'소설 거리',color:'#e0785a',deco:[['furniture/book_set',{w:2.4}],['halloween/bench',{w:3}]]},
 시:{name:'시의 언덕',color:'#e58fb0',deco:[['q/Flower_3_Group',{w:3}],['q/Flower_4_Group',{w:3}]],petals:'#ffc4dc'},
 에세이:{name:'에세이 골목',color:'#4fae8f',deco:[['halloween/bench_decorated',{w:3}],['furniture/lamp_standing',{h:3.4}]]},
 과학:{name:'과학 지구',color:'#5f8fd6',deco:[['space/solarpanel',{w:3.4}],['space/windturbine_low',{h:6}]],stars:'#bfe0ff'},
 인문:{name:'인문 광장',color:'#a2865f',deco:[['dungeon/pillar',{h:5}],['furniture/book_set',{w:2.4}]]},
 역사:{name:'역사 성곽',color:'#9b6b4a',deco:[['dungeon/pillar_decorated',{h:5.5}],['medieval/fence_stone_straight',{w:4}]]},
 판타지:{name:'판타지 숲',color:'#8d6ad8',deco:[['q/Mushroom_Laetiporus',{w:2.6}],['q/TwistedTree_5',{h:8}]],stars:'#e2c8ff'},
 추리:{name:'추리 골목',color:'#4d5b78',deco:[['city/streetlight',{h:6.5}],['halloween/lantern_standing',{h:2.4,glow:0xffb54a}]]},
 자기계발:{name:'성장 언덕',color:'#e0a53a',deco:[['medieval/flag_yellow',{h:7}],['q/Bush_Common_Flowers',{w:3}]]},
 예술:{name:'예술 거리',color:'#d8628a',deco:[['furniture/pictureframe_standing_A',{h:3}],['furniture/pictureframe_standing_B',{h:3}]]}}
window.genreInfo=g=>GENRES[g]||{name:(g||'기타')+' 구역',color:'#7d8a6a',deco:[['halloween/bench',{w:3}],['q/Bush_Common',{w:3}]]}
// a city gateway over the avenue: two slim pylons and a beam carrying the district's name on a lit sign
function gateSign(G,books){const cv=document.createElement('canvas'),W2=2048,H2=320;cv.width=W2;cv.height=H2;const x=cv.getContext('2d')
 const F='"Pretendard Variable",Pretendard,"Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif',ink='#1f2430'
 x.fillStyle='#fbfaf7';x.fillRect(0,0,W2,H2)
 // district colour tab on the left with the genre's first letter
 x.fillStyle=G.color;x.beginPath();x.roundRect?x.roundRect(36,40,240,240,44):x.rect(36,40,240,240);x.fill()
 x.fillStyle='#fff';x.font='800 150px '+F;x.textAlign='center';x.textBaseline='middle';x.fillText(G.name.slice(0,1),156,166)
 x.textAlign='left';x.fillStyle=ink;x.font='800 132px '+F;x.fillText(G.name,320,132)
 const sub=books.length+'권 · '+books.map(b=>b.t).slice(0,3).join(' · ');x.fillStyle='#6b7080';x.font='600 58px '+F
 let t=sub;while(x.measureText(t).width>W2-380&&t.length>4)t=t.slice(0,-2);if(t!==sub)t+='…';x.fillText(t,324,240)
 x.fillStyle=G.color;x.fillRect(320,286,W2-360,10)
 const tx=new THREE.CanvasTexture(cv);tx.encoding=THREE.sRGBEncoding;tx.anisotropy=8;return tx}
function pill(w,h,d,r){const s=new THREE.Shape(),a=-w/2,b=-h/2;s.moveTo(a+r,b);s.lineTo(a+w-r,b);s.quadraticCurveTo(a+w,b,a+w,b+r);s.lineTo(a+w,b+h-r);s.quadraticCurveTo(a+w,b+h,a+w-r,b+h);s.lineTo(a+r,b+h);s.quadraticCurveTo(a,b+h,a,b+h-r);s.lineTo(a,b+r);s.quadraticCurveTo(a,b,a+r,b)
 const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.08,bevelThickness:.08,bevelSegments:2,curveSegments:5});g.translate(0,0,-d/2);return g}
window.composeDistrict=async function(genre,books){
 const G=window.genreInfo(genre),g=new THREE.Group(),r=seeded('district'+genre)
 const white=new THREE.MeshStandardMaterial({color:new THREE.Color('#f4f2ee').convertSRGBToLinear(),roughness:.35,metalness:.05})
 const tint=new THREE.MeshStandardMaterial({color:new THREE.Color(G.color).convertSRGBToLinear(),roughness:.4})
 const glowM=new THREE.MeshStandardMaterial({color:new THREE.Color(lighten(G.color,.4)).convertSRGBToLinear(),emissive:new THREE.Color(G.color).convertSRGBToLinear(),emissiveIntensity:1.1,roughness:.3})
 // a genre with a hand-modelled gate (landmarks.js) gets it, still carrying this district's lit sign
 const LG=window.genreGate?.(genre,{color:G.color,sign:gateSign(G,books)})
 if(LG){if(G.petals)drift(LG,{count:40,w:26,d:16,h:9,y0:1,sprite:'disc',size:.35,color:G.petals,vy:-.4,sway:1,rand:r});if(G.stars)drift(LG,{count:40,w:26,d:16,h:12,y0:2,sprite:'spark1',size:.8,color:G.stars,add:true,vy:.2,twinkle:true,rand:r});return LG}
 const SPAN=10.6,TOP=9.2
 for(const sx of [-1,1]){
  const pyl=new THREE.Mesh(pill(1.5,TOP+1.2,1.5,.5),white);pyl.position.set(sx*SPAN,(TOP+1.2)/2,0);g.add(pyl)
  // a coloured stripe down the face of each pylon and a lit band near the foot
  for(const fz of [.84,-.84]){const st=new THREE.Mesh(new THREE.BoxGeometry(.42,TOP-1.4,.06),tint);st.position.set(sx*SPAN,TOP/2+.2,fz);g.add(st)}
  const band=new THREE.Mesh(new THREE.BoxGeometry(1.72,.22,1.72),glowM);band.position.set(sx*SPAN,1.1,0);g.add(band)
  const foot=new THREE.Mesh(new THREE.BoxGeometry(2.4,.4,2.4),white);foot.position.set(sx*SPAN,.2,0);g.add(foot)}
 // the beam: a white body with the sign on both faces and a lit strip along its underside
 const beam=new THREE.Mesh(pill(SPAN*2+2.6,3.4,1.3,.7),white);beam.position.y=TOP+.2;g.add(beam)
 const tx=gateSign(G,books)
 for(const fz of [1,-1]){const face=new THREE.Mesh(new THREE.PlaneGeometry(SPAN*2-.6,(SPAN*2-.6)*320/2048),new THREE.MeshStandardMaterial({map:tx,roughness:.4,emissive:new THREE.Color('#ffffff'),emissiveMap:tx,emissiveIntensity:.22}))
  face.position.set(0,TOP+.2,fz*.8);if(fz<0)face.rotation.y=Math.PI;g.add(face)}
 const strip=new THREE.Mesh(new THREE.BoxGeometry(SPAN*2-1.2,.14,.5),glowM);strip.position.y=TOP-1.58;g.add(strip)
 g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
 if(G.petals)drift(g,{count:40,w:26,d:16,h:9,y0:1,sprite:'disc',size:.35,color:G.petals,vy:-.4,sway:1,rand:r})
 if(G.stars)drift(g,{count:40,w:26,d:16,h:12,y0:2,sprite:'spark1',size:.8,color:G.stars,add:true,vy:.2,twinkle:true,rand:r})
 return g
}

// ───────────────────────── particles: confetti and fireworks
const bursts=[]
function burst(at,o={}){
 const n=o.count||160,geo=new THREE.BufferGeometry(),p=new Float32Array(n*3),c=new Float32Array(n*3),v=new Float32Array(n*3),cols=(o.colors||['#ffd56a','#ff7a8a','#7ad0ff','#9cf08a','#ffffff']).map(h=>new THREE.Color(h))
 for(let i=0;i<n;i++){const th=Math.random()*Math.PI*2,ph=Math.acos(Math.random()*2-1),sp=(o.speed||12)*(.45+Math.random()*.55)
  p.set([at.x,at.y,at.z],i*3);v.set([Math.sin(ph)*Math.cos(th)*sp,Math.abs(Math.cos(ph))*sp*(o.up||1)+(o.lift||0),Math.sin(ph)*Math.sin(th)*sp],i*3)
  const k=cols[i%cols.length];c.set([k.r,k.g,k.b],i*3)}
 geo.setAttribute('position',new THREE.BufferAttribute(p,3));geo.setAttribute('color',new THREE.BufferAttribute(c,3))
 const m=new THREE.PointsMaterial({size:o.size||1.1,map:spriteTex(o.sprite||'spark1'),vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false})
 const pts=new THREE.Points(geo,m);pts.frustumCulled=false;W.scene.add(pts)
 bursts.push({pts,v,life:0,max:o.life||2.4,grav:o.grav??9})
}
function stepBursts(dt){for(let i=bursts.length-1;i>=0;i--){const b=bursts[i];b.life+=dt;const a=b.pts.geometry.attributes.position.array
 for(let k=0;k<a.length;k+=3){b.v[k+1]-=b.grav*dt;b.v[k]*=.985;b.v[k+2]*=.985;a[k]+=b.v[k]*dt;a[k+1]+=b.v[k+1]*dt;a[k+2]+=b.v[k+2]*dt}
 b.pts.geometry.attributes.position.needsUpdate=true;b.pts.material.opacity=1-Math.pow(b.life/b.max,2)
 if(b.life>b.max){W.scene.remove(b.pts);b.pts.geometry.dispose();b.pts.material.dispose();bursts.splice(i,1)}}}

// ───────────────────────── 3. level-up celebration
let show=null
function banner(html,ms=4200){let el=document.getElementById('levelup');if(!el){el=document.createElement('div');el.id='levelup';document.body.append(el)}
 el.innerHTML=html;el.className='show';clearTimeout(el.t);el.t=setTimeout(()=>{el.className='hide';setTimeout(()=>{if(el.className==='hide')el.remove()},600)},ms);return el}
window.celebrate=function(book,from,to){
 const start=performance.now()
 const wait=()=>{const el=W.labels().find(e=>e.book===book)
  if(!el||!el.built){if(performance.now()-start<12000)return setTimeout(wait,150);return}
  const holder=el.holder,center=new THREE.Vector3(el.site[0],holder.position.y,el.site[1]),hgt=Math.max(8,el.anchor.y-holder.position.y)*1.6
  const fresh=from==null,L=LEVELS[to]
  // building rises from the old size with a springy bounce
  const k0=fresh?.2:.78;holder.scale.setScalar(k0)
  show={t:0,holder,k0,center,hgt,dir:el.facing.clone(),to,fired:0}
  const prev=W.cam;W.cam=(dt,camera)=>{if(!show){W.cam=prev;return false}
   const ang=Math.atan2(show.dir.x,show.dir.z)+.5-show.t*.1,rad=hgt*.9+30-Math.min(1,show.t/2)*6
   camera.position.set(center.x+Math.sin(ang)*rad,center.y+hgt*.5+9,center.z+Math.cos(ang)*rad)
   camera.lookAt(center.x,center.y+hgt*.3,center.z);return true}
  sfx.level();avatarDo('Cheer')
  const nxt=LEVELS[to+1]
  banner(`<b>${fresh?'새 건물':'Lv.'+to}</b><strong>${fresh?'새 건물이 생겼어요':L.name}</strong><span>『${esc(book.t)}』 · ${fresh?(window.conceptName?.(book.k)||'책의 집'):L.gain}</span><i><em style="width:${clamp(book.p,0,100)}%"></em></i><span class=stamp>${esc(window.pageText?window.pageText(book):book.p+'%')}</span><span class=next>${nxt?`다음 단계 ${book.total>0?Math.ceil(book.total*nxt.at/100)+'쪽':nxt.at+'%'} · ${nxt.name}`:'완독 · 모든 단계를 열었어요'}</span>`,5200)
 }
 wait()
}
function stepShow(dt){if(!show)return;show.t+=dt
 const x=Math.min(1,show.t/1.1),e=1+Math.sin(x*Math.PI*2.5)*Math.exp(-x*4)*.18
 show.holder.scale.setScalar(show.k0+(1-show.k0)*Math.min(1,x*1.4)*e)
 const top=show.center.clone();top.y+=show.hgt*.55
 if(show.fired===0&&show.t>.25){show.fired=1;burst(top,{count:W.weakGPU?120:260,speed:16,life:2.6})}
 if(show.to>=5&&show.t>.9&&show.fired<6&&show.t>.9+show.fired*.45){show.fired++;const p=top.clone().add(new THREE.Vector3((Math.random()-.5)*26,10+Math.random()*12,(Math.random()-.5)*26));burst(p,{count:W.weakGPU?90:180,speed:11,grav:4,life:2.2,colors:[['#ffd56a','#fff2c0'],['#ff8aa8','#ffd0e0'],['#8ad8ff','#e0f6ff']][show.fired%3]});sfx.boom()}
 if(show.t>5.4){show.holder.scale.setScalar(1);show=null}}

// ───────────────────────── 4. avatar (KayKit Adventurers, CC0, rigged with animations)
const AVATARS={mage:['Mage','책 읽는 마법사','펼친 마법서를 든 독서가'],hooded:['Rogue_Hooded','후드 쓴 여행자','조용히 문장을 찾아다녀요'],rogue:['Rogue','모험가','가볍게 달리는 탐험가'],knight:['Knight','책의 기사','이야기를 지키는 기사'],barbarian:['Barbarian','다정한 바바리안','머그잔과 함께 쉬어가요']}
const KEEP=/(Hat|Cape|Arm|Body|Head|Leg|Helmet|^Spellbook$|^Mug$)/
let av=null,avKey=null
function avatarDo(name,once=true){if(!av)return;const a=av.actions[name];if(!a)return;av.busy=once?name:null;const cur=av.cur;a.reset();a.setLoop(once?THREE.LoopOnce:THREE.LoopRepeat,1);a.clampWhenFinished=true;a.fadeIn(.2).play();if(cur&&cur!==a)cur.fadeOut(.2);av.cur=a}
function setAvatar(key){
 if(!AVATARS[key])key='mage';avKey=key;try{localStorage['grove-avatar']=key}catch{}
 const loader=new THREE.GLTFLoader()
 loader.load('kit2/chars/'+AVATARS[key][0]+'.glb',f=>{
  if(avKey!==key)return
  if(av){W.player.remove(av.holder)}
  const root=f.scene,holder=new THREE.Group()
  root.traverse(o=>{if(o.isMesh||o.isSkinnedMesh){if(!KEEP.test(o.name))o.visible=false;o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;const m=o.material;if(m&&m.map){m.map.anisotropy=8}if(m){m.roughness=Math.min(1,(m.roughness??1));m.metalness=0}}})
  const box=new THREE.Box3().setFromObject(root),h=box.max.y-box.min.y,k=4.6/h
  root.scale.setScalar(k);root.position.y=-box.min.y*k-W.offset-.02
  holder.add(root)
  // a small glowing book companion
  put(holder,'furniture/book_single',1.6,-.6,{w:.9,y:3.6,tint:0xfff0c8,glow:0xffc46a,gi:.5}).then(b=>{if(b){b.userData.companion=true}})
  W.player.add(holder);W.body.visible=false
  const mixer=new THREE.AnimationMixer(root),actions={}
  f.animations.forEach(c=>{actions[c.name]=mixer.clipAction(c)})
  av={holder,mixer,actions,cur:null,busy:null,state:''}
  mixer.addEventListener('finished',()=>{av.busy=null;av.state=''})
  avatarDo('Idle',false)
 },undefined,e=>{console.warn('avatar',e)})
}
function stepAvatar(dt,t){if(!av)return;av.mixer.update(dt)
 const m=W.motion(),want=m.moving?(m.run?'Running_A':'Walking_A'):'Idle'
 if(!av.busy&&av.state!==want){av.state=want;avatarDo(want,false)}
 if(av.busy&&m.moving&&av.busy!=='Cheer'){av.busy=null}
 av.holder.children.forEach(c=>{if(c.userData.companion){c.position.y=3.6+Math.sin(t*2.2)*.25;c.rotation.y+=dt*.8;c.position.x=1.5+Math.sin(t*.9)*.2}})}
window.avatars=()=>Object.entries(AVATARS).map(([k,v])=>({key:k,name:v[1],note:v[2],on:k===avKey}))
window.setAvatar=setAvatar
setAvatar(localStorage['grove-avatar']||'mage')

// ───────────────────────── 5. sentence cards (kept in this browser)
function cards(){try{return JSON.parse(localStorage['grove-cards']||'{}')}catch{return{}}}
function saveCard(key,patch){const all=cards();all[key]={...(all[key]||{}),...patch};try{localStorage['grove-cards']=JSON.stringify(all)}catch(e){// storage full: drop the oldest photos
  const ks=Object.keys(all).filter(k=>all[k].shot).sort((a,b)=>(all[a].at||0)-(all[b].at||0));for(const k of ks.slice(0,Math.ceil(ks.length/3)))delete all[k].shot;try{localStorage['grove-cards']=JSON.stringify(all)}catch{}}
 return all[key]}
function keyOf(book,q){return book.t+'\u0001'+q}
function snap(){try{W.renderFrame();const src=W.renderer.domElement,cv=document.createElement('canvas'),w=720,h=Math.round(w*src.height/src.width);cv.width=w;cv.height=h;cv.getContext('2d').drawImage(src,0,0,w,h);return cv.toDataURL('image/jpeg',.74)}catch{return null}}
function esc(s){return String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])}
function wrapLines(x,text,max){const out=[];let line='';for(const w of String(text).split(/(\s+)/)){const t=line+w;if(x.measureText(t).width>max&&line.trim()){out.push(line.trim());line=w.trimStart()}else line=t}
 if(line.trim())out.push(line.trim());return out.flatMap(l=>{if(x.measureText(l).width<=max)return[l];const r=[];let s='';for(const ch of l){if(x.measureText(s+ch).width>max){r.push(s);s=ch}else s+=ch}return[...r,s]})}
// A shareable 1080×1350 card: the sentence's own world as the photo
async function cardImage(book,q){
 const c=cards()[keyOf(book,q)]||{},cv=document.createElement('canvas');cv.width=1080;cv.height=1350;const x=cv.getContext('2d')
 x.fillStyle='#2a211b';x.fillRect(0,0,1080,1350)
 if(c.shot){const img=new Image;img.src=c.shot;try{await img.decode();const s=Math.max(1080/img.width,1350/img.height);x.drawImage(img,(1080-img.width*s)/2,(1350-img.height*s)/2,img.width*s,img.height*s)}catch{}}
 else{const gr=x.createLinearGradient(0,0,0,1350);gr.addColorStop(0,book.c||'#6a8');gr.addColorStop(1,'#2a211b');x.fillStyle=gr;x.fillRect(0,0,1080,1350)}
 const g2=x.createLinearGradient(0,380,0,1350);g2.addColorStop(0,'#1d141000');g2.addColorStop(.45,'#1d1410cc');g2.addColorStop(1,'#1d1410f2');x.fillStyle=g2;x.fillRect(0,380,1080,970)
 const F=FONT();x.fillStyle='#fff';x.textBaseline='top'
 x.font=`700 60px ${F}`;let lines=wrapLines(x,'“'+q+'”',900);let size=60;while(lines.length>7&&size>38){size-=4;x.font=`700 ${size}px ${F}`;lines=wrapLines(x,'“'+q+'”',900)}
 let y=1350-150-lines.length*size*1.42-120;lines.forEach(l=>{x.fillText(l,90,y);y+=size*1.42})
 x.font=`600 34px ${F}`;x.fillStyle='#ffd99a';x.fillText('『'+book.t+'』 '+(book.a||''),90,y+28)
 x.font=`500 26px ${F}`;x.fillStyle='#ffffffb0';x.fillText([c.name,c.at?new Date(c.at).toLocaleDateString('ko-KR'):'',c.done?'문장 완성':''].filter(Boolean).join('  ·  '),90,y+80)
 if(c.note){x.font=`500 28px ${F}`;x.fillStyle='#ffffffd8';const n=wrapLines(x,'— '+c.note,900).slice(0,3);let ny=90;x.fillStyle='#00000055';x.fillRect(60,60,960,n.length*42+60);x.fillStyle='#fff';n.forEach(l=>{x.fillText(l,90,ny);ny+=42})}
 x.font=`800 26px ${F}`;x.fillStyle=book.c||'#ffcf6b';x.fillText('책마을',90,1350-80)
 return cv.toDataURL('image/jpeg',.92)
}

// ───────────────────────── 6. word-fragment hunt inside a sentence's world
let hunt=null
function chunk(q){let w=q.replace(/[“”"'‘’]/g,'').split(/\s+/).filter(Boolean);while(w.length>7){let best=0,bl=1e9;for(let i=0;i<w.length-1;i++){const l=w[i].length+w[i+1].length;if(l<bl){bl=l;best=i}}w.splice(best,2,w[best]+' '+w[best+1])}return w}
function wordSprite(word,i){
 const cv=document.createElement('canvas'),x=cv.getContext('2d'),F=FONT();x.font=`800 72px ${F}`;const tw=Math.min(900,x.measureText(word).width);cv.width=tw+110;cv.height=150
 x.font=`800 72px ${F}`;const gr=x.createLinearGradient(0,0,0,150);gr.addColorStop(0,'#fffbe8');gr.addColorStop(1,'#ffe1a0');x.fillStyle=gr;x.beginPath();x.roundRect?x.roundRect(6,6,cv.width-12,138,69):x.rect(6,6,cv.width-12,138);x.fill();x.lineWidth=8;x.strokeStyle='#ffb02e';x.stroke()
 x.fillStyle='#6a3a08';x.textAlign='center';x.textBaseline='middle';x.fillText(word,cv.width/2,80)
 const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,fog:false,toneMapped:false}));const h=1.5;s.scale.set(h*cv.width/cv.height,h,1);s.material.color.setScalar(1.4);return s}
function startHunt(o){
 stopHunt()
 const words=chunk(o.text||'');if(!words.length)return
 const ex=W.excursion(),root=new THREE.Group();W.scene.add(root)
 const p0=W.player.position.clone(),r=seeded(o.text+'hunt'),walk=ex&&typeof ex.walk==='function'?ex.walk:null
 const orbs=words.map((w,i)=>{
  let x,z,tries=0;do{const a=r()*Math.PI*2,d=12+i*5+r()*10;x=p0.x+Math.sin(a)*d;z=p0.z-Math.abs(Math.cos(a))*d*.8-4;tries++}while(walk&&!walk(x,z)&&tries<30)
  const y=(W.surfaceY(x,z)||p0.y)+2.4,g=new THREE.Group();g.position.set(x,y,z);root.add(g)
  const s=wordSprite(w,i);s.position.y=.6;g.add(s)
  const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:glow(),color:0xffc65a,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));halo.scale.set(5,5,1);halo.position.y=-.6;g.add(halo)
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.25,.6,40,12,1,true),beamMat(0xffd27a,.6));beam.position.y=18;g.add(beam)
  return {w,i,g,s,halo,beam,got:false,phase:r()*6}})
 hunt={o,root,orbs,found:0,ex,t:0,done:false}
 o.onProgress&&o.onProgress(words.map(()=>false),words)
}
function stopHunt(){if(!hunt)return;W.scene.remove(hunt.root);hunt.root.traverse(m=>{m.geometry?.dispose?.();if(m.material){m.material.map?.dispose?.();m.material.dispose?.()}});hunt=null;const a=document.getElementById('huntArrow');if(a)a.parentElement.hidden=true}
function stepHunt(dt,t){if(!hunt)return
 if(W.excursion()!==hunt.ex){stopHunt();return}
 hunt.t+=dt;const p=W.player.position;let near=null,nd=1e9
 hunt.orbs.forEach(o=>{
  if(o.got){o.g.scale.multiplyScalar(Math.max(0,1-dt*5));o.g.position.y+=dt*6;return}
  o.g.position.y+=Math.sin(t*2+o.phase)*dt*.6;o.halo.material.opacity=.6+Math.sin(t*3+o.phase)*.3;o.beam.material.uniforms.uOpacity.value=.5+Math.sin(t*2+o.phase)*.15
  const d=Math.hypot(o.g.position.x-p.x,o.g.position.z-p.z)
  if(d<nd){nd=d;near=o}
  if(d<3.6&&Math.abs(o.g.position.y-p.y)<7){o.got=true;hunt.found++;sfx.pick(o.i);avatarDo('PickUp');burst(o.g.position.clone(),{count:60,speed:6,life:1.2,grav:3,colors:['#ffd56a','#fff2c0']})
   hunt.o.onProgress&&hunt.o.onProgress(hunt.orbs.map(q=>q.got),hunt.orbs.map(q=>q.w),o.i)
   if(hunt.found===hunt.orbs.length&&!hunt.done){hunt.done=true;setTimeout(()=>{sfx.done();avatarDo('Cheer');const at=W.player.position.clone();at.y+=4;burst(at,{count:W.weakGPU?140:280,speed:14,life:2.6});hunt?.o.onDone&&hunt.o.onDone()},380)}}})
 // arrow toward the nearest fragment, relative to the camera
 const arrow=document.getElementById('huntArrow')
 if(arrow&&near){const v=near.g.position.clone().applyMatrix4(W.camera.matrixWorldInverse);arrow.style.transform=`rotate(${Math.atan2(v.x,-v.z)}rad)`;arrow.title=Math.round(nd)+'m'}}

// ───────────────────────── frame hook
W.hooks.push((dt,t)=>{stepAvatar(dt,t);stepBursts(dt);stepShow(dt);stepHunt(dt,t)})

window.play={levels:LEVELS,level,cards,saveCard,keyOf,snap,cardImage,startHunt,stopHunt,celebrate:window.celebrate,avatarDo,sfx,genreInfo:window.genreInfo,banner}
})()
