// Scene extras: growing storage (Lager) illustration, buildings on the forest horizon, labels as tooltips and
// small random background animations (plane, UFO, tractor on the ridge, ...). Loaded after houses.js (uses rect/poly), before script.js.

// --- Lager: the building grows with the storage upgrades, the log pile shows how full it is ---
const LAGER_LEVELS=[0,1,5,12,22];
const LAGER_NAMES=['Holzstapel','Unterstand','Holzscheune','Lagerhaus','Logistikzentrum'];
const lagerStage=n=>{let s=0;LAGER_LEVELS.forEach((l,i)=>{if(n>=l)s=i});return s};
// log pile: rows 0..max, centered at cx, bottom at y
const logPile=(cx,y,rows,maxW)=>{let s='';for(let r=0;r<rows;r++){const k=Math.max(1,maxW-r),r0=4.5;for(let i=0;i<k;i++){const x=cx+(i-(k-1)/2)*r0*2,yy=y-r0-r*r0*1.75;s+='<circle cx="'+x+'" cy="'+yy+'" r="'+r0+'" fill="#c4915a" stroke="#6b4423" stroke-width="1.3"/><circle cx="'+x+'" cy="'+yy+'" r="1.6" fill="#8d5a2c"/>'}}return s};
function lagerSvg(n,fill){
  const st=lagerStage(n),rows=Math.round(Math.min(1,fill)*5);
  let s='<ellipse cx="60" cy="88" rx="56" ry="3" fill="#000" opacity=".25"/>';
  if(st===0)s+=logPile(60,88,rows,7);
  else if(st===1)s+=rect(16,40,5,48,'#75462f','#3a2415',1.2)+rect(99,32,5,56,'#75462f','#3a2415',1.2)+poly('6,44 114,28 114,35 6,51','#8d5a2c','#3a2415',1.5)+logPile(60,88,rows,8);
  else if(st===2)s+=rect(12,38,96,50,'url(#pplank)','#3a2415',2)+poly('6,40 60,10 114,40','#a8452f','#5a2418',2)+rect(36,52,48,36,'#3a2415')+logPile(60,88,Math.min(rows,4),5);
  else if(st===3)s+=rect(6,30,108,58,'url(#pbrick)','#5a2418',2)+rect(2,24,116,8,'#5b5f63','#33383c',1.5)+rect(14,48,38,40,'#3a2415')+rect(68,48,38,40,'#3a2415')+rect(40,33,40,11,'#f1e9cf','#3a2415',1)+'<text x="60" y="41.5" font-size="8" font-family="monospace" font-weight="bold" text-anchor="middle" fill="#3a2415">LAGER</text>'+logPile(33,88,Math.min(rows,4),4)+logPile(87,88,Math.max(0,Math.min(rows,4)-1),4);
  else s+='<path d="M2,26 Q60,-4 118,26 V88 H2 Z" fill="#c9ced2" stroke="#4d575f" stroke-width="2"/>'+[20,40,60,80,100].map(x=>'<path d="M'+x+',14 V88" stroke="#9aa3aa" stroke-width="1.5"/>').join('')+rect(10,50,30,38,'#3a2415')+rect(45,50,30,38,'#3a2415')+rect(80,50,30,38,'#3a2415')+rect(34,28,52,11,'#f2c94c','#3a2415',1)+'<text x="60" y="36.5" font-size="7" font-family="monospace" font-weight="bold" text-anchor="middle" fill="#3a2415">LOGISTIK</text>'+logPile(25,88,Math.min(rows,4),3)+logPile(60,88,Math.min(rows,4),3)+logPile(95,88,Math.max(0,Math.min(rows,4)-1),3);
  return '<svg class="lagersvg" viewBox="0 0 120 90" aria-hidden="true">'+s+'</svg>';
}
function renderLager(){
  const el=$('lager');if(!el)return;
  const n=state.storage,cap=capacity(),fill=state.wood/cap,key=lagerStage(n)+'|'+Math.round(Math.min(1,fill)*5);
  el.style.width=(56+Math.min(n,30)*3)+'px';
  el.title=LAGER_NAMES[lagerStage(n)]+' ('+n+' Ausbauten): '+fmtN(state.wood)+' / '+fmtN(cap)+' Holz';
  if(el.dataset.k!==key){el.dataset.k=key;el.innerHTML=lagerSvg(n,fill)}
}

