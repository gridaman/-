// 책마을 cursor: a fountain-pen nib that writes, with an ink ring that follows a beat behind.
// Over something clickable the ring opens and the nib tilts to write; pressing sets a drop of ink;
// dragging the 3D view turns the ring into a wide lens with arrows. Mouse and pen only.
const HOT='button,a,[role=button],summary,label,select,.bld,.bkhit,.rcard,.qrow,input[type=range],input[type=checkbox],input[type=radio],[data-i],[onclick]'
const TEXT='input:not([type=range]):not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]),textarea,[contenteditable=""],[contenteditable=true]'

export function initCursor(onHover){
 if(!matchMedia('(pointer:fine)').matches)return
 const root=document.documentElement;root.classList.add('cc')
 const el=document.createElement('div');el.id='cur';el.setAttribute('aria-hidden','true')
 el.innerHTML=`<div class=ring><i class=l>‹</i><i class=r>›</i></div><svg class=nib viewBox="0 0 24 24" width="24" height="24">
  <path d="M2.2 2.2 L13.6 6.4 L19.6 14.2 L14.2 19.6 L6.4 13.6 Z" fill="#f2efe9" stroke="#121212" stroke-width="1.3" stroke-linejoin="round"/>
  <path d="M2.6 2.6 L9.4 9.4" stroke="#121212" stroke-width="1.1" stroke-linecap="round"/>
  <circle cx="10.6" cy="10.6" r="1.5" fill="#121212"/>
  <path d="M15.2 20.6 L20.6 15.2 L23 17.6 L17.6 23 Z" fill="#121212"/></svg>`
 document.body.append(el)
 // dialogs opened with showModal sit in the top layer, so the cursor rides there too and is lifted again
 // above each dialog as it opens
 const lift=()=>{if(!el.showPopover)return;try{el.hidePopover()}catch{};try{el.showPopover()}catch{}}
 if(el.showPopover){el.popover='manual';lift();new MutationObserver(m=>{if(m.some(r=>r.target.open))lift()}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']})}
 const ring=el.firstChild
 let x=-100,y=-100,rx=-100,ry=-100,shown=false,hot=null,drag=false,downOnCanvas=false,sx=0,sy=0
 const set=(k,v)=>el.classList.toggle(k,v)
 addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'&&e.pointerType!=='pen')return
  x=e.clientX;y=e.clientY;if(!shown){rx=x;ry=y;shown=true;set('on',true)}
  el.style.setProperty('--x',x+'px');el.style.setProperty('--y',y+'px')
  if(downOnCanvas&&!drag&&Math.hypot(x-sx,y-sy)>6){drag=true;set('drag',true)}
  const t=e.target
  set('text',!!t.closest?.(TEXT))
  const h=t.closest?.(HOT)||null
  if(h!==hot){hot=h;set('hot',!!h);if(h&&onHover)onHover(h)}
 },{passive:true,capture:true})
 addEventListener('pointerdown',e=>{set('down',true);sx=e.clientX;sy=e.clientY;downOnCanvas=e.target.tagName==='CANVAS'
  const d=document.createElement('span');d.className='ink';d.style.left=e.clientX+'px';d.style.top=e.clientY+'px';document.body.append(d);setTimeout(()=>d.remove(),700)},true)
 const up=()=>{set('down',false);set('drag',false);drag=false;downOnCanvas=false}
 addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true)
 document.addEventListener('mouseleave',()=>{shown=false;set('on',false)})
 addEventListener('blur',()=>{shown=false;set('on',false);up()})
 // the ring trails the nib a little
 ;(function loop(){requestAnimationFrame(loop);rx+=(x-rx)*.24;ry+=(y-ry)*.24;ring.style.transform=`translate(${rx}px,${ry}px)`})()
}
