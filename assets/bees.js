// Bee world (honey imperium): third playthrough of the same idea, see docs/design-bienen.md. Loaded before script.js; it relies on script.js globals at call time.
// Mapping to the field: flowers = grass, colonies (hives) = sheep, store = fleece, nectar = wool, honey = yarn, jars = sweaters.
const BEES_INITIAL={apid:0,apidEnd:0,hives:0,flowers:0,store:0,nectar:0,honey:0,jars:0,hbreed:0,bHunger:0,gardeners:0,beekeepers:0,nhalls:0,meadow:0,centrifuges:0,fillers:0,hiveBought:0,bsower:0,bgather:0,brace:0,bmix:0,bsort:0,bmarket:0,bpress:0,btrader:0,bdealers:0,schlEdu:0,fillEdu:0,centTool:0,bear:0,smoker:0,wasp:0,prdept:0,bEvNext:0,blabel:0,luxus:0,drones:0,swarm:0,union:0,bStrikeEnd:0,qNext:0,autoBSow:1,autoBGather:1,autoNectar:1,autoBSpin:1,autoBFill:1,autoBDeal:1,autoBDealJ:1};
const flowerCap=()=>100+100*state.meadow;
const hiveCap=()=>20+15*state.meadow;
const beePurchases=()=>state.gardeners+state.beekeepers+state.nhalls+state.meadow+state.centrifuges+state.fillers;
const beeLevel=()=>levelW('bees');
const nhRate=()=>[4,8,16,32,64][state.bpress];
const bWage=()=>0.08*nhRate()*3.9;
// Race × mix × drones × swarm stays near ×10 at the top, so 470 colonies grow about as much nectar as halls and Schleuderei take (≈4.900 per tick)
const RACE_MULT=[1,1.25,1.5,1.9,2.1,2.3,2.5,2.7],MIX_MULT=[1,1.2,1.4,1.7,1.8,1.9,2,2.1],SORT_MULT=[1,1.2,1.45,1.8,2.3,3,4,5.5],LABEL_MULT=[1,1.15,1.35,1.7],LUX_MULT=[1,1.3,1.7,2.4,3.5,5.5,9,16,25];
// Nectar per colony and tick: race × mix × drones × swarm (growth and the colony card use the same value)
const nectarMult=()=>RACE_MULT[Math.min(state.brace,7)]*MIX_MULT[Math.min(state.bmix,7)]*(1+0.02*state.drones)*(1+0.05*state.swarm);
const bGatherAmt=()=>[10,30,100,300][state.bgather];
const bSowN=()=>[1,3,10,30][state.bsower];
// Flower seed is bought while sowing: one portion (5 flowers) costs FLOWER_PRICE coins, Gärtnerinnen pay it too
const FLOWER_PRICE=5;
const NECT_N=[20,60,200,600],HONEY_N=[10,30,100,300],JAR_N=[5,15,50,150];
const spinBonus=()=>1+0.04*state.centTool;
let pNectar=3,pHoney=18,pJar=100,bLastWage=0,bLastNet=0,bFed=1;
function beesRefreshPrices(){const s=SORT_MULT[Math.min(state.bsort,7)]*LABEL_MULT[Math.min(state.blabel,3)];pNectar=3;pHoney=(state.bmarket?24+Math.random()*6:18)*s;pJar=(state.bmarket?130+Math.random()*40:100)*s*LUX_MULT[Math.min(state.luxus,8)]}
// Honey the cheapest visible honey-priced upgrade still needs: dealers never sell what you are saving for
const honeyNeed=()=>{let n=Infinity;for(const u of upgrades){if(u.world!=='bees'||isMaxed(u)||!visible(u))continue;const p=prices(u).honey;if(p>0&&p<n)n=p}return isFinite(n)?n:0};

