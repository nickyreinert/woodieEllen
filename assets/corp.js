// Corporation layer (Konzernzentrale), see docs/design-konzern.md. Loaded before script.js; relies on script.js globals at call time.
// Synergies come from meetings and are "verwertet" into coins; department heads automatically buy upgrades of one world.
const CORP_INITIAL={cFactory:0,corp:0,syn:0,interns:0,secretary:0,deptF:0,deptFi:0,deptB:0,meetRoom:0,consult:0,taxadv:0,comms:0,regions:0,supply:0,moon:0,folien:0,strat:0,slideEdu:0,stratEdu:0,slideStaff:0,stratStaff:0,controller:0,brM:0,brF:0,brC:0,brandM:0,brandF:0,brandC:0,autoSlide:1,autoStrat:1,autoCtrl:1,autoBrM:1,autoBrF:1,autoBrC:1,cEvNext:0,autoIntern:1,autoSec:1,autoDeptF:1,autoDeptFi:1,autoDeptB:1};
const corpPurchases=()=>state.interns+state.secretary+state.deptF+state.deptFi+state.deptB+state.regions+state.slideStaff+state.stratStaff+state.controller+state.brM+state.brF+state.brC;
const corpLevel=()=>levelW('corp');
const MEET_MULT=[1,1.5,2.2,3.2,4.5,6.5,9,13],CONS_MULT=[1,1.25,1.6,2.1,2.8,3.8];
const SUPPLY_MULT=[1,1.3,1.7,2.3,3.2,4.5,6.5];
const meetGain=()=>MEET_MULT[Math.min(state.meetRoom,7)]*SUPPLY_MULT[Math.min(state.supply,6)];
// Secretary: each level turns the yield of 10 meetings into coins per tick, so better meeting places do not pile up synergies
const secCap=()=>Math.floor(10*meetGain())*state.secretary;
const pSyn=()=>4e4*CONS_MULT[Math.min(state.consult,5)]*(1+0.1*state.regions);
// Slides and strategies: second and third product of the office chain; branches sell the goods of the other worlds under their own brand
const pFolie=()=>pSyn()*7,pStrat=()=>pFolie()*5;
const BR_MULT=[1,1.2,1.5,2,2.8,4,6];
const BRANCHES=[['brM','autoBrM','furn','brandM',20,4e3,'Möbel'],['brF','autoBrF','sweater','brandF',10,1e4,'Pullover'],['brC','autoBrC','jars','brandC',8,2e4,'Gläser']];
const CORP_NO_AUTOBUY=['studium','apid','corp','robots'];
// cheapest upgrade of a world that can be bought right now (coin price decides, items priced in goods count as expensive)
const cheapest=w=>{let best=null,bp=Infinity;for(const u of upgrades){if((u.world||'forest')!==w||CORP_NO_AUTOBUY.includes(u.id)||!canBuy(u))continue;const p=prices(u).coins||1e18;if(p<bp){bp=p;best=u}}return best};

