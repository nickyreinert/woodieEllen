const $=id=>document.getElementById(id);
// Big numbers stay readable: below 1 Mio full digits, above that Mio/Mrd/Bio/..., beyond that scientific
const UNITNAMES=['','k','Mio','Mrd','Bio','Brd','Trio','Trd'];
const fmtN=n=>{n=Math.floor(n);if(!isFinite(n))return '∞';if(n<1e4)return n.toLocaleString('de-DE');let e=Math.floor(Math.log10(n)/3);if(e>=UNITNAMES.length)return n.toExponential(2).replace('.',',').replace('e+','e');let s=(n/Math.pow(1000,e)).toFixed(1);if(parseFloat(s)>=1000&&e+1<UNITNAMES.length){e++;s=(n/Math.pow(1000,e)).toFixed(1)}return s.replace('.',',').replace(/(,\d*?)0+$/,'$1').replace(/,$/,'')+(e===1?'':' ')+UNITNAMES[e]};
const initial={wood:0,trees:0,saplings:10,coins:100,workers:1,foresters:0,mills:0,storage:0,axe:0,day:1,planted:0,muted:0,land:0,last:0,carpentry:0,planks:0,windbreak:0,watchtower:0,cats:0,fence:0,evNext:0,belt:0,saw:0,stall:0,trader:0,oak:0,robots:0,firmware:0,robotsOff:0,rbNext:0,tischler:0,dealers:0,autoWood:1,autoPlanks:1,carpenters:0,moebel:0,furn:0,autoFurn:1,autoCraft:1,autoPlant:1,autoChop:1,autoSaw:1,cheat:0,woodseal:0,music:1,ambVol:0.5,planter:0,furnShop:0,ads:0,adPlanks:0,adFurn:0,adField:0,adBees:0,xp:0,xpN:0,xpL:0,fxp:0,fxpN:0,fxpL:0,bxp:0,bxpN:0,bxpL:0,cxp:0,cxpN:0,cxpL:0,lkW:0,lkF:0,lkB:0,lkC:0,...FIELD_INITIAL,...BEES_INITIAL,...CORP_INITIAL};
let state={...initial};
const capacity=()=>Math.max(100+state.storage*100,Math.floor(100*Math.pow(1.6,state.storage)));
const maxTrees=()=>20+state.foresters*10+state.land*10;
const SEED_MULT=[1,1.2,1.4,1.7,2.1,2.7,3.5,4.5,6];
const chopGain=()=>Math.floor((5+state.axe*2)*SEED_MULT[Math.min(state.oak,8)]);
const millRate=()=>[2,4,20,50,150][state.belt];
const millPrice=()=>[1.5,2,2.5][state.saw];
// Wage per work step of a hired hand (Holzfäller beyond the first, Förster, Sägewerk, Tischlerei): scales with Holzhandel throughput; only paid when work happens
// The wage keeps the old Fuhrpark curve (2, 4, 8, 16, 32): the bigger later tiers let the trade keep up with the felling, they are no pay rise
const wageAct=()=>0.08*Math.pow(2,state.belt+1)*millPrice();
// Planting buys the sapling: every tree planted (by click or by a Försterin) costs SEED_PRICE coins
const SEED_PRICE=2;
// Werbeagentur: each campaign stage of a world adds one manual sale per tick (sell button cooldown 2 s / sales)
// and +50 % to the automatic sellers. In the forest planks and furniture need their own retraining first.
const adStage=w=>w==='field'?state.adField:w==='bees'?state.adBees:state.ads;
const adSales=(w,p)=>1+(w==='forest'&&((p==='planks'&&!state.adPlanks)||(p==='furn'&&!state.adFurn))?0:adStage(w));
const adAuto=(w,p)=>1+0.5*(adSales(w,p)-1);
const adTag=(w,p)=>adSales(w,p)>1?' · '+adSales(w,p)+'×':'';
const robotMult=()=>Date.now()<state.robotsOff?1:1+0.5*state.robots;
function clampState(){state.wood=Math.min(state.wood,capacity());const over=state.trees+state.saplings-maxTrees();if(over>0){const s=Math.min(over,state.saplings);state.saplings-=s;state.trees-=over-s}}
try{const saved=localStorage.getItem('lumberjack-save-v1');if(saved){const parsed=JSON.parse(saved);for(const k of Object.keys(initial)){if(Number.isFinite(parsed[k])&&parsed[k]>=0)state[k]=parsed[k];}if(!('furnShop' in parsed)&&parsed.dealers>0&&(parsed.carpenters>0||parsed.moebel>0))state.furnShop=Math.min(24,parsed.dealers)}}catch(e){}
try{const p=JSON.parse(localStorage.getItem('lumberjack-save-v1')||'{}');if(!('expand' in p)&&p.regions>0)state.expand=Math.min(5,Math.ceil(p.regions/4))}catch(e){}
for(const [n,o] of Object.entries({autoDealS:'autoDeal',autoBDealJ:'autoBDeal',autoCtrlS:'autoCtrl'})){try{const p=JSON.parse(localStorage.getItem('lumberjack-save-v1')||'{}');if(!(n in p)&&o in p)state[n]=state[o]}catch(e){}}
clampState();
const upgrades=[
{id:'axe',name:'Axt-Upgrade',names:['Stein','Kupfer','Bronze','Eisen','Stahl','Hartstahl','Edelstahl','Silber','Gold','Platin','Titan','Mithril','Obsidian','Diamant','Rubin','Saphir','Smaragd','Meteorit','Adamant','Sternenstahl','Dunkelmaterie','Neutronium','Unobtainium','Antimaterie','Regenbogen','Einhorn','Quanten','Singularitäts','Multiversum','Gott'].map(m=>m+'-Axt'),desc:'Bessere Axt: jeder gefällte Baum bringt mehr Holz',base:25,scale:1.55,max:30,icon:'🪓',res:'wood',mix:[3,0.5],count:()=>state.axe},
{id:'storage',name:'Größeres Lager',desc:'Mehr Platz im Holzlager; ist es voll, wird nicht mehr gefällt',base:45,scale:1.55,max:30,icon:'📦',res:'wood',mix:[3,0.5],count:()=>state.storage},
{id:'mills',name:'Holzhandel',desc:'Verkauft automatisch Holz zum Festpreis, abschaltbar',base:150,scale:1.55,max:30,icon:'🪵',res:'wood',mix:[3,0.5],count:()=>state.mills},
{id:'workers',name:'Weitere Holzfällerin',desc:'Fällt automatisch Bäume, gegen Lohn',base:30,scale:1.5,max:30,icon:'🧔',res:'coins',count:()=>state.workers-1},
{id:'foresters',name:'Försterin einstellen',desc:'Pflanzt Bäume und vergrößert den Wald',base:50,scale:1.5,max:30,icon:'🌱',res:'coins',count:()=>state.foresters},
{id:'land',name:'Land kaufen',desc:'Neue Parzelle: mehr Platz für Bäume',base:80,scale:1.55,max:30,icon:'🏞️',res:'coins',count:()=>state.land,minLevel:2},
{id:'carpentry',name:'Sägewerk',desc:'Sägt automatisch Holz zu Brettern, abschaltbar',base:250,scale:1.7,max:20,icon:'🏭',res:'coins',count:()=>state.carpentry,minLevel:4},
{id:'planter',name:'Pflanzmaschine',icon:'🚜',msg:'Pflanzmaschine läuft! Jeder Klick auf „Pflanzen“ sät jetzt mehr Setzlinge.',count:()=>state.planter,tiers:[
  {lvl:6,c:1500,desc:'Ein Klick auf „Pflanzen“ sät mehrere Setzlinge auf einmal'},
  {lvl:14,c:15000,desc:'Größere Pflanzmaschine: noch mehr Setzlinge pro Klick'},
  {lvl:22,c:150000,desc:'Pflanzroboter-Flotte: die meisten Setzlinge pro Klick'}]},
{id:'dealers',name:'Baumarkt',desc:'Verkauft überzählige Bretter zum Marktpreis, abschaltbar',base:400,scale:1.6,max:24,icon:'🧱',res:'coins',count:()=>state.dealers,minLevel:5},
{id:'furnShop',name:'Möbelhaus',desc:'Verkauft automatisch Möbel zum vollen Marktpreis, abschaltbar',base:3000,scale:1.6,max:24,icon:'🛋️',res:'coins',count:()=>state.furnShop,minLevel:16},
{id:'ads',name:'Werbeagentur',names:['Werbeagentur gründen','Postwurfsendung','Radio-Jingle'],icon:'📢',msg:'Werbeagentur gegründet! Holz verkauft sich jetzt öfter pro Takt.',count:()=>state.ads,tiers:[
  {lvl:3,c:250,desc:'Schild am Waldrand („HOLZ!“): Holz verkauft sich öfter'},
  {lvl:7,c:2000,desc:'Flyer, gelesen von drei Leuten: noch mehr Verkäufe'},
  {lvl:12,c:10000,desc:'Jingle nachts um drei: noch mehr Verkäufe'}]},
{id:'adPlanks',name:'Agentur-Umschulung: Bretter',icon:'🎓',req:()=>state.ads>0,msg:'Die Agentur wirbt jetzt auch für Bretter.',count:()=>state.adPlanks,tiers:[{lvl:6,c:800,desc:'Werbung wirkt auch auf Bretter und Baumärkte'}]},
{id:'adFurn',name:'Agentur-Umschulung: Möbel',icon:'🎓',req:()=>state.ads>0,msg:'Die Agentur wirbt jetzt auch für Möbel.',count:()=>state.adFurn,tiers:[{lvl:17,c:15000,desc:'Werbung wirkt auch auf Möbel und Möbelhäuser'}]},
{id:'tischler',name:'Sägewerk-Weiterbildung',icon:'🎓',msg:'Weiterbildung abgeschlossen! Oben im Forstbetrieb: „Brett sägen“ (Taste F).',count:()=>state.tischler,tiers:[
  {lvl:5,c:400,desc:'Schaltet „Brett sägen“ frei; mehr Bretter je Holz'},
  {lvl:12,c:4000,desc:'Weniger Verschnitt: mehr Bretter je Holz'},
  {lvl:20,c:40000,desc:'Meisterkurs: noch mehr Bretter aus demselben Holz'}]},
{id:'carpenters',name:'Tischlerei',desc:'Baut automatisch Möbel aus Brettern, abschaltbar',base:3500,scale:1.7,max:20,icon:'🪚',res:'coins',count:()=>state.carpenters,minLevel:16},
{id:'moebel',name:'Möbelbau-Weiterbildung',icon:'🛠️',msg:'Weiterbildung abgeschlossen! „Möbel bauen“ (Taste H) ist jetzt freigeschaltet.',count:()=>state.moebel,tiers:[
  {lvl:18,c:12000,desc:'Schaltet „Möbel bauen“ frei; mehr Möbel je Brett'},
  {lvl:26,c:120000,desc:'Weniger Verschnitt: mehr Möbel je Brett'},
  {lvl:34,c:1200000,desc:'Meisterkurs: noch mehr Möbel je Brett'}]},
{id:'windbreak',name:'Windbrecher',desc:'Schützt vor Stürmen, die Bäume umknicken',base:8,scale:1,icon:'🌬️',res:'planks',count:()=>state.windbreak,minLevel:6,max:1,unlock:'Gefahr im Wald! Schutzbauten sind verfügbar.'},
{id:'watchtower',name:'Wachturm',desc:'Schützt vor Feuer im Holzlager',base:12,scale:1,icon:'🗼',res:'planks',count:()=>state.watchtower,minLevel:6,max:1},
{id:'cats',name:'Katzen',desc:'Schützen vor Ungeziefer, das Holz zerfrisst',base:6,scale:1,icon:'🐈',res:'planks',count:()=>state.cats,minLevel:6,max:1},
{id:'fence',name:'Zaun',desc:'Schützt vor Dieben, die Taler stehlen',base:15,scale:1,icon:'🚧',res:'planks',count:()=>state.fence,minLevel:6,max:1},
{id:'woodseal',name:'Zertifizierung',names:['Nachhaltig*','Klimaneutral*','Bio-Holz**','Fair gehandeltes Tropenholz***'],icon:'🌿',count:()=>state.woodseal,tiers:[
  {lvl:8,c:5000,desc:'Siegel hebt alle Holzpreise. *selbst ausgestellt'},
  {lvl:18,c:80000,desc:'*Rauch nicht mitgerechnet'},
  {lvl:28,c:1500000,desc:'**Holz ist biologisch, das gilt als Bio'},
  {lvl:38,c:20000000,desc:'***Teak aus dem Gartenmarkt'}]},
{id:'stall',name:'Marktstand',icon:'🏪',msg:'Marktstand gebaut! Holz und Bretter erzielen jetzt schwankende Marktpreise (höher als zuvor).',count:()=>state.stall,tiers:[{lvl:10,c:1000,p:52,desc:'Eigener Stand: höhere, schwankende Marktpreise'}]},
{id:'belt',name:'Fuhrpark',icon:'🚚',count:()=>state.belt,tiers:[
  {lvl:12,c:1500,p:65,desc:'Größere Fahrzeuge: Holzhandel verkauft mehr'},
  {lvl:16,c:6000,p:260,desc:'Lastwagen statt Schubkarren'},
  {lvl:20,c:24000,p:1040,desc:'Sattelzüge: Holzhandel verkauft mehr'},
  {lvl:24,c:100000,p:4160,desc:'Güterzug mit eigenem Gleis'}]},
{id:'saw',name:'Großkundenvertrag',icon:'📜',count:()=>state.saw,tiers:[
  {lvl:14,c:3000,p:130,desc:'Rahmenvertrag: Holzhandel erzielt höhere Preise'},
  {lvl:22,c:20000,p:975,desc:'Exklusivvertrag: noch höhere Preise'}]},
{id:'trader',name:'Händlerruf',icon:'📣',count:()=>state.trader,req:()=>state.stall>0,tiers:[
  {lvl:14,c:3000,p:195,desc:'Lauter rufen: „Verkaufen“ verkauft mehr pro Klick'},
  {lvl:20,c:12000,p:780,desc:'Megafon: noch mehr pro Klick'},
  {lvl:26,c:48000,p:3120,desc:'Lautsprecherwagen: jeder Klick verkauft am meisten'}]},
{id:'oak',name:'Saatgut',names:['Kiefern','Birken','Eichen','Buchen','Walnuss','Kirsch','Mahagoni','Ebenholz'].map(n=>n+'-Saatgut'),icon:'🌳',count:()=>state.oak,tiers:[
  {lvl:7,c:1200,desc:'Bessere Baumart: mehr Holz pro Baum'},
  {lvl:11,c:3500,desc:'Bessere Baumart: mehr Holz pro Baum'},
  {lvl:15,c:8000,p:260,desc:'Größere Bäume, mehr Holz pro Baum'},
  {lvl:20,c:25000,p:800,desc:'Bessere Baumart: mehr Holz pro Baum'},
  {lvl:26,c:90000,p:2500,desc:'Edles Holz, mehr pro Baum'},
  {lvl:32,c:300000,p:8000,desc:'Edles Holz, mehr pro Baum'},
  {lvl:38,c:1000000,p:25000,desc:'Luxusholz, mehr pro Baum'},
  {lvl:43,c:3500000,p:80000,desc:'Feinstes Luxusholz'}]},
{id:'robots',name:'KI-Roboter',desc:'Wald arbeitet schneller – Aufstände möglich',base:100000,scale:2,icon:'🤖',res:'coins',count:()=>state.robots,minLevel:30,max:6,unlock:'KI-Roboter verfügbar! Sie beschleunigen alles – aber nicht ohne Risiko.'},
{id:'studium',name:'Studium: Agrarwissenschaft',icon:'📚',delay:600000,busy:()=>state.studiumEnd>0,busyText:()=>'📚 Studium läuft – noch '+fmmss((state.studiumEnd-Date.now())/1000),msg:'Studium begonnen! In 10 Minuten steht dir das Feld offen (läuft auch offline).',count:()=>state.studium,tiers:[{lvl:20,c:30000,desc:'Öffnet nach 10 Min. die Welt 🐑 Feld, auch offline'}]},
{id:'firmware',name:'Firmware-Update',icon:'🛡️',count:()=>state.firmware,req:()=>state.robots>0,tiers:[{lvl:30,c:150000,p:1950,desc:'Roboter-Patch: seltenere, harmlosere Aufstände'}]}
];
upgrades.push(...FIELD_UPGRADES,...BEES_UPGRADES,APID_UPGRADE,...CORP_UPGRADES,CORP_FOUND);
// Processing: the building decides HOW MUCH is processed (one batch per building and tick; a click processes as many batches as you
// have buildings, at least one), the training decides HOW WELL (less waste: each training step +50 % output per batch). Same in every world.
const PROC={
  cut:{build:'carpentry',edu:'tischler',in:'wood',out:'planks',batch:10,base:2,inN:'Holz',outN:'Bretter',bN:'Sägewerke',btn:'Brett sägen'},
  craft:{build:'carpenters',edu:'moebel',in:'planks',out:'furn',batch:4,base:1,inN:'Bretter',outN:'Möbel',bN:'Tischlereien',btn:'Möbel bauen'},
  fSpin:{build:'spinneries',edu:'spinEdu',in:'wool',out:'yarn',batch:10,base:2,inN:'Wolle',outN:'Garn',bN:'Spinnereien',btn:'Garn spinnen'},
  fKnit:{build:'knitters',edu:'knitEdu',in:'yarn',out:'sweater',batch:4,base:1,inN:'Garn',outN:'Pullover',bN:'Strickereien',btn:'Pullover stricken'},
  bSpin:{build:'centrifuges',edu:'schlEdu',in:'nectar',out:'honey',batch:5,base:1,mult:()=>spinBonus(),inN:'Nektar',outN:'Honig',bN:'Schleudereien',btn:'Honig schleudern'},
  bFill:{build:'fillers',edu:'fillEdu',in:'honey',out:'jars',batch:4,base:1,inN:'Honig',outN:'Gläser',bN:'Abfüllerinnen',btn:'Gläser abfüllen'},
  cSlide:{build:'slideStaff',edu:'slideEdu',in:'syn',out:'folien',batch:10,base:3,inN:'Ideen',outN:'Pitch-Decks',bN:'Pitch-Praktikantinnen',btn:'Pitch-Deck bauen'},
  cStrat:{build:'stratStaff',edu:'stratEdu',in:'folien',out:'strat',batch:4,base:1,inN:'Pitch-Decks',outN:'Businesspläne',bN:'Strategieberaterinnen',btn:'Businessplan schreiben'},
  // founding also needs goods of the other worlds per batch (office furniture, team hoodies, honey for the coffee kitchen)
  cFound:{build:'founders',edu:'foundEdu',in:'strat',out:'startups',batch:2,base:1,extra:{furn:2,sweater:2,jars:2},inN:'Businesspläne',outN:'Startups',bN:'Gründerinnen',btn:'Startup gründen'}
};
const EXTRA_N={furn:'Möbel',sweater:'Pullover',jars:'Gläser'};
const fmtD=n=>n<1e4?(Math.round(n*10)/10).toLocaleString('de-DE'):fmtN(n);
const procOut=(k,edu)=>{const p=PROC[k];return p.base*(1+0.5*(edu===undefined?state[p.edu]:edu))*(p.mult?p.mult():1)};
const procBatches=k=>Math.max(1,state[PROC[k].build]||0);
const procPair=k=>{const n=procBatches(k);return [fmtD(n*PROC[k].batch),fmtD(n*procOut(k))]};
const procFit=(k,max)=>{const p=PROC[k];let b=Math.min(max,Math.floor(state[p.in]/p.batch));for(const r in p.extra||{})b=Math.min(b,Math.floor(state[r]/p.extra[r]));return Math.max(0,b)};
const procRun=(k,b)=>{const p=PROC[k];state[p.in]-=b*p.batch;for(const r in p.extra||{})state[r]-=b*p.extra[r];state[p.out]+=b*procOut(k)};
function procClick(k){const p=PROC[k],b=procFit(k,procBatches(k));if(b<1){sfx.error();toast('Zu wenig '+p.inN+': '+p.batch+' '+p.inN+Object.keys(p.extra||{}).map(r=>', '+p.extra[r]+' '+EXTRA_N[r]).join('')+' nötig.');return false}procRun(k,b);return true}
// Card stat ("icon now → after unit"): EFFECTS[id]=[stateKey?, fn], fn returns rows [icon, value, unit]. The "after" value comes from
// raising the state key by one for a moment, so the numbers use the game's own formulas (full attention, no randomness: a worker that
// acts with probability x counts as x actions per tick). Unlocks, protection and other one-time cards have no stat (the text says it).
const U_=id=>upgrades.find(u=>u.id===id);
const fx=x=>'×'+x.toLocaleString('de-DE',{maximumFractionDigits:2});
const pc=x=>(x*100).toLocaleString('de-DE',{maximumFractionDigits:1})+' %';
const fv=x=>typeof x==='string'?x:x<1e4?x.toLocaleString('de-DE',{maximumFractionDigits:x<10?2:1}):fmtN(x);
const atS=(k,v,f)=>{const o=state[k];state[k]=v;try{return f()}finally{state[k]=o}};
// Rows that do not change are dropped (unless nothing changes); maxed cards show the final values without an arrow
const statInfo=(u,k,f)=>()=>{const now=f().map(([i,n,un])=>({i,n:fv(n),un}));if(isMaxed(u))return now;const after=atS(k,state[k]+1,f);now.forEach((r,j)=>r.a=fv(after[j][1]));const ch=now.filter(r=>r.a!==r.n);return ch.length?ch:[]};
const avgSeal=()=>SEAL_MULT[Math.min(state.woodseal,4)];
const avgWood=()=>(state.stall?1.7:1)*avgSeal(),avgPlank=()=>(state.stall?6:4)*avgSeal(),avgFurn=()=>(state.stall?36:24)*avgSeal();
const bSort=()=>SORT_MULT[Math.min(state.bsort,7)]*LABEL_MULT[Math.min(state.blabel,3)];
const avgHoney=()=>(state.bmarket?27:18)*bSort(),avgJar=()=>(state.bmarket?150:100)*bSort()*LUX_MULT[Math.min(state.luxus,8)];
const adStat=(w,p)=>()=>[['🛒',adSales(w,p)+'×','/Takt'],['⚙️','+'+pc(adAuto(w,p)-1),'Automatik']];
const nectarTick=()=>[['💧',state.hives*nectarMult(),'/Takt']];
const EFFECTS={
  // forest
  workers:['workers',()=>[['🪵',(state.workers-1)*robotMult()*chopGain(),'/Takt']]],
  foresters:[,()=>[['🌱',state.foresters*robotMult(),'/Takt'],['🌲',maxTrees(),'Fläche']]],
  land:[,()=>[['🌲',maxTrees(),'Fläche']]],
  axe:[,()=>[['🪵',chopGain(),'/Baum']]],
  storage:[,()=>[['📦',capacity(),'Holz']]],
  mills:[,()=>[['🪙',state.mills*millRate()*adAuto('forest','wood')*robotMult()*millPrice(),'/Takt']]],
  planter:[,()=>[['🌱',PLANT_N[state.planter],'/Klick']]],
  oak:[,()=>[['🪵',chopGain(),'/Baum']]],
  dealers:[,()=>[['🪙',state.dealers*adAuto('forest','planks')*10*avgPlank(),'/Takt']]],
  furnShop:[,()=>[['🪙',state.furnShop*adAuto('forest','furn')*3*avgFurn(),'/Takt']]],
  ads:[,adStat('forest','wood')],
  adPlanks:[,adStat('forest','planks')],
  adFurn:[,adStat('forest','furn')],
  woodseal:[,()=>[['🏷️',fx(avgSeal()),'Preis']]],
  stall:[,()=>[['🪑',avgFurn(),'Ø Preis']]],
  belt:[,()=>[['🪵',millRate(),'/Takt je Laden']]],
  saw:[,()=>[['🪙',millPrice(),'/Holz']]],
  trader:[,()=>[['🪵',SELL_WOOD[state.trader],'/Klick']]],
  robots:[,()=>[['⚙️',fx(1+0.5*state.robots),'Tempo']]],
  // field
  restaurant:[,()=>{const r=REST_RATE[Math.min(state.restaurant,7)],sh=VEGAN_SHARE[Math.min(state.vegan,6)];return [['🪙',r*pDish()*(1+0.5*sh),'/Takt']]}],
  vegan:[,()=>{const r=REST_RATE[Math.min(state.restaurant,7)],sh=VEGAN_SHARE[Math.min(state.vegan,6)];return [['🪙',r*pDish()*(1+0.5*sh),'/Takt'],['🐑',Math.round(r*(1-sh)),'/Takt']]}],
  shepherds:[,()=>[['🧶',state.shepherds*shearAmt(),'/Takt']]],
  sowers:[,()=>[['🌾',state.sowers*5*sowN(),'/Takt']]],
  halls:[,()=>[['🪙',state.halls*adAuto('field')*hallRate()*hallPrice(),'/Takt']]],
  pasture:[,()=>[['🌾',grassCap(),'max'],['🐑',sheepCap(),'Platz']]],
  seeder:[,()=>[['🌾',5*sowN(),'/Klick']]],
  shearer:[,()=>[['🧶',shearAmt(),'/Klick']]],
  fdealers:[,()=>{const a=state.fdealers*adAuto('field');return [['🪙',8*a*(state.fmarket?27:18)+2*a*(state.fmarket?150:100),'/Takt']]}],
  adField:[,adStat('field')],
  fmarket:[,()=>[['🧥',state.fmarket?150:100,'Ø Preis']]],
  press:[,()=>[['🧶',hallRate(),'/Takt je Halle']]],
  ftrader:[,()=>[['🧶',WOOL_N[state.ftrader],'/Klick']]],
  merino:[,()=>[['🧶',fx(BREED_MULT[Math.min(state.merino,7)]),'/Schaf']]],
  // bees
  meadow:[,()=>[['🌼',flowerCap(),'max'],['🐝',hiveCap(),'Platz']]],
  gardeners:[,()=>[['🌼',state.gardeners*5*bSowN(),'/Takt']]],
  bsower:[,()=>[['🌼',5*bSowN(),'/Klick']]],
  brace:[,nectarTick],
  bmix:[,nectarTick],
  drones:[,nectarTick],
  swarm:[,()=>[...nectarTick(),['⚠️',pc(Math.min(0.1,0.03*state.swarm)),'Putsch/min']]],
  beekeepers:[,()=>[['💧',state.beekeepers*bGatherAmt(),'/Takt']]],
  bgather:[,()=>[['💧',bGatherAmt(),'/Klick']]],
  centTool:[,()=>[['🍯',fx(spinBonus()),'Ausbeute']]],
  bsort:[,()=>[['🍯',avgHoney(),'Ø Preis']]],
  blabel:[,()=>[['🍯',avgHoney(),'Ø Preis']]],
  luxus:[,()=>[['🫙',avgJar(),'Ø Preis']]],
  nhalls:[,()=>[['🪙',state.nhalls*adAuto('bees')*nhRate()*3.9,'/Takt']]],
  bpress:[,()=>[['💧',nhRate(),'/Takt je Halle']]],
  bdealers:[,()=>{const a=state.bdealers*adAuto('bees');return [['🪙',8*a*avgHoney()+2*a*avgJar(),'/Takt']]}],
  adBees:[,adStat('bees')],
  bmarket:[,()=>[['🍯',avgHoney(),'Ø Preis']]],
  btrader:[,()=>[['🍯',HONEY_N[state.btrader],'/Klick']]],
  // corp
  interns:[,()=>[['💡',state.interns*meetGain(),'/Takt']]],
  secretary:[,()=>[['🪙',secCap()*pSyn(),'/Takt']]],
  meetRoom:[,()=>[['💡',meetGain(),'/Meeting']]],
  supply:[,()=>[['💡',meetGain(),'/Meeting']]],
  consult:[,()=>[['🪙',pSyn(),'/Idee']]],
  expand:[,()=>[['🪙',pSyn(),'/Idee']]],
  bankers:[,()=>[['🪙',2*state.bankers*pExit(),'/Takt']]],
  controller:[,()=>{const n=state.controller;return [['🪙',10*n*pFolie()+5*n*pStrat(),'/Takt']]}]
};
for(const [k,a,stock,bk,per,price,label] of BRANCHES){const m=()=>BR_MULT[Math.min(state[bk],6)];
  EFFECTS[k]=[,()=>[['🪙',per*state[k]*price*m(),'/Takt']]];
  EFFECTS[bk]=[,()=>[['🪙',price*m(),label==='Gläser'?'/Glas':label==='Möbel'?'/Stück':'/Pullover']]]}
