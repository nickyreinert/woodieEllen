// Field world (sheep): a second playthrough of the same idea. Loaded before script.js; it relies on script.js globals at call time.
const FIELD_INITIAL={restaurant:0,vegan:0,studium:0,studiumEnd:0,sheep:0,grass:0,fleece:0,wool:0,yarn:0,sweater:0,breed:0,hunger:0,shepherds:0,sowers:0,halls:0,pasture:0,spinneries:0,knitters:0,sheepBought:0,shearer:0,seeder:0,merino:0,fmarket:0,press:0,spinEdu:0,knitEdu:0,fdealers:0,ftrader:0,dog:0,ffence:0,vet:0,well:0,fEvNext:0,autoSow:1,autoShear:1,autoWool:1,autoSpin:1,autoKnit:1,autoDeal:1,autoDealS:1};
const grassCap=()=>100+100*state.pasture;
const sheepCap=()=>20+15*state.pasture;
const fieldPurchases=()=>state.shepherds+state.sowers+state.halls+state.pasture+state.spinneries+state.knitters;
const fieldLevel=()=>levelW('field');
const hallRate=()=>[4,8,16,32,64][state.press];
const hallPrice=()=>3.9;
// Dealers keep back the yarn the cheapest visible yarn upgrade needs
const yarnNeed=()=>{let n=Infinity;for(const u of upgrades){if(u.world!=='field'||isMaxed(u)||!visible(u))continue;const p=prices(u).yarn;if(p>0&&p<n)n=p}return isFinite(n)?n:0};
// Wage per work step (shepherds, sowers, spinneries, knitters): scales with hall throughput, only paid when work happens
const fWage=()=>0.08*hallRate()*hallPrice();
// Restaurant: serves lamb dishes (sheep above a quarter of the pasture capacity); the vegan substitute replaces part of them, costs more and kills nothing
const REST_RATE=[0,1,2,4,8,16,32,64],VEGAN_SHARE=[0,0.2,0.4,0.55,0.7,0.85,1],pDish=()=>800;
const BREED_MULT=[1,1.25,1.5,1.9,2.5,3.3,4.3,6];
const shearAmt=()=>[10,30,100,300][state.shearer];
const sowN=()=>[1,3,10,30][state.seeder];
// Grass seed is bought while sowing: one portion (5 grass) costs GRASS_PRICE coins, Säerinnen pay it too
const GRASS_PRICE=5;
const WOOL_N=[20,60,200,600],YARN_N=[10,30,100,300],SWE_N=[5,15,50,150];
// Wool the automatics can take per tick (halls with ads, spinneries) and the stock Schäferinnen build up before they wait for sales:
// without this limit shearing outgrows the sales for good (sheep cap × breed ≫ halls × press) and only wages are wasted
const woolSinks=()=>state.halls*hallRate()*adAuto('field')+state.spinneries*5;
const woolBuffer=()=>Math.max(100,10*woolSinks(),3*WOOL_N[state.ftrader],3*shearAmt());
let pWool=3,pYarn=18,pSweater=100,fLastWage=0,fLastNet=0,fFed=1,world='forest',bornNow=false;
function fieldRefreshPrices(){pWool=state.fmarket?3.8+Math.random()*1.4:3;pYarn=state.fmarket?24+Math.random()*6:18;pSweater=state.fmarket?130+Math.random()*40:100}
const fmmss=s=>String(Math.max(0,Math.floor(s/60))).padStart(2,'0')+':'+String(Math.max(0,Math.floor(s%60))).padStart(2,'0');