const centNames=['Löffel','Kelle','Handkurbel','Tangential','Radial','Dampf','Elektro','Turbo','Hyper','Quanten','Plasma','Fusions','Antimaterie','Dunkelmaterie','Warp','Schwarzes-Loch','Zeitschleifen','Multiversum','Wurmloch','Singularitäts','Lichtgeschwindigkeits','Urknall','Nirvana','Allmachts','Unendlichkeits','Götter','Ewigkeits','Weltraum','Königinnen','Gott'].map(n=>n+'-Schleuder');
const BEES_UPGRADES=[
// Wiese & Völker
{world:'bees',id:'hiveBought',name:'Bienenvolk kaufen',desc:'+1 Volk (die Völker vermehren sich bei genug Blumen von selbst)',base:90000,scale:1.12,max:30,icon:'🐝',res:'coins',count:()=>state.hiveBought,can:()=>state.hives<hiveCap(),onBuy:()=>{state.hives=Math.min(hiveCap(),state.hives+1)}},
{world:'bees',id:'meadow',name:'Blumenwiese erweitern',desc:'Mehr Wiese: Blumen wachsen nach und Völker haben Platz, sich zu vermehren',base:360000,scale:1.55,max:30,icon:'🌼',res:'coins',count:()=>state.meadow,minLevel:2},
{world:'bees',id:'gardeners',name:'Gärtnerin einstellen',desc:'Sät automatisch Blumen, bekommt Lohn pro Arbeitsschritt',base:180000,scale:1.5,max:30,icon:'🌻',res:'coins',count:()=>state.gardeners},
{world:'bees',id:'bsower',name:'Blumensämaschine',icon:'🚜',count:()=>state.bsower,tiers:[
  {lvl:4,c:300000,desc:'Ein Klick auf „Blumen säen“ sät mehrere Portionen auf einmal'},
  {lvl:12,c:3000000,desc:'Größere Blumensämaschine: noch mehr Portionen pro Klick'},
  {lvl:20,c:30000000,desc:'Blumen-Drohnen: die meisten Portionen pro Klick'}]},
{world:'bees',id:'brace',name:'Zucht',names:['Carnica','Buckfast','Italienerinnen','Kaukasierinnen','Hochleistungsbienen','Cyber-Bienen','Mondbienen'].map(n=>n+'-Zucht'),icon:'🐝',pres:'honey',count:()=>state.brace,tiers:[
  {lvl:8,c:900000,desc:'Carnica: ×1,25 Nektar pro Volk'},
  {lvl:15,c:6000000,p:200,desc:'Buckfast: ×1,5 Nektar pro Volk'},
  {lvl:21,c:20000000,p:600,desc:'Italienerinnen: ×1,9 Nektar pro Volk'},
  {lvl:27,c:70000000,p:2000,desc:'Kaukasierinnen: ×2,1 Nektar pro Volk'},
  {lvl:33,c:250000000,p:6000,desc:'Hochleistungsbienen „Marke Fleißig“: ×2,3 Nektar pro Volk'},
  {lvl:39,c:900000000,p:20000,desc:'Cyber-Bienen: ×2,5 Nektar pro Volk'},
  {lvl:44,c:3000000000,p:70000,desc:'Mondbienen: ×2,7 Nektar pro Volk'}]},
{world:'bees',id:'bmix',name:'Blütenmischung',names:['Löwenzahn','Klee','Raps','Linde','Akazie','Lavendel','Orchideen'].map(n=>n+'-Mischung'),icon:'🌸',pres:'honey',count:()=>state.bmix,tiers:[
  {lvl:7,c:1200000,desc:'Löwenzahn: ×1,2 Nektar pro Volk'},
  {lvl:11,c:3500000,desc:'Klee: ×1,4 Nektar pro Volk'},
  {lvl:15,c:8000000,p:260,desc:'Raps: ×1,7 Nektar pro Volk'},
  {lvl:20,c:25000000,p:800,desc:'Linde: ×1,8 Nektar pro Volk'},
  {lvl:26,c:90000000,p:2500,desc:'Akazie: ×1,9 Nektar pro Volk'},
  {lvl:32,c:300000000,p:8000,desc:'Lavendel: ×2 Nektar pro Volk, edle Blüten'},
  {lvl:38,c:1000000000,p:25000,desc:'Orchideen-Luxusmischung: ×2,1 Nektar pro Volk'}]},
// Schleuderei
{world:'bees',id:'beekeepers',name:'Imkerin einstellen',desc:'Sammelt automatisch Nektar (so viel wie ein Klick auf „Sammeln“, die Rauchpfeife erhöht das), bekommt Lohn pro Arbeitsschritt',base:240000,scale:1.5,max:30,icon:'🧑‍🌾',res:'coins',count:()=>state.beekeepers},
{world:'bees',id:'bgather',name:'Rauchpfeife',icon:'💨',count:()=>state.bgather,tiers:[
  {lvl:3,c:500000,desc:'Beruhigt die Bienen: mehr Nektar pro Klick auf „Sammeln“ und pro Imkerin'},
  {lvl:10,c:5000000,desc:'Größere Pfeife: noch mehr Nektar pro Klick und pro Imkerin'},
  {lvl:18,c:50000000,desc:'Nebelmaschine: am meisten Nektar pro Klick und pro Imkerin'}]},
{world:'bees',id:'schlEdu',name:'Schleuder-Weiterbildung',icon:'🎓',msg:'Weiterbildung abgeschlossen! „Honig schleudern“ (Taste F) ist jetzt freigeschaltet.',count:()=>state.schlEdu,tiers:[
  {lvl:5,c:500000,desc:'Schaltet „Honig schleudern“ frei (auch ohne Schleuderei). Jede Stufe: mehr Honig aus demselben Nektar, auch in der Schleuderei'},
  {lvl:12,c:5000000,desc:'Weniger Verlust: mehr Honig aus demselben Nektar, beim Klick und in der Schleuderei'},
  {lvl:20,c:50000000,desc:'Meisterkurs: noch mehr Honig aus demselben Nektar'}]},
{world:'bees',id:'centrifuges',name:'Schleuderei',desc:'Schleudert automatisch Nektar zu Honig (Lohn pro Arbeitsschritt), abschaltbar',base:1200000,scale:1.8,max:18,icon:'🌀',res:'coins',x:()=>({planks:20+8*state.centrifuges,wool:100+60*state.centrifuges}),count:()=>state.centrifuges,minLevel:4},
{world:'bees',id:'centTool',name:'Schleuder',names:centNames,desc:'Bessere Schleuder: mehr Honig pro Schleudern, beim Klick und in der Schleuderei',base:400000,scale:1.35,max:30,icon:'🥄',res:'coins',count:()=>state.centTool,minLevel:6},
// Abfüllerei
{world:'bees',id:'fillers',name:'Abfüllerin einstellen',desc:'Füllt automatisch Honig in Gläser (Lohn pro Arbeitsschritt), abschaltbar',base:9000000,scale:1.7,max:20,icon:'🫙',res:'coins',count:()=>state.fillers,minLevel:10},
{world:'bees',id:'fillEdu',name:'Abfüll-Weiterbildung',icon:'🎓',msg:'Weiterbildung abgeschlossen! „Gläser abfüllen“ (Taste H) ist jetzt freigeschaltet.',count:()=>state.fillEdu,tiers:[
  {lvl:8,c:800000,desc:'Schaltet „Gläser abfüllen“ frei (auch ohne Abfüllerin). Jede Stufe: mehr Gläser aus demselben Honig, auch bei den Abfüllerinnen'},
  {lvl:14,c:8000000,desc:'Weniger Kleckern: mehr Gläser aus demselben Honig, beim Klick und bei den Abfüllerinnen'},
  {lvl:22,c:80000000,desc:'Meisterkurs: noch mehr Gläser aus demselben Honig'}]},
{world:'bees',id:'bsort',name:'Honigsorte',names:['Akazienhonig','Lindenhonig','Waldhonig','Manuka-Honig','Goldhonig','Platinhonig','Mondhonig'],icon:'🍯',pres:'honey',count:()=>state.bsort,tiers:[
  {lvl:10,c:2000000,desc:'Akazienhonig: Honig und Gläser ×1,2 im Preis'},
  {lvl:16,c:8000000,desc:'Lindenhonig: Honig und Gläser ×1,45 im Preis'},
  {lvl:22,c:30000000,p:500,desc:'Waldhonig: Honig und Gläser ×1,8 im Preis'},
  {lvl:28,c:100000000,p:1500,desc:'Manuka-Honig: Honig und Gläser ×2,3 im Preis'},
  {lvl:34,c:350000000,p:5000,desc:'Goldhonig: Honig und Gläser ×3 im Preis'},
  {lvl:40,c:1200000000,p:15000,desc:'Platinhonig: Honig und Gläser ×4 im Preis'},
  {lvl:44,c:4000000000,p:50000,desc:'Mondhonig: Honig und Gläser ×5,5 im Preis'}]},
{world:'bees',id:'blabel',name:'Etikettiermaschine',names:['Bio-Siegel','Fair-Siegel','Fair-Bio-Premium-Plus-Siegel'],icon:'🏷️',count:()=>state.blabel,tiers:[
  {lvl:12,c:5000000,desc:'Bio-Siegel (selbst gedruckt): Honig und Gläser ×1,15 im Preis'},
  {lvl:20,c:50000000,desc:'Fair-Siegel („Fair zu uns“): ×1,35 im Preis'},
  {lvl:30,c:500000000,desc:'Fair-Bio-Premium-Plus: ×1,7 im Preis, nachweislich nirgends geprüft'}]},
{world:'bees',id:'luxus',name:'Premiumlinie',names:['Honigseife','Honigkerze','Propolis-Tinktur','Gelée Royale „Anti-Aging“','Gelée Royale Platin „Königinnen-Kur“','Bienengift-Gesichtsmaske „Sting“','Mondhonig-Elixier (limitiert, 1 Glas)','Das Goldene Glas (nur zum Anschauen)'],icon:'👑',pres:'honey',count:()=>state.luxus,tiers:[
  {lvl:14,c:4000000,desc:'Honigseife: Gläser ×1,3 im Preis („Seife? Das war mal Honig.“)'},
  {lvl:18,c:15000000,desc:'Honigkerze: Gläser ×1,7 im Preis, riecht nach Honig, brennt nach Wachs'},
  {lvl:22,c:60000000,p:400,desc:'Propolis-Tinktur: Gläser ×2,4 im Preis, wirkt gegen alles, was man glaubt'},
  {lvl:27,c:250000000,p:1500,desc:'Gelée Royale „Anti-Aging“: ×3,5, Wirkung: Das Alter kommt langsamer, die Rechnung schneller'},
  {lvl:32,c:1000000000,p:5000,desc:'Gelée Royale Platin „Königinnen-Kur“: ×5,5, eine Dosis, ein Monatsgehalt'},
  {lvl:37,c:4000000000,p:15000,desc:'Bienengift-Gesichtsmaske „Sting“: ×9, wirkt, weil es wehtut'},
  {lvl:41,c:15000000000,p:40000,desc:'Mondhonig-Elixier (limitiert, 1 Glas): ×16, die Auflage beträgt immer genau 1 Glas, jeden Tag'},
  {lvl:44,c:60000000000,p:100000,desc:'Das Goldene Glas (nur zum Anschauen): ×25, wird nicht verkauft, nur versichert'}]},
// Handel
{world:'bees',id:'nhalls',name:'Nektarhalle',desc:'Verkauft automatisch Nektar zum festen Preis (die Nektar-Pumpe erhöht die Menge), abschaltbar',base:180000,scale:1.55,max:30,icon:'🏠',res:'coins',x:()=>({planks:10+5*state.nhalls}),count:()=>state.nhalls},
{world:'bees',id:'bpress',name:'Nektar-Pumpe',icon:'⚙️',pres:'honey',count:()=>state.bpress,tiers:[
  {lvl:12,c:1500000,p:65,desc:'Handpumpe: jede Nektarhalle verkauft mehr Nektar pro Takt'},
  {lvl:16,c:6000000,p:260,desc:'Motorpumpe: jede Nektarhalle verkauft mehr Nektar pro Takt'},
  {lvl:20,c:24000000,p:1040,desc:'Pipeline: jede Nektarhalle verkauft mehr Nektar pro Takt'},
  {lvl:24,c:100000000,p:4160,desc:'Nektar-Fernleitung: jede Nektarhalle verkauft mehr Nektar pro Takt'}]},
{world:'bees',id:'bdealers',name:'Honig-Händlerin einstellen',desc:'Verkauft automatisch Honig und Gläser zum vollen Marktpreis, Honig nur über dem Bedarf des nächsten Upgrades, abschaltbar',base:3000000,scale:1.6,max:24,icon:'🧑‍💼',res:'coins',count:()=>state.bdealers,minLevel:8},
{world:'bees',id:'adBees',name:'Werbeagentur',names:['Umschulung auf Honig','Guerilla-Marketing','Virales Bienen-Meme'],icon:'📢',req:()=>state.ads>0,msg:'Die Agentur wirbt jetzt für Nektar, Honig und Gläser.',count:()=>state.adBees,tiers:[
  {lvl:4,c:800000,desc:'Die Agentur lernt Honig. Erste Kampagne: Native Advertising, ein „unabhängiger“ Testbericht, geschrieben von der Königin. Nektar, Honig und Gläser verkaufen sich öfter pro Takt'},
  {lvl:9,c:4000000,desc:'Guerilla-Marketing: nachts Honigwaben an Bushaltestellen kleben. Noch mehr Verkäufe pro Takt'},
  {lvl:15,c:20000000,desc:'Virales Meme „Bee yourself“: 40 Mio. Aufrufe, niemand weiß, wofür. Noch mehr Verkäufe pro Takt'}]},
{world:'bees',id:'bmarket',name:'Honigbörse',icon:'📈',pres:'honey',msg:'Honigbörse eröffnet! Honig und Gläser erzielen jetzt schwankende Kurse.',count:()=>state.bmarket,tiers:[{lvl:10,c:12000000,p:400,desc:'Honig an der Börse: Honig und Gläser bringen im Schnitt deutlich mehr; der Kurs schwankt jede Minute'}]},
{world:'bees',id:'btrader',name:'Honig-Influencerin',icon:'📣',pres:'honey',count:()=>state.btrader,req:()=>state.bmarket>0,tiers:[
  {lvl:14,c:3000000,p:200,desc:'Live-Shopping: jeder Klick auf „Verkaufen“ verkauft mehr Nektar, Honig und Gläser'},
  {lvl:20,c:12000000,p:800,desc:'Rabattcode „HONIG10“: jeder Klick verkauft noch mehr'},
  {lvl:26,c:48000000,p:3200,desc:'Eigene Honig-Show: jeder Klick verkauft am meisten'}]},
// Schutz
{world:'bees',id:'bear',name:'Bärenzaun',desc:'Schützt vor Bären, die Honig fressen',base:40,scale:1,icon:'🚧',res:'honey',count:()=>state.bear,minLevel:6,max:1,unlock:'Gefahr im Honig! Schutzbauten sind verfügbar.'},
{world:'bees',id:'smoker',name:'Varroa-Schutz',desc:'Schützt vor Varroa-Milben, die Völker krank machen',base:60,scale:1,icon:'💨',res:'honey',count:()=>state.smoker,minLevel:6,max:1},
{world:'bees',id:'wasp',name:'Wespenfalle',desc:'Schützt vor feindlichen Wespen-Übernahmen',base:80,scale:1,icon:'🪤',res:'honey',count:()=>state.wasp,minLevel:6,max:1},
{world:'bees',id:'union',name:'Anti-Gewerkschafts-Berater',desc:'Verkürzt Schwarm-Streiks',base:100,scale:1,icon:'⚖️',res:'honey',count:()=>state.union,minLevel:8,max:1},
{world:'bees',id:'drones',name:'Drohnen-Praktikantin',desc:'Unbezahlt. Mehr Nektar pro Volk. Übernahme-Chance 0 %, Übernahme-Hoffnung 100 %.',base:2000000,scale:1.4,max:20,icon:'🧑‍💼',res:'coins',count:()=>state.drones,minLevel:10},
{world:'bees',id:'swarm',name:'Schwarm-KI',desc:'Schwarmintelligenz, jetzt mit echter Intelligenz: mehr Nektar pro Volk. Die Königin sieht das kritisch (Putsch-Gefahr).',base:5000000000,scale:2,max:6,icon:'🧠',res:'coins',count:()=>state.swarm,minLevel:30},
{world:'bees',id:'prdept',name:'PR-Abteilung',desc:'Schützt vor Honig-Skandalen, die Taler kosten',base:120,scale:1,icon:'📰',res:'honey',count:()=>state.prdept,minLevel:6,max:1}
];