// Processing: the building gives batches per tick, the training more output per batch (manual button: one batch per building, at least one)
const OUT_IC={planks:'🪚',furn:'🪑',yarn:'🪢',sweater:'🧥',honey:'🍯',jars:'🫙',folien:'📑',strat:'📘',startups:'🚀'};
for(const k in PROC){const p=PROC[k],rm=()=>k==='cut'||k==='craft'?robotMult():1,ic=OUT_IC[p.out];
  EFFECTS[p.build]=[,()=>[[ic,state[p.build]*rm()*procOut(k),'/Takt']]];
  EFFECTS[p.edu]=[,()=>[[ic,!state[p.edu]&&!state[p.build]?'–':procBatches(k)*procOut(k),'/Klick']]]}
// Buying single animals: the herd grows by one (only while there is room)
EFFECTS.sheepBought=['sheep',()=>[['🐑',state.sheep,'/ '+fmtN(sheepCap())]]];
EFFECTS.hiveBought=['hives',()=>[['🐝',state.hives,'/ '+fmtN(hiveCap())]]];
for(const id in EFFECTS){const u=U_(id),[k,f]=EFFECTS[id];if(u)u.info=statInfo(u,k||id,f)}

const cost=u=>Math.floor(u.base*Math.pow(u.scale,u.count()));
// Tiered upgrades list their tiers (level, coins, planks, text); classic ones use base/scale/res
const tierOf=u=>u.tiers&&u.tiers[u.count()];
// mix:[fromLevel,share] adds Taler worth share × the main price once the upgrade has that many levels
const prices=u=>(u.x&&!u.tiers)?{...prices0(u),...u.x()}:prices0(u);
const prices0=u=>u.tiers?(tierOf(u)?{coins:tierOf(u).c,...(tierOf(u).p?{[u.pres||'planks']:tierOf(u).p}:{})}:{}):{[u.res]:cost(u),...(u.mix&&u.count()>=u.mix[0]?{coins:Math.floor(cost(u)*u.mix[1])}:{})};
const levelOf=u=>u.tiers?(tierOf(u)?tierOf(u).lvl:0):(u.minLevel||0);
const isMaxed=u=>u.tiers?!tierOf(u):!!(u.max&&u.count()>=u.max);
const lvl=u=>u.world==='field'?fieldLevel():u.world==='bees'?beeLevel():u.world==='corp'?corpLevel():level();
const busy=u=>!!(u.busy&&u.busy());
const altOk=u=>!!u.alt&&u.alt.some(([w,l])=>levelW(w)>=l);
const visible=u=>isMaxed(u)||((lvl(u)>=levelOf(u)||altOk(u))&&(!u.req||u.req()));
const canBuy=u=>!isMaxed(u)&&!busy(u)&&visible(u)&&(!u.can||u.can())&&Object.entries(prices(u)).every(([r,v])=>state[r]>=v);
// Names: material ladders (axe) show the item itself, tiers get numerals, capped classic upgrades show their level
const ladderName=(u,n)=>n.toLowerCase().includes(u.name.toLowerCase())?n:u.name+': '+n;
const nameOf=u=>u.names?ladderName(u,u.names[Math.min(u.count(),u.names.length-1)]):u.tiers&&u.tiers.length>1?u.name+' '+['I','II','III','IV'][Math.min(u.count(),u.tiers.length-1)]:u.max>1?u.name+' ('+u.count()+'/'+u.max+')':u.name;
const descOf=u=>{let d=(tierOf(u)&&tierOf(u).desc)||u.desc||(u.tiers&&u.tiers[u.tiers.length-1]&&u.tiers[u.tiers.length-1].desc)||'';return typeof d==='function'?d():d};
// Card stat rows {i,n,a?,un}: none for unlocks, protection and other one-time cards
const statsOf=u=>u.info?u.info():[];
const WORLD_LABEL={forest:'Wald',field:'Feld',bees:'Imkerei',corp:'Konzern'};
const REQ_HINTS={adPlanks:'Gründe zuerst eine Werbeagentur (Wald-Upgrades → Werbung).',adFurn:'Gründe zuerst eine Werbeagentur (Wald-Upgrades → Werbung).',adField:'Gründe zuerst eine Werbeagentur im Wald.',adBees:'Gründe zuerst eine Werbeagentur im Wald.',trader:'Baue zuerst einen Marktstand (Wald-Upgrades → Handel).',ftrader:'Baue zuerst einen Wollmarkt (Feld-Upgrades → Handel).',btrader:'Baue zuerst einen Honigmarkt (Imkerei-Upgrades → Handel).',firmware:'Stelle zuerst mindestens einen KI-Roboter ein.',apid:'Schließe zuerst das Studium der Agrarwissenschaft ab.',corp:'Schließe zuerst das Studium der Apidologie ab.',vegan:'Baue zuerst ein Restaurant (Feld-Upgrades → Gastronomie).'};
const lockReason=u=>{
  if(isMaxed(u))return '';
  if(busy(u))return u.busyText();
  if(u.req&&!u.req())return REQ_HINTS[u.id]||'Voraussetzung fehlt: '+(u.requires||'schalte das erforderliche Upgrade frei')+'.';
  const L=levelOf(u),worldName=WORLD_LABEL[u.world||'forest'];
  if(L&&lvl(u)<L&&!altOk(u))return 'Level '+L+' in der Welt „'+worldName+'“'+(u.alt?u.alt.map(([w,l])=>' oder Level '+l+' in „'+WORLD_LABEL[w]+'“').join(''):'')+' erforderlich (aktuell '+lvl(u)+'). Sammle dort EP durch Aktionen und Käufe.';
  if(u.can&&!u.can())return CAN_HINTS[u.id]||'';
  const x=crossMissing(u);if(x)return 'Braucht '+fmtN(x[1])+' '+UNITS[x[0]][1]+' aus der Welt „'+WORLD_LABEL[RES_HOME[x[0]]]+'“ (vorhanden: '+fmtN(state[x[0]])+'). '+RES_HINT[x[0]];
  return '';
};
// Short lock line for the cost stack (only for visible cards that still cannot be bought, e.g. full pasture); the long text stays in the tooltip
const CAN_HINTS={sheepBought:'Weide voll',hiveBought:'Wiese voll',get supply(){return state.supply<6?'erst '+EXP_NAMES[state.supply]:'erst Mondlandung'},get taxadv(){return 'erst '+EXP_NAMES[state.taxadv-1]},get comms(){return 'erst '+EXP_NAMES[state.comms-1]}};
const lockShort=u=>{if(isMaxed(u)||busy(u))return '';if(u.can&&!u.can())return '🔒 '+(CAN_HINTS[u.id]||'gesperrt');const x=crossMissing(u);return x?'🔒 '+UNITS[x[0]][1]+' aus '+WORLD_LABEL[RES_HOME[x[0]]]:''};
// Cross-world inputs (Feld: Holz, Imkerei: Bretter, Konzern: Möbel; older ones: Bretter/Wolle): the first one that is short, as [resource, price]
const RES_HOME={wood:'forest',planks:'forest',furn:'forest',wool:'field'};
const RES_HINT={wood:'Fälle Bäume im Wald; sobald die Taler reichen, hält der Holzhandel diese Menge zurück.',planks:'Säge Bretter im Wald; sobald die Taler reichen, hält der Baumarkt diese Menge zurück.',furn:'Baue Möbel im Wald (Tischlerei); sobald die Taler reichen, halten Möbelhäuser diese Menge zurück.',wool:'Schere Wolle im Feld; sobald die Taler reichen, halten die Wollhallen diese Menge zurück.'};
const crossMissing=u=>Object.entries(prices(u)).find(([r,v])=>RES_HOME[r]&&RES_HOME[r]!==(u.world||'forest')&&state[r]<v);
// Teaser at the end of each world's list: announces how many upgrades (and tiers) are still hidden and how far the next unlock is
const TEASERS={};
function renderTeaser(w){
  const L=levelW(w);let next=Infinity,locked=0;
  for(const u of upgrades){
    if((u.world||'forest')!==w||isMaxed(u))continue;
    const gated=!!(u.req&&!u.req()),alt=altOk(u);
    const lvls=u.tiers?u.tiers.slice(u.count()).map(t=>t.lvl):[levelOf(u)];
    lvls.forEach((lv,i)=>{const lv2=i?lv:(alt?0:lv);if(gated||lv2>L)locked++;if(!gated&&lv2>L)next=Math.min(next,lv2)});
  }
  let T=TEASERS[w];
  if(!T){const el=document.createElement('div');el.className='teaser';el.innerHTML='<strong>❓ ???</strong><div></div><span></span><div class="bar"><i></i></div>';upRoot(w).appendChild(el);T=TEASERS[w]={el,icons:el.children[1],note:el.children[2],fill:el.querySelector('.bar i')}}
  T.el.style.display=locked?'':'none';
  if(!locked)return;
  T.icons.textContent='🔒'.repeat(Math.min(locked,12));
  T.note.textContent=locked+' weitere gesperrt'+(next===Infinity?'':' – nächste in '+(next-L)+' Level');
  T.fill.style.width=next===Infinity?'100%':Math.min(100,Math.round(epOf(w)/((next-1)*EP_LEVEL)*100))+'%';
}
// Automatic sellers keep back what you are saving for: the largest amount any visible upgrade of an open world needs whose Taler price
// you can already pay (planks and furniture for every world, wood only for the other worlds: forest wood upgrades stay as before).
// Upgrades still out of reach in Taler hold nothing back, so the sellers keep running while you save up.
const worldOpen=w=>w==='field'?state.studium>0:w==='bees'?state.apid>0:w==='corp'?state.corp>0:true;
const resNeed=(r,f)=>{let n=0;for(const u of upgrades){const w=u.world||'forest';if(!worldOpen(w)||(f&&!f(w))||isMaxed(u)||!visible(u)||busy(u)||(u.can&&!u.can()))continue;const pr=prices(u),p=pr[r];if(p>n&&state.coins>=(pr.coins||0))n=p}return n};
const plankNeed=()=>resNeed('planks'),furnNeed=()=>resNeed('furn'),woodNeed=()=>resNeed('wood',w=>w!=='forest'),woolNeed=()=>resNeed('wool',w=>w!=='field');
const purchases=()=>state.workers-1+state.foresters+state.mills+state.axe+state.storage+state.land+state.carpentry+state.cheat;
// Experience (EP, stored in tenths): each purchase that counts toward the level = 10 EP, each manual action that changes something = 0,1 EP
// (at most 10 EP from actions per level), 30 EP = 1 level. Every world has its own EP and level.
const XPW={forest:['xp',()=>purchases()],field:['fxp',()=>fieldPurchases()],bees:['bxp',()=>beePurchases()],corp:['cxp',()=>corpPurchases()]};
const EP_BUY=100,EP_CLICK=1,EP_LEVEL=300,EP_CLICK_CAP=100;
const fmtEP=t=>(t/10).toLocaleString('de-DE',{maximumFractionDigits:1});
const epOf=w=>XPW[w][1]()*EP_BUY+state[XPW[w][0]];
const levelW=w=>1+Math.floor(epOf(w)/EP_LEVEL);
const level=()=>levelW('forest');
// Action EP still available in the current level of a world
const clickLeft=w=>{const k=XPW[w][0];return state[k+'L']===levelW(w)?Math.max(0,EP_CLICK_CAP-state[k+'N']):EP_CLICK_CAP};
// Upgrades that give EP: the state keys counted by the purchase functions
let XPK=null;
const givesEp=u=>{if(!XPK)XPK=new Set([purchases,fieldPurchases,beePurchases,corpPurchases].flatMap(f=>[...f.toString().matchAll(/state\.(\w+)/g)].map(m=>m[1])));const m=/state\.(\w+)/.exec(u.count.toString());return !!m&&XPK.has(m[1])};
// Header bars: <id>Fill / <id>Txt show value/max (orange from 95 %); the tick bar counts down the 2 s game tick
const setCap=(id,v,max)=>{const f=$(id+'Fill');if(!f)return;const pc=Math.min(100,v/max*100);f.style.width=pc+'%';$(id+'Txt').textContent=fmtN(v)+' / '+fmtN(max);f.parentElement.parentElement.classList.toggle('full',pc>=95)};
let tickAt=performance.now();
(function tickBar(){const w=Math.max(0,100-(performance.now()-tickAt)/20)+'%';for(const b of document.querySelectorAll('.tickFill'))b.style.width=w;requestAnimationFrame(tickBar)})();
// Synthesized sound effects (Web Audio); the audio context is created lazily inside a user gesture
const sfx=(()=>{
  let ctx=null,master=null,noiseBuf=null;
  // The generated mp3s are fetched at page load (no audio context needed) and decoded as soon as the context exists
  const KEEP_OLD=new Set();   // ids whose generated mp3 is ignored in favour of the base64 sample in assets/sounds.js
  const pre={};
  const preload=fetch('assets/audio/manifest.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).then(m=>Promise.all(Object.keys(m).filter(k=>m[k].type==='sfx'&&!KEEP_OLD.has(k)).map(k=>fetch('assets/audio/'+m[k].file,{cache:'no-cache'}).then(r=>r.ok?r.arrayBuffer():null).then(a=>{if(a)pre[k]=a}).catch(()=>{})))).catch(()=>{});
  const samples={},fromFile=new Set();   // fromFile: ids already replaced by a generated mp3, so a late base64 decode never overwrites them
  let mb=null,mBar=0;
  // Audio core: context, master and music bus, white-noise buffer and the decoded action samples (assets/sounds.js)
  const ensure=()=>{
    if(ctx)return ctx;
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
    try{ctx=new AC()}catch(e){ctx=null;return null}
    master=ctx.createGain();master.gain.value=0.6;master.connect(ctx.destination);
    mb=ctx.createGain();mb.gain.value=1;mb.connect(master);
    noiseBuf=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    if(typeof SOUNDS==='object')for(const k of Object.keys(SOUNDS)){try{const b=atob(SOUNDS[k]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);const p=ctx.decodeAudioData(a.buffer,buf=>{if(!fromFile.has(k))samples[k]=buf},()=>{});if(p&&p.catch)p.catch(()=>{})}catch(e){}}
    // Generated library (tools/sounds/generate.mjs): files listed in the manifest override the base64 samples and synth fallbacks
    preload.then(()=>{for(const k of Object.keys(pre))ctx.decodeAudioData(pre[k].slice(0)).then(buf=>{fromFile.add(k);samples[k]=buf}).catch(()=>{})});
    return ctx;
  };
  // auto=true marks sounds triggered by the game loop: they never create or wake the context (browsers only allow that in a user gesture)
  const ready=auto=>{
    if(state.muted)return false;
    if(!ctx){if(auto||!ensure())return false}
    if(ctx.state==='suspended'){if(auto)return false;try{const p=ctx.resume();if(p&&p.catch)p.catch(()=>{})}catch(e){}}
    return ctx.state!=='closed';
  };
  const tone=(type,f0,f1,st,dur,vol)=>{const t=ctx.currentTime+st,o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(1,f1),t+dur);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(0.0002,vol),t+Math.min(0.01,dur/4));g.gain.exponentialRampToValueAtTime(0.0001,t+dur);o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+0.02)};
  const noise=(freq,q,st,dur,vol)=>{const t=ctx.currentTime+st,s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noiseBuf;f.type='bandpass';f.frequency.value=freq;f.Q.value=q;g.gain.setValueAtTime(Math.max(0.0002,vol),t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);s.connect(f);f.connect(g);g.connect(master);s.start(t);s.stop(t+dur+0.02)};
  // Plays a decoded sample with slight pitch jitter; returns false while it is not decoded yet so the caller falls back to synthesis
  const play=(name,vol,jit)=>{const b=samples[name];if(!b)return false;const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.playbackRate.value=1+(Math.random()-0.5)*2*(jit||0);g.gain.value=vol;s.connect(g);g.connect(master);s.start();return true};
  // Ambience loop of the current world (assets/audio/ambience/amb_<world>.mp3): volume = state.ambVol (slider in the footer), cross-fades on world switch,
  // stops while muted or hidden. Called from render(); gesture=true (slider) may create the audio context.
  let aSrc=null,aGain=null,aName=null,ab=null;
  const amb=gesture=>{
    const sl=$('ambVol');if(sl&&document.activeElement!==sl)sl.value=Math.round(state.ambVol*100);
    if(gesture)ready();
    if(!ctx||ctx.state!=='running')return;
    if(!ab){ab=ctx.createGain();ab.connect(master)}
    ab.gain.setTargetAtTime(state.ambVol*8,ctx.currentTime,0.1);
    const want=(state.muted||document.hidden||state.ambVol<=0)?null:'amb_'+world;
    if(want===aName)return;
    const t=ctx.currentTime;
    if(aSrc){const g=aGain,o=aSrc;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+0.8);o.stop(t+0.9);aSrc=null;aGain=null;aName=null}
    if(want&&samples[want]){const o=ctx.createBufferSource(),g=ctx.createGain();o.buffer=samples[want];o.loop=true;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+1.5);o.connect(g);g.connect(ab);o.start();aSrc=o;aGain=g;aName=want}
  };
  // Automation song: a bar starts with every game tick and is built from what the automation actually did in it
  // (felled trees, sawmill sales, sawn planks, crafted furniture, dealer sales); foresters add the melody, robots the bass.
  const MSTEP=0.25;   // 8 steps of 250 ms per game tick (2 s): a calm groove instead of sixteenth-note chatter
  const MCH=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]];
  const MP={plant:[[0],[0,4],[0,3,5],[0,2,4,6]],bass:[[0],[0,4],[0,4,6]]};
  const mhz=m=>440*Math.pow(2,(m-69)/12);
  const mlv=(n,th)=>th.filter(x=>n>=x).length;
  const mnote=(type,f,t,dur,vol)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+0.01);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);o.connect(g);g.connect(mb);o.start(t);o.stop(t+dur+0.02)};
  const mhit=(name,t,vol,rate,lp)=>{const b=samples[name];if(!b)return;const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.playbackRate.value=rate*(1+(Math.random()-0.5)*0.04);g.gain.value=vol;if(lp){const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;s.connect(f);f.connect(g)}else s.connect(g);g.connect(mb);s.start(t)};
  const mhat=(t,vol)=>{const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noiseBuf;f.type='highpass';f.frequency.value=6000;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+0.04);s.connect(f);f.connect(g);g.connect(mb);s.start(t);s.stop(t+0.05)};
  const spread=(count,cap,off)=>{const n=Math.min(count,cap),out=[];for(let i=0;i<n;i++)out.push((Math.floor(i*8/n)+off)%8);return out};
  const bar=ev=>{
    if(!ctx||ctx.state!=='running'||state.muted||!state.music||document.hidden)return;
    const t0=ctx.currentTime+0.05,ch=MCH[Math.floor(mBar/2)%4],at=s=>t0+s*MSTEP,first=mBar%2===0;mBar++;
    if(world!=='forest')return;   // in the field only the field song plays; the bar counter above keeps the chords in sync
    spread(ev.felled,3,0).forEach((s,i)=>mhit('chop',at(s),i===0?0.22:0.14,1.1,600));
    spread(ev.milled,4,1).forEach((s,i)=>mhat(at(s),i===0?0.09:0.06));
    spread(ev.sawn,2,2).forEach(s=>mhit('saw',at(s),0.26,1.15));
    spread(ev.crafted,2,5).forEach(s=>mhit('hammer',at(s),0.26,1.1));
    spread(ev.dealt,2,6).forEach(s=>mhit(samples.sell?'sell':'sellFurn',at(s),0.18,1.25));
    const pl=mlv(state.foresters,[1,3,8,16]);
    if(pl>0)MP.plant[pl-1].forEach((s,i)=>mnote('triangle',mhz(ch[(i+(first?0:1))%3]+12),at(s),0.45,0.09));
    const bs=mlv(state.robots,[1,2,4]);
    if(bs>0)MP.bass[bs-1].forEach(s=>mnote('sawtooth',mhz(ch[0]-12),at(s),0.3,0.12));
    if(first&&(pl>0||ev.felled+ev.milled+ev.sawn+ev.crafted+ev.dealt>0))for(const n of ch)mnote('triangle',mhz(n),t0,3.8,0.04);
  };
  // Field song: same chords as the forest bar of this tick, built from what the field did (shearing, spinning, knitting, sales, herd)
  const mbleat=(t,vol,f)=>{const o=ctx.createOscillator(),l=ctx.createOscillator(),lg=ctx.createGain(),bp=ctx.createBiquadFilter(),g=ctx.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f,t);o.frequency.linearRampToValueAtTime(f*0.82,t+0.32);l.frequency.value=32;lg.gain.value=f*0.06;l.connect(lg);lg.connect(o.frequency);bp.type='bandpass';bp.frequency.value=1100;bp.Q.value=2.5;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+0.03);g.gain.exponentialRampToValueAtTime(0.0001,t+0.34);o.connect(bp);bp.connect(g);g.connect(mb);o.start(t);l.start(t);o.stop(t+0.36);l.stop(t+0.36)};
  const fbar=ev=>{
    if(world==='bees'||world==='corp'||!ev||!ev.ok||!ctx||ctx.state!=='running'||state.muted||!state.music||document.hidden||mBar<1)return;
    const t0=ctx.currentTime+0.05,ch=MCH[Math.floor((mBar-1)/2)%4],at=s=>t0+s*MSTEP,first=(mBar-1)%2===0;
    spread(ev.sheared,2,1).forEach(s=>{mhat(at(s),0.1);mnote('triangle',mhz(ch[2]+24),at(s),0.06,0.05)});
    spread(ev.spun,2,3).forEach(s=>mnote('sine',mhz(ch[1]+24),at(s),0.2,0.05));
    spread(ev.knit,2,5).forEach(s=>mnote('triangle',mhz(ch[0]+36),at(s),0.05,0.07));
    spread(ev.sold,2,7).forEach(s=>mnote('sine',mhz(ch[0]+31),at(s),0.4,0.06));
    const hl=mlv(ev.sheep,[3,10,30,80]);
    if(hl>0)MP.plant[hl-1].forEach((s,i)=>mnote('sine',mhz(ch[(i+(first?1:2))%3]+19),at(s),0.35,0.05));
    if(ev.fed<0.9){if(Math.random()<0.12)mbleat(t0+1.1,0.14,260)}else if(Math.random()<0.025)mbleat(t0+0.5+Math.random(),0.06,300);
  };
  // Bee song and office song: same chord progression, built from what the world did in the tick (only audible in their own world)
  const bbar=ev=>{
    if(world!=='bees'||!ev||!ev.ok||!ctx||ctx.state!=='running'||state.muted||!state.music||document.hidden||mBar<1)return;
    const t0=ctx.currentTime+0.05,ch=MCH[Math.floor((mBar-1)/2)%4],at=s=>t0+s*MSTEP,first=(mBar-1)%2===0;
    spread(ev.gathered,3,1).forEach(s=>mnote('sawtooth',mhz(ch[2]+24),at(s),0.07,0.025));
    spread(ev.spun,2,3).forEach(s=>mnote('sine',mhz(ch[1]+19),at(s),0.25,0.05));
    spread(ev.filled,2,5).forEach(s=>mnote('triangle',mhz(ch[0]+36),at(s),0.05,0.07));
    spread(ev.sold,2,7).forEach(s=>mnote('sine',mhz(ch[0]+31),at(s),0.4,0.06));
    const hl=mlv(ev.hives,[3,10,30,80]);
    if(hl>0)MP.plant[hl-1].forEach((s,i)=>mnote('triangle',mhz(ch[(i+(first?1:2))%3]+17),at(s),0.3,0.045));
    if(first&&ev.hives>=3)mnote('sawtooth',mhz(ch[0]-12),t0,3.8,0.012);
  };
  const cbar=ev=>{
    if(world!=='corp'||!ev||!ev.ok||!ctx||ctx.state!=='running'||state.muted||!state.music||document.hidden||mBar<1)return;
    const t0=ctx.currentTime+0.05,ch=MCH[Math.floor((mBar-1)/2)%4],at=s=>t0+s*MSTEP;
    spread(ev.meet,3,0).forEach(s=>mhat(at(s),0.08));
    spread(ev.sold>0?1:0,1,4).forEach(s=>mnote('sine',mhz(ch[0]+31),at(s),0.4,0.06));
    spread(ev.bought,2,2).forEach(s=>mnote('triangle',mhz(ch[1]+24),at(s),0.12,0.06));
    if((mBar-1)%2===0)for(const n of ch)mnote('triangle',mhz(n),t0,3.8,0.025);
  };
  const api={
    bar,
    fbar,
    bbar,
    cbar,
    amb,
    sowFlowers:()=>{if(!ready())return;play('sow_flowers',0.9,0.08)},
    nectarCollect:()=>{if(!ready())return;play('nectar_collect',0.8,0.06)},
    centrifuge:()=>{if(!ready())return;play('centrifuge',0.7,0.03)},
    honeySell:()=>{if(!ready())return;play('honey_sell',0.8,0.05)},
    jarFill:()=>{if(!ready())return;play('jar_fill',0.9,0.05)},
    bearAttack:()=>{if(!ready())return;play('bear_attack',0.9,0)},
    waspTakeover:()=>{if(!ready())return;play('wasp_takeover',0.9,0)},
    varroa:()=>{if(!ready())return;play('varroa',0.8,0)},
    studyApid:()=>{if(!ready())return;play('study_apidologie',0.8,0)},
    queenCoup:()=>{if(!ready())return;play('queen_coup',0.9,0)},
    strikeChant:()=>{if(!ready())return;play('strike_chant',0.9,0)},
    meeting:()=>{if(!ready())return;play('meeting',0.8,0.05)},
    stamp:()=>{if(!ready())return;play('stamp',0.8,0.04)},
    corpFound:()=>{if(!ready())return;play('corp_found',0.9,0)},
    corpSlide:()=>{if(!ready())return;if(play('corp_slide',0.8,0.03))return;api.knit()},
    corpStrategy:()=>{if(!ready())return;if(play('corp_strategy',0.8,0.03))return;api.whirr()},
    taxAudit:()=>{if(!ready())return;if(play('tax_audit',0.9,0))return;api.event()},
    shitstorm:()=>{if(!ready())return;if(play('shitstorm',0.9,0))return;api.event()},
    uiClick:a=>{if(!ready(a))return;play('ui_click',0.5,0.03)},
    unlock:a=>{if(!ready(a))return;play('ui_unlock',0.7,0)},
    treeGrown:a=>{if(!ready(a))return;play('tree_grown',0.35,0.05)},
    treeFall:a=>{if(!ready(a))return;play('tree_fall',0.5,0.08)},
    fire:()=>{if(!ready())return;play('fire',0.8,0)},
    pests:()=>{if(!ready())return;play('pests',0.8,0)},
    thieves:()=>{if(!ready())return;play('thieves',0.8,0)},
    shield:()=>{if(!ready())return;play('shield_block',0.7,0)},
    rampage:()=>{if(!ready())return;play('robot_rampage',0.9,0)},
    robotStop:()=>{if(!ready())return;play('robot_stop',0.8,0)},
    worldSwitch:()=>{if(!ready())return;play('world_switch',0.6,0)},
    sheepHappy:a=>{if(!ready(a))return;play('sheep_happy',0.4,0.05)},
    dayNew:a=>{if(!ready(a))return;play('day_new',0.4,0)},
    snip:()=>{if(!ready())return;if(play('snip',0.8,0.05))return;noise(6000,2,0,0.05,0.25);noise(7000,2,0.07,0.05,0.25);tone('triangle',2200,1600,0,0.06,0.08)},
    whirr:()=>{if(!ready())return;if(play('whirr',0.8,0.03))return;tone('sawtooth',250,900,0,0.28,0.07);noise(3000,1,0,0.28,0.12)},
    knit:()=>{if(!ready())return;if(play('knit',0.8,0.03))return;tone('triangle',1500,1500,0,0.04,0.2);tone('triangle',1800,1800,0.08,0.04,0.2);tone('triangle',1500,1500,0.16,0.04,0.2)},
    bleat:()=>{if(!ready())return;if(play('bleat',0.3,0.08))return;mbleat(ctx.currentTime,0.5,300)},
    chop:v=>{if(!ready(v<1))return;if(play('chop',v<1?0.45:0.9,0.14))return;noise(2200,0.9,0,0.07,0.5*v);tone('sine',240,60,0,0.16,0.7*v);tone('triangle',620,300,0,0.05,0.25*v);noise(500,0.7,0.14,0.28,0.25*v);tone('sawtooth',150,45,0.12,0.26,0.12*v)},
    plant:()=>{if(!ready())return;if(play('plant',0.8,0.1))return;tone('sine',330,660,0,0.18,0.3);tone('triangle',660,990,0.1,0.2,0.2);tone('sine',1320,1320,0.2,0.25,0.1)},
    buy:()=>{if(!ready())return;if(play('buy',0.4,0.02))return;tone('square',988,988,0,0.08,0.1);tone('square',1319,1319,0.07,0.35,0.1);tone('triangle',1976,1976,0.07,0.4,0.12)},
    levelUp:()=>{if(!ready())return;if(play('levelUp',0.8,0))return;[523,659,784,1047,1319].forEach((f,i)=>{tone('triangle',f,f,i*0.09,0.3,0.25);tone('square',f*2,f*2,i*0.09,0.15,0.04)})},
    sell:a=>{if(!ready(a))return;if(play('sell',0.8,0.05))return;tone('sine',1568,1568,0,0.12,0.12);tone('sine',2093,2093,0.06,0.18,0.12)},
    sellWood:()=>{if(!ready())return;if(play('sell',0.8,0.05))return;if(play('sellWood',0.9,0.08))return;tone('sine',1568,1568,0,0.12,0.12);tone('sine',2093,2093,0.06,0.18,0.12)},
    sellPlanks:()=>{if(!ready())return;if(play('sell',0.8,0.05))return;if(play('sellPlanks',0.9,0.08))return;tone('sine',1319,1319,0,0.12,0.12);tone('sine',1760,1760,0.06,0.18,0.12)},
    sellFurn:()=>{if(!ready())return;if(play('sell',0.8,0.05))return;if(play('sellFurn',0.9,0.05))return;tone('triangle',1568,1568,0,0.2,0.15);tone('triangle',2093,2093,0.08,0.25,0.15)},
    saw:()=>{if(!ready())return;if(play('saw',0.9,0.1))return;noise(1800,0.8,0,0.2,0.3);tone('sawtooth',140,120,0,0.25,0.1)},
    hammer:()=>{if(!ready())return;if(play('hammer',0.9,0.06))return;tone('triangle',500,300,0,0.08,0.3);tone('triangle',480,280,0.09,0.08,0.3);tone('triangle',460,260,0.18,0.1,0.3)},
    siren:()=>{if(!ready())return;if(play('siren',0.25,0))return;tone('square',660,660,0,0.15,0.1);tone('square',880,880,0.15,0.15,0.1);tone('square',660,660,0.3,0.15,0.1);tone('square',880,880,0.45,0.15,0.1)},
    error:()=>{if(!ready())return;if(play('error',0.8,0.03))return;tone('square',160,110,0,0.2,0.1)},
    reset:()=>{if(!ready())return;if(play('reset',0.8,0))return;tone('sawtooth',440,110,0,0.5,0.15)},
    event:()=>{if(!ready())return;if(play('event',1.5,0))return;tone('sawtooth',90,50,0,0.6,0.25);tone('square',70,40,0.1,0.5,0.12);noise(300,0.6,0,0.35,0.3)}
  };
  // Rate limit per sound: ten sheep bought within a second play the sound once. Music bars and the ambience are scheduled elsewhere and not limited.
  const MIN_GAP={meeting:200,stamp:250,sowFlowers:150,nectarCollect:130,chop:130,snip:130,saw:200,hammer:200,plant:150,buy:600,sell:350,sellWood:350,sellPlanks:350,sellFurn:350,uiClick:150};
  const last={};
  for(const k of Object.keys(api)){if(k==='bar'||k==='fbar'||k==='bbar'||k==='cbar'||k==='amb')continue;const f=api[k];api[k]=(...a)=>{const t=performance.now();if(t-(last[k]||-1e9)<(MIN_GAP[k]||300))return;last[k]=t;return f(...a)}}
  return api;
})();
let toastTimer,toastStarted=0,toastDuration=0,toastPaused=false;
const toastEl=$('toast');
toastEl.style.pointerEvents='auto';
toastEl.addEventListener('pointerenter',()=>{toastPaused=true;clearTimeout(toastTimer)});
toastEl.addEventListener('pointerleave',()=>{if(!toastPaused)return;toastPaused=false;const left=Math.max(0,toastDuration-(Date.now()-toastStarted));toastTimer=setTimeout(()=>toastEl.classList.remove('show'),left)});
function toast(msg,ms){const el=toastEl;el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastDuration=ms||1800;toastStarted=Date.now();if(!toastPaused)toastTimer=setTimeout(()=>el.classList.remove('show'),toastDuration)}
let freezeSave=false;
function save(){if(freezeSave)return;try{state.last=Date.now();localStorage.setItem('lumberjack-save-v1',JSON.stringify(state))}catch(e){}}
let quiet=false,lastWage=0,lastNet=0;
function addTree(silent){if(state.trees+state.saplings>=maxTrees()){if(!silent)toast('Der Wald ist voll! (max. '+maxTrees()+' Bäume)');return false}state.saplings++;state.planted++;if(!quiet)renderForest();return true}
function fellTree(){if(state.trees<1||state.wood>=capacity())return 0;const g=Math.min(chopGain(),capacity()-state.wood);state.trees--;state.wood+=g;return g}
// Forest: fixed tree slots. A tree is sown (sprout), grows in place and, when felled, falls on its own while the others stay put.
const TREE_SLOTS=Array.from({length:12},(_,i)=>({x:1+i*8.1+((i*7)%5-2)*0.7,y:((i*5)%4)*7,el:null,kind:null}));
function renderForest(){
  const forest=$('forest');
  if(!forest.dataset.init){forest.replaceChildren();forest.dataset.init='1'}
  const capN=state.oak?10:12,M=Math.min(state.trees,capN),Y=Math.min(state.saplings,capN-M);
  const by=k=>TREE_SLOTS.filter(t=>t.kind===k),free=()=>TREE_SLOTS.filter(t=>!t.kind),pick=a=>a[Math.floor(Math.random()*a.length)];
  const size=()=>42+Math.min(state.oak,8)*3;
  let delay=0;const stag=()=>{const d=delay;delay+=0.12;return d};
  const put=(t,kind,anim)=>{const el=document.createElement('span');el.className='tree '+kind+(anim?' '+anim:'');el.textContent=kind==='s'?'🌱':(state.oak||Math.random()<0.25?'🌳':'🌲');if(kind==='m')el.style.fontSize=size()+'px';el.style.left=t.x+'%';el.style.bottom=(t.y/21*100)+'%';el.style.zIndex=String(10-Math.floor(t.y/7));el.style.animationDelay=stag()+'s';forest.appendChild(el);t.el=el;t.kind=kind};
  const drop=(t,fall)=>{const el=t.el;t.el=null;t.kind=null;if(fall){el.style.animationDelay=stag()+'s';el.classList.add('fall');setTimeout(()=>el.remove(),1000+delay*1000)}else el.remove()};
  const grow=t=>{const el=t.el;t.kind='m';el.className='tree m grow';el.style.animationDelay='0s';el.textContent=state.oak||Math.random()<0.25?'🌳':'🌲';el.style.fontSize=size()+'px'};
  let nm=by('m').length,ns=by('s').length;
  while(nm>M){drop(pick(by('m')),true);nm--}
  while(nm<M){const s=by('s');if(s.length){grow(pick(s));ns--;nm++}else if(free().length){put(pick(free()),'m','sprout');nm++}else break}
  while(ns>Y){drop(pick(by('s')),false);ns--}
  while(ns<Y&&free().length){put(pick(free()),'s','sprout');ns++}
  let more=$('treeMore');const rest=state.trees+state.saplings-nm-ns;
  if(rest>0){if(!more){more=document.createElement('span');more.id='treeMore';more.className='tree more';forest.appendChild(more)}more.textContent='+'+rest}else if(more)more.remove()
}
function renderFences(){const f=$('fences');const key=''+state.land;if(f.dataset.n===key)return;f.dataset.n=key;f.replaceChildren();if(state.land>0){const l=document.createElement('span');l.className='plabel';l.textContent='🏞️ Land ×'+state.land;l.title='Gekaufte Parzellen: jede gibt +10 Waldfläche';f.appendChild(l)}for(let i=0;i<Math.min(state.land,12);i++){const p=document.createElement('span');p.className='fence';f.appendChild(p)}}
// Crew in the scene: a few figures per hired group with a label, so it is clear who they are
function renderCrew(){const groups=[[state.workers-1,'👷','Holzfällerinnen'],[state.foresters,'🧑‍🌾','Försterinnen']].filter(g=>g[0]>0);const key=groups.map(g=>Math.min(3,g[0])+':'+g[0]).join('|');const c=$('crew');if(c.dataset.n===key)return;c.dataset.n=key;c.replaceChildren();for(const [n,icon,name] of groups){const g=document.createElement('div');g.className='cgroup';g.title=name+': '+n;const fig=document.createElement('div');for(let i=0;i<Math.min(3,n);i++){const p=document.createElement('span');p.textContent=icon;p.style.animationDelay=(i*0.3)+'s';fig.appendChild(p)}const l=document.createElement('span');l.className='plabel';l.textContent=name+' ×'+n;g.append(fig,l);c.appendChild(g)}}
// Badges: small icons in the scene for owned buildings and protections
const BADGES=[
  ['windbreak','🌬️','Windbrecher',()=>state.windbreak>0],
  ['watchtower','🗼','Wachturm',()=>state.watchtower>0],
  ['cats','🐈','Katzen',()=>state.cats>0],
  ['fence','🚧','Zaun',()=>state.fence>0],
  ['carpentry','🏭','Sägewerk',()=>state.carpentry>0],
  ['stall','🏪','Marktstand',()=>state.stall>0],
  ['belt','🚚','Fuhrpark',()=>state.belt>0],
  ['saw','📜','Großkundenvertrag',()=>state.saw>0],
  ['oak','🌳','Eichen-Saatgut',()=>state.oak>0],
  ['robots','🤖','KI-Roboter',()=>state.robots>0],
  ['firmware','🛡️','Firmware-Update',()=>state.firmware>0],
  ['tischler','🎓','Sägewerk-Weiterbildung',()=>state.tischler>0],
  ['dealers','🧱','Baumarkt',()=>state.dealers>0],
  ['furnShop','🛋️','Möbelhaus',()=>state.furnShop>0],
  ['planter','🚜','Pflanzmaschine',()=>state.planter>0],
  ['carpenters','🪚','Tischlerei',()=>state.carpenters>0],
  ['moebel','🛠️','Möbelbau-Weiterbildung',()=>state.moebel>0]
];
function renderBadges(){const root=$('badges');const key=BADGES.map(b=>b[3]()?1:0).join('');if(root.dataset.k===key)return;root.dataset.k=key;root.replaceChildren();for(const b of BADGES){if(!b[3]())continue;const el=document.createElement('span');el.className='badge';el.dataset.k=b[0];el.textContent=b[1];el.title=b[2];root.appendChild(el)}}
// Teaser: announces that more is coming without naming it (one per world); hidden once nothing is left to unlock
const upRoot=w=>$(w==='field'?'fupgrades':w==='bees'?'bupgrades':w==='corp'?'cupgrades':'upgrades');
const UNITS={nectar:['💧','Nektar'],honey:['🍯','Honig'],jars:['🫙','Gläser'],wood:['🪵','Holz'],coins:['🪙','Taler'],planks:['🪚','Bretter'],furn:['🪑','Möbel'],wool:['🧶','Wolle'],yarn:['🪢','Garn']};
const upgradeEls=new Map();
// Upgrades are grouped by topic (headings appear once a group has something visible)
const NEWW=['studium','apid','corp'];
const UGROUPS={
  forest:[['🌲 Wald & Lager',['workers','foresters','land','axe','planter','oak','storage']],['🏭 Sägewerk & Tischlerei',['carpentry','tischler','carpenters','moebel']],['🏪 Handel',['mills','belt','saw','dealers','furnShop','stall','trader','woodseal']],['📢 Werbung',['ads','adPlanks','adFurn']],['🛡️ Schutz',['windbreak','watchtower','cats','fence']],['🌍 Neue Welten',NEWW],['🤖 Technik',['robots','firmware']]],
  field:[['🐑 Herde & Weide',['pasture','sheepBought','merino','sowers','seeder']],['✂️ Schur',['shepherds','shearer']],['🧵 Spinnerei',['spinneries','spinEdu','press']],['🧶 Strickerei',['knitters','knitEdu']],['🏪 Handel',['halls','fdealers','fmarket','ftrader','adField']],['🍽️ Gastronomie',['restaurant','vegan']],['🛡️ Schutz',['dog','well','vet','ffence']],['🌍 Neue Welten',NEWW]],
  bees:[['🌼 Wiese & Völker',['hiveBought','meadow','gardeners','bsower','brace','bmix']],['🍯 Schleuderei',['beekeepers','bgather','schlEdu','centrifuges','centTool']],['🫙 Abfüllerei',['fillers','fillEdu','bsort','blabel']],['🏪 Handel',['nhalls','bpress','bdealers','bmarket','btrader','luxus','adBees']],['🛡️ Schutz',['bear','smoker','wasp','union','prdept']],['🤖 Technik',['drones','swarm']],['🌍 Neue Welten',NEWW]],
  corp:[['👔 Geschäftsführung',['deptF','deptFi','deptB']],['👥 Personal',['interns','secretary','slideStaff','stratStaff','controller','founders','bankers']],['📚 Weiterbildung',['slideEdu','stratEdu','foundEdu']],['🪑 Möbelkonzern',['brM','brandM']],['🧥 Modekonzern',['brF','brandF']],['☕ Café-Kette',['brC','brandC']],['🪑 Konferenzraum & Beratung',['meetRoom','consult']],['🌍 Expansion',['expand','supply','moon']],['🛡️ Schutz',['taxadv','comms']],['🌍 Neue Welten',NEWW]]
};
const upgradeGroups=[];
// Card: [icon title … ⭐ +10][24/30 | ✓] / short text / cost stack (red = missing) | stat "icon now → after unit"
const cardName=u=>u.names?ladderName(u,u.names[Math.min(u.count(),u.names.length-1)]):u.name;
const badgeOf=u=>{if(isMaxed(u))return '✓';const m=u.tiers?u.tiers.length:u.max;return m>1?u.count()+'/'+m:!m&&u.count()?String(u.count()):''};
function mkUpgrade(u,root){const btn=document.createElement('button');btn.className='upgrade';btn.innerHTML='<div class="uhead"><strong></strong><i class="uep" title="Kauf gibt 10 EP">⭐ +10</i><i class="ubadge"></i></div><span class="udesc"></span><div class="ubody"><div class="ucost"></div><div class="ustat"></div></div>';btn.addEventListener('click',()=>buy(u));root.appendChild(btn);const q=s=>btn.querySelector(s);const el={btn,title:q('strong'),ep:q('.uep'),badge:q('.ubadge'),desc:q('.udesc'),cost:q('.ucost'),stat:q('.ustat')};upgradeEls.set(u.id,[...(upgradeEls.get(u.id)||[]),el]);return el}
function initUpgrades(){for(const w of ['forest','field','bees','corp']){const root=upRoot(w);for(const [name,ids] of UGROUPS[w]){const head=document.createElement('div');head.className='ugroup';head.textContent=name;root.appendChild(head);const us=ids.map(id=>upgrades.find(u=>u.id===id)).filter(Boolean);for(const u of us)mkUpgrade(u,root);upgradeGroups.push({head,us})}}for(const u of upgrades)if(!upgradeEls.has(u.id))mkUpgrade(u,$(u.world==='field'?'fupgrades':'upgrades'))}
const setHtml=(e,h)=>{if(e._h!==h){e._h=h;e.innerHTML=h}};
function renderUpgrades(){if(!upgradeGroups.length)initUpgrades();for(const u of upgrades){const vis=visible(u);for(const el of upgradeEls.get(u.id))el.btn.style.display=vis?'':'none';if(!vis)continue;const pr=prices(u),done=isMaxed(u),bz=busy(u),lk=lockShort(u),reason=lockReason(u),ep=!done&&givesEp(u);
  const cost=done?'':bz?'<b class="cl">⏳ '+u.busyText().split('– ').pop()+'</b>':Object.keys(pr).map(r=>{const big=r==='wood'&&pr[r]>capacity();return '<b class="cl'+(state[r]<pr[r]||big?' low':'')+'" title="'+UNITS[r][1]+(big?' – Lager zu klein':'')+'">'+UNITS[r][0]+' '+fmtN(pr[r])+'</b>'}).join('')+(lk?'<b class="cl low">'+lk+'</b>':'');
  const stat=statsOf(u).map(s=>'<div class="srow"><span class="si">'+s.i+'</span> '+(done||s.a===undefined||s.a===s.n?'<span class="sn">'+s.n+'</span>':'<span class="sn">'+s.n+'</span><span class="ar">→</span><span class="sa">'+s.a+'</span>')+' <span class="su">'+s.un+'</span></div>').join('');
  for(const el of upgradeEls.get(u.id)){el.title.textContent=u.icon+' '+cardName(u);el.badge.textContent=badgeOf(u);el.ep.hidden=!ep;el.desc.textContent=descOf(u);setHtml(el.cost,cost);setHtml(el.stat,stat);el.btn.classList.toggle('isnew',!done&&!bz&&!u.count());el.btn.classList.toggle('bought',done);el.btn.classList.toggle('locked',!!lk);el.btn.disabled=!canBuy(u);el.btn.title=reason}}
  for(const g of upgradeGroups)g.head.style.display=g.us.some(visible)?'':'none';for(const w of ['forest','field','bees','corp'])renderTeaser(w)}
