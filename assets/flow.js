// Process chart: the process-tree button in every world scene swaps the picture for the production chain. Each stage is a node; the arrow to the next stage carries the amount processed per tick, the branch below a node is the alternative: sell it.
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
  function forestChain(){
    const am=1,hasP=!document.getElementById('planksBox').hidden,hasF=!document.getElementById('furnBox').hidden;
    const plant=state.autoPlant?state.foresters:0,chop=state.autoChop?state.workers-1:0;
    const cut=state.autoSaw?state.carpentry:0,craft=state.autoCraft?state.carpenters:0;
    const mill=state.autoWood?state.mills*millRate()*adAuto('forest','wood'):0,pl=state.autoPlanks?state.dealers*10*adAuto('forest','planks'):0,fu=state.autoFurn?state.furnShop*3*adAuto('forest','furn'):0;
    const woodIn=chop*chopGain(),plankIn=cut*procOut('cut'),furnIn=craft*procOut('craft');
    const out=[
      {i:'🌱',n:'Setzling',stock:state.saplings,in:plant,out:Math.ceil(state.saplings/2),outL:'wachsen'},
      {i:'🌲',n:'Baum',stock:state.trees,cap:maxTrees(),in:Math.ceil(state.saplings/2),out:chop,outL:'gefällt'},
      {i:'🪵',n:'Holz',stock:state.wood,cap:capacity(),in:woodIn,out:cut*10,outL:'zu Brettern',sell:mill,price:millPrice()}];
    if(hasP)out.push({i:'🪚',n:'Bretter',stock:state.planks,in:plankIn,out:craft*4,outL:'zu Möbeln',sell:pl,price:pPlank});
    if(hasF)out.push({i:'🪑',n:'Möbel',stock:state.furn,in:furnIn,out:0,sell:fu,price:pFurn});
    return out;
  }
  const CHAINS={forest:[forestChain,'forestWorld'],field:[fieldChain,'fieldWorld'],bees:[beesChain,'beesWorld']};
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
      h+='<div class="fcol"><div class="fnode '+st+'"><b>'+n.i+' '+n.n+'</b><span>'+fmtN(Math.floor(n.stock))+(n.cap?' / '+fmtN(n.cap):'')+'</span>'
        +'<em class="fin">+'+f1(n.in)+' / Takt</em>'+(st==='short'?'<u>Engpass</u>':st==='full'?'<u>Überschuss</u>':'')+'</div>'
        +(n.sell!==undefined?'<i class="fdown">↓</i><div class="fbranch">🪙 verkaufen<br>'+f1(n.sell)+' × '+f1(n.price)+' Taler</div>':'')+'</div>';
      if(k<nodes.length-1)h+='<div class="farrow"><i>➜</i><small>'+(n.out?f1(n.out)+' '+n.outL:'')+'</small></div>';
    });
    return h+'</div><div class="flowfoot">Pro Takt · Verkauf bis ≈ '+fmtN(Math.round(income))+' Taler · ➜ weiterverarbeiten, ↓ verkaufen · rot = Engpass, orange = Überschuss</div>';
  }
  function mount(w){
    const host=document.getElementById(CHAINS[w][1]);
    if(host.querySelector('.flowbtn'))return;
    const btn=document.createElement('button');btn.className='flowbtn';btn.textContent='🔀';btn.title='Prozessbaum: weiterverarbeiten oder verkaufen, Engpässe';
    const view=document.createElement('div');view.className='flowview';view.hidden=true;
    const upd=()=>{if(!view.hidden)view.innerHTML=html(w)};
    btn.addEventListener('click',()=>{view.hidden=!view.hidden;btn.classList.toggle('on',!view.hidden);upd()});
    host.append(view,btn);setInterval(upd,1000);
  }
  for(const w in CHAINS)mount(w);
})();