// Study (in the field): opens the bee world; timed like the field study, also runs offline
const APID_UPGRADE={id:'apid',name:'Studium: Apidologie',icon:'🐝',delay:1200000,alt:[['field',20]],req:()=>state.studium>0,busy:()=>state.apidEnd>0,busyText:()=>'🐝 Studium läuft – noch '+fmmss((state.apidEnd-Date.now())/1000),msg:'Studium begonnen! In 20 Minuten summt es in der Imkerei (läuft auch offline).',count:()=>state.apid,tiers:[{lvl:40,c:2500000,desc:'Dauert 20 Minuten, auch offline. Danach öffnet sich die Imkerei (Reiter 🐝).'}]};
function beesStudyTick(){
  if(state.apidEnd>0&&Date.now()>=state.apidEnd){
    state.apidEnd=0;state.apid=1;
    if(!state.hives){state.hives=3;state.flowers=60}
    toast('📚 Studium abgeschlossen! Die Imkerei ist offen – Reiter „🐝 Imkerei“.',9000);sfx.studyApid();render();save();if(!document.hidden)setWorld('bees');
  }else if(state.apidEnd>0)renderUpgrades();
}

// One tick of the bee world; everything scaled by the attention stage like the other worlds.
function beesStep(){
  if(!state.apid)return{};
  const am=attEff(),cnt=n=>Math.floor(n*am+Math.random());
  let paid=0,gathered=0,spun=0,filled=0,sold=0;const c0=state.coins;
  const fcap=flowerCap(),hcap=hiveCap();
  state.flowers=Math.min(fcap,state.flowers+1+Math.floor(state.flowers*0.05));
  for(let i=0;i<(state.autoBSow?cnt(state.gardeners):0);i++){const w=bWage()+FLOWER_PRICE*bSowN();if(state.coins>=w&&state.flowers<fcap){state.flowers=Math.min(fcap,state.flowers+5*bSowN());state.coins-=w;paid+=w}}
  const need=0.5*state.hives,eaten=Math.min(state.flowers,need);bFed=need?eaten/need:1;state.flowers-=eaten;
  state.store=Math.min(state.hives*20,state.store+(Date.now()<state.bStrikeEnd?0:state.hives*bFed*nectarMult()));
  if(bFed>0.9&&state.hives<hcap){state.hbreed+=state.hives*0.03;while(state.hbreed>=1&&state.hives<hcap){state.hives++;state.hbreed--}}
  if(bFed<0.3){state.bHunger++;if(state.bHunger>=5){state.hives=Math.max(2,state.hives-1);state.bHunger=0}}else state.bHunger=0;
  for(let i=0;i<(state.autoBGather?cnt(state.beekeepers):0);i++){const w=bWage();if(state.coins<w||state.store<=0)continue;const take=Math.min(state.store,bGatherAmt());state.store-=take;state.nectar+=take;state.coins-=w;paid+=w;gathered++}
  for(let i=0;i<(state.autoBSpin?cnt(state.centrifuges):0);i++){const w=bWage();if(state.nectar>=5&&state.coins>=w){state.nectar-=5;state.honey+=procOut('bSpin');state.coins-=w;paid+=w;spun++}}
  for(let i=0;i<(state.autoBFill?cnt(state.fillers):0);i++){const w=bWage();if(state.honey>=4&&state.coins>=w){state.honey-=4;state.jars+=procOut('bFill');state.coins-=w;paid+=w;filled++}}
  for(let i=0;i<(state.autoNectar?cnt(state.nhalls*adAuto('bees')):0);i++){const n=Math.min(state.nectar,nhRate());if(n>0){state.nectar-=n;state.coins+=n*3.9;sold++}}
  if(state.autoBDeal||state.autoBDealJ){const dn=Math.floor(state.bdealers*adAuto('bees')*am+Math.random());for(let i=0;i<dn;i++){if(state.autoBDeal){const n=Math.min(Math.max(0,Math.floor(state.honey)-honeyNeed()),8);if(n>0){state.honey-=n;state.coins+=n*pHoney;sold++}}if(state.autoBDealJ){const k=Math.min(Math.floor(state.jars),2);if(k>=1){state.jars-=k;state.coins+=k*pJar;sold++}}}}
  for(const [on,n] of [[state.autoBSow,state.gardeners],[state.autoBGather,state.beekeepers],[state.autoBSpin,state.centrifuges],[state.autoBFill,state.fillers]])if(!on&&n>0){const d=Math.min(state.coins,n*bWage());state.coins-=d;paid+=d}bLastWage=paid;bLastNet=state.coins-c0;
  return{ok:true,gathered,spun,filled,sold,fed:bFed,hives:state.hives};
}