const setTb=()=>{$('planksBox').classList.toggle('xs',world!=='forest');$('fwoolBox').classList.toggle('xs',world==='bees');$('wood').parentElement.classList.toggle('xs',world==='field');$('furnBox').classList.toggle('xs',world==='corp');setTb0()};
const setTb0=()=>document.documentElement.style.setProperty('--tb',$('topbar').offsetHeight+'px');window.addEventListener('resize',setTb);
// Overall progress: share of all upgrade tiers/levels bought (endless upgrades count up to 10, like the god cheat), both worlds
function renderProgress(){let got=0,all=0;for(const u of upgrades){const t=u.tiers?u.tiers.length:(u.max||10);all+=t;got+=Math.min(t,u.count()||0)}const p=all?got/all*100:0;$('ovFill').style.width=p+'%';$('ovPct').textContent=(p<10?p.toFixed(1).replace('.',','):Math.floor(p))+' %'}
// Main building: redrawn only when the stage changes
function setHouse(){const st=houseStage(level()),c=$('cabin');if(c.dataset.st!==String(st)){c.dataset.st=st;c.innerHTML=houseSvg(st);c.title=HOUSE_NAMES[st]}}
function renderCoinTip(){const d1=x=>(x<0?'−':'+')+(Math.abs(x)<1e4?Math.abs(x).toLocaleString('de-DE',{maximumFractionDigits:1}):fmtN(Math.abs(x)))+' Taler/Takt',on=id=>$(id).parentElement.style.display!=='none';const rows=[['🌲 Wald',on('wageNow'),lastNet],['🌾 Feld',on('fNet'),fLastNet],['🐝 Imkerei',on('bNet'),bLastNet],['🏢 Konzern',worldOpen('corp'),cLastNet]];let sum=0;const t=rows.map(r=>{if(!r[1])return r[0]+': —';sum+=r[2];return r[0]+': '+d1(r[2])});$('coins').parentElement.title='Bilanz pro Takt\n'+t.join('\n')+'\nGesamt: '+d1(sum)}
function render(){setTb();renderProgress();$('wood').textContent=fmtN(state.wood);{const cp=capacity(),pc=Math.min(100,state.wood/cp*100);setCap('cap',state.wood,cp)}$('trees').textContent=fmtN(state.trees);$('saplings').textContent=fmtN(state.saplings);$('saplingsBox').hidden=!(state.saplings>0||state.planted>0);$('coins').textContent=fmtN(state.coins);$('workerCount').textContent=state.workers-1;$('foresterCount').textContent=state.foresters;$('millCount').textContent=state.mills;$('capacity').textContent=fmtN(capacity());$('chopGain').textContent=chopGain();$('day').textContent='TAG '+state.day;$('mute').textContent=state.muted?'🔇 Ton aus':'🔊 Ton an';$('planks').textContent=fmtN(state.planks);$('planksBox').hidden=!(state.carpentry>0||state.planks>0);$('furn').textContent=fmtN(state.furn);$('furnBox').hidden=!(state.furn>0||state.carpenters>0||state.moebel>0||state.corp>0);renderFences();renderBadges();renderCrew();setHouse();$('sellWoodInfo').textContent=SELL_WOOD[state.trader]+' à '+pWood.toFixed(1).replace('.',',')+' · '+adSales('forest','wood')+'×/Takt';$('sellWood').title='Holz verkaufen (Taste D): bis '+SELL_WOOD[state.trader]+' Holz à '+pWood.toFixed(1).replace('.',',')+' Taler · '+adSales('forest','wood')+' Verkauf/Takt';renderRates();renderToggles();renderEquip();renderLocks();renderUpgrades();renderField();renderBees();renderCorp();renderCoinTip();renderXp();renderBrand();renderScene();setCap('tree',state.trees+state.saplings,maxTrees());sfx.amb()}
// Crew cards appear only once the thing exists, so the bar grows with the game
const showCard=(id,on)=>{const c=$(id).parentElement;c.style.display=on?'':'none'};
function renderRates(){
  showCard('workerCount',state.workers>1);showCard('foresterCount',state.foresters>0);showCard('millCount',state.mills>0);showCard('capacity',state.storage>0);
  showCard('wageNow',state.workers>1||state.foresters>0||state.mills>0||state.carpentry>0||state.carpenters>0||state.dealers>0||state.robots>0);
  const m=robotMult()*attEff();const g=chopGain();
  $('rateWood').textContent=state.autoChop?'+'+(Math.floor((state.workers-1)*m)*g)+' Holz/Takt':'Automatik aus';
  $('rateSeed').textContent=state.autoPlant?'+'+Math.floor(state.foresters*m)+' Setzlinge/Takt':'Automatik aus';
  $('rateCoin').textContent=state.autoWood?'+'+(Math.floor(state.mills*adAuto('forest','wood')*m)*millRate()*millPrice()).toLocaleString('de-DE',{maximumFractionDigits:1})+' Taler/Takt':'Automatik aus';
  $('rateCap').textContent=Math.floor(state.wood/capacity()*100)+' % voll';
  const d1=n=>n<1e4?n.toLocaleString('de-DE',{maximumFractionDigits:1}):fmtN(n);
  $('wageNow').textContent=(lastNet>=0?'+':'−')+d1(Math.abs(lastNet))+'/Takt';$('wageNow').classList.toggle('pos',lastNet>0);$('wageNow').classList.toggle('neg',lastNet<0);
  $('wageDetail').textContent='+'+d1(lastNet+lastWage)+' Einnahmen − '+d1(lastWage)+' Löhne';
}
// Equipment bar: every facility that adds value gets its own card (count + output per tick), the Bilanz card stays last on the right.
// [key, label, count, info, automation on]; a card shows once the facility exists.
const eqN=x=>x<1e4?x.toLocaleString('de-DE',{maximumFractionDigits:1}):fmtN(x);
const EQUIP={
  forest:['wageNow',[
    ['carpentry','🏭 Sägewerk',()=>state.carpentry,()=>'+'+eqN(state.carpentry*procOut('cut'))+' Bretter/Takt',()=>state.autoSaw],
    ['dealers','🧱 Baumarkt',()=>state.dealers,()=>eqN(state.dealers*10*adAuto('forest','planks'))+' Bretter à '+eqN(pPlank),()=>state.autoPlanks],
    ['carpenters','🪚 Tischlerei',()=>state.carpenters,()=>'+'+eqN(state.carpenters*procOut('craft'))+' Möbel/Takt',()=>state.autoCraft],
    ['furnShop','🛋️ Möbelhaus',()=>state.furnShop,()=>eqN(state.furnShop*3*adAuto('forest','furn'))+' Möbel à '+eqN(pFurn),()=>state.autoFurn]]],
  field:['fNet',[
    ['sowers','🌾 Säerinnen',()=>state.sowers,()=>'+'+eqN(state.sowers*5*sowN())+' Gras/Takt',()=>state.autoSow],
    ['halls','🏠 Wollhalle',()=>state.halls,()=>eqN(state.halls*hallRate()*adAuto('field'))+' Wolle à '+eqN(hallPrice()),()=>state.autoWool],
    ['spinneries','🧵 Spinnerei',()=>state.spinneries,()=>'+'+eqN(state.spinneries*procOut('fSpin'))+' Garn/Takt',()=>state.autoSpin],
    ['knitters','🧶 Strickerei',()=>state.knitters,()=>'+'+eqN(state.knitters*procOut('fKnit'))+' Pullover/Takt',()=>state.autoKnit],
    ['fdealers','🧑‍💼 Wollhändlerin',()=>state.fdealers,()=>[state.autoDeal?eqN(state.fdealers*8*adAuto('field'))+' Garn':'',state.autoDealS?eqN(state.fdealers*2*adAuto('field'))+' Pullover':''].filter(Boolean).join(' + ')+'/Takt',()=>state.autoDeal||state.autoDealS]]],
  bees:['bNet',[
    ['gardeners','🌻 Gärtnerinnen',()=>state.gardeners,()=>'+'+eqN(state.gardeners*5*bSowN())+' Blumen/Takt',()=>state.autoBSow],
    ['nhalls','🏠 Nektarhalle',()=>state.nhalls,()=>eqN(state.nhalls*nhRate()*adAuto('bees'))+' Nektar à '+eqN(pNectar),()=>state.autoNectar],
    ['centrifuges','🌀 Schleuderei',()=>state.centrifuges,()=>'+'+eqN(state.centrifuges*procOut('bSpin'))+' Honig/Takt',()=>state.autoBSpin],
    ['fillers','🫙 Abfüllerei',()=>state.fillers,()=>'+'+eqN(state.fillers*procOut('bFill'))+' Gläser/Takt',()=>state.autoBFill],
    ['bdealers','🧑‍💼 Honig-Händlerin',()=>state.bdealers,()=>[state.autoBDeal?eqN(state.bdealers*8*adAuto('bees'))+' Honig':'',state.autoBDealJ?eqN(state.bdealers*2*adAuto('bees'))+' Gläser':''].filter(Boolean).join(' + ')+'/Takt',()=>state.autoBDeal||state.autoBDealJ]]],
  corp:['cNet',[
    ['secretary','👩‍💼 Sekretärin',()=>state.secretary,()=>'verkauft bis '+eqN(secCap())+' Ideen/Takt',()=>state.autoSec],
    ['slideStaff','📑 Pitch-Praktikantinnen',()=>state.slideStaff,()=>'+'+eqN(state.slideStaff*procOut('cSlide'))+' Decks/Takt',()=>state.autoSlide],
    ['stratStaff','📘 Strategieberaterinnen',()=>state.stratStaff,()=>'+'+eqN(state.stratStaff*procOut('cStrat'))+' Pläne/Takt',()=>state.autoStrat],
    ['founders','🚀 Gründerinnen',()=>state.founders,()=>'+'+eqN(state.founders*procOut('cFound'))+' Startups/Takt',()=>state.autoFound],
    ['controller','🧮 Controllerin',()=>state.controller,()=>eqN(10*state.controller)+' Decks + '+eqN(5*state.controller)+' Lizenzen/Takt',()=>state.autoCtrl||state.autoCtrlS],
    ['bankers','🔔 Investmentbankerin',()=>state.bankers,()=>eqN(2*state.bankers)+' Exits/Takt à '+eqN(pExit()),()=>state.autoBank],
    ...BRANCHES.map(([k,a,stock,bk,per,price,label])=>[k,{brM:'🏬 Möbelhäuser',brF:'🛍️ Modehäuser',brC:'☕ Cafés'}[k],()=>state[k],()=>eqN(per*state[k])+' '+label+' à '+eqN(price*BR_MULT[Math.min(state[bk],6)]),()=>state[a]])]]
};
function renderEquip(){
  for(const w in EQUIP){
    const [netId,list]=EQUIP[w],net=$(netId);if(!net)continue;const bar=net.parentElement.parentElement,last=net.parentElement;
    for(const [k,label,count,info,on] of list){
      let c=bar.querySelector('[data-eq="'+k+'"]');
      if(!c){c=document.createElement('div');c.dataset.eq=k;c.innerHTML='<span>'+label+'</span><strong></strong><small></small>';bar.insertBefore(c,last)}
      const n=count();c.style.display=n>0?'':'none';if(!n)continue;
      c.querySelector('strong').textContent=fmtN(n);c.querySelector('small').textContent=on()?info():'Automatik aus';
    }
    if(last.nextElementSibling&&!last.nextElementSibling.classList.contains('attn'))bar.insertBefore(last,bar.querySelector('.attn'));
  }
}
const TOGGLES=[['autoWood','🪵','1','Holzhandel verkauft Holz',()=>state.mills>0],['autoPlanks','🧱','2','Baumarkt verkauft Bretter',()=>state.dealers>0],['autoFurn','🛋️','3','Möbelhaus verkauft Möbel',()=>state.furnShop>0],['autoCraft','🪚','4','Tischlerei baut Möbel',()=>state.carpenters>0],['autoPlant','🌲','','Försterinnen pflanzen',()=>state.foresters>0],['autoChop','🪓','','Holzfällerinnen fällen',()=>state.workers>1],['autoSaw','🏭','','Sägewerk sägt',()=>state.carpentry>0]];
const TMAP={autoWood:'sellWood',autoPlanks:'sell',autoFurn:'sellFurn',autoCraft:'craft',autoPlant:'plant',autoChop:'chop',autoSaw:'cut'};
// Automation switches live as small checkboxes inside the action button they control (ids = state keys, so the number keys still work)
function chkSync(list,map){for(const t of list){[].concat(map[t[0]]).forEach((bid,idx)=>{const btn=$(bid);if(!btn)return;let c=btn.querySelector('.chk');if(!t[4]()){if(c)c.remove();return}if(!c){c=document.createElement('span');c.className='chk';c.dataset.k=t[0];if(idx===0)c.id=t[0];c.setAttribute('role','checkbox');btn.appendChild(c)}const on=!!state[t[0]];c.classList.toggle('on',on);c.setAttribute('aria-checked',on);c.title=t[3]+(t[2]?' (Taste '+t[2]+')':'');const txt=(on?'☑':'☐')+' auto';if(c.textContent!==txt)c.textContent=txt})}}
// "Alles automatisch": one bar per world under its action buttons; flips every automation of that world that is currently available.
// The department heads (Abt. Wald/Feld/Imkerei) buy in other worlds: they keep their own switches and are not part of the corp bar.
const DEPT_KEYS=['autoDeptF','autoDeptFi','autoDeptB'];
const autoKeys=w=>[...(w==='forest'||w==='all'?TOGGLES:[]),...(w==='field'||w==='all'?FTOGGLES:[]),...(w==='bees'||w==='all'?BTOGGLES:[]),...(w==='corp'||w==='all'?CTOGGLES.filter(t=>w==='all'||!DEPT_KEYS.includes(t[0])):[])].filter(t=>t[4]()).map(t=>t[0]);
const ALLBARS={forest:'actions',field:'factions',bees:'bactions',corp:'cactions'};
function allAutoSync(){for(const w in ALLBARS){const host=$(ALLBARS[w]);if(!host)continue;const keys=autoKeys(w);let b=host.parentElement.querySelector('.allbar');if(!b){if(!keys.length)continue;b=document.createElement('button');b.className='allbar';b.dataset.allauto=w;host.after(b)}b.hidden=!keys.length;if(!keys.length)continue;const n=keys.filter(k=>state[k]).length;b.classList.toggle('on',n===keys.length);b.classList.toggle('part',n>0&&n<keys.length);const t=(n===keys.length?'☑':n?'◪':'☐')+' Alles automatisch ('+n+'/'+keys.length+')';if(b.textContent!==t)b.textContent=t;b.title='Alle freigeschalteten Automatiken dieser Welt an/aus'}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-allauto]');if(!b)return;const keys=autoKeys(b.dataset.allauto),on=!keys.every(k=>state[k]);for(const k of keys)state[k]=on?1:0;sfx.uiClick();render();save()});
function renderToggles(){chkSync(TOGGLES,TMAP);allAutoSync()}
function chop(){if(chopLocked)return;if(state.trees<1){sfx.error();toast(state.saplings?'Die Setzlinge wachsen noch… 🌱':'Pflanze zuerst einen Baum! 🌱');return}if(state.wood>=capacity()){sfx.error();toast('Lager voll! Baue es aus oder verkaufe Holz.');return}fellTree();chopLocked=true;$('chop').classList.add('cooling');setTimeout(()=>{chopLocked=false;$('chop').classList.remove('cooling')},2000);sfx.chop(1);$('worker').classList.add('chopping');setTimeout(()=>$('worker').classList.remove('chopping'),350);renderForest();render();save()}
function buy(u,quiet){if(!canBuy(u))return;const nm=nameOf(u);const L=()=>lvl(u);const lv=L();const pr=prices(u);for(const r of Object.keys(pr))state[r]-=pr[r];if(u.delay)state[u.id+'End']=Date.now()+u.delay;else state[u.id]++;if(u.onBuy)u.onBuy();clampState();if(!quiet)sfx.buy();if(!quiet&&L()>lv){setTimeout(sfx.levelUp,350);const nu=upgrades.find(x=>(x.world||'forest')===(u.world||'forest')&&!isMaxed(x)&&visible(x)&&levelOf(x)===L());if(nu)setTimeout(()=>toast(nu.unlock||'Neu freigeschaltet: '+nameOf(nu)+'!',3000),900)}if(u.id==='stall')refreshPrices();if(u.id==='fmarket')fieldRefreshPrices();if(['bmarket','bsort','blabel','luxus'].includes(u.id))beesRefreshPrices();if(u.id==='woodseal')refreshPrices();if((u.id==='tischler'&&state.tischler===1)||(u.id==='moebel'&&state.moebel===1))setTimeout(()=>$(u.id==='tischler'?'cut':'craft').scrollIntoView({behavior:'smooth',block:'center'}),400);if(!quiet)toast(u.msg||nm+' gekauft!',u.msg?4000:undefined);renderForest();render();save()}
$('plant').addEventListener('click',()=>{if(plantLocked)return;const n=PLANT_N[state.planter];let k=0;quiet=true;while(k<n&&state.coins>=SEED_PRICE&&addTree(k>0)){state.coins-=SEED_PRICE;k++}quiet=false;if(k>0){plantLocked=true;$('plant').classList.add('cooling');setTimeout(()=>{plantLocked=false;$('plant').classList.remove('cooling')},2000);renderForest();sfx.plant();render();save();toast((k>1?k+' Setzlinge gekauft und gepflanzt':'Setzling gekauft und gepflanzt – er braucht etwas Zeit')+' (−'+k*SEED_PRICE+' Taler) 🌱')}else{sfx.error();if(state.coins<SEED_PRICE)toast('Zu wenig Taler: ein Setzling kostet '+SEED_PRICE+' Taler. Verkaufe erst etwas Holz.')}});
$('chop').addEventListener('click',chop);
let resetArmed=false,resetTimer;
const disarmReset=()=>{resetArmed=false;clearTimeout(resetTimer);$('reset').textContent='Spiel zurücksetzen'};
$('reset').addEventListener('click',()=>{if(!resetArmed){resetArmed=true;$('reset').textContent='Wirklich löschen? Nochmal klicken';resetTimer=setTimeout(disarmReset,3000);return}disarmReset();state={...initial,muted:state.muted,ambVol:state.ambVol};save();sfx.reset();renderForest();render();toast('Neuer Wald, neues Glück!')});
$('mute').addEventListener('click',()=>{state.muted=state.muted?0:1;save();render();sfx.sell()});
// Hand selling is possible from the start (wood 1.0, planks 4.0); the Marktstand only improves the price, which then fluctuates every minute.
// Händlerruf raises the amount per click. Holzhandel (wood), Baumarkt (planks) and Möbelhaus (furniture) sell automatically while their toggle is on.
const PLANT_N=[1,3,10,30];
const SELL_PLANKS=[10,30,100,300],SELL_WOOD=[20,60,200,600],SELL_FURN=[5,15,50,150];
// Actions appear only once they are unlocked (true = hidden); pressing the key of a hidden action does nothing
const LOCK={sellWood:()=>!(state.wood>0||state.coins>0||state.mills>0||state.workers>1||state.foresters>0||state.storage>0||state.axe>0),cut:()=>!(state.tischler||state.carpentry),sell:()=>!(state.planks>0||state.carpentry>0||state.tischler>0),craft:()=>!(state.moebel||state.carpenters),sellFurn:()=>!(state.furn>0||state.carpenters>0||state.moebel>0)};
// An action stays visible once it has been unlocked (bitmask per world), even when its stock runs back to 0
function latch(o,key){Object.keys(o).forEach((id,i)=>{const f=o[id],bit=1<<i;o[id]=()=>{if(state[key]&bit)return false;const hide=f();if(!hide)state[key]|=bit;return hide}})}
latch(LOCK,'lkW');latch(FLOCK,'lkF');latch(BLOCK,'lkB');latch(CLOCKS,'lkC');
const gate=id=>LOCK[id]();
const wasLocked={};
function renderLocks(){
  $('plantInfo').textContent=(PLANT_N[state.planter]>1?PLANT_N[state.planter]+' Stück · ':'')+PLANT_N[state.planter]*SEED_PRICE+' Taler · 1×/Takt';
  $('plant').title='Bäume pflanzen (Taste A): bis '+PLANT_N[state.planter]+' Setzling(e) pro Aktion, höchstens 1 Aktion pro Takt · '+SEED_PRICE+' Taler je Setzling';
  $('chop').title='Bäume fällen (Taste S): '+chopGain()+' Holz pro Baum, höchstens 1 Aktion pro Takt';
  let n=2;
  let opened=false;
  for(const id in LOCK){const hide=LOCK[id]();if(!hide&&wasLocked[id])opened=true;wasLocked[id]=hide;$(id).style.display=hide?'none':'';if(!hide)n++}
  if(opened)sfx.unlock(true);
  $('actions').dataset.n=n;
  const set=(id,text,tip)=>{$(id+'Info').textContent=text;$(id).title=tip};
  const pl=pPlank.toFixed(1).replace('.',',');
  if(!LOCK.cut())set('cut',procPair('cut')[0]+' → '+procPair('cut')[1]+' · 1×/Takt','Brett sägen (Taste F): '+procPair('cut')[0]+' Holz → '+procPair('cut')[1]+' Bretter · höchstens 1 Aktion pro Takt');
  if(!LOCK.sell())set('sell',SELL_PLANKS[state.trader]+' à '+pl+' · '+adSales('forest','planks')+'×/Takt','Bretter verkaufen (Taste G): bis '+SELL_PLANKS[state.trader]+' Bretter à '+pl+' Taler · '+adSales('forest','planks')+' Verkauf/Takt');
  if(!LOCK.craft())set('craft',procPair('craft')[0]+' → '+procPair('craft')[1]+' · 1×/Takt','Möbel bauen (Taste H): '+procPair('craft')[0]+' Bretter → '+procPair('craft')[1]+' Möbel · höchstens 1 Aktion pro Takt');
  if(!LOCK.sellFurn())set('sellFurn',SELL_FURN[state.trader]+' à '+pFurn.toFixed(0)+' · '+adSales('forest','furn')+'×/Takt','Möbel verkaufen (Taste J): bis '+SELL_FURN[state.trader]+' Möbel à '+pFurn.toFixed(0)+' Taler · '+adSales('forest','furn')+' Verkauf/Takt');
}
let pWood=1,pPlank=4,pFurn=24,sellLocked=false,woodLocked=false,furnLocked=false,craftLocked=false,plantLocked=false,chopLocked=false;
const SEAL_MULT=[1,1.15,1.4,1.8,2.4];
function refreshPrices(){const sm=SEAL_MULT[Math.min(state.woodseal,4)];pWood=(state.stall?1.2+Math.random():1)*sm;pPlank=(state.stall?4.5+Math.random()*3:4)*sm;pFurn=(state.stall?30+Math.random()*12:24)*sm}
refreshPrices();
$('sell').addEventListener('click',()=>{if(gate('sell')||sellLocked)return;const n=Math.min(Math.floor(state.planks),SELL_PLANKS[state.trader]);if(n<1){sfx.error();toast('Keine Bretter zum Verkaufen.');return}state.planks-=n;state.coins+=n*pPlank;sfx.sellPlanks();toast(n+' Bretter verkauft: +'+Math.floor(n*pPlank)+' Taler');sellLocked=true;$('sell').classList.add('cooling');setTimeout(()=>{sellLocked=false;$('sell').classList.remove('cooling')},2000/adSales('forest','planks'));render();save()});
$('sellWood').addEventListener('click',()=>{if(gate('sellWood')||woodLocked)return;const n=Math.min(Math.floor(state.wood),SELL_WOOD[state.trader]);if(n<1){sfx.error();toast('Kein Holz zum Verkaufen.');return}state.wood-=n;state.coins+=n*pWood;sfx.sellWood();toast(n+' Holz verkauft: +'+Math.floor(n*pWood)+' Taler');woodLocked=true;$('sellWood').classList.add('cooling');setTimeout(()=>{woodLocked=false;$('sellWood').classList.remove('cooling')},2000/adSales('forest','wood'));render();save()});
document.addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('.chk');if(!c)return;e.stopPropagation();e.preventDefault();const k=c.dataset.k||c.id;state[k]=state[k]?0:1;sfx.uiClick();render();save()},true);
$('ambVol').addEventListener('input',e=>{state.ambVol=Math.min(1,Math.max(0,e.target.value/100));sfx.amb(true);save()});
$('autoMusic').addEventListener('click',()=>{state.music=state.music?0:1;sfx.uiClick();render();save()});
// Manual sawing (needs Sägewerk-Weiterbildung): wood -> planks per click, 1 s cooldown
let cutLocked=false;
// Manual processing is limited to one action per 2-second production tick.
$('cut').addEventListener('click',()=>{if(gate('cut')||cutLocked)return;if(!procClick('cut'))return;sfx.saw();cutLocked=true;$('cut').classList.add('cooling');setTimeout(()=>{cutLocked=false;$('cut').classList.remove('cooling')},2000);render();save()});
$('craft').addEventListener('click',()=>{if(gate('craft')||craftLocked)return;if(!procClick('craft'))return;sfx.hammer();craftLocked=true;$('craft').classList.add('cooling');setTimeout(()=>{craftLocked=false;$('craft').classList.remove('cooling')},2000);render();save()});
$('sellFurn').addEventListener('click',()=>{if(gate('sellFurn')||furnLocked)return;const n=Math.min(Math.floor(state.furn),SELL_FURN[state.trader]);if(n<1){sfx.error();toast('Keine Möbel zum Verkaufen.');return}state.furn-=n;state.coins+=n*pFurn;sfx.sellFurn();toast(n+' Möbel verkauft: +'+Math.floor(n*pFurn)+' Taler');furnLocked=true;$('sellFurn').classList.add('cooling');setTimeout(()=>{furnLocked=false;$('sellFurn').classList.remove('cooling')},2000/adSales('forest','furn'));render();save()});
// Keyboard: the home row A S D F G H J K runs through the actions in button order; action keys repeat while held (every 150 ms; locked or cooling-down buttons are skipped).
// The frame needs one click before it receives keys; each press is applied immediately.
const KEYMAP={a:'plant',s:'chop',d:'sellWood',f:'cut',g:'sell',h:'craft',j:'sellFurn',k:'panic',1:'autoWood',2:'autoPlanks',3:'autoFurn',4:'autoCraft',5:'autoMusic'};
const HOLDABLE=new Set(['plant','chop','sellWood','cut','sell','craft','sellFurn',...FHOLDABLE,...BHOLDABLE,...CHOLDABLE]);
const holds=new Map();
const stopHolds=()=>{for(const t of holds.values())clearInterval(t);holds.clear()};
let seq='';
document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;const k=e.key.toLowerCase();seq=(seq+k).slice(-5);if(seq==='iddqd'){$('dev').classList.toggle('on');seq='';return}if(['id','idd','iddq'].some(p=>seq.endsWith(p)))return;if(e.key==='ArrowRight'){stepWorld(1);return}if(e.key==='ArrowLeft'){stepWorld(-1);return}const id=({forest:KEYMAP,field:FKEYMAP,bees:BKEYMAP,corp:CKEYMAP})[world][k];if(!id)return;const el=$(id);if(!el||el.hidden||el.style.display==='none')return;el.click();if(HOLDABLE.has(id)&&!holds.has(k))holds.set(k,setInterval(()=>{const b=$(id);if(!b||b.disabled||b.style.display==='none')return;b.click()},150))});
document.addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(holds.has(k)){clearInterval(holds.get(k));holds.delete(k)}});
window.addEventListener('blur',stopHolds);document.addEventListener('visibilitychange',stopHolds);
// Test bar (type iddqd): level cheat uses a hidden bonus so it does not inflate the land price
const DEV={god:()=>{
  // Buys everything: tiered upgrades to their last tier, capped ones to max, endless ones to 10 (workers: 10 extra), field open, stocks full
  for(const u of upgrades){const m=/state\.(\w+)/.exec(u.count.toString());if(!m)continue;const k=m[1],target=(u.tiers?u.tiers.length:(u.max||10))+(u.id==='workers'?1:0);state[k]=Math.max(state[k]||0,target)}
  state.studiumEnd=0;state.studium=1;state.apidEnd=0;state.apid=1;state.corp=1;state.cheat=Math.max(state.cheat,300);
  state.coins=Math.max(state.coins,1e9);state.planks=Math.max(state.planks,1e5);state.furn=Math.max(state.furn,1e4);state.wool=Math.max(state.wool,1e4);state.yarn=Math.max(state.yarn,1e4);state.sweater=Math.max(state.sweater,1e3);
  state.syn=Math.max(state.syn,1e6);state.folien=Math.max(state.folien,1e5);state.strat=Math.max(state.strat,1e4);state.nectar=Math.max(state.nectar,1e4);state.honey=Math.max(state.honey,1e5);state.jars=Math.max(state.jars,1e4);state.flowers=flowerCap();state.hives=hiveCap();state.wood=capacity();state.grass=grassCap();state.sheep=sheepCap();state.saplings=0;state.trees=maxTrees();
  clampState();renderForest();toast('👑 Kapitalismus gewonnen. Alles gekauft, nichts mehr zu tun.',4000)},coins:()=>{state.coins+=10000},wood:()=>{state.wood=Math.min(capacity(),state.wood+1000)},planks:()=>{state.planks+=1000},furn:()=>{state.furn+=1000},lvl:()=>{state.cheat+=9},away:s=>{lastInput=Date.now();offline(+s);renderForest()},idle:s=>{lastInput-=s*1000;devIdle=true},robotsOn:()=>{state.robots=Math.max(1,state.robots);state.cheat=Math.max(state.cheat,87);state.coins+=600000},studiumNow:()=>{state.robots=Math.max(1,state.robots);state.studiumEnd=0;state.studium=1;if(!state.sheep){state.sheep=3;state.grass=60}},studiumSkip:()=>{if(state.studiumEnd)state.studiumEnd=Date.now()-1},fieldFull:()=>{state.studium=1;if(!state.sheep){state.sheep=3;state.grass=60}state.shepherds=Math.max(state.shepherds,6);state.sowers=Math.max(state.sowers,3);state.halls=Math.max(state.halls,5);state.pasture=Math.max(state.pasture,4);state.spinneries=Math.max(state.spinneries,3);state.knitters=Math.max(state.knitters,2);state.fdealers=Math.max(state.fdealers,3);state.sheep=Math.min(sheepCap(),Math.max(state.sheep,60));state.grass=grassCap()},sheep10:()=>{state.sheep=Math.min(sheepCap(),state.sheep+10)},fgoods:()=>{state.wool+=500;state.yarn+=500;state.sweater+=50},fev:k=>{const e=FEVENTS.find(x=>x.key===k);if(e&&e.ok())fieldFire(e);else toast('Nichts zu verlieren.')},snd:n=>{if(sfx[n])sfx[n](1)},band:()=>{state.workers=Math.max(state.workers,12);state.foresters=Math.max(state.foresters,9);state.mills=Math.max(state.mills,9);state.carpentry=Math.max(state.carpentry,5);state.carpenters=Math.max(state.carpenters,3);state.dealers=Math.max(state.dealers,4);state.furnShop=Math.max(state.furnShop,2);state.robots=Math.max(state.robots,2)},ev:k=>{const e=EVENTS.find(x=>x.key===k);if(e&&e.ok())fireEvent(e);else toast('Nichts zu verlieren (zu wenig Bäume, Holz oder Taler).')},riot:()=>robotAlert(),amb:()=>ambientSpawn(),bandOff:()=>{state.workers=1;state.foresters=0;state.mills=0;state.carpentry=0;state.carpenters=0;state.dealers=0;state.furnShop=0;state.robots=0}};