const CORP_FOUND={id:'corp',name:'Konzernzentrale gründen',icon:'🏢',req:()=>state.apid>0,count:()=>state.corp,msg:'Konzern gegründet! Frau Honigmann bringt den ersten Kaffee. Neuer Reiter „🏢 Konzern“.',onBuy:()=>{sfx.corpFound();setTimeout(()=>setWorld('corp'),500)},tiers:[{lvl:60,c:4e7,desc:'Aus dem Familienbetrieb wird ein Konzern: neuer Reiter 🏢 Konzern, der das Einkaufen automatisiert.'}]};
const CORP_UPGRADES=[
{world:'corp',id:'interns',name:'Praktikantin einstellen',desc:'Hält automatisch ein Meeting pro Takt (Ergebnis: Synergien)',base:1e7,scale:1.5,max:30,icon:'🧑‍💼',res:'coins',count:()=>state.interns},
{world:'corp',id:'secretary',name:'Sekretärin einstellen',desc:()=>'Frau Honigmann verwertet automatisch pro Takt und Stufe so viele Synergien, wie 10 Meetings bringen (jetzt '+fmtN(10*meetGain())+')',base:2e7,scale:1.7,max:20,icon:'👩‍💼',res:'coins',count:()=>state.secretary},
{world:'corp',id:'deptF',name:'Abteilungsleiterin Wald',desc:'Kauft pro Takt und Stufe das billigste bezahlbare Wald-Upgrade',base:4e7,scale:1.8,max:20,icon:'🌲',res:'coins',count:()=>state.deptF},
{world:'corp',id:'deptFi',name:'Abteilungsleiterin Feld',desc:'Kauft pro Takt und Stufe das billigste bezahlbare Feld-Upgrade',base:4e7,scale:1.8,max:20,icon:'🐑',res:'coins',count:()=>state.deptFi},
{world:'corp',id:'deptB',name:'Abteilungsleiterin Imkerei',desc:'Kauft pro Takt und Stufe das billigste bezahlbare Imkerei-Upgrade',base:4e7,scale:1.8,max:20,icon:'🐝',res:'coins',count:()=>state.deptB},
{world:'corp',id:'meetRoom',name:'Meeting-Ort',names:['Besprechungsecke','Konferenzraum','Tagungszentrum','Villa am See','Wolkenkratzer-Etage','Raumstation','Mondbasis'],icon:'🪑',count:()=>state.meetRoom,tiers:[
  {lvl:5,c:2e7,desc:'Besprechungsecke: ×1,5 Synergien pro Meeting'},
  {lvl:10,c:1e8,desc:'Konferenzraum: ×2,2 Synergien pro Meeting'},
  {lvl:16,c:5e8,desc:'Tagungszentrum: ×3,2 Synergien pro Meeting'},
  {lvl:22,c:2.5e9,desc:'Villa am See: ×4,5 Synergien pro Meeting'},
  {lvl:28,c:1.2e10,desc:'Wolkenkratzer-Etage: ×6,5 Synergien pro Meeting'},
  {lvl:34,c:6e10,desc:'Raumstation: ×9 Synergien pro Meeting'},
  {lvl:40,c:3e11,desc:'Mondbasis: ×13 Synergien pro Meeting, Aussicht inklusive'}]},
{world:'corp',id:'consult',name:'Unternehmensberatung',names:['Berater-Azubi','Junior-Beraterin','Senior-Beratung','Partner-Beratung','Weltmarktführer-Beratung'],icon:'📊',count:()=>state.consult,tiers:[
  {lvl:6,c:4e7,desc:'Berater-Azubi: Synergien bringen ×1,25 Taler („Wir haben das Wording geschärft“)'},
  {lvl:12,c:2e8,desc:'Junior-Beraterin: ×1,6 Taler pro Synergie'},
  {lvl:20,c:1e9,desc:'Senior-Beratung: ×2,1 Taler pro Synergie'},
  {lvl:28,c:6e9,desc:'Partner-Beratung: ×2,8 Taler pro Synergie („Die Folien sind teurer als der Plan“)'},
  {lvl:36,c:4e10,desc:'Weltmarktführer-Beratung: ×3,8 Taler pro Synergie'}]}
,
// Office chain and branches
{world:'corp',id:'slideEdu',name:'Präsentations-Weiterbildung',icon:'🎓',msg:'Weiterbildung abgeschlossen! „Folien erstellen“ (Taste D) ist jetzt freigeschaltet.',count:()=>state.slideEdu,tiers:[
  {lvl:3,c:2e7,desc:'„Folien erstellen“ (auch ohne Praktikantin), weniger Verschnitt: 15 Synergien → 4,5 Folien'},
  {lvl:8,c:1e8,desc:'Weniger Verschnitt: 15 Synergien → 6 Folien'},
  {lvl:14,c:5e8,desc:'Weniger Verschnitt: 15 Synergien → 7,5 Folien'}]},
{world:'corp',id:'stratEdu',name:'Strategie-Weiterbildung',icon:'🎓',msg:'Weiterbildung abgeschlossen! „Strategie entwickeln“ (Taste G) ist jetzt freigeschaltet.',count:()=>state.stratEdu,tiers:[
  {lvl:5,c:4e7,desc:'„Strategie entwickeln“ (auch ohne Beraterin), weniger Verschnitt: 4 Folien → 1,5 Strategien'},
  {lvl:11,c:2e8,desc:'Weniger Verschnitt: 4 Folien → 2 Strategien'},
  {lvl:18,c:1e9,desc:'Weniger Verschnitt: 4 Folien → 2,5 Strategien'}]},
{world:'corp',id:'cFactory',name:'Folienfabrik',names:['PowerPoint-Lizenz','Vorlagen-Bibliothek','KI-Folienassistent','Folienfabrik'],icon:'🏗️',count:()=>state.cFactory,req:()=>state.stratStaff>0,tiers:[
  {lvl:8,c:6e8,desc:'PowerPoint-Lizenz: Folien-Praktikantinnen, Strategieberaterinnen und Controllerin schaffen ×2 pro Takt'},
  {lvl:16,c:3.6e9,desc:'Vorlagen-Bibliothek: Folien-Praktikantinnen, Strategieberaterinnen und Controllerin schaffen ×4 pro Takt'},
  {lvl:24,c:1.8e10,desc:'KI-Folienassistent: Folien-Praktikantinnen, Strategieberaterinnen und Controllerin schaffen ×8 pro Takt („Die KI macht Folien über KI“)'},
  {lvl:32,c:9e10,desc:'Folienfabrik: Folien-Praktikantinnen, Strategieberaterinnen und Controllerin schaffen ×16 pro Takt'}]},
{world:'corp',id:'slideStaff',name:'Folien-Praktikantin',desc:'Macht automatisch aus 15 Synergien 3 Folien pro Takt und Stufe („Layout ist alles“)',base:3e7,scale:1.6,max:20,icon:'📑',res:'coins',count:()=>state.slideStaff},
{world:'corp',id:'stratStaff',name:'Strategieberaterin',desc:'Macht automatisch aus 4 Folien 1 Strategie pro Takt und Stufe („Die Strategie ist die Folie“)',base:8e7,scale:1.7,max:20,icon:'📈',res:'coins',count:()=>state.stratStaff},
{world:'corp',id:'controller',name:'Controllerin',desc:'Verwertet automatisch Folien und Strategien (bis 10 bzw. 5 pro Takt und Stufe)',base:6e7,scale:1.7,max:20,icon:'🧮',res:'coins',count:()=>state.controller},
{world:'corp',id:'brM',name:'Möbelhaus eröffnen',desc:'Verkauft pro Takt und Filiale 20 Möbel aus dem Wald zum Markenpreis. Selbstbau, Anleitung ohne Worte.',base:3e7,scale:1.5,max:25,icon:'🏬',res:'coins',count:()=>state.brM,minLevel:6},
{world:'corp',id:'brF',name:'Modehaus eröffnen',desc:'Verkauft pro Takt und Filiale 10 Pullover aus dem Feld zum Markenpreis. Neue Kollektion alle 14 Tage.',base:6e7,scale:1.5,max:25,icon:'🏬',res:'coins',count:()=>state.brF,minLevel:8},
{world:'corp',id:'brC',name:'Veganes Café eröffnen',desc:'Verkauft pro Takt und Filiale 8 Honig-Gläser aus der Imkerei zum Markenpreis. Mit Kaffeeanschluss und WLAN.',base:1.2e8,scale:1.5,max:25,icon:'☕',res:'coins',count:()=>state.brC,minLevel:10},
{world:'corp',id:'brandM',name:'Möbel-Marke',names:['Imbusschlüssel dazulegen','Katalog mit Anleitungen','Kantine mit Hackbällchen','Labyrinth-Grundriss (kein Ausgang)','Sofa-Abo','Weltweiter Katalog'],icon:'🪑',count:()=>state.brandM,tiers:[
  {lvl:9,c:1e8,desc:'Imbusschlüssel dazulegen: Möbel ×1,2 im Preis'},
  {lvl:14,c:4e8,desc:'Katalog mit Anleitungen: ×1,5 im Preis'},
  {lvl:20,c:1.6e9,desc:'Kantine mit Hackbällchen: ×2 im Preis, die Leute kommen nur wegen der Bällchen'},
  {lvl:26,c:6e9,desc:'Labyrinth-Grundriss: ×2,8 im Preis, man kommt nie raus und kauft dabei'},
  {lvl:32,c:2.4e10,desc:'Sofa-Abo: ×4 im Preis, das Sofa gehört dir nie'},
  {lvl:38,c:1e11,desc:'Weltweiter Katalog: ×6 im Preis, in 54 Sprachen und überall fehlt die Schraube'}]},
{world:'corp',id:'brandF',name:'Mode-Marke',names:['Saison-Kollektion','Influencer-Kollektion','Designer-Kooperation (den Designer gibt es nicht)','Wegwerf-Abo','Nachhaltigkeits-Kollektion (aus Plastik)','Weltweite Kollektion'],icon:'🧥',count:()=>state.brandF,tiers:[
  {lvl:9,c:2e8,desc:'Saison-Kollektion: Pullover ×1,2 im Preis'},
  {lvl:14,c:8e8,desc:'Influencer-Kollektion: ×1,5 im Preis, Rabattcode inklusive'},
  {lvl:20,c:3.2e9,desc:'Designer-Kooperation: ×2 im Preis, der Designer ist ein Praktikant'},
  {lvl:26,c:1.2e10,desc:'Wegwerf-Abo: ×2,8 im Preis, jede Woche ein neuer Pullover, jede Woche ein alter im Müll'},
  {lvl:32,c:4.8e10,desc:'Nachhaltigkeits-Kollektion: ×4 im Preis, nachhaltig aus Plastik'},
  {lvl:38,c:2e11,desc:'Weltweite Kollektion: ×6 im Preis, an jedem Ort der Welt gleich unpassend'}]},
{world:'corp',id:'brandC',name:'Café-Marke',names:['Barista-Ausbildung','Hafermilch-Aufschlag','Gratis-WLAN (Passwort kostet)','Honig-Latte','Co-Working-Bereich (ohne Steckdosen)','Weltweite Kette'],icon:'☕',count:()=>state.brandC,tiers:[
  {lvl:9,c:4e8,desc:'Barista-Ausbildung: Gläser ×1,2 im Preis („Ich mache das seit Montag“)'},
  {lvl:14,c:1.6e9,desc:'Hafermilch-Aufschlag: ×1,5 im Preis, Hafer ist übrigens Gras'},
  {lvl:20,c:6.4e9,desc:'Gratis-WLAN (Passwort kostet): ×2 im Preis'},
  {lvl:26,c:2.4e10,desc:'Honig-Latte: ×2,8 im Preis, Honig aus eigener Imkerei, das Bienensterben aus eigener Produktion'},
  {lvl:32,c:9.6e10,desc:'Co-Working-Bereich (ohne Steckdosen): ×4 im Preis, alle arbeiten, niemand lädt'},
  {lvl:38,c:4e11,desc:'Weltweite Kette: ×6 im Preis, an jeder Ecke und überall derselbe Kaffee'}]},
// Expansion: global corporation and the Moon (the ending)
{world:'corp',id:'regions',name:'Regionalbüro eröffnen',desc:'+10 % Taler pro Synergie. Jedes Büro hat eine eigene Kaffeemaschine und denselben Plan.',base:1e9,scale:1.6,max:20,icon:'🌍',res:'coins',count:()=>state.regions,minLevel:12},
{world:'corp',id:'supply',name:'Lieferkette',names:['Lokale Lieferkette','Regionale Lieferkette','Nationale Lieferkette','Kontinentale Lieferkette','Globale Lieferkette','Interplanetare Lieferkette'],icon:'🚚',count:()=>state.supply,tiers:[
  {lvl:14,c:2e9,desc:'Lokal: ×1,3 Synergien pro Meeting („Man kennt sich“)'},
  {lvl:20,c:1e10,desc:'Regional: ×1,7 Synergien pro Meeting'},
  {lvl:26,c:5e10,desc:'National: ×2,3 Synergien pro Meeting'},
  {lvl:32,c:2.4e11,desc:'Kontinental: ×3,2 Synergien pro Meeting'},
  {lvl:38,c:1.2e12,desc:'Global: ×4,5 Synergien pro Meeting („Alles kommt von überall“)'},
  {lvl:42,c:6e12,desc:'Interplanetar: ×6,5 Synergien pro Meeting. Der Mond liefert nicht, aber er hat Potenzial.'}]},
{world:'corp',id:'moon',name:'Mond-Projekt',names:['Raketenstart','Mondlandung','Mondbasis eröffnen'],icon:'🌕',msg:'Das Mond-Projekt kommt voran! Die Folien dazu sind größer als die Rakete.',onBuy:()=>{if(state.moon>=3){sfx.corpFound();setTimeout(()=>toast('🌕 Der Mond gehört jetzt dem Konzern. Mondhonig wird ab sofort in Mondgläsern verkauft, Mondwolle in Mondpullovern, Mondholz gibt es nicht. SPIEL GEWONNEN (vorerst).',25000),700)}},count:()=>state.moon,tiers:[
  {lvl:38,c:2e11,desc:'Raketenstart: Der Aufsichtsrat nickt, ohne gelesen zu haben'},
  {lvl:41,c:2e12,desc:'Mondlandung: „Ein kleiner Schritt für uns, ein großer für die Quartalszahlen“'},
  {lvl:44,c:2e13,desc:'Mondbasis eröffnen: Der Konzern hat seinen letzten Markt erobert'}]},
{world:'corp',id:'taxadv',name:'Steueroptimierung',desc:'Schützt vor Betriebsprüfungen (−70 % Schaden). Völlig legal, versprochen.',base:6e7,scale:1,icon:'🧾',res:'coins',count:()=>state.taxadv,minLevel:6,max:1,unlock:'Gefahr im Konzern! Schutzabteilungen sind verfügbar.'},
{world:'corp',id:'comms',name:'Kommunikationsabteilung',desc:'Schützt vor Shitstorms (−70 % Schaden). Antwortet mit „Wir nehmen das sehr ernst“.',base:8e7,scale:1,icon:'📱',res:'coins',count:()=>state.comms,minLevel:6,max:1}
];