const FIELD_UPGRADES=[
{world:'field',id:'restaurant',name:'Restaurant',names:['Schäferstübchen','Landgasthof','Gourmet-Restaurant','Sterne-Restaurant „Zum bleichen Lamm“','Drei-Sterne-Tempel','Molekularküche „Nebel & Hammel“','Das letzte Lamm'],icon:'🍽️',count:()=>state.restaurant,tiers:[
  {lvl:14,c:5000000,desc:'Schäferstübchen: serviert 1 Lammgericht pro Takt (die Gäste fragen nicht, woher es kommt)'},
  {lvl:20,c:20000000,desc:'Landgasthof: 2 Lammgerichte pro Takt, jetzt mit Karierte-Tischdecke-Aufschlag'},
  {lvl:26,c:80000000,desc:'Gourmet-Restaurant: 4 Gerichte pro Takt, drei Löffel Schaum inklusive'},
  {lvl:32,c:300000000,desc:'Stern-Restaurant „Zum bleichen Lamm“: 8 Gerichte pro Takt'},
  {lvl:38,c:1000000000,desc:'Drei-Sterne-Tempel: 16 Gerichte pro Takt, Reservierung nur mit Lebenslauf'},
  {lvl:42,c:4000000000,desc:'Molekularküche „Nebel & Hammel“: 32 Gerichte pro Takt, das Lamm ist ein Gas'},
  {lvl:45,c:15000000000,desc:'„Das letzte Lamm“: 64 Gerichte pro Takt. Es gibt nur noch eines. Es wird 64-mal serviert.'}]},
{world:'field',id:'vegan',name:'Veganer Schafersatz',names:['Seitan-Schaf','Tofu-Lamm','Hafer-Hammel','Erbsenprotein-Schaf','Laborfleisch ohne Labor','Schaf aus dem 3D-Drucker (Premium-Vegan-Plus)'],icon:'🌱',req:()=>state.restaurant>0,count:()=>state.vegan,tiers:[
  {lvl:16,c:10000000,desc:'Seitan-Schaf: 20 % der Gerichte ohne Schaf, aber ×1,1 im Preis („Haltung hat ihren Preis“)'},
  {lvl:22,c:40000000,desc:'Tofu-Lamm: 40 % ohne Schaf, schmeckt nach Tofu, kostet nach Lamm'},
  {lvl:28,c:160000000,desc:'Hafer-Hammel: 55 % ohne Schaf'},
  {lvl:34,c:600000000,desc:'Erbsenprotein-Schaf: 70 % ohne Schaf, Instagram-tauglich'},
  {lvl:40,c:2400000000,desc:'Laborfleisch ohne Labor: 85 % ohne Schaf, die Herkunft bleibt geheim'},
  {lvl:44,c:10000000000,desc:'Schaf aus dem 3D-Drucker (Premium-Vegan-Plus): 100 % ohne Schaf, ×1,5 im Preis. Kein Schaf wurde verletzt, nur der Geschmack.'}]},
{world:'field',id:'shepherds',name:'Schäferin einstellen',desc:'Schert automatisch Wolle (so viel wie ein Klick auf „Scheren“, die Schermaschine erhöht das), bekommt Lohn pro Arbeitsschritt',base:2400,scale:1.5,max:30,icon:'🧑‍🌾',res:'coins',count:()=>state.shepherds},
{world:'field',id:'sowers',name:'Säerin einstellen',desc:'Sät automatisch Gras, bekommt Lohn pro Arbeitsschritt',base:1800,scale:1.5,max:30,icon:'🌾',res:'coins',count:()=>state.sowers},
{world:'field',id:'halls',name:'Wollhalle',desc:'Verkauft automatisch Wolle zum festen Preis (die Wollpresse erhöht die Menge), abschaltbar',base:1800,scale:1.55,max:30,icon:'🏠',res:'coins',x:()=>({planks:5+3*state.halls}),count:()=>state.halls},
{world:'field',id:'pasture',name:'Weide erweitern',desc:'Mehr Weidefläche: Gras wächst nach und Schafe haben Platz, sich zu vermehren',base:3600,scale:1.55,max:30,icon:'🏞️',res:'coins',count:()=>state.pasture,minLevel:2},
{world:'field',id:'sheepBought',name:'Schaf kaufen',desc:'+1 Schaf (die Herde vermehrt sich bei genug Gras von selbst)',base:900,scale:1.12,max:30,icon:'🐑',res:'coins',count:()=>state.sheepBought,can:()=>state.sheep<sheepCap(),onBuy:()=>{state.sheep=Math.min(sheepCap(),state.sheep+1)}},
{world:'field',id:'seeder',name:'Sämaschine',icon:'🚜',count:()=>state.seeder,tiers:[
  {lvl:4,c:3000,desc:'Ein Klick auf „Gras säen“ sät mehrere Portionen auf einmal'},
  {lvl:12,c:30000,desc:'Größere Sämaschine: noch mehr Portionen pro Klick'},
  {lvl:20,c:300000,desc:'Sä-Traktor: die meisten Portionen pro Klick'}]},
{world:'field',id:'shearer',name:'Schermaschine',icon:'✂️',count:()=>state.shearer,tiers:[
  {lvl:3,c:5000,desc:'Elektrische Schere: mehr Wolle pro Klick auf „Scheren“ und pro Schäferin'},
  {lvl:10,c:50000,desc:'Schur-Straße: noch mehr Wolle pro Klick und pro Schäferin'},
  {lvl:18,c:500000,desc:'Vollautomatische Schur: am meisten Wolle pro Klick und pro Schäferin'}]},
{world:'field',id:'spinneries',name:'Spinnerei',desc:'Spinnt automatisch Wolle zu Garn (Lohn pro Arbeitsschritt), abschaltbar',base:12000,scale:1.8,max:18,icon:'🧵',res:'coins',x:()=>({planks:10+5*state.spinneries}),count:()=>state.spinneries,minLevel:4},
{world:'field',id:'spinEdu',name:'Spinn-Weiterbildung',icon:'🎓',msg:'Weiterbildung abgeschlossen! „Garn spinnen“ (Taste F) ist jetzt freigeschaltet.',count:()=>state.spinEdu,tiers:[
  {lvl:5,c:5000,desc:'Schaltet „Garn spinnen“ frei (auch ohne Spinnerei). Jede Stufe: mehr Garn aus derselben Wolle, auch in der Spinnerei'},
  {lvl:12,c:50000,desc:'Weniger Abfall: mehr Garn aus derselben Wolle, beim Klick und in der Spinnerei'},
  {lvl:20,c:500000,desc:'Meisterkurs: noch mehr Garn aus derselben Wolle'}]},
{world:'field',id:'fdealers',name:'Wollhändlerin einstellen',desc:'Verkauft automatisch Garn und Pullover zum vollen Marktpreis, Garn nur über dem Bedarf des nächsten Upgrades, abschaltbar',base:3000,scale:1.6,max:24,icon:'🧑‍💼',res:'coins',count:()=>state.fdealers,minLevel:8},
{world:'field',id:'adField',name:'Werbeagentur',names:['Umschulung auf Wolle','Unboxing-Video','Hashtag-Challenge'],icon:'📢',req:()=>state.ads>0,msg:'Die Agentur wirbt jetzt für Wolle, Garn und Pullover.',count:()=>state.adField,tiers:[
  {lvl:4,c:8000,desc:'Die Agentur aus dem Wald lernt Wolle. Erste Kampagne: Influencerin mit Schaf im Arm (#nofilter, Schaf gemietet). Wolle, Garn und Pullover verkaufen sich öfter pro Takt'},
  {lvl:9,c:40000,desc:'Unboxing-Video: 40 Minuten lang einen Pullover auspacken. Noch mehr Verkäufe pro Takt'},
  {lvl:15,c:200000,desc:'Hashtag-Challenge #MährWolle: alle tragen Pullover im Hochsommer. Noch mehr Verkäufe pro Takt'}]},
{world:'field',id:'fmarket',name:'Wollmarkt',icon:'🏪',pres:'yarn',msg:'Wollmarkt gebaut! Wolle, Garn und Pullover erzielen jetzt schwankende Marktpreise.',count:()=>state.fmarket,tiers:[{lvl:10,c:12000,p:40,desc:'Eigener Wollmarkt: Wolle, Garn und Pullover bringen im Schnitt deutlich mehr; der Preis schwankt jede Minute'}]},
{world:'field',id:'press',name:'Wollpresse',icon:'⚙️',pres:'yarn',count:()=>state.press,tiers:[
  {lvl:12,c:6000,p:50,desc:'Gepresste Ballen: jede Wollhalle verkauft mehr Wolle pro Takt'},
  {lvl:16,c:18000,p:150,desc:'Hydraulische Presse: jede Wollhalle verkauft mehr Wolle pro Takt'},
  {lvl:20,c:54000,p:450,desc:'Ballen-Fließband: jede Wollhalle verkauft mehr Wolle pro Takt'},
  {lvl:24,c:162000,p:1350,desc:'Industriepresse: jede Wollhalle verkauft mehr Wolle pro Takt'}]},
{world:'field',id:'ftrader',name:'Marktschreierin',icon:'📣',pres:'yarn',req:()=>state.fmarket>0,count:()=>state.ftrader,tiers:[
  {lvl:14,c:3000,p:100,desc:'Lauter rufen: jeder Klick auf „Verkaufen“ verkauft mehr Wolle, Garn und Pullover'},
  {lvl:20,c:12000,p:400,desc:'Megafon: jeder Klick verkauft noch mehr Wolle, Garn und Pullover'},
  {lvl:26,c:48000,p:1600,desc:'Lautsprecherwagen: jeder Klick verkauft am meisten'}]},
{world:'field',id:'knitters',name:'Strickerin einstellen',desc:'Strickt automatisch Pullover aus Garn (Lohn pro Arbeitsschritt), abschaltbar',base:90000,scale:1.7,max:20,icon:'🧶',res:'coins',count:()=>state.knitters,minLevel:16},
{world:'field',id:'knitEdu',name:'Strick-Weiterbildung',icon:'🎓',msg:'Weiterbildung abgeschlossen! „Pullover stricken“ (Taste H) ist jetzt freigeschaltet.',count:()=>state.knitEdu,tiers:[
  {lvl:18,c:7500,desc:'Schaltet „Pullover stricken“ frei (auch ohne Strickerin). Jede Stufe: mehr Pullover aus demselben Garn, auch bei den Strickerinnen'},
  {lvl:26,c:75000,desc:'Weniger Fehlmaschen: mehr Pullover aus demselben Garn, beim Klick und bei den Strickerinnen'},
  {lvl:34,c:750000,desc:'Meisterkurs: noch mehr Pullover aus demselben Garn'}]},
{world:'field',id:'merino',name:'Zucht',names:['Heidschnucken','Merino','Rambouillet','Angora','Kaschmir','Alpaka','Vikunja'].map(n=>n+'-Zucht'),icon:'🐏',pres:'yarn',count:()=>state.merino,tiers:[
  {lvl:8,c:9000,desc:'Heidschnucken: ×1,25 Wolle pro Schaf'},
  {lvl:15,c:60000,p:200,desc:'Merino: ×1,5 Wolle pro Schaf'},
  {lvl:21,c:200000,p:600,desc:'Rambouillet: ×1,9 Wolle pro Schaf'},
  {lvl:27,c:700000,p:2000,desc:'Angora: ×2,5 Wolle pro Schaf, weiche Wolle'},
  {lvl:33,c:2500000,p:6000,desc:'Kaschmir: ×3,3 Wolle pro Schaf, edle Wolle'},
  {lvl:39,c:9000000,p:20000,desc:'Alpaka: ×4,3 Wolle pro Schaf, Luxuswolle'},
  {lvl:44,c:30000000,p:70000,desc:'Vikunja: ×6 Wolle pro Schaf, feinste Luxuswolle'}]},
{world:'field',id:'dog',name:'Hütehund',desc:'Schützt vor Wölfen, die Schafe reißen',base:8,scale:1,icon:'🐕',res:'yarn',count:()=>state.dog,minLevel:6,max:1,unlock:'Gefahr auf dem Feld! Schutz ist verfügbar.'},
{world:'field',id:'well',name:'Brunnen',desc:'Schützt vor Dürre, die das Gras verdorren lässt',base:10,scale:1,icon:'⛲',res:'yarn',count:()=>state.well,minLevel:6,max:1},
{world:'field',id:'vet',name:'Tierarzt',desc:'Schützt vor Seuchen in der Herde',base:12,scale:1,icon:'🩺',res:'yarn',count:()=>state.vet,minLevel:6,max:1},
{world:'field',id:'ffence',name:'Weidezaun',desc:'Schützt vor Viehdieben, die Wolle stehlen',base:15,scale:1,icon:'🚧',res:'yarn',count:()=>state.ffence,minLevel:6,max:1}
];

