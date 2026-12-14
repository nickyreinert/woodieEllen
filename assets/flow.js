// Process overview: the 🔀 button in every world scene swaps the picture for the production flow.
// Same layout in every world: one row per product line, four stages from left to right:
// ① Rohstoff (what goes in) ➜ ② Produktion (who makes it, output per tick) ➜ ③ Ressource (stock) ➜ ④ Taler (automatic sale per tick).
// The next row starts with the resource of the row above. Ressource: red = the consumers starve (Engpass), orange = it piles up (Überschuss).
// Numbers are per tick at full attention; rows appear once their resource is shown in the top bar.
(function(){
  const f1=n=>n>=100?fmtN(Math.round(n)):(Math.round(n*10)/10).toString().replace('.',',');
  function forestRows(){
    const chop=state.autoChop?state.workers-1:0,cut=state.autoSaw?state.carpentry:0,craft=state.autoCraft?state.carpenters:0;
    const mill=state.autoWood?state.mills*millRate()*adAuto('forest','wood'):0,pl=state.autoPlanks?state.dealers*10*adAuto('forest','planks'):0,fu=state.autoFurn?state.furnShop*3*adAuto('forest','furn'):0;
    return [
      {raw:{i:'🌲',n:'Bäume',stock:state.trees,cap:maxTrees(),in:Math.ceil(state.saplings/2),use:chop,sub:'🌱 '+fmtN(state.saplings)+' Setzlinge'},
       prod:{i:'🪓',n:'Holzfällerinnen',cnt:state.workers-1},res:{i:'🪵',n:'Holz',stock:state.wood,cap:capacity(),in:chop*chopGain(),out:cut*10},sell:{i:'🚛',n:'Holzhandel',amt:mill,price:millPrice()}},
      {box:'planksBox',raw:{i:'🪵',n:'Holz',use:cut*10},
       prod:{i:'🏭',n:'Sägewerk',cnt:state.carpentry},res:{i:'🪚',n:'Bretter',stock:state.planks,in:cut*procOut('cut'),out:craft*4},sell:{i:'🏬',n:'Baumarkt',amt:pl,price:pPlank}},
      {box:'furnBox',raw:{i:'🪚',n:'Bretter',use:craft*4},
       prod:{i:'🛖',n:'Tischlerei',cnt:state.carpenters},res:{i:'🪑',n:'Möbel',stock:state.furn,in:craft*procOut('craft'),out:0},sell:{i:'🏢',n:'Möbelhaus',amt:fu,price:pFurn}}
    ];
  }
  function fieldRows(){
    const sheared=state.shepherds*shearAmt(),spinCap=state.spinneries*5,hall=state.halls*hallRate()*adAuto('field');
    const fleeceIn=state.sheep*BREED_MULT[Math.min(state.merino,7)]*Math.min(1,fFed);
    const woolIn=Math.min(sheared,state.fleece+fleeceIn),spinRun=Math.min(spinCap,woolIn+state.wool);
    const yarnIn=Math.floor(spinRun/5)*procOut('fSpin'),knitCap=state.knitters*4,knitRun=Math.min(knitCap,yarnIn+state.yarn);
    const swIn=Math.floor(knitRun/4)*procOut('fKnit'),dealY=state.fdealers*8*adAuto('field'),dealS=state.fdealers*2*adAuto('field');
    return [
      {box:'fwoolBox',raw:{i:'🐑',n:'Vlies',stock:state.fleece,cap:state.sheep*20,in:fleeceIn,use:woolIn,sub:'🌾 '+fmtN(Math.floor(state.grass))+' / '+fmtN(grassCap())+' Gras'},
       prod:{i:'✂️',n:'Schäferinnen',cnt:state.shepherds},res:{i:'🧶',n:'Wolle',stock:state.wool,in:woolIn,out:spinCap},sell:{i:'🏚️',n:'Wollhalle',amt:hall,price:hallPrice()}},
      {box:'fyarnBox',raw:{i:'🧶',n:'Wolle',use:spinRun},
       prod:{i:'🏭',n:'Spinnerei',cnt:state.spinneries},res:{i:'🪢',n:'Garn',stock:state.yarn,in:yarnIn,out:knitCap},sell:{i:'🛒',n:'Wollhändlerin',amt:dealY,price:pYarn}},
      {box:'fsweaterBox',raw:{i:'🪢',n:'Garn',use:knitRun},
       prod:{i:'🪡',n:'Strickerei',cnt:state.knitters},res:{i:'🧥',n:'Pullover',stock:state.sweater,in:swIn,out:0},sell:{i:'🛒',n:'Wollhändlerin',amt:dealS,price:pSweater}}
    ];
  }
  function beesRows(){
    const gather=state.beekeepers*bGatherAmt(),spinCap=state.centrifuges*5,hall=state.nhalls*nhRate()*adAuto('bees');
    const nectarIn=Math.min(gather,state.store+state.hives*nectarMult()),spinRun=Math.min(spinCap,nectarIn+state.nectar);
    const honeyIn=Math.floor(spinRun/5)*procOut('bSpin'),fillCap=state.fillers*4,fillRun=Math.min(fillCap,honeyIn+state.honey);
    const jarIn=Math.floor(fillRun/4)*procOut('bFill'),dealH=state.bdealers*8*adAuto('bees'),dealJ=state.bdealers*2*adAuto('bees');
    return [
      {box:'bnectarBox',raw:{i:'🐝',n:'Bienenstand',stock:state.store,cap:state.hives*20,in:state.hives*nectarMult(),use:nectarIn,sub:'🌼 '+fmtN(Math.floor(state.flowers))+' / '+fmtN(flowerCap())+' Blumen'},
       prod:{i:'🧑‍🌾',n:'Imkerinnen',cnt:state.beekeepers},res:{i:'💧',n:'Nektar',stock:state.nectar,in:nectarIn,out:spinCap},sell:{i:'🏚️',n:'Nektarhalle',amt:hall,price:3.9}},
      {box:'bhoneyBox',raw:{i:'💧',n:'Nektar',use:spinRun},
       prod:{i:'🏭',n:'Schleuderei',cnt:state.centrifuges},res:{i:'🍯',n:'Honig',stock:state.honey,in:honeyIn,out:fillCap},sell:{i:'🛒',n:'Honig-Händlerin',amt:dealH,price:pHoney}},
      {box:'bjarsBox',raw:{i:'🍯',n:'Honig',use:fillRun},
       prod:{i:'🫙',n:'Abfüllerei',cnt:state.fillers},res:{i:'🫙',n:'Gläser',stock:state.jars,in:jarIn,out:0},sell:{i:'🛒',n:'Honig-Händlerin',amt:dealJ,price:pJar}}
    ];
  }
  function corpRows(){
    const meet=state.autoIntern?state.interns:0,slide=state.autoSlide?state.slideStaff:0,strat=state.autoStrat?state.stratStaff:0;
    const rows=[
      {box:'csynBox',raw:{i:'🗓️',n:'Meetings',use:meet,sub:'+'+fmtN(meetGain())+' je Meeting · '+fmtN(meetCost())+' Taler'},
       prod:{i:'🧑‍💼',n:'Praktikantinnen',cnt:state.interns},res:{i:'🤝',n:'Synergien',stock:state.syn,in:meet*meetGain(),out:slide*5},sell:{i:'👩‍💼',n:'Sekretärin',amt:state.autoSec?secCap():0,price:pSyn()}},
      {box:'cfolBox',raw:{i:'🤝',n:'Synergien',use:slide*5},
       prod:{i:'📑',n:'Folien-Praktikantinnen',cnt:state.slideStaff},res:{i:'📑',n:'Folien',stock:state.folien,in:slide*procOut('cSlide'),out:strat*4},sell:{i:'🧮',n:'Controllerin',amt:state.autoCtrl?10*state.controller:0,price:pFolie()}},
      {box:'cstratBox',raw:{i:'📑',n:'Folien',use:strat*4},
       prod:{i:'📈',n:'Strategieberaterinnen',cnt:state.stratStaff},res:{i:'📈',n:'Strategien',stock:state.strat,in:strat*procOut('cStrat'),out:0},sell:{i:'🧮',n:'Controllerin',amt:state.autoCtrlS?5*state.controller:0,price:pStrat()}}
    ];
    // branches sell the goods of the other worlds under the corporate brand (the goods come from there, so no stock flow here)
    const HOME={furn:['🌲','Wald','🪑'],sweater:['🐑','Feld','🧥'],jars:['🐝','Imkerei','🫙']},SHOP={brM:['🏬','Möbelhäuser'],brF:['🛍️','Modehäuser'],brC:['☕','Cafés']};
    for(const [k,a,stock,bk,per,price,label] of BRANCHES){
      if(!state[k])continue;const [hi,hn,gi]=HOME[stock];
      rows.push({raw:{i:hi,n:'aus '+hn},prod:{i:'🏷️',n:'Marke',note:'Preis ×'+f1(BR_MULT[Math.min(state[bk],6)])},res:{i:gi,n:label,stock:state[stock],ext:true},sell:{i:SHOP[k][0],n:SHOP[k][1],amt:state[a]?per*state[k]:0,price:price*BR_MULT[Math.min(state[bk],6)]}});
    }
    return rows;
  }
  const CHAINS={forest:[forestRows,'forestWorld'],field:[fieldRows,'fieldWorld'],bees:[beesRows,'beesWorld'],corp:[corpRows,'corpWorld']};
  function status(n){
    const demand=n.out+(n.sell||0);
    if(demand>0&&n.in<demand*0.8&&n.stock<demand*2)return 'short';
    if(n.in>demand*1.2&&(n.cap?n.stock>=n.cap*0.9:n.stock>n.in*15))return 'full';
    return '';
  }
  const amount=x=>x.stock===undefined?'':'<span>'+fmtN(Math.floor(x.stock))+(x.cap?' / '+fmtN(x.cap):'')+'</span>';
  const badge=st=>st==='short'?'<u>Engpass</u>':st==='full'?'<u>Überschuss</u>':'';
  function html(w){
    const rows=CHAINS[w][0]().filter(r=>!r.box||!document.getElementById(r.box).hidden);
    if(!rows.length)return '<div class="flowfoot">Noch keine Produktion in dieser Welt.</div>';
    let income=0,h='<div class="fgrid"><b class="fh">① Rohstoff</b><i></i><b class="fh">② Produktion</b><i></i><b class="fh">③ Ressource</b><i></i><b class="fh">④ Taler</b>';
    for(const r of rows){
      const {raw,prod,res,sell}=r,sale=sell&&sell.amt>0?Math.min(sell.amt,res.stock+(res.in||0))*sell.price:0;income+=sale;
      const rst=raw.in!==undefined?status({in:raw.in,out:raw.use,stock:raw.stock,cap:raw.cap}):'',st=res.ext?'':status({...res,sell:sell?sell.amt:0});
      h+='<div class="fnode fraw '+rst+'"><b>'+raw.i+' '+raw.n+'</b>'+amount(raw)+(raw.sub?'<small>'+raw.sub+'</small>':'')+(raw.use?'<em>'+f1(raw.use)+' / Takt</em>':'')+badge(rst)+'</div><i>➜</i>'
        +'<div class="fnode fprod"><b>'+prod.i+' '+prod.n+'</b>'+(prod.cnt!==undefined?'<span>×'+fmtN(prod.cnt)+'</span>':prod.note?'<span>'+prod.note+'</span>':'')+(res.ext?'':'<em class="fin">+'+f1(res.in)+' / Takt</em>')+'</div><i>➜</i>'
        +'<div class="fnode fres '+st+'"><b>'+res.i+' '+res.n+'</b>'+amount(res)+badge(st)+'</div><i>➜</i>'
        +(sell&&sell.amt>0?'<div class="fnode ftal"><b>'+sell.i+' '+sell.n+'</b><span>'+f1(Math.min(sell.amt,res.stock+(res.in||0)))+' × '+f1(sell.price)+'</span><em>= '+f1(sale)+' 🪙</em></div>'
          :'<div class="fnode ftal off"><b>🪙 '+(sell?sell.n:'Verkauf')+'</b><span>nur von Hand</span></div>');
    }
    return h+'</div><div class="flowfoot">Pro Takt · automatischer Verkauf ≈ '+fmtN(Math.round(income))+' Taler · rot = Engpass, orange = Überschuss</div>';
  }
  function mount(w){
    const host=document.getElementById(CHAINS[w][1]);
    if(!host||host.querySelector('.flowbtn'))return;
    const btn=document.createElement('button');btn.className='flowbtn';btn.textContent='🔀';btn.title='Prozessübersicht: Rohstoff ➜ Produktion ➜ Ressource ➜ Taler';
    const view=document.createElement('div');view.className='flowview';view.hidden=true;
    const upd=()=>{if(!view.hidden)view.innerHTML=html(w)};
    btn.addEventListener('click',()=>{view.hidden=!view.hidden;btn.classList.toggle('on',!view.hidden);upd()});
    host.append(view,btn);setInterval(upd,1000);
  }
  for(const w in CHAINS)mount(w);
})();