const CORP_TITLES=['Praktikantin','Sachbearbeiterin','Teamleiterin','Abteilungsleiterin','Bereichsleiterin','Direktorin','Vorständin','CEO','Aufsichtsrätin','Weltkonzern-Chefin','Mondbasis-Kommandantin'];
const CEVENTS=[
  {key:'taxadv',ok:()=>state.coins>=1e6,hit:p=>{const n=Math.max(1,Math.floor(state.coins*0.04*p));state.coins-=n;return '🧾 Betriebsprüfung! '+fmtN(n)+' Taler Nachzahlung.'}},
  {key:'comms',ok:()=>state.syn>=10,hit:p=>{const n=Math.max(1,Math.floor(state.syn*0.5*p));state.syn-=n;return '📱 Shitstorm! '+fmtN(n)+' Synergien verbrannt.'}}
];
function corpFire(e){
  const shielded=state[e.key]>0;
  const msg=e.hit(shielded?0.3:1);
  sfx.event();if(shielded)setTimeout(sfx.shield,500);
  const w=$('corpWorld');w.classList.add('hit');setTimeout(()=>w.classList.remove('hit'),600);
  if(world!=='corp')$('cdot').hidden=false;
  toast('🏢 '+msg+(shielded?' Der Schutz hat gewirkt.':''),6000);
  render();
}
function corpRoll(){
  if(!state.corp||corpLevel()<4||document.hidden)return;
  const now=Date.now();
  if(!state.cEvNext){state.cEvNext=now+300000;return}
  if(now<state.cEvNext||Math.random()>=0.2*ATT[attStage(idleSec())].ev)return;
  const pool=CEVENTS.filter(e=>e.ok());
  if(!pool.length)return;
  corpFire(pool[Math.floor(Math.random()*pool.length)]);
  state.cEvNext=now+300000;
}