// One tick of the field. Returns counts for the song; everything is scaled by the attention stage like the forest.
function fieldStep(){
  if(!state.studium)return{};
  const am=attEff(),cnt=n=>Math.floor(n*am+Math.random());
  let paid=0,sheared=0,spun=0,knit=0,sold=0;const c0=state.coins;
  const gcap=grassCap(),scap=sheepCap();
  state.grass=Math.min(gcap,state.grass+1+Math.floor(state.grass*0.05));
  for(let i=0;i<(state.autoSow?cnt(state.sowers):0);i++){const w=fWage()+GRASS_PRICE*sowN();if(state.coins>=w&&state.grass<gcap){state.grass=Math.min(gcap,state.grass+5*sowN());state.coins-=w;paid+=w}}
  const need=0.5*state.sheep,eaten=Math.min(state.grass,need);fFed=need?eaten/need:1;state.grass-=eaten;
  state.fleece=Math.min(state.sheep*20,state.fleece+state.sheep*fFed*BREED_MULT[Math.min(state.merino,7)]);
  if(fFed>0.9&&state.sheep<scap){const s0=state.sheep;state.breed+=state.sheep*0.03;while(state.breed>=1&&state.sheep<scap){state.sheep++;state.breed--}if(state.sheep>s0)bornNow=true}
  if(fFed<0.3){state.hunger++;if(state.hunger>=5){state.sheep=Math.max(2,state.sheep-1);state.hunger=0}}else state.hunger=0;
  for(let i=0;i<(state.autoShear?cnt(state.shepherds):0);i++){const w=fWage();if(state.wool>=woolBuffer())break;if(state.coins<w||state.fleece<=0)continue;const take=Math.min(state.fleece,shearAmt());state.fleece-=take;state.wool+=take;state.coins-=w;paid+=w;sheared++}
  for(let i=0;i<(state.autoSpin?cnt(state.spinneries):0);i++){const w=fWage();if(state.wool>=5&&state.coins>=w){state.wool-=5;state.yarn+=procOut('fSpin');state.coins-=w;paid+=w;spun++}}
  for(let i=0;i<(state.autoKnit?cnt(state.knitters):0);i++){const w=fWage();if(state.yarn>=4&&state.coins>=w){state.yarn-=4;state.sweater+=procOut('fKnit');state.coins-=w;paid+=w;knit++}}
  for(let i=0;i<(state.autoWool?cnt(state.halls*adAuto('field')):0);i++){const n=Math.min(state.wool,hallRate());if(n>0){state.wool-=n;state.coins+=n*hallPrice();sold++}}
  // halls also clear an existing backlog above the buffer (5 % per tick at the hall price), so old stock does not stay stuck
  if(state.autoWool&&state.halls>0&&state.wool>woolBuffer()){const x=Math.floor((state.wool-woolBuffer())*0.05*am);if(x>0){state.wool-=x;state.coins+=x*hallPrice();sold++}}
  if(state.autoDeal||state.autoDealS){const dn=Math.floor(state.fdealers*adAuto('field')*am+Math.random());for(let i=0;i<dn;i++){if(state.autoDeal){const n=Math.min(Math.max(0,Math.floor(state.yarn)-yarnNeed()),8);if(n>0){state.yarn-=n;state.coins+=n*pYarn;sold++}}if(state.autoDealS){const k=Math.min(Math.floor(state.sweater),2);if(k>=1){state.sweater-=k;state.coins+=k*pSweater;sold++}}}}
  if(state.restaurant>0){const rate=REST_RATE[Math.min(state.restaurant,7)],sh=VEGAN_SHARE[Math.min(state.vegan,6)];const avail=Math.max(0,state.sheep-Math.ceil(sheepCap()*0.25));const real=Math.min(Math.round(rate*(1-sh)),avail);const dishes=real+rate*sh;if(dishes>0){state.sheep-=real;state.coins+=dishes*pDish()*(1+0.5*sh);sold++}}
  for(const [on,n] of [[state.autoSow,state.sowers],[state.autoShear,state.shepherds],[state.autoSpin,state.spinneries],[state.autoKnit,state.knitters]])if(!on&&n>0){const d=Math.min(state.coins,n*fWage());state.coins-=d;paid+=d}fLastWage=paid;fLastNet=state.coins-c0;
  return{ok:true,sheared,spun,knit,sold,fed:fFed,sheep:state.sheep};
}