$('dev').addEventListener('click',e=>{const f=DEV[e.target.dataset.d];if(f){f(e.target.dataset.v);render();save()}});
// Subtitle grows with the worlds: Timber → TimberWool → TWB → Corporate Tycoon
function renderBrand(){const t=state.corp?'Corporate Tycoon':state.apid?'TWB Tycoon':state.studium?'TimberWool Tycoon':'Timber Tycoon';$('brandSub').textContent=t.toUpperCase();document.title='Woodie Ellen — '+t}
// Title bar: level of the active world, progress bar and what is missing; action buttons show their EP
function renderXp(){
  const w=world,ep=epOf(w),L=levelW(w),into=Math.max(0,Math.min(EP_LEVEL,ep-(L-1)*EP_LEVEL)),need=EP_LEVEL-into,left=clickLeft(w),worldName=WORLD_LABEL[w]||w;
  $('tLevel').textContent='LEVEL '+L;$('tLvFill').style.width=(into/EP_LEVEL*100)+'%';
  
  $('lvbox').title=worldName+' · Level '+L+': '+fmtEP(into)+' von 30 EP\nEP gibt es für:\n• Käufe mit ⭐: +10 EP\n• Aktionen: +0,1 EP, höchstens 10 EP pro Level (in diesem Level noch '+fmtEP(left)+' EP)';
  for(const b of document.querySelectorAll('.actions button')){if(b.id==='panic')continue;const pg=b.closest('.page'),bw=PAGEW[pg&&pg.id]||'forest',l=clickLeft(bw);
    b.dataset.xp=l>0?'+0,1 EP':'EP-Limit erreicht';
    const tip=l>0?'+0,1 EP pro Aktion (in diesem Level noch '+fmtEP(l)+' von 10 EP)':'Aktions-EP für dieses Level erreicht (max. 10 EP), Käufe geben weiter 10 EP';
    const base=(b.title||'').split('\n⭐')[0];b.title=(base?base+'\n':'')+'⭐ '+tip}
}
const PAGEW={pageForest:'forest',pageField:'field',pageBees:'bees',pageCorp:'corp'};
// Manual actions earn EP when the click changed the game (errors and cooldowns give nothing). Snapshot before, compare after.
let epSig=null;
const stateSig=()=>Object.values(state).join(',');
const actBtn=e=>{const b=e.target.closest&&e.target.closest('.actions button');return b&&!e.target.closest('.chk')&&b.id!=='panic'?b:null};
let epCool=false;
document.addEventListener('click',e=>{const b=actBtn(e);epSig=b?stateSig():null;epCool=!!(b&&b.classList.contains('cooling'))},true);
window.addEventListener('click',e=>{if(epSig===null)return;const b=actBtn(e),s=epSig;epSig=null;if(!b)return;const ok=stateSig()!==s;if(!epCool)btnFx(b,ok);if(!ok)return;const pg=b.closest('.page');addClickEp(PAGEW[pg&&pg.id]||'forest')});
function addClickEp(w){
  const k=XPW[w][0],L=levelW(w);
  if(state[k+'L']!==L){state[k+'L']=L;state[k+'N']=0}
  if(state[k+'N']>=EP_CLICK_CAP)return;
  state[k]+=EP_CLICK;state[k+'N']+=EP_CLICK;
  if(levelW(w)>L){sfx.levelUp();toast('⭐ Level '+levelW(w)+' erreicht!',3000);render();save()}else renderXp();
}
function step(){let changed=false,sold=false,chopped=false,paid=0,felled=0,planted=0,milled=0,sawn=0,crafted=0,dealt=0,matured=0;const am=attEff(),c0=state.coins,m=robotMult()*am;const cnt=n=>Math.floor(n*m+Math.random());const wn=woodNeed(),fn=furnNeed();for(let i=0;i<(state.autoWood?cnt(state.mills*adAuto('forest','wood')):0);i++){const processed=Math.min(state.wood-wn,millRate());if(processed>0){state.wood-=processed;state.coins+=processed*millPrice();changed=true;sold=true;milled++}}for(let i=0;i<(state.autoSaw?cnt(state.carpentry):0);i++){const w=wageAct();if(state.wood>=10&&state.coins>=w){state.wood-=10;state.planks+=procOut('cut');state.coins-=w;paid+=w;changed=true;sawn++}}for(let i=0;i<(state.autoCraft?cnt(state.carpenters):0);i++){const w=wageAct();if(state.planks>=4&&state.coins>=w){state.planks-=4;state.furn+=procOut('craft');state.coins-=w;paid+=w;changed=true;crafted++}}for(let i=0;i<(state.autoChop?cnt(state.workers-1):0);i++){const w=wageAct();if(state.coins<w)continue;if(fellTree()>0){state.coins-=w;paid+=w;changed=true;chopped=true;felled++}}for(let i=0;i<(state.autoPlant?cnt(state.foresters):0);i++){const w=wageAct()+SEED_PRICE;if(state.coins<w)continue;if(addTree(true)){state.coins-=w;paid+=w;changed=true;planted++}}if(state.saplings>0){const grown=Math.ceil(state.saplings/2);state.saplings-=grown;state.trees+=grown;changed=true;matured=grown}if(state.autoPlanks){for(let i=0;i<Math.floor(state.dealers*adAuto('forest','planks')*am+Math.random());i++){const n=Math.min(Math.max(0,Math.floor(state.planks)-plankNeed()),10);if(n>0){state.planks-=n;state.coins+=n*pPlank;changed=true;sold=true;dealt++}}}if(state.autoFurn){for(let i=0;i<Math.floor(state.furnShop*adAuto('forest','furn')*am+Math.random());i++){const k=Math.min(Math.floor(state.furn)-fn,3);if(k>=1){state.furn-=k;state.coins+=k*pFurn;changed=true;sold=true;dealt++}}}for(const [on,n,w] of [[state.autoSaw,state.carpentry,wageAct()],[state.autoCraft,state.carpenters,wageAct()],[state.autoChop,state.workers-1,wageAct()],[state.autoPlant,state.foresters,wageAct()]])if(!on&&n>0){const d=Math.min(state.coins,n*w);state.coins-=d;paid+=d}state.coins+=sgBonus('forest',state.coins-c0+paid);lastWage=paid;lastNet=state.coins-c0;return{changed,sold,chopped,felled,planted,milled,sawn,crafted,dealt,matured}}
setInterval(()=>{tickAt=performance.now();const r=step(),fr=fieldStep(),br=beesStep(),cr=corpStep();if(r.matured&&world==='forest')sfx.treeGrown(true);if(bornNow){bornNow=false;if(world==='field')sfx.sheepHappy(true)}if(state.music){sfx.bar(r);sfx.fbar(fr);sfx.bbar(br);sfx.cbar(cr)}else if(world==='field'){if(fr.sold)sfx.sell(true)}else if(world==='bees'){if(br.sold)sfx.sell(true)}else if(world==='corp'){if(cr.sold)sfx.sell(true)}else{if(r.sold||fr.sold)sfx.sell(true);if(r.chopped)sfx.treeFall(true)}if(r.changed||fr.ok||br.ok||cr.ok){renderForest();render();save()}},2000);
// Thieves take 25 % of your Taler (7,5 % with the Zaun), so they scale with wealth.
// Random events (level 6+): 5 min grace after unlock, 5 min minimum gap, 20 % chance per minute afterwards (about one per 10 min),
// only while the game is open and visible. The matching protection building cuts the damage by 70 %.
const EVENTS=[
  {key:'windbreak',ok:()=>state.trees>=1,hit:p=>{const n=Math.max(1,Math.floor(state.trees*0.15*p));state.trees-=n;return '⛈ Sturm! '+n+' Bäume umgeknickt.'}},
  {key:'watchtower',ok:()=>state.wood>=10,hit:p=>{const n=Math.max(1,Math.floor(state.wood*0.2*p));state.wood-=n;return '🔥 Feuer im Holzlager! '+n+' Holz verbrannt.'}},
  {key:'cats',ok:()=>state.wood>=10,hit:p=>{const n=Math.max(1,Math.floor(state.wood*0.15*p));state.wood-=n;return '🐛 Ungeziefer! '+n+' Holz zerfressen.'}},
  {key:'fence',ok:()=>state.coins>=10,hit:p=>{const n=Math.max(1,Math.floor(state.coins*0.25*p));state.coins-=n;return '🥷 Diebe! '+fmtN(n)+' Taler gestohlen.'}}
];
const DOTS={forest:'wdot',field:'fdot',bees:'bdot',corp:'cdot'},dotInfo={};
// red = something bad happened there, green = something affordable; clicking the tab shows the reason
function flagDot(w,kind,msg){if(w===world)return;if(kind==='green'&&dotInfo[w]&&dotInfo[w].kind==='red')return;dotInfo[w]={kind,msg};const d=$(DOTS[w]);d.hidden=false;d.classList.toggle('good',kind==='green')}
function dotCheck(){if(document.hidden)return;for(const w in DOTS){if(w===world||(w==='bees'&&!state.apid)||(w==='corp'&&!state.corp)||(w==='field'&&!state.studium))continue;const u=upgrades.find(x=>(x.world||'forest')===w&&canBuy(x));if(u)flagDot(w,'green','💰 Hier kannst du dir etwas leisten: '+u.name);else if(dotInfo[w]&&dotInfo[w].kind==='green'){delete dotInfo[w];$(DOTS[w]).hidden=true}}}
setInterval(dotCheck,3000);
function fireEvent(e){
  const shielded=state[e.key]>0;
  const msg=e.hit(shielded?0.3:1);
  if(shielded){const bd=document.querySelector('#badges [data-k="'+e.key+'"]');if(bd){bd.classList.add('pulse');setTimeout(()=>bd.classList.remove('pulse'),2500)}}
  clampState();({watchtower:sfx.fire,cats:sfx.pests,fence:sfx.thieves}[e.key]||sfx.event)();if(shielded)setTimeout(sfx.shield,500);renderForest();
  flagDot('forest','red',msg);
  const w=document.querySelector('.world');w.classList.add('hit');setTimeout(()=>w.classList.remove('hit'),600);
  toast(msg+(shielded?' Der Schutz hat gewirkt.':''),6000);
}
function rollEvent(){
  if(level()<6||document.hidden)return;
  const now=Date.now();
  if(!state.evNext){state.evNext=now+300000;return}
  if(now<state.evNext||Math.random()>=0.2*ATT[attStage(idleSec())].ev)return;
  const pool=EVENTS.filter(e=>e.ok());
  if(!pool.length)return;
  fireEvent(pool[Math.floor(Math.random()*pool.length)]);
  state.evNext=now+300000;
}
// Robot uprising (needs robots): 15 min grace, 30 min minimum gap, small chance per minute that grows with robot count,
// only while you are active (attention stage 0) and the game is visible. 30 s warning: NOT-AUS prevents it. Otherwise 15 % of trees and stored wood are lost
// and the robots are down for 2 min. Buildings, land and upgrades are never touched. Firmware-Update halves chance and cuts damage by 60 %.
let alertTimer=null;
function robotDamage(){const f=state.firmware?0.4:1;const t=Math.min(state.trees,Math.max(1,Math.floor(state.trees*0.15*f)));const w=Math.floor(state.wood*0.15*f);state.trees-=t;state.wood-=w;state.robotsOff=Date.now()+120000;state.rbNext=Date.now()+1800000;clampState();sfx.rampage();renderForest();render();save();toast('🤖 Aufstand! '+t+' Bäume und '+w+' Holz zerstört. Roboter 2 Min. defekt.',5000)}
function rollRobots(){
  if(state.robots<1||document.hidden||alertTimer||attStage(idleSec())>0)return;
  const now=Date.now();
  if(!state.rbNext){state.rbNext=now+900000;return}
  if(now<state.rbNext)return;
  if(Math.random()>=Math.min(0.08,0.02*state.robots)*(state.firmware?0.5:1))return;
  robotAlert();
}
function robotAlert(){
  if(alertTimer)return;
  toast('⚠ Roboter laufen Amok! NOT-AUS (K) drücken – du hast 30 Sekunden.',30000);sfx.siren();
  $('panic').hidden=false;
  alertTimer=setTimeout(()=>{$('panic').hidden=true;alertTimer=null;robotDamage()},30000);
}
$('panic').addEventListener('click',()=>{if(!alertTimer)return;clearTimeout(alertTimer);alertTimer=null;$('panic').hidden=true;state.rbNext=Date.now()+1800000;sfx.robotStop();toast('Not-Aus gedrückt: Aufstand gestoppt!',3000);save()});
setInterval(()=>{state.day++;sfx.dayNew(true);rollEvent();rollRobots();fieldRoll();beesRoll();corpRoll();refreshPrices();fieldRefreshPrices();beesRefreshPrices();render();save()},60000);
window.addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});