function corpStep(){
  if(!state.corp)return{};
  const am=attEff(),cnt=n=>Math.floor(n*am+Math.random());
  let meet=0,sold=0,bought=0;
  if(state.autoIntern&&state.interns>0){const n=cnt(state.interns);state.syn+=n*meetGain();meet=n}
  if(state.autoSlide&&state.slideStaff>0){for(let i=0,n=cnt(state.slideStaff*factoryMult('corp'));i<n;i++){if(state.syn>=PROC.cSlide.batch){state.syn-=PROC.cSlide.batch;state.folien+=procOut('cSlide')}}}
  if(state.autoStrat&&state.stratStaff>0){for(let i=0,n=cnt(state.stratStaff*factoryMult('corp'));i<n;i++){if(state.folien>=4){state.folien-=4;state.strat+=procOut('cStrat')}}}
  if(state.autoSec&&state.secretary>0){const n=Math.min(Math.floor(state.syn),secCap());if(n>0){state.syn-=n;state.coins+=n*pSyn();sold=n}}
  if(state.autoCtrl&&state.controller>0){const f=Math.min(Math.floor(state.folien),10*state.controller*factoryMult('corp')),t=Math.min(Math.floor(state.strat),5*state.controller*factoryMult('corp'));if(f>0){state.folien-=f;state.coins+=f*pFolie();sold+=f}if(t>0){state.strat-=t;state.coins+=t*pStrat();sold+=t}}
  for(const [k,a,stock,bk,per,price] of BRANCHES){if(!state[a]||!state[k])continue;const n=Math.min(Math.floor(state[stock]),per*state[k]);if(n>0){state[stock]-=n;state.coins+=n*price*BR_MULT[Math.min(state[bk],6)];sold++}}
  for(const [k,w,a] of [['deptF','forest','autoDeptF'],['deptFi','field','autoDeptFi'],['deptB','bees','autoDeptB']]){
    if(!state[a]||!state[k])continue;
    for(let i=0;i<state[k];i++){const u=cheapest(w);if(!u)break;const c0=u.count();buy(u,true);if(u.count()>c0&&givesEp(u))state[XPW[w][0]]-=EP_BUY;bought++}  // automatic purchases give no EP
  }
  return{ok:true,meet,sold,bought};
}