// Events: rare, softened by a protection building
const BEVENTS=[
  {key:'bear',ok:()=>state.honey>=10,hit:p=>{const n=Math.max(1,Math.floor(state.honey*0.2*p));state.honey-=n;return '🐻 Bär! '+n+' Honig gefressen.'}},
  {key:'wasp',ok:()=>state.hives>=4,hit:p=>{const n=Math.max(1,Math.floor(state.hives*0.15*p));state.hives=Math.max(2,state.hives-n);return '🐝 Feindliche Übernahme durch Wespen! '+n+' Völker verloren.'}},
  {key:'smoker',ok:()=>state.hives>=4,hit:p=>{const n=Math.max(1,Math.floor(state.hives*0.1*p));state.hives=Math.max(2,state.hives-n);state.store=Math.floor(state.store*(1-0.5*p));return '🦠 Varroa-Milbe! '+n+' Völker erkrankt.'}},
  {key:'union',ok:()=>state.hives>=4,hit:p=>{state.bStrikeEnd=Date.now()+90000*p;return '✊ Schwarm-Streik! Forderung: Blumen, nicht Blumen-Marketing. '+Math.round(90*p)+' s Stillstand.'}},
  {key:'prdept',ok:()=>state.coins>=1000,hit:p=>{const n=Math.max(1,Math.floor(state.coins*0.05*p));state.coins-=n;return '📰 Honig-Skandal! Gepanscht? '+n+' Taler PR-Kosten.'}}
];
function beesFire(e){
  const shielded=state[e.key]>0;
  const msg=e.hit(shielded?0.3:1);
  if(shielded){const bd=document.querySelector('#bbadges [data-k="'+e.key+'"]');if(bd){bd.classList.add('pulse');setTimeout(()=>bd.classList.remove('pulse'),2500)}}
  ({bear:sfx.bearAttack,wasp:sfx.waspTakeover,smoker:sfx.varroa,union:sfx.strikeChant}[e.key]||sfx.event)();if(shielded)setTimeout(sfx.shield,500);
  const w=$('beesWorld');w.classList.add('hit');setTimeout(()=>w.classList.remove('hit'),600);
  flagDot('bees','red','🐝 '+msg);
  toast('🐝 '+msg+(shielded?' Der Schutz hat gewirkt.':''),6000);
  render();
}
// Queen's coup (needs the swarm AI): 30 s to offer a severance package, otherwise hives, honey and a strike
let coupTimer=null;
function beesCoupAlert(){
  if(coupTimer)return;
  toast('👑 Königinnen-Putsch! Die Königin verlangt „mehr Wertschätzung“. ABFINDUNG ANBIETEN (K) – du hast 30 Sekunden.',30000);sfx.queenCoup();
  $('bPanic').hidden=false;
  coupTimer=setTimeout(()=>{$('bPanic').hidden=true;coupTimer=null;beesCoupDamage()},30000);
}
function beesCoupDamage(){
  const h=Math.max(1,Math.floor(state.hives*0.2)),l=Math.floor(state.honey*0.2);
  state.hives=Math.max(2,state.hives-h);state.honey-=l;state.bStrikeEnd=Date.now()+120000;state.qNext=Date.now()+1800000;
  sfx.strikeChant();render();save();toast('👑 Putsch erfolgreich! '+h+' Völker und '+fmtN(l)+' Honig weg, der Schwarm streikt 2 Min.',6000);
}
function beesRoll(){
  if(!state.apid||beeLevel()<4||document.hidden)return;
  const now=Date.now();
  if(state.swarm>0&&!coupTimer&&attStage(idleSec())===0){if(!state.qNext)state.qNext=now+1800000;else if(now>=state.qNext&&Math.random()<Math.min(0.1,0.03*state.swarm))beesCoupAlert()}
  if(!state.bEvNext){state.bEvNext=now+300000;return}
  if(now<state.bEvNext||Math.random()>=0.2*ATT[attStage(idleSec())].ev)return;
  const pool=BEVENTS.filter(e=>e.ok());
  if(!pool.length)return;
  beesFire(pool[Math.floor(Math.random()*pool.length)]);
  state.bEvNext=now+300000;
}