// Field events: same idea as the forest (rare, protected by a building), independent of the forest.
const FEVENTS=[
  {key:'dog',ok:()=>state.sheep>=4,hit:p=>{const n=Math.max(1,Math.floor(state.sheep*0.15*p));state.sheep=Math.max(2,state.sheep-n);return '🐺 Wolf! '+n+' Schafe gerissen.'}},
  {key:'well',ok:()=>state.grass>=20,hit:p=>{const n=Math.floor(state.grass*0.6*p);state.grass-=n;return '☀️ Dürre! '+n+' Gras verdorrt.'}},
  {key:'vet',ok:()=>state.sheep>=4,hit:p=>{const n=Math.max(1,Math.floor(state.sheep*0.1*p));state.sheep=Math.max(2,state.sheep-n);state.fleece=Math.floor(state.fleece*(1-0.5*p));return '🦠 Seuche! '+n+' Schafe erkrankt.'}},
  {key:'ffence',ok:()=>state.wool>=10,hit:p=>{const n=Math.max(1,Math.floor(state.wool*0.25*p));state.wool-=n;return '🥷 Viehdiebe! '+n+' Wolle gestohlen.'}}
];
function fieldFire(e){
  const shielded=state[e.key]>0;
  const msg=e.hit(shielded?0.3:1);
  if(shielded){const bd=document.querySelector('#fbadges [data-k="'+e.key+'"]');if(bd){bd.classList.add('pulse');setTimeout(()=>bd.classList.remove('pulse'),2500)}}
  sfx.event();sfx.bleat();if(shielded)setTimeout(sfx.shield,500);
  const w=$('fieldWorld');w.classList.add('hit');setTimeout(()=>w.classList.remove('hit'),600);
  flagDot('field','red','🐑 '+msg);
  toast('🐑 '+msg+(shielded?' Der Schutz hat gewirkt.':''),6000);
  render();
}
function fieldRoll(){
  if(!state.studium||fieldLevel()<4||document.hidden)return;
  const now=Date.now();
  if(!state.fEvNext){state.fEvNext=now+300000;return}
  if(now<state.fEvNext||Math.random()>=0.2*ATT[attStage(idleSec())].ev)return;
  const pool=FEVENTS.filter(e=>e.ok());
  if(!pool.length)return;
  fieldFire(pool[Math.floor(Math.random()*pool.length)]);
  state.fEvNext=now+300000;
}