const CLOCKS={cSlide:()=>!(state.slideEdu||state.slideStaff),cSellSlide:()=>!(state.folien>0||state.slideStaff>0||state.slideEdu>0),cStrat:()=>!(state.stratEdu||state.stratStaff),cSellStrat:()=>!(state.strat>0||state.stratStaff>0||state.stratEdu>0)};
const cgate=id=>CLOCKS[id]&&CLOCKS[id]();
const CKEYMAP={a:'cMeet',s:'cSell',d:'cSlide',f:'cSellSlide',g:'cStrat',h:'cSellStrat',1:'autoIntern',2:'autoSec',3:'autoDeptF'};
const CHOLDABLE=['cMeet','cSell','cSlide','cSellSlide','cStrat','cSellStrat'];
const CTOGGLES=[['autoIntern','🧑‍💼','1','Praktikantinnen halten Meetings',()=>state.interns>0],['autoSec','👩‍💼','2','Sekretärin verwertet Synergien',()=>state.secretary>0],['autoDeptF','🌲','3','Abteilung Wald kauft ein',()=>state.deptF>0],['autoDeptFi','🐑','','Abteilung Feld kauft ein',()=>state.deptFi>0],['autoDeptB','🐝','','Abteilung Imkerei kauft ein',()=>state.deptB>0],['autoSlide','📑','','Folien-Praktikantinnen erstellen Folien',()=>state.slideStaff>0],['autoStrat','📈','','Strategieberaterinnen entwickeln Strategien',()=>state.stratStaff>0],['autoCtrl','🧮','','Controllerinnen verwerten',()=>state.controller>0],['autoBrM','🏬','','Möbelhäuser verkaufen',()=>state.brM>0],['autoBrF','🏬','','Modehäuser verkaufen',()=>state.brF>0],['autoBrC','☕','','Cafés verkaufen',()=>state.brC>0]];
const CORP_HTML=`
<div class="production">
    <div id="cSynCard"><span>🤝 Synergien</span><strong id="cSyn">0</strong><small id="cSynInfo"></small></div>
    <div id="cDF"><span>🌲 Abt. Wald</span><strong id="cDFn">0</strong><small id="cDFinfo"></small></div>
    <div id="cDFi"><span>🐑 Abt. Feld</span><strong id="cDFin">0</strong><small id="cDFiinfo"></small></div>
    <div id="cDB"><span>🐝 Abt. Imkerei</span><strong id="cDBn">0</strong><small id="cDBinfo"></small></div>
    <div id="cBrM"><span>🏬 Möbelhäuser</span><strong id="cBrMn">0</strong><small id="cBrMinfo"></small></div>
    <div id="cBrF"><span>🏬 Modehäuser</span><strong id="cBrFn">0</strong><small id="cBrFinfo"></small></div>
    <div id="cBrC"><span>☕ Cafés</span><strong id="cBrCn">0</strong><small id="cBrCinfo"></small></div>
  </div>
<section class="world corpworld" id="corpWorld" aria-label="Deine Konzernzentrale">
  <div class="sky"><span class="sun">☀</span><span class="cloud cloud1">☁</span><span class="cloud cloud2">☁</span></div>
  <div class="fhills"></div>
  <div class="skyline fsky" id="cskyline"></div>
  <div class="fgrass" id="cground"></div>
  <div class="barn" id="csite"></div>
  <div class="fcrew" id="ccrew"></div>
  <div class="world-caption"><span id="ctitle">DEIN KONZERN</span><span><b id="clevel">LEVEL 1</b> · <span id="cday">TAG 1</span></span></div>
</section>
<section class="controls">
  <div class="section-heading"><div><h2>Deine Konzernzentrale</h2><p>Arbeit ist, wenn andere sie machen.</p></div></div>
  <div class="actions" id="cactions">
    <button class="primary" id="cMeet" title="Meeting einberufen (Taste A)"><span>🗓️</span><strong><i class="lbl">Meeting einberufen </i>(A)</strong><small id="cMeetInfo"></small></button>
    <button id="cSell" title="Synergien verwerten (Taste S)"><span>🪙</span><strong><i class="lbl">Synergien verwerten </i>(S)</strong><small id="cSellInfo"></small></button>
    <button id="cSlide"><span>📑</span><strong><i class="lbl">Folien erstellen </i>(D)</strong><small id="cSlideInfo"></small></button>
    <button id="cSellSlide"><span>🖨️</span><strong><i class="lbl">Folien verwerten </i>(F)</strong><small id="cSellSlideInfo"></small></button>
    <button id="cStrat"><span>📈</span><strong><i class="lbl">Strategie entwickeln </i>(G)</strong><small id="cStratInfo"></small></button>
    <button id="cSellStrat"><span>🏆</span><strong><i class="lbl">Strategien verwerten </i>(H)</strong><small id="cSellStratInfo"></small></button>
  </div>
</section>
<section class="upgrades">
  <div class="section-heading"><div><h2>Ausbau & Upgrades</h2><p>Mehr Abteilungen, weniger Arbeit.</p></div></div>
  <div class="upgrade-list" id="cupgrades"></div>
</section>`;