const BLOCK={bSellNectar:()=>!(state.nectar>0||state.beekeepers>0||state.nhalls>0),bSpin:()=>!(state.schlEdu||state.centrifuges),bSellHoney:()=>!(state.honey>0||state.centrifuges>0||state.schlEdu>0),bFill:()=>!(state.fillEdu||state.fillers),bSellJars:()=>!(state.jars>0||state.fillers>0||state.fillEdu>0)};
const bgate=id=>BLOCK[id]&&BLOCK[id]();
const BKEYMAP={k:'bPanic',a:'bSow',s:'bGather',d:'bSellNectar',f:'bSpin',g:'bSellHoney',h:'bFill',j:'bSellJars',1:'autoNectar',2:'autoBSpin',3:'autoBFill',4:'autoBDeal'};
const BHOLDABLE=['bSow','bGather','bSellNectar','bSpin','bSellHoney','bFill','bSellJars'];
const BTOGGLES=[['autoNectar','🏠','1','Nektar verkaufen',()=>state.nhalls>0],['autoBSpin','🌀','2','Schleuderei arbeitet',()=>state.centrifuges>0],['autoBFill','🫙','3','Abfüllerei arbeitet',()=>state.fillers>0],['autoBDeal','🧑‍💼','4','Händlerinnen verkaufen Honig',()=>state.bdealers>0],['autoBDealJ','🧑‍💼','','Händlerinnen verkaufen Gläser',()=>state.bdealers>0],['autoBSow','🌼','','Gärtnerinnen säen',()=>state.gardeners>0],['autoBGather','🐝','','Imkerinnen sammeln',()=>state.beekeepers>0]];
const BBADGES=[['bear','🚧','Bärenzaun'],['smoker','💨','Varroa-Schutz'],['wasp','🪤','Wespenfalle'],['prdept','📰','PR-Abteilung'],['nhalls','🏠','Nektarhalle'],['centrifuges','🌀','Schleuderei'],['fillers','🫙','Abfüllerei'],['bmarket','📈','Honigbörse'],['bpress','⚙️','Nektar-Pumpe'],['brace','🐝','Zucht'],['bmix','🌸','Blütenmischung'],['bsort','🍯','Honigsorte'],['luxus','👑','Premiumlinie'],['bsower','🚜','Sämaschine'],['bgather','💨','Rauchpfeife']];

