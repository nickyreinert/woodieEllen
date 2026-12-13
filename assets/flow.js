// Process chart: the info button (ⓘ) in the field and bee scene swaps the picture for a flow chart of the production chain.
// Every node shows its stock, what flows in per tick, what the next stages could take (capacity) and what sale brings in;
// red = the consumers starve (bottleneck), orange = the stock piles up (surplus). Numbers are per tick at full attention.
(function(){
  const f1=n=>n>=100?fmtN(Math.round(n)):(Math.round(n*10)/10).toString().replace('.',',');
  function fieldChain(){
    const sow=state.autoSow?state.sowers*5*sowN():0;
    const sheared=state.shepherds*shearAmt(),spinCap=state.spinneries*5,hall=state.halls*hallRate()*adAuto('field');
    const fleeceIn=state.sheep*BREED_MULT[Math.min(state.merino,7)]*Math.min(1,fFed);
    const woolIn=Math.min(sheared,state.fleece+fleeceIn),spinRun=Math.min(spinCap,woolIn+state.wool);
    const yarnIn=Math.floor(spinRun/5)*procOut('fSpin'),knitCap=state.knitters*4,dealY=state.fdealers*8*adAuto('field');
    const swIn=Math.floor(Math.min(knitCap,yarnIn+state.yarn)/4)*procOut('fKnit'),dealS=state.fdealers*2*adAuto('field');
    return [
      {i:'🌱',n:'Gras',stock:state.grass,cap:grassCap(),in:1+state.grass*0.05+sow,out:0.5*state.sheep,outL:'gefressen'},
      {i:'🐑',n:'Vlies',stock:state.fleece,cap:state.sheep*20,in:fleeceIn,out:sheared,outL:'geschoren'},
      {i:'✂️',n:'Wolle',stock:state.wool,in:woolIn,out:spinCap,outL:'zu Garn',sell:hall,price:hallPrice()},
      {i:'🧵',n:'Garn',stock:state.yarn,in:yarnIn,out:knitCap,outL:'zu Pullovern',sell:dealY,price:pYarn},
      {i:'🧥',n:'Pullover',stock:state.sweater,in:swIn,out:0,sell:dealS,price:pSweater}
    ];
  }
  function beesChain(){
    const sow=state.autoBSow?state.gardeners*5*bSowN():0;
    const need=0.5*state.hives,gather=state.beekeepers*bGatherAmt(),spinCap=state.centrifuges*5,hall=state.nhalls*nhRate()*adAuto('bees');
    const nectarIn=Math.min(gather,state.store+state.hives*nectarMult()),spinRun=Math.min(spinCap,nectarIn+state.nectar);
    const honeyIn=Math.floor(spinRun/5)*procOut('bSpin'),fillCap=state.fillers*4,dealH=state.bdealers*8*adAuto('bees');
    const jarIn=Math.floor(Math.min(fillCap,honeyIn+state.honey)/4)*procOut('bFill'),dealJ=state.bdealers*2*adAuto('bees');
    return [
      {i:'🌼',n:'Blumen',stock:state.flowers,cap:flowerCap(),in:1+state.flowers*0.05+sow,out:need,outL:'gefressen'},
      {i:'🐝',n:'Lager',stock:state.store,cap:state.hives*20,in:state.hives*nectarMult(),out:gather,outL:'gesammelt'},
      {i:'💧',n:'Nektar',stock:state.nectar,in:nectarIn,out:spinCap,outL:'zu Honig',sell:hall,price:3.9},
      {i:'🍯',n:'Honig',stock:state.honey,in:honeyIn,out:fillCap,outL:'in Gläser',sell:dealH,price:pHoney},
      {i:'🫙',n:'Gläser',stock:state.jars,in:jarIn,out:0,sell:dealJ,price:pJar}
    ];
  }
  const CHAINS={field:[fieldChain,'fieldWorld'],bees:[beesChain,'beesWorld']};
  function status(n){
    const demand=n.out+(n.sell||0);
    if(demand>0&&n.in<demand*0.8&&n.stock<demand*2)return 'short';
    if(n.in>demand*1.2&&(n.cap?n.stock>=n.cap*0.9:n.stock>n.in*15))return 'full';
    return '';
  }
  function html(w){
    const nodes=CHAINS[w][0](),income=nodes.reduce((a,n)=>a+(n.sell?Math.min(n.sell,n.stock+n.in)*n.price:0),0);
    let h='<div class="flowrow">';
    nodes.forEach((n,k)=>{
      const st=status(n);
      h+='<div class="fnode '+st+'"><b>'+n.i+' '+n.n+'</b><span>'+fmtN(Math.floor(n.stock))+(n.cap?' / '+fmtN(n.cap):'')+'</span>'
        +'<em class="fin">▲ +'+f1(n.in)+'</em>'
        +(n.out?'<em class="fout">▼ '+f1(n.out)+' '+n.outL+'</em>':'')
        +(n.sell!==undefined?'<em class="fsell">🪙 '+f1(n.sell)+' × '+f1(n.price)+'</em>':'')
        +(st==='short'?'<u>Engpass</u>':st==='full'?'<u>Überschuss</u>':'')+'</div>';
      if(k<nodes.length-1)h+='<i class="farrow">➜</i>';
    });
    return h+'</div><div class="flowfoot">Pro Takt · Verkauf bis ≈ '+fmtN(Math.round(income))+' Taler · rot = Engpass (Abnehmer bekommen zu wenig), orange = Überschuss (Lager staut sich)</div>';
  }
  function mount(w){
    const host=document.getElementById(CHAINS[w][1]);
    if(host.querySelector('.flowbtn'))return;
    const btn=document.createElement('button');btn.className='flowbtn';btn.textContent='ⓘ';btn.title='Prozesskarte: Rohstoffe, Verbrauch und Engpässe anzeigen';
    const view=document.createElement('div');view.className='flowview';view.hidden=true;
    const upd=()=>{if(!view.hidden)view.innerHTML=html(w)};
    btn.addEventListener('click',()=>{view.hidden=!view.hidden;btn.classList.toggle('on',!view.hidden);upd()});
    host.append(view,btn);setInterval(upd,1000);
  }
  for(const w in CHAINS)mount(w);
})();