function corpInit(){
  $('pageCorp').innerHTML=CORP_HTML;
  const on=(id,fn)=>$(id).addEventListener('click',fn);
  on('cMeet',()=>{state.syn+=meetGain();sfx.meeting();const L=['Meeting ohne Ergebnis.','Man müsste mal darüber reden.','Das nehmen wir mit in den Folgetermin.','Alle sind sich einig, dass man sich einig ist.','Es gab Kaffee.'];if(Math.random()<0.15)toast('🗓️ '+L[Math.floor(Math.random()*L.length)]+' Synergien +'+fmtN(meetGain()),2500);render();save()});
  on('cSell',()=>{const n=Math.floor(state.syn);if(n<1){sfx.error();toast('Keine Synergien zum Verwerten.');return}state.syn-=n;state.coins+=n*pSyn();sfx.stamp();toast(fmtN(n)+' Synergien verwertet: +'+fmtN(n*pSyn())+' Taler');render();save()});
  const cool=(id,ms)=>{$(id).disabled=true;setTimeout(()=>{$(id).disabled=false},ms)};
  on('cSlide',()=>{if(cgate('cSlide'))return;if(!procClick('cSlide'))return;sfx.knit();cool('cSlide',1000);render();save()});
  on('cSellSlide',()=>{if(cgate('cSellSlide'))return;const n=Math.floor(state.folien);if(n<1){sfx.error();toast('Keine Folien zum Verwerten.');return}state.folien-=n;state.coins+=n*pFolie();sfx.stamp();toast(fmtN(n)+' Folien verwertet: +'+fmtN(n*pFolie())+' Taler');cool('cSellSlide',1000);render();save()});
  on('cStrat',()=>{if(cgate('cStrat'))return;if(!procClick('cStrat'))return;sfx.whirr();cool('cStrat',1000);render();save()});
  on('cSellStrat',()=>{if(cgate('cSellStrat'))return;const n=Math.floor(state.strat);if(n<1){sfx.error();toast('Keine Strategien zum Verwerten.');return}state.strat-=n;state.coins+=n*pStrat();sfx.stamp();toast(fmtN(n)+' Strategien verwertet: +'+fmtN(n*pStrat())+' Taler');cool('cSellStrat',1000);render();save()});
  on('tabCorp',()=>setWorld('corp'));
}