// Studium: a timed upgrade (also runs while the game is closed); finishing it opens the field
function studyTick(){
  if(state.studiumEnd>0&&Date.now()>=state.studiumEnd){
    state.studiumEnd=0;state.studium=1;
    if(!state.sheep){state.sheep=3;state.grass=60}
    toast('📚 Studium abgeschlossen! Das Feld ist offen – Reiter „🐑 Feld“, Wischen oder Pfeiltasten wechseln die Welt.',9000);sfx.levelUp();render();save();if(!document.hidden)setWorld('field');
  }else if(state.studiumEnd>0)renderUpgrades();
}

// ---------- locks (an action appears only once it is unlocked), keys, toggles ----------
const FLOCK={fSellWool:()=>!(state.wool>0||state.shepherds>0||state.halls>0),fSpin:()=>!(state.spinEdu||state.spinneries),fSellYarn:()=>!(state.yarn>0||state.spinneries>0||state.spinEdu>0),fKnit:()=>!(state.knitEdu||state.knitters),fSellSwe:()=>!(state.sweater>0||state.knitters>0||state.knitEdu>0)};
const fgate=id=>FLOCK[id]&&FLOCK[id]();
const FKEYMAP={a:'fSow',s:'fShear',d:'fSellWool',f:'fSpin',g:'fSellYarn',h:'fKnit',j:'fSellSwe',1:'autoWool',2:'autoSpin',3:'autoKnit',4:'autoDeal',5:'autoMusic'};
const FHOLDABLE=['fSow','fShear','fSellWool','fSpin','fSellYarn','fKnit','fSellSwe'];
const FTOGGLES=[['autoWool','🏠','1','Wolle verkaufen',()=>state.halls>0],['autoSpin','🧵','2','Spinnerei arbeitet',()=>state.spinneries>0],['autoKnit','🧶','3','Strickerei arbeitet',()=>state.knitters>0],['autoDeal','🧑‍💼','4','Händlerinnen verkaufen Garn',()=>state.fdealers>0],['autoDealS','🧑‍💼','','Händlerinnen verkaufen Pullover',()=>state.fdealers>0],['autoSow','🌾','','Säerinnen säen',()=>state.sowers>0],['autoShear','✂️','','Schäferinnen scheren',()=>state.shepherds>0]];
const FBADGES=[['dog','🐕','Hütehund'],['well','⛲','Brunnen'],['vet','🩺','Tierarzt'],['ffence','🚧','Weidezaun'],['halls','🏠','Wollhalle'],['spinneries','🧵','Spinnerei'],['knitters','🧶','Strickerei'],['fmarket','🏪','Wollmarkt'],['restaurant','🍽️','Restaurant'],['vegan','🌱','Veganer Schafersatz'],['press','⚙️','Wollpresse'],['merino','🐏','Merino-Zucht'],['seeder','🚜','Sämaschine'],['shearer','✂️','Schermaschine'],['spinEdu','🎓','Spinn-Weiterbildung'],['knitEdu','🎓','Strick-Weiterbildung'],['fdealers','🧑‍💼','Wollhändler']];