const BEES_HTML=`
<div class="production">
    <div><span>🐝 Völker</span><strong id="bHive">0</strong><small id="bHiveInfo"></small></div>
    <div><span>🌼 Wiese</span><strong id="bFlow">0</strong><small id="bFlowInfo"></small></div>
    <div><span>🧑‍🌾 Imkerinnen</span><strong id="bKeep">0</strong><small id="bKeepInfo"></small></div>
    <div><span>💰 Bilanz</span><strong id="bNet">0</strong><small id="bNetInfo">Einnahmen − Löhne</small></div>
  </div>
<section class="world beesworld" id="beesWorld" aria-label="Deine Imkerei">
  <div class="sky"><span class="sun">☀</span><span class="cloud cloud1">☁</span><span class="cloud cloud2">☁</span></div>
  <div class="fhills"></div>
  <div class="skyline fsky" id="bskyline"></div>
  <div class="fgrass" id="bmeadow"></div>
  <div class="barn" id="hive"></div>
  <div class="flock swarm" id="swarm"></div>
  <div class="fcrew" id="bcrew"></div>
  <div class="badges" id="bbadges"></div>
  <div class="world-caption"><span>DEINE IMKEREI</span><span><b id="blevel">LEVEL 1</b> · <span id="bday">TAG 1</span></span></div>
</section>
<section class="controls">
  <div class="section-heading"><div><h2>Deine Imkerei</h2><p>Ein Volk nach dem anderen.</p></div><div class="caps"><div class="cap" title="Volksplätze: so viele Bienenvölker passen auf die Wiese"><span>Völker</span><i><b id="hiveFill"></b></i><em id="hiveTxt"></em></div><div class="cap" title="Blütenkapazität: so viele Blumen blühen auf der Wiese"><span>Blüten</span><i><b id="flowFill"></b></i><em id="flowTxt"></em></div><div class="cap" title="Nektarlager in den Stöcken: pro Volk passen 20 Nektar"><span>Lager</span><i><b id="storeFill"></b></i><em id="storeTxt"></em></div></div></div>
  <div class="actions" id="bactions">
    <button class="primary" id="bSow" title="Blumen säen (Taste A)"><span>🌼</span><strong><i class="lbl">Blumen säen </i>(A)</strong><small id="bSowInfo">gratis</small></button>
    <button id="bGather" title="Nektar sammeln (Taste S)"><span>🐝</span><strong><i class="lbl">Nektar sammeln </i>(S)</strong><small id="bGatherInfo"></small></button>
    <button id="bSellNectar" title="Nektar verkaufen (Taste D)"><span>🪙</span><strong><i class="lbl">Nektar verkaufen </i>(D)</strong><small id="bSellNectarInfo"></small></button>
    <button id="bSpin"><span>🌀</span><strong><i class="lbl">Honig schleudern </i>(F)</strong><small id="bSpinInfo"></small></button>
    <button id="bSellHoney"><span>🍯</span><strong><i class="lbl">Honig verkaufen </i>(G)</strong><small id="bSellHoneyInfo"></small></button>
    <button id="bFill"><span>🫙</span><strong><i class="lbl">Gläser abfüllen </i>(H)</strong><small id="bFillInfo"></small></button>
    <button id="bPanic" hidden><span>🛑</span><strong>ABFINDUNG! (K)</strong><small>Königin besänftigen</small></button>
    <button id="bSellJars"><span>🎁</span><strong><i class="lbl">Gläser verkaufen </i>(J)</strong><small id="bSellJarsInfo"></small></button>
  </div>
</section>
<section class="upgrades">
  <div class="section-heading"><div><h2>Ausbau & Upgrades</h2><p>Mehr Völker, mehr Honig.</p></div></div>
  <div class="upgrade-list" id="bupgrades"></div>
</section>`;