function renderCorp(){
  const has=!!state.corp;
  $('tabCorp').parentElement.hidden=!has;
  if(!has&&world==='corp')setWorld('forest');
  $('csynBox').hidden=!has;$('cfolBox').hidden=!(has&&(state.folien>0||state.slideEdu>0||state.slideStaff>0));$('cstratBox').hidden=!(has&&(state.strat>0||state.stratEdu>0||state.stratStaff>0));
  if(!has)return;
  $('csyn').textContent=fmtN(state.syn);$('cfol').textContent=fmtN(state.folien);$('cstrat').textContent=fmtN(state.strat);
  $('ctitle').textContent='DEIN KONZERN · '+CORP_TITLES[Math.min(10,Math.floor((corpLevel()-1)/4))].toUpperCase();
  $('clevel').textContent='LEVEL '+corpLevel();$('cday').textContent='TAG '+state.day;
  $('cSyn').textContent=fmtN(state.syn);
  $('cSynInfo').textContent=state.interns>0&&state.autoIntern?'+'+fmtN(Math.floor(state.interns*attEff())*meetGain())+' Synergien/Takt':'1 Synergie = '+fmtN(pSyn())+' Taler';
  for(const [card,n,a,k] of [['cDF','cDFn','cDFinfo','deptF'],['cDFi','cDFin','cDFiinfo','deptFi'],['cDB','cDBn','cDBinfo','deptB']]){$(card).style.display=state[k]>0?'':'none';$(n).textContent=state[k];$(a).textContent='kauft '+state[k]+' Upgrade'+(state[k]>1?'s':'')+'/Takt'}
  {let n=2;for(const id in CLOCKS){const hide=CLOCKS[id]();$(id).style.display=hide?'none':'';if(!hide)n++}$('cactions').dataset.n=n}
  if(!cgate('cSlide'))$('cSlideInfo').textContent=procPair('cSlide')[0]+' → '+procPair('cSlide')[1];
  if(!cgate('cSellSlide'))$('cSellSlideInfo').textContent=fmtN(Math.floor(state.folien))+' à '+fmtN(pFolie());
  if(!cgate('cStrat'))$('cStratInfo').textContent=procPair('cStrat')[0]+' → '+procPair('cStrat')[1];
  if(!cgate('cSellStrat'))$('cSellStratInfo').textContent=fmtN(Math.floor(state.strat))+' à '+fmtN(pStrat());
  for(const [k,a,stock,bk,per,price,label] of BRANCHES){const card={brM:'cBrM',brF:'cBrF',brC:'cBrC'}[k];$(card).style.display=state[k]>0?'':'none';$(card+'n').textContent=state[k];$(card+'info').textContent=fmtN(per*state[k])+' '+label+'/Takt zu '+fmtN(price*BR_MULT[Math.min(state[bk],6)])}
  $('cMeetInfo').textContent='+'+fmtN(meetGain())+' Synergien';
  $('cSellInfo').textContent=fmtN(Math.floor(state.syn))+' à '+fmtN(pSyn());
  chkSync(CTOGGLES,{autoIntern:'cMeet',autoSec:'cSell',autoDeptF:'cDF',autoDeptFi:'cDFi',autoDeptB:'cDB',autoSlide:'cSlide',autoStrat:'cStrat',autoCtrl:['cSellSlide','cSellStrat'],autoBrM:'cBrM',autoBrF:'cBrF',autoBrC:'cBrC'});
  {const st=corpStage(corpLevel()),b=$('csite');if(b.dataset.st!==String(st)){b.dataset.st=st;b.innerHTML=corpSvg(st);b.title=CORP_NAMES[st]}}
  const sig=Math.min(state.interns,6)+','+Math.min(state.secretary,2);
  const cc=$('ccrew');
  if(cc.dataset.sig!==sig){cc.dataset.sig=sig;let c='';if(state.interns>0){c+='<div class="cgroup"><div>';for(let i=0;i<Math.min(3,state.interns);i++)c+='<span style="animation-delay:'+(i*0.3)+'s">🧑‍💼</span>';c+='</div><span class="plabel">Praktikantinnen ×'+state.interns+'</span></div>'}if(state.secretary>0)c+='<div class="cgroup"><div><span>👩‍💼</span></div><span class="plabel">Frau Honigmann</span></div>';cc.innerHTML=c}
}