const FIELD_HTML=`
<div class="production">
    <div><span>🐑 Herde</span><strong id="fHerd">0</strong><small id="fHerdInfo"></small></div>
    <div><span>🌾 Weide</span><strong id="fGrass">0</strong><small id="fGrassInfo"></small></div>
    <div><span>🧑‍🌾 Schäferinnen</span><strong id="fShep">0</strong><small id="fShepInfo"></small></div>
    <div><span>💰 Bilanz</span><strong id="fNet">0</strong><small id="fNetInfo">Einnahmen − Löhne</small></div>
  </div>
<section class="world fieldworld" id="fieldWorld" aria-label="Dein Feld">
  <div class="sky"><span class="sun">☀</span><span class="cloud cloud1">☁</span><span class="cloud cloud2">☁</span></div>
  <div class="fhills"></div>
  <div class="skyline fsky" id="fskyline"></div>
  <div class="fgrass" id="fgrass"></div>
  <div class="barn" id="barn"></div>
  <div class="flock" id="flock"></div>
  <div class="fcrew" id="fcrew"></div>
  <div class="badges" id="fbadges"></div>
  <div class="world-caption"><span>DEIN FELD</span><span><b id="flevel">LEVEL 1</b> · <span id="fday">TAG 1</span></span></div>
</section>
<section class="controls">
  <div class="section-heading"><div><h2>Dein Feld</h2><p>Ein Schaf nach dem anderen.</p></div><div class="caps"><div class="cap" title="Weidekapazität: so viele Schafe passen auf die Weide"><span>Weide</span><i><b id="sheepFill"></b></i><em id="sheepTxt"></em></div><div class="cap" title="Graskapazität: so viel Gras passt ins Lager"><span>Gras</span><i><b id="grassFill"></b></i><em id="grassTxt"></em></div></div></div>
  <div class="actions" id="factions">
    <button class="primary" id="fSow" title="Gras säen (Taste A)"><span>🌾</span><strong><i class="lbl">Gras säen </i>(A)</strong><small id="fSowInfo">gratis</small></button>
    <button id="fShear" title="Schafe scheren (Taste S)"><span>✂️</span><strong><i class="lbl">Scheren </i>(S)</strong><small id="fShearInfo"></small></button>
    <button id="fSellWool" title="Wolle verkaufen (Taste D)"><span>🪙</span><strong><i class="lbl">Wolle verkaufen </i>(D)</strong><small id="fSellWoolInfo"></small></button>
    <button id="fSpin"><span>🧵</span><strong><i class="lbl">Garn spinnen </i>(F)</strong><small id="fSpinInfo"></small></button>
    <button id="fSellYarn"><span>🏪</span><strong><i class="lbl">Garn verkaufen </i>(G)</strong><small id="fSellYarnInfo"></small></button>
    <button id="fKnit"><span>🧶</span><strong><i class="lbl">Pullover stricken </i>(H)</strong><small id="fKnitInfo"></small></button>
    <button id="fSellSwe"><span>🧥</span><strong><i class="lbl">Pullover verkaufen </i>(J)</strong><small id="fSellSweInfo"></small></button>
  </div>
</section>
<section class="upgrades">
  <div class="section-heading"><div><h2>Ausbau & Upgrades</h2><p>Mehr Schafe, mehr Wolle.</p></div></div>
  <div class="upgrade-list" id="fupgrades"></div>
</section>`;

const worldList=()=>['forest',...(state.studium?['field']:[]),...(state.apid?['bees']:[]),...(state.corp?['corp']:[])];
const stepWorld=d=>{const ws=worldList();if(ws.length<2)return;setWorld(ws[(ws.indexOf(world)+d+ws.length)%ws.length])};
function setWorld(w){
  if(w==='field'&&!state.studium)return;
  if(w==='bees'&&!state.apid)return;
  if(w==='corp'&&!state.corp)return;
  if(world!==w)sfx.worldSwitch();
  world=w;
  // hidden attribute instead of inline styles: the platform turns inline style attributes in the HTML into fixed hiding rules
  const PAGES={forest:'pageForest',field:'pageField',bees:'pageBees',corp:'pageCorp'};
  for(const k in PAGES)$(PAGES[k]).hidden=w!==k;
  $('topbar').dataset.w=w;
  $(PAGES[w]).querySelector('.production').appendChild($('attn'));   // one attention bar, shown under the cards of the current world
  $('tabForest').classList.toggle('on',w==='forest');
  $('tabField').classList.toggle('on',w==='field');
  $('tabBees').classList.toggle('on',w==='bees');
  $('tabCorp').classList.toggle('on',w==='corp');
  $(DOTS[w]).hidden=true;if(dotInfo[w]){const i=dotInfo[w];delete dotInfo[w];setTimeout(()=>toast((i.kind==='red'?'🔴 ':'🟢 ')+i.msg,6000),50)}
  window.scrollTo(0,0);
  render();
}