// --- Horizon of every world: one small building per owned business, bigger the more you own ---
const SKYLINES={
  skyline:[['carpentry','🏭','Sägewerk'],['carpenters','🛖','Tischlerei'],['mills','🚛','Holzhandel'],['dealers','🏬','Baumarkt'],['furnShop','🏢','Möbelhaus'],['stall','🏪','Marktstand'],['ads','🪧','Werbeagentur']],
  fskyline:[['halls','🏚️','Wollhalle'],['spinneries','🏭','Spinnerei'],['knitters','🧶','Strickerei'],['fdealers','🛒','Wollhändlerin'],['fmarket','🏪','Wollmarkt'],['restaurant','🍽️','Restaurant'],['adField','🪧','Werbeagentur']],
  bskyline:[['nhalls','🏚️','Nektarhalle'],['centrifuges','🏭','Schleuderei'],['fillers','🫙','Abfüllerei'],['bdealers','🛒','Honig-Händlerin'],['bmarket','🏦','Honigbörse'],['luxus','💎','Premiumlinie'],['adBees','🪧','Werbeagentur']],
  cskyline:[['regions','🏢','Regionalbüros'],['brM','🏬','Möbelhäuser'],['brF','🛍️','Modehäuser'],['brC','☕','Cafés'],['meetRoom','🏛️','Meeting-Ort'],['moon','🚀','Mond-Projekt']]
};
function renderSkyline(){
  for(const id in SKYLINES){
    const root=$(id);if(!root)continue;const list=SKYLINES[id];
    const key=list.map(b=>Math.min(state[b[0]]||0,10)).join(',');if(root.dataset.k===key)continue;root.dataset.k=key;
    root.replaceChildren();
    for(const [k,icon,name] of list){const n=state[k]||0;if(n<1)continue;const el=document.createElement('span');el.textContent=icon;el.style.fontSize=(15+Math.min(n,10)*1.4)+'px';el.title=name+(n>1?' ×'+n:'');root.appendChild(el)}
  }
}

// --- Labels in the scenes ("Holzfällerinnen ×7") are hidden; their text becomes the tooltip of the group ---
function labelTips(){for(const l of document.querySelectorAll('.world .plabel')){const p=l.parentElement;const t=l.textContent+(l.title?' – '+l.title:'');if(p&&p.title!==t)p.title=t}}

function renderScene(){renderLager();renderSkyline();labelTips()}

