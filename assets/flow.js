// Process overview: the 🔀 button in every world scene swaps the picture for the production flow, drawn like a material flow chart:
// materials are boxes, the people and buildings that turn one material into the next are arrows between them. The chain runs to the
// right in time; processing branches downwards; every material can end in a sale (🪙). Red = the consumers starve (Engpass),
// orange = it piles up (Überschuss). Numbers are per tick at full attention; lines appear once their resource is shown in the top bar.
(function(){
  const f1=n=>n>=100?fmtN(Math.round(n)):(Math.round(n*10)/10).toString().replace('.',',');
  function forestRows(){
    const chop=state.autoChop?state.workers-1:0,cut=state.autoSaw?state.carpentry:0,craft=state.autoCraft?state.carpenters:0;
    const mill=state.autoWood?state.mills*millRate()*adAuto('forest','wood'):0,pl=state.autoPlanks?state.dealers*10*adAuto('forest','planks'):0,fu=state.autoFurn?state.furnShop*3*adAuto('forest','furn'):0;
    const R=[
      {raw:{i:'🌲',n:'Bäume',stock:state.trees,cap:maxTrees(),in:Math.ceil(state.saplings/2),sup:state.autoPlant?state.foresters*robotMult():0,use:chop,sub:'🌱 '+fmtN(state.saplings)+' Setzlinge'},
       prod:{i:'🪓',n:'Holzfällerinnen',cnt:state.workers-1},res:{i:'🪵',n:'Holz',stock:state.wood,cap:capacity(),in:chop*chopGain(),out:cut*10},sell:{i:'🚛',n:'Holzhandel',amt:mill,price:millPrice(),first:true}},
      {box:'planksBox',raw:{i:'🪵',n:'Holz',use:cut*10},
       prod:{i:'🏭',n:'Sägewerk',cnt:state.carpentry},res:{i:'🪚',n:'Bretter',stock:state.planks,in:cut*procOut('cut'),out:craft*4},sell:{i:'🏬',n:'Baumarkt',amt:pl,price:pPlank}},
      {box:'furnBox',raw:{i:'🪚',n:'Bretter',use:craft*4},
       prod:{i:'🛖',n:'Tischlerei',cnt:state.carpenters},res:{i:'🪑',n:'Möbel',stock:state.furn,in:craft*procOut('craft'),out:0},sell:{i:'🏢',n:'Möbelhaus',amt:fu,price:pFurn}}
    ];
    // head of the chain, left of the first stage: N = node (a material), E = edge (who turns it into the next), 'raw' = the row's raw node
    const plant=state.autoPlant?state.foresters*robotMult():0;
    R[0].pre=[{t:'n',i:'🌰',n:'Samen',l:[['Einkauf ',SEED_PRICE,f1,' Taler/Stück']]},
      {t:'e',i:'🧑‍🌾',n:'Försterinnen',cnt:state.foresters,l:[['+',plant,f1,' Setzlinge/Takt']]},
      {t:'n',i:'🌱',n:'Setzlinge',l:[['',state.saplings,fmtN,'']]},
      {t:'e',i:'⏳',n:'wachsen',l:[['+',Math.ceil(state.saplings/2),f1,' Bäume/Takt']]},'raw'];
    return R;
  }
  function fieldRows(){
    const sheared=state.autoShear?state.shepherds*shearAmt():0,spinCap=state.autoSpin?state.spinneries*PROC.fSpin.batch:0,hall=state.autoWool?state.halls*hallRate()*adAuto('field'):0;
    const fleeceIn=state.sheep*BREED_MULT[Math.min(state.merino,7)]*Math.min(1,fFed);
    const woolIn=Math.min(sheared,state.fleece+fleeceIn),spinRun=Math.min(spinCap,woolIn+state.wool);
    const yarnIn=Math.floor(spinRun/PROC.fSpin.batch)*procOut('fSpin'),knitCap=state.autoKnit?state.knitters*4:0,knitRun=Math.min(knitCap,yarnIn+state.yarn);
    const swIn=Math.floor(knitRun/4)*procOut('fKnit'),dealY=state.autoDeal?state.fdealers*8*adAuto('field'):0,dealS=state.autoDealS?state.fdealers*2*adAuto('field'):0;
    // Rohstoff is the grass: the sheep eat it and grow wool, the Schäferinnen shear it (wool still on the sheep is no stock of its own here)
    const grassIn=1+Math.floor(state.grass*0.05)+(state.autoSow?state.sowers*5*sowN():0);
    const R=[
      {box:'fwoolBox',raw:{i:'🌾',n:'Gras',stock:state.grass,cap:grassCap(),in:grassIn,use:0.5*state.sheep,sub:'gefressen von 🐑 '+fmtN(state.sheep)+' Schafen'},
       prod:{i:'✂️',n:'Schäferinnen',cnt:state.shepherds},res:{i:'🧶',n:'Wolle',stock:state.wool,in:woolIn,out:spinCap},sell:{i:'🏚️',n:'Wollhalle',amt:hall,price:hallPrice()}},
      {box:'fyarnBox',raw:{i:'🧶',n:'Wolle',use:spinRun},
       prod:{i:'🏭',n:'Spinnerei',cnt:state.spinneries},res:{i:'🪢',n:'Garn',stock:state.yarn,in:yarnIn,out:knitCap},sell:{i:'🛒',n:'Wollhändlerin',amt:dealY,price:pYarn}},
      {box:'fsweaterBox',raw:{i:'🪢',n:'Garn',use:knitRun},
       prod:{i:'🪡',n:'Strickerei',cnt:state.knitters},res:{i:'🧥',n:'Pullover',stock:state.sweater,in:swIn,out:0},sell:{i:'🛒',n:'Wollhändlerin',amt:dealS,price:pSweater}}
    ];
    const sow=state.autoSow?state.sowers*5*sowN():0;
    R[0].pre=[{t:'n',i:'🌰',n:'Grassamen',l:[['Einkauf ',GRASS_PRICE,f1,' Taler/Stück']]},
      {t:'e',i:'🌾',n:'Säerinnen',cnt:state.sowers,l:[['+',sow,f1,' Gras/Takt']]},'raw',
      {t:'e',i:'🐑',n:'Schafe fressen',cnt:state.sheep,l:[['+',fleeceIn,f1,' Wolle wächst/Takt']]},
      {t:'n',i:'🐑',n:'Wolle am Schaf',l:[['',Math.floor(state.fleece),fmtN,'']]}];
    return R;
  }
  function beesRows(){
    const gather=state.autoBGather?state.beekeepers*bGatherAmt():0,spinCap=state.autoBSpin?state.centrifuges*5:0,hall=state.autoNectar?state.nhalls*nhRate()*adAuto('bees'):0;
    const nectarIn=Math.min(gather,state.store+state.hives*nectarMult()),spinRun=Math.min(spinCap,nectarIn+state.nectar);
    const honeyIn=Math.floor(spinRun/5)*procOut('bSpin'),fillCap=state.autoBFill?state.fillers*4:0,fillRun=Math.min(fillCap,honeyIn+state.honey);
    const jarIn=Math.floor(fillRun/4)*procOut('bFill'),dealH=state.autoBDeal?state.bdealers*8*adAuto('bees'):0,dealJ=state.autoBDealJ?state.bdealers*2*adAuto('bees'):0;
    const R=[
      {box:'bnectarBox',raw:{i:'🐝',n:'Bienenstand',stock:state.store,cap:state.hives*20,in:state.hives*nectarMult(),use:nectarIn,sub:'🌼 '+fmtN(Math.floor(state.flowers))+' / '+fmtN(flowerCap())+' Blumen'},
       prod:{i:'🧑‍🌾',n:'Imkerinnen',cnt:state.beekeepers},res:{i:'💧',n:'Nektar',stock:state.nectar,in:nectarIn,out:spinCap},sell:{i:'🏚️',n:'Nektarhalle',amt:hall,price:3.9}},
      {box:'bhoneyBox',raw:{i:'💧',n:'Nektar',use:spinRun},
       prod:{i:'🏭',n:'Schleuderei',cnt:state.centrifuges},res:{i:'🍯',n:'Honig',stock:state.honey,in:honeyIn,out:fillCap},sell:{i:'🛒',n:'Honig-Händlerin',amt:dealH,price:pHoney}},
      {box:'bjarsBox',raw:{i:'🍯',n:'Honig',use:fillRun},
       prod:{i:'🫙',n:'Abfüllerei',cnt:state.fillers},res:{i:'🫙',n:'Gläser',stock:state.jars,in:jarIn,out:0},sell:{i:'🛒',n:'Honig-Händlerin',amt:dealJ,price:pJar}}
    ];
    const sow=state.autoBSow?state.gardeners*5*bSowN():0;
    R[0].pre=[{t:'n',i:'🌰',n:'Blumensamen',l:[['Einkauf ',FLOWER_PRICE,f1,' Taler/Stück']]},
      {t:'e',i:'🌻',n:'Gärtnerinnen',cnt:state.gardeners,l:[['+',sow,f1,' Blumen/Takt']]},
      {t:'n',i:'🌼',n:'Blüten',l:[['',Math.floor(state.flowers),fmtN,' / '+fmtN(flowerCap())]]},
      {t:'e',i:'🐝',n:'Völker',cnt:state.hives,l:[['+',state.hives*nectarMult(),f1,' Nektar/Takt']]},'raw'];
    return R;
  }
  function corpRows(){
    const meet=state.autoIntern?state.interns:0,slide=state.autoSlide?state.slideStaff:0,strat=state.autoStrat?state.stratStaff:0,found=state.autoFound?state.founders:0;
    const rows=[
      {box:'csynBox',raw:{i:'🗓️',n:'Meetings',use:meet,sub:'+'+fmtN(meetGain())+' je Meeting · '+fmtN(meetCost())+' Taler'},
       prod:{i:'🧑‍💼',n:'Praktikantinnen',cnt:state.interns},res:{i:'💡',n:'Ideen',stock:state.syn,in:meet*meetGain(),out:slide*PROC.cSlide.batch},sell:{i:'👩‍💼',n:'Sekretärin',amt:state.autoSec?secCap():0,price:pSyn()}},
      {box:'cfolBox',raw:{i:'💡',n:'Ideen',use:slide*PROC.cSlide.batch},
       prod:{i:'📑',n:'Pitch-Praktikantinnen',cnt:state.slideStaff},res:{i:'📑',n:'Pitch-Decks',stock:state.folien,in:slide*procOut('cSlide'),out:strat*PROC.cStrat.batch},sell:{i:'🧮',n:'Investoren',amt:state.autoCtrl?10*state.controller:0,price:pFolie()}},
      {box:'cstratBox',raw:{i:'📑',n:'Pitch-Decks',use:strat*PROC.cStrat.batch},
       prod:{i:'📘',n:'Strategieberaterinnen',cnt:state.stratStaff},res:{i:'📘',n:'Businesspläne',stock:state.strat,in:strat*procOut('cStrat'),out:found*PROC.cFound.batch},sell:{i:'🧮',n:'Franchise',amt:state.autoCtrlS?5*state.controller:0,price:pStrat()}},
      {box:'cstartBox',raw:{i:'📘',n:'Businesspläne',use:found*PROC.cFound.batch,sub:'+ 🪑 Möbel, 🧥 Pullover, 🫙 Honig'},
       prod:{i:'🚀',n:'Gründerinnen',cnt:state.founders},res:{i:'🚀',n:'Startups',stock:state.startups,in:found*procOut('cFound'),out:0},sell:{i:'🔔',n:'Exit',amt:state.autoBank?2*state.bankers:0,price:pExit()}}
    ];
    rows[0].pre=[{t:'n',i:'🗓️',n:'Meeting',l:[['Kosten ',meetCost(),fmtN,' Taler/Meeting']]}];
    // branches sell the goods of the other worlds under the corporate brand (the goods come from there, so no stock flow here)
    const HOME={furn:['🌲','Wald','🪑'],sweater:['🐑','Feld','🧥'],jars:['🐝','Imkerei','🫙']},SHOP={brM:['🏬','Möbelhäuser'],brF:['🛍️','Modehäuser'],brC:['☕','Cafés']};
    for(const [k,a,stock,bk,per,price,label] of BRANCHES){
      if(!state[k])continue;const [hi,hn,gi]=HOME[stock];
      rows.push({raw:{i:hi,n:'aus '+hn},prod:{i:'🏷️',n:'Marke',note:'Preis ×'+f1(BR_MULT[Math.min(state[bk],6)])},res:{i:gi,n:label,stock:state[stock],ext:true},sell:{i:SHOP[k][0],n:SHOP[k][1],amt:state[a]?per*state[k]:0,price:price*BR_MULT[Math.min(state[bk],6)]}});
    }
    return rows;
  }
  const CHAINS={forest:[forestRows,'forestWorld'],field:[fieldRows,'fieldWorld'],bees:[beesRows,'beesWorld'],corp:[corpRows,'corpWorld']};
  // used by the Vorstandsrunde (assets/corp.js) to rate upgrades
  window.flowRows=w=>CHAINS[w][0]();window.flowBought=(u,f)=>bought(u,f);
  // a seller of a middle stage only gets what the next stage leaves (except the Holzhandel, see forestRows): its capacity is no demand
  function status(n){
    const demand=n.out+(n.first||!n.out?n.sell||0:0);
    if(demand>0&&n.in<demand*0.8&&n.stock<demand*2)return 'short';
    if(n.in>demand*1.2&&(n.cap?n.stock>=n.cap*0.9:n.stock>n.in*15))return 'full';
    return '';
  }
  const badge=st=>st==='short'?'<u>Engpass</u>':st==='full'?'<u>Überschuss</u>':'';
  // Preview: hovering an upgrade card (mouse only) shows the flow as if that card were bought once more. The state is changed
  // for a moment and restored right away, so the numbers come from the game's own formulas (like the card stats).
  let pv=null;
  function bought(u,f){
    const o={...state};
    try{state[u.id]++;if(u.id==='sheepBought'||u.id==='hiveBought')u.onBuy();return f()}finally{Object.assign(state,o)}
  }
  const vis=r=>!r.box||!document.getElementById(r.box).hidden;
  // The chain as cells of a grid (materials = nodes, who turns one into the next = edges, sales = end of a branch):
  //   [Samen] ➜ Försterinnen ➜ [Setzlinge] ➜ … ➜ [Holz] ➜ Holzhandel ➜ (🪙 Taler)
  //                                              ⬇ Sägewerk
  //                                            [Bretter] ➜ Baumarkt ➜ (🪙 Taler)
  // Every cell has a key and number lines [pre, value, format, post], so the preview can show "old ➜ new" per cell.
  function cells(w,rows){
    const out=[],r0=rows[0],pre=r0.pre||['raw'],mc=pre.length+2;
    const rawNode=r=>{const st=r.raw.in!==undefined?status({in:r.raw.in,out:r.raw.use,stock:r.raw.stock,cap:r.raw.cap}):'';
      return {t:'n',i:r.raw.i,n:r.raw.n,st,l:[['',Math.floor(r.raw.stock||0),fmtN,r.raw.cap?' / '+fmtN(r.raw.cap):''],['−',r.raw.use||0,f1,' /Takt verbraucht']]}};
    const prodEdge=(r,down)=>{const p=r.prod,l=[];if(down&&r.raw.use)l.push(['−',r.raw.use,f1,' '+r.raw.n]);l.push(['+',r.res.in||0,f1,' '+r.res.n+'/Takt']);
      return {t:'e',down,i:p.i,n:p.n,cnt:p.cnt,sub:down?p.sub||r.raw.sub:p.sub,l}};
    const resNode=r=>({t:'n',i:r.res.i,n:r.res.n,st:r.res.ext?'':status({...r.res,sell:r.sell?r.sell.amt:0,first:r.sell&&r.sell.first}),l:[['',Math.floor(r.res.stock||0),fmtN,r.res.cap?' / '+fmtN(r.res.cap):'']]});
    const sale=(r,row,key)=>{const s=r.sell,amt=s&&s.amt>0?Math.max(0,Math.min(s.amt,(r.res.stock||0)+(r.res.in||0)-(s.first?0:r.res.out||0))):0;
      out.push({k:key+'>e',r:row,c:mc+1,t:'e',i:s?s.i:'🪙',n:s?s.n:'Verkauf',off:!amt,l:amt?[['',amt,f1,' /Takt']]:[['nur von Hand','',String,'']]});
      out.push({k:key+'>s',r:row,c:mc+2,t:'s',i:'🪙',n:'Taler',sale:amt*(s?s.price:0),l:[['à ',s?s.price:0,f1,''],['= ',amt*(s?s.price:0),f1,' /Takt']]})};
    pre.forEach((x,c)=>{const cell=x==='raw'?rawNode(r0):x;out.push({...cell,k:'h'+c,r:1,c:c+1})});
    out.push({...prodEdge(r0,false),k:'h'+pre.length,r:1,c:pre.length+1});
    let row=1;
    rows.forEach((r,i)=>{
      if(r.res.ext)return;
      const key='m:'+r.res.n;
      if(i>0){row++;out.push({...prodEdge(r,true),k:key+'^',r:row,c:mc});row++}
      out.push({...resNode(r),k:key,r:row,c:mc});sale(r,row,key);
    });
    // branches of the corporation: goods from the other worlds, sold under the brand
    for(const r of rows.filter(r=>r.res.ext)){row++;const key='x:'+r.sell.n;
      out.push({t:'e',k:key+'<',r:row,c:mc-1,i:r.raw.i,n:r.raw.n,l:[[r.prod.note,'',String,'']]});
      out.push({...resNode(r),k:key,r:row,c:mc});sale(r,row,key)}
    return {cells:out,cols:mc+2};
  }
  let hit=false;
  // value now, or "old ➜ new" when the preview changes it
  const D=(a,b,f=f1)=>{if(a===undefined||a===b||f(a)===f(b))return f(b);hit=true;return '<s>'+f(a)+'</s>➜<ins>'+f(b)+'</ins>'};
  const cellHtml=(x,o)=>{hit=false;
    const lines=x.l.map((l,j)=>l[0]+D(o&&o.l[j]?o.l[j][1]:undefined,l[1],l[2])+l[3]);
    const cnt=x.cnt!==undefined?'<span class="cnt">×'+D(o?o.cnt:undefined,x.cnt,fmtN)+'</span>':'';
    const head='<b>'+(x.t==='e'?(x.down?'⬇ ':'➜ '):'')+x.i+' '+x.n+'</b>'+cnt;
    const body=lines.map(t=>'<span>'+t+'</span>').join('')+(x.sub?'<small>'+x.sub+'</small>':'')+badge(x.st||'');
    return '<div class="fc f'+x.t+(x.down?' down':'')+(x.off?' off':'')+(x.st?' '+x.st:'')+(hit?' chg':'')+'" style="grid-row:'+x.r+';grid-column:'+x.c+'">'+head+body+'</div>'};
  function html(w){
    const get=CHAINS[w][0],now=get(),u=pv&&!pv.delay&&!isMaxed(pv)?pv:null,rows0=u?bought(u,get):now;
    const shown=new Set(now.filter(vis).map(r=>r.res.n));
    // a line that is still hidden shows up when the previewed card starts it (e.g. the first Sägewerk)
    const keep=rows=>rows.filter((r,i)=>i===0||shown.has(r.res.n)||(u&&r.prod.cnt>0&&!(now[i]&&now[i].prod.cnt>0)));
    if(!keep(rows0).length||!vis(rows0[0]))return '<div class="flowfoot">Noch keine Produktion in dieser Welt.</div>';
    const A=cells(w,keep(now)),B=u?cells(w,keep(rows0)):A,old=new Map(A.cells.map(x=>[x.k,x]));
    let h='<div class="pflow" style="grid-template-columns:repeat('+B.cols+',minmax(0,1fr))">',any=false,inc=0,inc0=0;
    for(const x of B.cells){const o=u?old.get(x.k)||null:null;const c=cellHtml(x,o);if(c.includes(' chg"'))any=true;h+=c;if(x.t==='s')inc+=x.sale}
    for(const x of A.cells)if(x.t==='s')inc0+=x.sale;
    hit=false;const tot=D(u?inc0:undefined,inc,x=>fmtN(Math.round(x)));
    const head=u?'<div class="fprev">Vorschau: '+u.icon+' '+cardName(u)+(any||hit?' · blau = ändert sich':' · ändert hier nichts')+'</div>':'';
    return head+h+'</div><div class="flowfoot">Pro Takt · automatischer Verkauf ≈ '+tot+' Taler · ➜ wer verarbeitet/verkauft · rot = Engpass, orange = Überschuss</div>';
  }
  const upds=[];
  function mount(w){
    const host=document.getElementById(CHAINS[w][1]);
    if(!host||host.querySelector('.flowbtn'))return;
    const btn=document.createElement('button');btn.className='flowbtn';btn.textContent='🔀';btn.title='Prozessübersicht: der Weg vom Rohstoff bis zum Verkauf (Maus über einen Ausbau zeigt die Wirkung)';
    const view=document.createElement('div');view.className='flowview';view.hidden=true;
    const upd=()=>{if(!view.hidden)view.innerHTML=html(w)};
    // while the overview is open the scene sticks below the top bar, so it stays in sight next to the upgrade cards
    btn.addEventListener('click',()=>{view.hidden=!view.hidden;btn.classList.toggle('on',!view.hidden);host.classList.toggle('flowon',!view.hidden);upd()});
    host.append(view,btn);setInterval(upd,1000);upds.push(upd);
  }
  const cardOf=b=>{for(const [id,els] of upgradeEls)if(els.some(x=>x.btn===b))return upgrades.find(x=>x.id===id);return null};
  const setPv=u=>{if(u!==pv){pv=u;upds.forEach(f=>f())}};
  document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const b=e.target.closest&&e.target.closest('.upgrade');setPv(b?cardOf(b):null)});
  document.addEventListener('pointerout',e=>{if(!e.relatedTarget)setPv(null)});
  for(const w in CHAINS)mount(w);
})();