function fieldInit(){
  $('pageField').innerHTML=FIELD_HTML;
  fieldRefreshPrices();
  const on=(id,fn)=>$(id).addEventListener('click',fn);
  const cool=(id,ms)=>{$(id).disabled=true;setTimeout(()=>{$(id).disabled=false},ms)};
  on('fSow',()=>{const room=grassCap()-state.grass;if(room<=0){sfx.error();toast('Die Weide ist voll bewachsen.');return}const p=Math.min(sowN(),Math.ceil(room/5),Math.floor(state.coins/GRASS_PRICE));if(p<1){sfx.error();toast('Zu wenig Taler: eine Portion Grassamen kostet '+GRASS_PRICE+' Taler.');return}state.coins-=p*GRASS_PRICE;state.grass=Math.min(grassCap(),state.grass+5*p);sfx.plant();cool('fSow',2000);render();save()});
  on('fShear',()=>{const take=Math.min(Math.floor(state.fleece),shearAmt());if(take<1){sfx.error();toast('Die Schafe haben noch keine Wolle.');return}state.fleece-=take;state.wool+=take;sfx.snip();cool('fShear',2000);render();save()});
  on('fSellWool',()=>{if(fgate('fSellWool'))return;const n=Math.min(Math.floor(state.wool),WOOL_N[state.ftrader]);if(n<1){sfx.error();toast('Keine Wolle zum Verkaufen.');return}state.wool-=n;state.coins+=n*pWool;sfx.sellWood();toast(n+' Wolle verkauft: +'+Math.floor(n*pWool)+' Taler');cool('fSellWool',2000/adSales('field'));render();save()});
  on('fSpin',()=>{if(fgate('fSpin'))return;if(!procClick('fSpin'))return;sfx.whirr();cool('fSpin',1000);render();save()});
  on('fSellYarn',()=>{if(fgate('fSellYarn'))return;const n=Math.min(Math.floor(state.yarn),YARN_N[state.ftrader]);if(n<1){sfx.error();toast('Kein Garn zum Verkaufen.');return}state.yarn-=n;state.coins+=n*pYarn;sfx.sellPlanks();toast(n+' Garn verkauft: +'+Math.floor(n*pYarn)+' Taler');cool('fSellYarn',2000/adSales('field'));render();save()});
  on('fKnit',()=>{if(fgate('fKnit'))return;if(!procClick('fKnit'))return;sfx.knit();cool('fKnit',1000);render();save()});
  on('fSellSwe',()=>{if(fgate('fSellSwe'))return;const n=Math.min(Math.floor(state.sweater),SWE_N[state.ftrader]);if(n<1){sfx.error();toast('Keine Pullover zum Verkaufen.');return}state.sweater-=n;state.coins+=n*pSweater;sfx.sellFurn();toast(n+' Pullover verkauft: +'+Math.floor(n*pSweater)+' Taler');cool('fSellSwe',2000/adSales('field'));render();save()});
  on('tabForest',()=>setWorld('forest'));
  on('tabField',()=>setWorld('field'));
  // swipe: any clearly horizontal gesture switches between forest and field
  let sx=0,sy=0;
  document.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
  document.addEventListener('touchend',e=>{const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;if(Math.abs(dx)>70&&Math.abs(dx)>2*Math.abs(dy))stepWorld(dx<0?1:-1)},{passive:true});
}