function beesInit(){
  $('pageBees').innerHTML=BEES_HTML;
  beesRefreshPrices();
  const on=(id,fn)=>$(id).addEventListener('click',fn);
  const cool=(id,ms)=>{$(id).disabled=true;setTimeout(()=>{$(id).disabled=false},ms)};
  on('bSow',()=>{const room=flowerCap()-state.flowers;if(room<=0){sfx.error();toast('Die Wiese blüht schon überall.');return}const p=Math.min(bSowN(),Math.ceil(room/5),Math.floor(state.coins/FLOWER_PRICE));if(p<1){sfx.error();toast('Zu wenig Taler: eine Portion Blumensamen kostet '+FLOWER_PRICE+' Taler.');return}state.coins-=p*FLOWER_PRICE;state.flowers=Math.min(flowerCap(),state.flowers+5*p);sfx.sowFlowers();cool('bSow',2000);render();save()});
  on('bGather',()=>{const take=Math.min(Math.floor(state.store),bGatherAmt());if(take<1){sfx.error();toast('Die Völker haben noch keinen Nektar.');return}state.store-=take;state.nectar+=take;sfx.nectarCollect();cool('bGather',2000);render();save()});
  on('bSellNectar',()=>{if(bgate('bSellNectar'))return;const n=Math.min(Math.floor(state.nectar),NECT_N[state.btrader]);if(n<1){sfx.error();toast('Kein Nektar zum Verkaufen.');return}state.nectar-=n;state.coins+=n*pNectar;sfx.sellWood();toast(n+' Nektar verkauft: +'+Math.floor(n*pNectar)+' Taler');cool('bSellNectar',2000/adSales('bees'));render();save()});
  on('bSpin',()=>{if(bgate('bSpin'))return;if(!procClick('bSpin'))return;sfx.centrifuge();cool('bSpin',1000);render();save()});
  on('bSellHoney',()=>{if(bgate('bSellHoney'))return;const n=Math.min(Math.floor(state.honey),HONEY_N[state.btrader]);if(n<1){sfx.error();toast('Kein Honig zum Verkaufen.');return}state.honey-=n;state.coins+=n*pHoney;sfx.honeySell();toast(n+' Honig verkauft: +'+Math.floor(n*pHoney)+' Taler');cool('bSellHoney',2000/adSales('bees'));render();save()});
  on('bFill',()=>{if(bgate('bFill'))return;if(!procClick('bFill'))return;sfx.jarFill();cool('bFill',1000);render();save()});
  on('bSellJars',()=>{if(bgate('bSellJars'))return;const n=Math.min(Math.floor(state.jars),JAR_N[state.btrader]);if(n<1){sfx.error();toast('Keine Gläser zum Verkaufen.');return}state.jars-=n;state.coins+=n*pJar;sfx.sellFurn();toast(n+' Gläser verkauft: +'+Math.floor(n*pJar)+' Taler');cool('bSellJars',2000/adSales('bees'));render();save()});
  on('bPanic',()=>{if(!coupTimer)return;clearTimeout(coupTimer);coupTimer=null;$('bPanic').hidden=true;state.qNext=Date.now()+1800000;sfx.robotStop();toast('Abfindung angeboten. Die Königin ist „vorerst zufrieden“.',3500);save()});
  on('tabBees',()=>setWorld('bees'));
}