// --- Ambient: every 20-50 s something small happens in the background of the visible world ---
const rnd=(a,b)=>a+Math.random()*(b-a);
const reduceMotion=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function ambEl(w,e,size,z,before){const el=document.createElement('span');el.className='ambfx';el.textContent=e;el.style.fontSize=size+'px';if(z)el.style.zIndex=z;if(before)w.insertBefore(el,before);else w.appendChild(el);return el}
// crosses the scene horizontally; face = direction the emoji looks by default, flipped when it moves the other way
function cross(w,e,o){
  o=Object.assign({size:16,face:'l',y:[8,30],dur:[14,22],z:1,wave:0,extra:''},o);
  const W=w.clientWidth,H=w.clientHeight,ltr=Math.random()<0.5,flip=(ltr&&o.face==='l')||(!ltr&&o.face==='r');
  const el=ambEl(w,e,o.size,o.z),y=rnd(o.y[0],o.y[1])/100*H,x0=ltr?-o.size*4:W+o.size,x1=ltr?W+o.size:-o.size*4,f=flip?' scaleX(-1)':'';
  const steps=o.wave?10:1,ph=Math.random()*6,kf=[];
  for(let i=0;i<=steps;i++)kf.push({transform:'translate('+(x0+(x1-x0)*i/steps)+'px,'+(y+(o.wave?Math.sin(ph+i*1.3)*o.wave:0))+'px)'+f+o.extra});
  el.animate(kf,{duration:rnd(o.dur[0],o.dur[1])*1000,easing:'linear'}).onfinish=()=>el.remove();
}
// mountain outline of the forest (.mountains clip-path): x and y as fractions of the element
const RIDGE=[[0,1],[.15,.1],[.30,1],[.50,0],[.75,1],[.90,.25],[1,1]];
const ridgeAt=(m,p)=>({x:m.offsetLeft+p[0]*m.offsetWidth,y:m.offsetTop+p[1]*m.offsetHeight});
// a tractor drives up and down one of the hills
function ridgeTractor(w,m){
  const hill=[[0,1,2],[2,3,4],[4,5,6]][Math.floor(Math.random()*3)],ltr=Math.random()<0.5,pts=(ltr?hill:hill.slice().reverse()).map(i=>ridgeAt(m,RIDGE[i])),size=13;
  const el=ambEl(w,'🚜',size,1),f=ltr?' scaleX(-1)':'';
  el.animate(pts.map(p=>({transform:'translate('+(p.x-size/2)+'px,'+(p.y-size*0.9)+'px)'+f})),{duration:rnd(14,22)*1000,easing:'ease-in-out'}).onfinish=()=>el.remove();
}
// something peeks out from behind a mountain top and hides again
function peek(w,m){
  const p=ridgeAt(m,RIDGE[[1,3,5][Math.floor(Math.random()*3)]]),size=16,e=['🐻','🦌','👽','🦕','🦒','🗿'][Math.floor(Math.random()*6)];
  const el=ambEl(w,e,size,0,m),x=p.x-size/2,lo=p.y+size*1.3,hi=p.y-size*0.75;
  el.animate([{transform:'translate('+x+'px,'+lo+'px)'},{transform:'translate('+x+'px,'+hi+'px)',offset:.2},{transform:'translate('+x+'px,'+hi+'px)',offset:.75},{transform:'translate('+x+'px,'+lo+'px)'}],{duration:rnd(4,6)*1000,easing:'ease-in-out'}).onfinish=()=>el.remove();
}
// UFO: hops across the sky in jerky jumps
function ufo(w){
  const W=w.clientWidth,H=w.clientHeight,el=ambEl(w,'🛸',15,1),kf=[],n=6,ltr=Math.random()<0.5;
  for(let i=0;i<=n;i++){const x=ltr?-30+(W+60)*i/n:W+30-(W+60)*i/n;kf.push({transform:'translate('+x+'px,'+rnd(.05,.35)*H+'px)',easing:'ease-in-out'})}
  el.animate(kf,{duration:rnd(5,8)*1000}).onfinish=()=>el.remove();
}
const AMBIENT=[
  {w:3,run:w=>cross(w,'✈️',{size:14,face:'r',extra:' rotate(45deg)',y:[4,22],dur:[12,18]})},
  {w:2,run:w=>cross(w,'🚁',{size:15,face:'l',y:[8,28],dur:[14,20],wave:4})},
  {w:2,run:w=>cross(w,'🐦 🐦',{size:10,face:'l',y:[10,35],dur:[16,24],wave:5})},
  {w:1,run:w=>cross(w,'🎈',{size:13,y:[5,30],dur:[28,38],wave:8})},
  {w:1,run:w=>ufo(w)},
  {w:2,run:(w,m)=>m?ridgeTractor(w,m):cross(w,'🚜',{size:13,face:'l',y:[60,64],dur:[18,26],z:2})},
  {w:2,ok:m=>!!m,run:(w,m)=>peek(w,m)},
  {w:3,ok:()=>state.apid>0,run:w=>cross(w,'🐝',{size:11,face:'l',y:[35,70],dur:[7,11],wave:10,z:6})},
  {w:3,ok:()=>state.studium>0,run:w=>cross(w,'🐑',{size:15,face:'l',y:[78,86],dur:[6,9],wave:2,z:6})}
];
function ambientSpawn(){
  if(reduceMotion||document.hidden)return;
  const w=[...document.querySelectorAll('.world')].find(x=>x.offsetParent);if(!w||w.querySelectorAll('.ambfx').length>2)return;
  const m=w.querySelector('.mountains');
  const pool=AMBIENT.filter(a=>!a.ok||a.ok(m)),total=pool.reduce((s,a)=>s+a.w,0);
  let r=Math.random()*total;for(const a of pool){r-=a.w;if(r<=0){a.run(w,m);return}}
}
(function ambLoop(first){setTimeout(()=>{ambientSpawn();ambLoop(false)},first?rnd(8000,15000):rnd(20000,50000))})(true);

// --- Button feedback: a successful action makes the button wobble a little, a failed one fades briefly.
// If a capacity is the reason (forest full, storage full, pasture full), its bar flashes with a little star.
const LIMITS={plant:['tree',()=>state.trees+state.saplings>=maxTrees()],chop:['cap',()=>state.wood>=capacity()],fSow:['grass',()=>state.grass>=grassCap()]};
const replay=(el,cls)=>{el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);clearTimeout(el['_'+cls]);el['_'+cls]=setTimeout(()=>el.classList.remove(cls),700)};
function btnFx(b,ok){
  b.classList.remove(ok?'fx-fail':'fx-shake');replay(b,ok?'fx-shake':'fx-fail');
  if(ok)return;const lim=LIMITS[b.id];
  if(lim&&lim[1]()){const f=$(lim[0]+'Fill');const cap=f&&f.closest('.cap');if(cap)replay(cap,'fx-limit')}
}