function renderField(){
  const has=!!state.studium;
  $('tabs').hidden=!(has||autoKeys('all').length>0);$('tabField').parentElement.hidden=!has;
  if(!has&&world==='field')setWorld('forest');
  $('fgrassBox').hidden=!has;$('fsheepBox').hidden=!has;$('fwoolBox').hidden=!has;$('fyarnBox').hidden=!(has&&(state.yarn>0||state.spinneries>0||state.spinEdu>0));$('fsweaterBox').hidden=!(has&&(state.sweater>0||state.knitters>0||state.knitEdu>0));
  if(!has)return;
  $('rgrass').textContent=fmtN(state.grass);$('fsheep').textContent=fmtN(state.sheep);$('fwool').textContent=fmtN(state.wool);$('fyarn').textContent=fmtN(state.yarn);$('fsweater').textContent=fmtN(state.sweater);
  setCap('sheep',state.sheep,sheepCap());setCap('grass',state.grass,grassCap());
  $('flevel').textContent='LEVEL '+fieldLevel();
  $('fday').textContent='TAG '+state.day;
  // actions: only unlocked ones are visible, details as short info plus tooltip
  let n=2;for(const id in FLOCK){const hide=FLOCK[id]();$(id).style.display=hide?'none':'';if(!hide)n++}$('factions').dataset.n=n;
  const set=(id,text,tip)=>{$(id+'Info').textContent=text;$(id).title=tip};
  set('fSow',(sowN()>1?sowN()+' Portionen · ':'')+sowN()*GRASS_PRICE+' Taler','Gras säen (Taste A): Grassamen kaufen und säen, '+GRASS_PRICE+' Taler pro Portion');
  set('fShear','bis '+shearAmt(),'Schafe scheren (Taste S): bis zu '+shearAmt()+' Wolle pro Klick (1 Aktion pro Takt, Schäferinnen scheren dasselbe automatisch), '+Math.floor(state.fleece)+' bereit');
  set('fSellWool',WOOL_N[state.ftrader]+' à '+pWool.toFixed(1).replace('.',',')+adTag('field'),'Wolle verkaufen (Taste D): '+WOOL_N[state.ftrader]+' Wolle à '+pWool.toFixed(1).replace('.',',')+' Taler');
  if(!FLOCK.fSpin())set('fSpin',procPair('fSpin')[0]+' → '+procPair('fSpin')[1],'Garn spinnen (Taste F): '+procPair('fSpin')[0]+' Wolle → '+procPair('fSpin')[1]+' Garn');
  if(!FLOCK.fSellYarn())set('fSellYarn',YARN_N[state.ftrader]+' à '+pYarn.toFixed(0)+adTag('field'),'Garn verkaufen (Taste G): '+YARN_N[state.ftrader]+' Garn à '+pYarn.toFixed(0)+' Taler');
  if(!FLOCK.fKnit())set('fKnit',procPair('fKnit')[0]+' → '+procPair('fKnit')[1],'Pullover stricken (Taste H): '+procPair('fKnit')[0]+' Garn → '+procPair('fKnit')[1]+' Pullover');
  if(!FLOCK.fSellSwe())set('fSellSwe',SWE_N[state.ftrader]+' à '+pSweater.toFixed(0)+adTag('field'),'Pullover verkaufen (Taste J): '+SWE_N[state.ftrader]+' Pullover à '+pSweater.toFixed(0)+' Taler');
  // cards
  const am=attEff(),d1=x=>x<1e4?x.toLocaleString('de-DE',{maximumFractionDigits:1}):fmtN(x);
  showCard('fShep',state.shepherds>0);showCard('fNet',state.shepherds>0||state.halls>0||state.spinneries>0||state.knitters>0||state.fdealers>0);
  $('fHerd').textContent=state.sheep+' / '+sheepCap();
  $('fHerdInfo').textContent=fFed<0.9?'⚠ Hunger – säe Gras!':'+'+Math.floor(state.sheep*BREED_MULT[Math.min(state.merino,7)])+' Wolle/Takt · Absatz '+fmtN(woolSinks())+'/Takt'+(state.wool>=woolBuffer()?' · Lager voll, Schur pausiert':'');
  $('fGrass').textContent=fmtN(state.grass)+' / '+fmtN(grassCap());
  $('fGrassInfo').textContent=Math.floor(state.grass/grassCap()*100)+' % frisch';
  $('fShep').textContent=state.shepherds;
  $('fShepInfo').textContent='bis +'+Math.floor(state.shepherds*am)*shearAmt()+' geschoren/Takt'+(state.wool>=woolBuffer()?' (pausiert)':'');
  const net=fLastNet,nb=$('fNet');
  nb.textContent=(net>=0?'+':'−')+d1(Math.abs(net))+'/Takt';nb.classList.toggle('pos',net>0);nb.classList.toggle('neg',net<0);
  $('fNetInfo').textContent='+'+d1(net+fLastWage)+' Einnahmen − '+d1(fLastWage)+' Löhne';
  chkSync(FTOGGLES,{autoWool:'fSellWool',autoSpin:'fSpin',autoKnit:'fKnit',autoDeal:'fSellYarn',autoDealS:'fSellSwe',autoSow:'fSow',autoShear:'fShear'});
  // scene
  {const st=farmStage(fieldLevel()),b=$('barn');if(b.dataset.st!==String(st)){b.dataset.st=st;b.innerHTML=farmSvg(st);b.title=FARM_NAMES[st]}}
  const fr=state.grass/grassCap(),sig=[Math.min(state.sheep,16),Math.min(state.shepherds,3),state.dog,Math.round(fr*4),FBADGES.map(b=>state[b[0]]>0?1:0).join('')].join(',');
  const fl=$('flock');
  if(fl.dataset.sig!==sig){
    fl.dataset.sig=sig;
    let h=state.dog?'<span class="dog" title="Hütehund">🐕</span>':'';for(let i=0;i<Math.min(state.sheep,16);i++)h+='<span style="animation-delay:'+((i%5)*0.2)+'s">🐑</span>';
    if(state.sheep>16)h+='<span class="more">+'+(state.sheep-16)+'</span>';
    fl.innerHTML=h+'<span class="plabel">🐑 Herde ×'+state.sheep+'</span>';
    const grp=(n,icon,name)=>{let g='<div class="cgroup"><div>';for(let i=0;i<Math.min(3,n);i++)g+='<span style="animation-delay:'+(i*0.3)+'s">'+icon+'</span>';return g+'</div><span class="plabel">'+name+'</span></div>'};
    let c=grp(1,'🧔','Woodie Ellen');if(state.shepherds>0)c+=grp(state.shepherds,'🧑‍🌾','Schäferinnen ×'+state.shepherds);
    $('fcrew').innerHTML=c;
    $('fgrass').style.filter='saturate('+(0.45+0.55*fr)+') brightness('+(0.85+0.15*fr)+')';
    $('fbadges').innerHTML=FBADGES.filter(b=>state[b[0]]>0).map(b=>'<span class="badge" data-k="'+b[0]+'" title="'+b[2]+'">'+b[1]+'</span>').join('');
  }
  for(const el of [$('fcrew')])el.classList.toggle('dozing',attStage(idleSec())>=2);
}