function renderBees(){
  const has=!!state.apid;
  $('tabBees').parentElement.hidden=!has;
  if(!has&&world==='bees')setWorld(state.studium?'field':'forest');
  for(const [box,cond] of [['bflowersBox',true],['bhivesBox',true],['bnectarBox',true],['bhoneyBox',state.honey>0||state.centrifuges>0||state.schlEdu>0],['bjarsBox',state.jars>0||state.fillers>0||state.fillEdu>0]])$(box).hidden=!(has&&cond);
  if(!has)return;
  $('rflowers').textContent=fmtN(state.flowers);$('bhives').textContent=fmtN(state.hives);$('bnectar').textContent=fmtN(state.nectar);$('bhoney').textContent=fmtN(state.honey);$('bjars').textContent=fmtN(state.jars);
  $('blevel').textContent='LEVEL '+beeLevel();$('bday').textContent='TAG '+state.day;
  let n=2;for(const id in BLOCK){const hide=BLOCK[id]();$(id).style.display=hide?'none':'';if(!hide)n++}$('bactions').dataset.n=n;
  const set=(id,text,tip)=>{$(id+'Info').textContent=text;$(id).title=tip};
  set('bSow',(bSowN()>1?bSowN()+' Portionen · ':'')+bSowN()*FLOWER_PRICE+' Taler','Blumen säen (Taste A): Blumensamen kaufen und säen, '+FLOWER_PRICE+' Taler pro Portion');
  set('bGather','bis '+bGatherAmt(),'Nektar sammeln (Taste S): bis zu '+bGatherAmt()+' Nektar pro Klick, '+Math.floor(state.store)+' bereit');
  set('bSellNectar',NECT_N[state.btrader]+' à 3,0'+adTag('bees'),'Nektar verkaufen (Taste D): '+NECT_N[state.btrader]+' Nektar à 3 Taler');
  if(!BLOCK.bSpin())set('bSpin',procPair('bSpin')[0]+' → '+procPair('bSpin')[1],'Honig schleudern (Taste F): '+procPair('bSpin')[0]+' Nektar → '+procPair('bSpin')[1]+' Honig');
  if(!BLOCK.bSellHoney())set('bSellHoney',HONEY_N[state.btrader]+' à '+pHoney.toFixed(0)+adTag('bees'),'Honig verkaufen (Taste G): '+HONEY_N[state.btrader]+' Honig à '+pHoney.toFixed(0)+' Taler');
  if(!BLOCK.bFill())set('bFill',procPair('bFill')[0]+' → '+procPair('bFill')[1],'Gläser abfüllen (Taste H): '+procPair('bFill')[0]+' Honig → '+procPair('bFill')[1]+' Gläser');
  if(!BLOCK.bSellJars())set('bSellJars',JAR_N[state.btrader]+' à '+pJar.toFixed(0)+adTag('bees'),'Gläser verkaufen (Taste J): '+JAR_N[state.btrader]+' Gläser à '+pJar.toFixed(0)+' Taler');
  const am=attEff(),d1=x=>x<1e4?x.toLocaleString('de-DE',{maximumFractionDigits:1}):fmtN(x);
  showCard('bKeep',state.beekeepers>0);showCard('bNet',state.beekeepers>0||state.nhalls>0||state.centrifuges>0||state.fillers>0||state.bdealers>0);
  setCap('hive',state.hives,hiveCap());setCap('flow',state.flowers,flowerCap());setCap('store',state.store,Math.max(1,state.hives*20));
  $('bHive').textContent=fmtN(state.hives)+' / '+hiveCap();
  $('bHiveInfo').textContent=Date.now()<state.bStrikeEnd?'✊ Streik! Kein Nektar':bFed<0.9?'⚠ Hunger – säe Blumen!':'+'+fmtN(state.hives*nectarMult())+' Nektar/Takt wächst';
  $('bFlow').textContent=fmtN(state.flowers)+' / '+fmtN(flowerCap());
  $('bFlowInfo').textContent=Math.floor(state.flowers/flowerCap()*100)+' % blühend';
  $('bKeep').textContent=state.beekeepers;
  $('bKeepInfo').textContent='bis +'+Math.floor(state.beekeepers*am)*bGatherAmt()+' gesammelt/Takt';
  const net=bLastNet,nb=$('bNet');
  nb.textContent=(net>=0?'+':'−')+d1(Math.abs(net))+'/Takt';nb.classList.toggle('pos',net>0);nb.classList.toggle('neg',net<0);
  $('bNetInfo').textContent='+'+d1(net+bLastWage)+' Einnahmen − '+d1(bLastWage)+' Löhne';
  chkSync(BTOGGLES,{autoNectar:'bSellNectar',autoBSpin:'bSpin',autoBFill:'bFill',autoBDeal:'bSellHoney',autoBDealJ:'bSellJars',autoBSow:'bSow',autoBGather:'bGather'});
  // scene
  {const st=hiveStage(beeLevel()),b=$('hive');if(b.dataset.st!==String(st)){b.dataset.st=st;b.innerHTML=hiveSvg(st);b.title=HIVE_NAMES[st]}}
  const fr=state.flowers/flowerCap(),sig=[Math.min(state.hives,16),Math.min(state.beekeepers,3),Math.round(fr*4),BBADGES.map(b=>state[b[0]]>0?1:0).join('')].join(',');
  const sw=$('swarm');
  if(sw.dataset.sig!==sig){
    sw.dataset.sig=sig;
    let h='';for(let i=0;i<Math.min(state.hives,16);i++)h+='<span style="animation-delay:'+((i*0.37)%1.6)+'s;animation-duration:'+(1.2+(i%4)*0.3)+'s">🐝</span>';
    if(state.hives>16)h+='<span class="more">+'+(state.hives-16)+'</span>';
    sw.innerHTML=h+'<span class="plabel">🐝 Völker ×'+state.hives+'</span>';
    let c='<div class="cgroup"><div><span>🧔</span></div><span class="plabel">Woodie Ellen</span></div>';if(state.beekeepers>0){c+='<div class="cgroup"><div>';for(let i=0;i<Math.min(3,state.beekeepers);i++)c+='<span style="animation-delay:'+(i*0.3)+'s">🧑‍🌾</span>';c+='</div><span class="plabel">Imkerinnen ×'+state.beekeepers+'</span></div>'}
    $('bcrew').innerHTML=c;
    $('bmeadow').style.filter='saturate('+(0.45+0.55*fr)+') brightness('+(0.9+0.15*fr)+')';
    $('bbadges').innerHTML=BBADGES.filter(b=>state[b[0]]>0).map(b=>'<span class="badge" data-k="'+b[0]+'" title="'+b[2]+'">'+b[1]+'</span>').join('');
  }
  $('bcrew').classList.toggle('dozing',attStage(idleSec())>=2);
}