// Attention: no key press or click for a while makes the crew lazy and events more likely; any input resets the timer.
// The same stages drive the offline summary (time away counts as idle time).
const ATT=[
  {at:0,eff:[1,1],ev:1,name:'Voll dabei',lines:['Kurze Pause']},
  {at:120,eff:[0.75,0.85],ev:1,name:'Kaffeepause',lines:['Kaffeepause','Mittagsschlaf']},
  {at:600,eff:[0.6,0.7],ev:2,name:'Mittagsschlaf',lines:['Woodie Ellen hat gepennt','Chef hat nicht hingeschaut','Alle haben Unsinn gemacht']},
  {at:1800,eff:[0.45,0.55],ev:3,name:'Urlaub',lines:['Betriebsausflug','Alle im Urlaub','Woodie Ellen liegt am See']},
  {at:3600,eff:[0.35,0.45],ev:4,name:'Schlendrian',lines:['Keiner weiß, wer heute Chef ist','Nur die Kaffeemaschine hat gearbeitet']},
  {at:28800,eff:[0.25,0.35],ev:5,name:'Chef verschollen',lines:['Gerücht: Der Chef ist ausgewandert','Die Belegschaft hat Karten gespielt']},
  {at:172800,eff:[0.2,0.3],ev:6,name:'Betrieb verwaist',lines:['Das Tor stand offen','Die Belegschaft hat sich neue Jobs gesucht']}
];
// Long absence costs: from the second day without input 10 % of the staff quits per day (EP already earned stay), and thieves help themselves.
const QUIT=[['forest','workers','Holzfällerinnen',1],['forest','foresters','Försterinnen',0],['field','shepherds','Schäferinnen',0],['field','sowers','Säerinnen',0],['bees','gardeners','Gärtnerinnen',0],['bees','beekeepers','Imkerinnen',0],['bees','fillers','Abfüllerinnen',0],['corp','interns','Praktikantinnen',0]];
function staffQuits(days){
  if(days<1)return '';
  const frac=Math.min(0.5,1-Math.pow(0.9,days)),out=[];
  for(const [w,k,name,keep] of QUIT){const hired=(state[k]||0)-keep,n=Math.round(hired*frac);if(n<1)continue;state[k]-=n;state[XPW[w][0]]+=n*EP_BUY;out.push(n+' '+name)}
  return out.length?' 🚪 Gekündigt: '+out.join(', ')+'.':'';
}
// Thieves after an absence: 5 % from 8 h, 10 % from a day plus 5 % per extra day (max 40 %); the Zaun stops 70 %
function absenceTheft(sec){
  if(sec<28800||state.coins<10)return '';
  const days=Math.floor(sec/86400),share=Math.min(0.4,sec>=86400?0.1+0.05*(days-1):0.05)*(state.fence?0.3:1),n=Math.floor(state.coins*share);
  if(n<1)return '';state.coins-=n;return ' 🥷 Diebe: −'+fmtN(n)+' Taler'+(state.fence?' (Zaun hat geholfen)':'')+'.';
}
const ATT_TIP='Ohne Tasten, Klicks, Mausbewegung oder Scrollen wird die Belegschaft nachlässig:\n• ab 2 Min „Kaffeepause“: Betrieb nur zu etwa 80 %\n• ab 10 Min „Mittagsschlaf“: etwa 65 % und Ereignisse doppelt so häufig\n• ab 30 Min „Urlaub“: etwa 50 % und Ereignisse dreimal so häufig\n• ab 1 Std „Schlendrian“: etwa 40 %, Ereignisse viermal so häufig\n• ab 8 Std „Chef verschollen“: etwa 30 %, Diebe bedienen sich\n• ab 2 Tagen „Betrieb verwaist“: etwa 25 %, ab dem 2. Tag kündigen täglich 10 % der Leute\nJede Taste, jeder Klick, jede Mausbewegung und jedes Scrollen setzt den Timer zurück.';
const attStage=sec=>{let s=0;for(let i=0;i<ATT.length;i++)if(sec>=ATT[i].at)s=i;return s};
let lastInput=Date.now(),lastStage=0,quitDays=0,devIdle=false;
const idleSec=()=>(Date.now()-lastInput)/1000;
const attEff=()=>{const a=ATT[attStage(idleSec())];return (a.eff[0]+a.eff[1])/2};
const wake=()=>{devIdle=false;const was=attStage(idleSec());lastInput=Date.now();lastStage=0;quitDays=0;if(was>=1)toast('Zurück am Schreibtisch – alle arbeiten wieder voll.',3000)};
// Only deliberate input counts as presence: key presses and presses on controls, not clicks on empty background
const ACT='button,input,select,label,a,[role=button]';
document.addEventListener('keydown',wake,true);
for(const ev of ['pointerdown','touchstart'])document.addEventListener(ev,e=>{if(e.target.closest&&e.target.closest(ACT)&&!e.target.closest('#attn'))wake()},true);
// Mouse movement and scrolling also count as being at the desk (checked at most once a second)
for(const ev of ['pointermove','wheel','scroll'])document.addEventListener(ev,e=>{if(devIdle||document.hidden||Date.now()-lastInput<1000)return;if(ev==='pointermove'&&e.pointerType!=='mouse')return;wake()},{capture:true,passive:true});
function renderAttention(){
  const sec=idleSec(),st=attStage(sec),a=ATT[st],nxt=ATT[st+1],eff=Math.round(attEff()*100);
  const mmss=s=>(s>=3600?Math.floor(s/3600)+':':'')+String(Math.floor(s%3600/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0');
  const icons=['⏱','☕','😴','🏖️','🃏','🕵️','🏚️'];
  const days=Math.max(0,Math.floor(sec/86400)-1);if(days>quitDays){const msg=staffQuits(days-quitDays);quitDays=days;if(msg){toast(msg.trim(),8000);render();save()}}
  $('attnText').textContent=nxt?icons[st]+' '+(st?a.name+' ('+eff+' %) – ':'Aufmerksamkeit – ')+nxt.name+' in '+mmss(nxt.at-sec):icons[st]+' '+a.name+' ('+eff+' %) – Taste drücken!';
  $('attnBar').style.width=nxt?Math.min(100,(sec-a.at)/(nxt.at-a.at)*100)+'%':'100%';
  const box=$('attn');box.className='attn s'+st;box.title=ATT_TIP;
  for(const el of [$('worker'),$('crew')])el.classList.toggle('dozing',st>=2);
  if(st>lastStage)toast(a.name+'! Die Belegschaft arbeitet nur noch zu '+eff+' %.',4000);
  lastStage=st;
}
$('attn').addEventListener('click',()=>toast(ATT_TIP,9000));
setInterval(()=>{renderAttention();studyTick();beesStudyTick()},1000);
// Offline progress: capped at 8 h, random 20-60 % efficiency (the boss was not looking)
function offline(away){
  if(away<60)return;
  const st=ATT[attStage(away)];
  const eff=st.eff[0]+Math.random()*(st.eff[1]-st.eff[0]);
  const ticks=Math.floor(Math.min(away,28800)*eff/2);
  const before={wood:state.wood,coins:state.coins};
  quiet=true;for(let i=0;i<ticks;i++){step();fieldStep();beesStep()}quiet=false;
  if(state.evNext)state.evNext=Math.max(state.evNext,Date.now()+120000);
  if(state.rbNext)state.rbNext=Math.max(state.rbNext,Date.now()+120000);
  save();
  const extra=staffQuits(Math.max(0,Math.floor(away/86400)-1))+absenceTheft(away);
  const gain=Math.floor(state.coins-before.coins);
  const lines=st.lines;
  const span=away>=172800?Math.floor(away/86400)+' Tage':away>=3600?(away/3600).toFixed(1).replace('.',',')+' Std':Math.round(away/60)+' Min';
  toast((away>=28800?'Urlaubsende! ':'')+lines[Math.floor(Math.random()*lines.length)]+' ('+span+' weg): nur '+Math.round(eff*100)+' % Leistung, '+(gain>=0?'+':'−')+fmtN(Math.abs(gain))+' Taler.'+extra,extra?30000:25000);
  for(const el of [$('worker'),$('crew')]){el.classList.add('sleepy');setTimeout(()=>el.classList.remove('sleepy'),6000)}
}
fieldInit();beesInit();corpInit();
offline(state.last?(Date.now()-state.last)/1000:0);
renderForest();render();renderAttention();
