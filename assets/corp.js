// Corporation layer (Konzernzentrale), see docs/design-konzern.md. Loaded before script.js; relies on script.js globals at call time.
// Value chain (a start-up factory that sells what the worlds taught it): meetings in the Konferenzraum give business ideas (state.syn),
// ideas become pitch decks (state.folien), decks become business plans (state.strat), plans plus goods of the worlds become start-ups
// (state.startups) that end in an exit. Every stage can also be sold. The Geschäftsführung (department heads) buys upgrades in the
// other worlds, see the Vorstandsrunde below. State keys keep their old names so saves stay valid.
const CORP_INITIAL={corp:0,syn:0,interns:0,secretary:0,deptF:0,deptFi:0,deptB:0,meetRoom:0,consult:0,taxadv:0,comms:0,regions:0,supply:0,moon:0,folien:0,strat:0,slideEdu:0,stratEdu:0,slideStaff:0,stratStaff:0,controller:0,brM:0,brF:0,brC:0,brandM:0,brandF:0,brandC:0,autoSlide:1,autoStrat:1,autoCtrl:1,autoCtrlS:1,autoBrM:1,autoBrF:1,autoBrC:1,cEvNext:0,autoIntern:1,autoSec:1,autoDeptF:1,autoDeptFi:1,autoDeptB:1,startups:0,foundEdu:0,founders:0,bankers:0,autoFound:1,autoBank:1,expand:0,sgF:0,sgFi:0,sgB:0};
const corpPurchases=()=>state.interns+state.secretary+state.deptF+state.deptFi+state.deptB+state.regions+state.slideStaff+state.stratStaff+state.controller+state.brM+state.brF+state.brC+state.founders+state.bankers;
const corpLevel=()=>levelW('corp');
const MEET_MULT=[1,1.5,2.2,3.2,4.5,6.5,9,13],CONS_MULT=[1,1.25,1.6,2.1,2.8,3.8];
const SUPPLY_MULT=[1,1.3,1.7,2.3,3.2,4.5,6.5,9];
const meetGain=()=>MEET_MULT[Math.min(state.meetRoom,7)]*SUPPLY_MULT[Math.min(state.supply,7)];
// Expansion goes outwards step by step: region, country, neighbours, union, continent, planet; then the Moon. Each supply chain
// step needs the matching expansion step, the interplanetary one the Moon landing. state.regions is the old endless Regionalbüro
// (kept for the EP of old saves, see the migration in script.js).
const EXP_NAMES=['Regionalbüro','Landesweite Niederlassungen','Filialen in den Nachbarländern','Unionsweite Präsenz','Kontinentalkonzern','Weltkonzern'];
const EXP_MULT=[1,1.3,1.7,2.2,2.9,3.8,5];
// Secretary: each level sells the ideas of 10 meetings per tick, so better meeting places do not pile up ideas
const secCap=()=>Math.floor(10*meetGain())*state.secretary;
// Meetings cost money like seed (forest) and grass seed (field): MEET_PRICE Taler per idea they yield (room, coffee, catering);
// Praktikantinnen pay it too and skip the meeting when the money is missing
const MEET_PRICE=4e3;
const meetCost=()=>Math.ceil(MEET_PRICE*meetGain());
const pSyn=()=>4e4*CONS_MULT[Math.min(state.consult,5)]*EXP_MULT[Math.min(state.expand,6)];
// Pitch decks, business plans and start-ups: later stages of the chain; branches sell the goods of the other worlds under their own brand
const pFolie=()=>pSyn()*7,pStrat=()=>pFolie()*5,pExit=()=>pStrat()*6;
// Selling by hand sells a fixed amount per click like the traders of the other worlds: the yield of two manual actions
// (meeting room and Lieferkette raise it for ideas, staff and training for decks, plans and start-ups)
const synSellN=()=>Math.max(2,Math.ceil(2*meetGain()));
const folSellN=()=>Math.max(2,Math.ceil(2*procBatches('cSlide')*procOut('cSlide')));
const stratSellN=()=>Math.max(2,Math.ceil(2*procBatches('cStrat')*procOut('cStrat')));
const exitSellN=()=>Math.max(1,Math.ceil(procBatches('cFound')*procOut('cFound')));
const BR_MULT=[1,1.2,1.5,2,2.8,4,6];
const BRANCHES=[['brM','autoBrM','furn','brandM',20,4e3,'Möbel'],['brF','autoBrF','sweater','brandF',10,1e4,'Pullover'],['brC','autoBrC','jars','brandC',8,2e4,'Gläser']];
const CORP_NO_AUTOBUY=['studium','apid','corp','robots'];
// Vorstandsrunde: the department heads share one budget. Each purchase goes to the upgrade, in any of their worlds, that pays for
// itself fastest. Gain = extra Taler per tick in a steady state of the process chain (each stage can only use what the stage before
// makes, so a bottleneck upgrade gains and a surplus upgrade does not), cost = coin price plus goods at their sale price.
// Upgrades without a measurable gain (protection, unlocks, land, training) are bought only when they are cheap: protection up to 10 %,
// anything else up to 2 % of the coins. A reserve keeps the next tick of meetings paid.
const DEPTS=[['deptF','forest','autoDeptF','🌲','Wald','sgF'],['deptFi','field','autoDeptFi','🐑','Feld','sgFi'],['deptB','bees','autoDeptB','🐝','Imkerei','sgB']];
// Synergien: once a department has bought everything in its world, it invests in efficiency instead. Each level raises the
// world's automatic income per tick by SG_GAIN (applied at the end of step, fieldStep, beesStep); the price grows by SG_SCALE.
// The price does not depend on the world's income, so small worlds catch up. At most half of the free coins per purchase.
const SG_GAIN=1.4,SG_BASE=1e9,SG_SCALE=1.8;
const sgMult=w=>{const d=DEPTS.find(x=>x[1]===w);return d?SG_GAIN**state[d[5]]:1};
const sgCost=k=>SG_BASE*SG_SCALE**state[k];
const sgBonus=(w,income)=>income>0?income*(sgMult(w)-1):0;
// everything bought: every upgrade the board may buy is maxed (upgrades that are locked by a condition, not by level, do not count)
const worldDone=w=>upgrades.every(u=>(u.world||'forest')!==w||CORP_NO_AUTOBUY.includes(u.id)||u.delay||(u.req&&!u.req())||(u.can&&!u.can()&&!isMaxed(u))||isMaxed(u));
const GOOD_VAL={wood:()=>pWood,planks:()=>pPlank,furn:()=>pFurn,wool:()=>pWool,yarn:()=>pYarn,sweater:()=>pSweater,nectar:()=>pNectar,honey:()=>pHoney,jars:()=>pJar};
function steadyIncome(w){
  if(!window.flowRows)return 0;
  const rows=flowRows(w).filter(r=>!r.res.ext),made=[];let inc=0;
  rows.forEach((r,i)=>{let p=r.res.in||0;
    if(i===0){if(r.raw.sup!==undefined)p*=r.raw.use>0?Math.min(1,r.raw.sup/r.raw.use):0}
    else{const use=r.raw.use||0,used=Math.min(use,made[i-1].left);p=use>0?p*used/use:0;made[i-1].left-=used}
    made.push({left:p})});
  rows.forEach((r,i)=>{if(r.sell&&r.sell.amt>0)inc+=Math.min(r.sell.amt,made[i].left)*r.sell.price});
  return inc;
}
const SHIELDS=new Set(['windbreak','watchtower','cats','fence','dog','well','vet','ffence','bear','smoker','wasp','union','prdept']);
const costVal=u=>{const pr=prices(u);let c=0;for(const r in pr)c+=pr[r]*(r==='coins'?1:GOOD_VAL[r]?GOOD_VAL[r]():1);return c};
let cBoard=[];  // last decisions, newest first: {w,icon,name,pay}
function boardPick(worlds,reserve){
  let best=null,bs=Infinity,cheap=null,cc=Infinity;const base={};
  for(const w of worlds)base[w]=steadyIncome(w);
  for(const u of upgrades){const w=u.world||'forest';
    if(!worlds.includes(w)||CORP_NO_AUTOBUY.includes(u.id)||u.delay||!canBuy(u))continue;
    const cost=costVal(u),coins=prices(u).coins||0;if(coins>state.coins-reserve)continue;
    const gain=window.flowBought?flowBought(u,()=>steadyIncome(w))-base[w]:0;
    if(gain>1e-9){const pay=cost/gain;if(pay<bs){bs=pay;best={u,w,pay}}}
    else if(cost<cc&&coins<=state.coins*(SHIELDS.has(u.id)?0.1:0.02)){cc=cost;cheap={u,w,pay:0}}
  }
  return best||cheap;
}
function boardRound(){
  const on=DEPTS.filter(d=>state[d[2]]&&state[d[0]]>0);if(!on.length)return 0;
  const worlds=on.map(d=>d[1]),n=on.reduce((a,d)=>a+state[d[0]],0),reserve=state.autoIntern?state.interns*meetCost():0;let bought=0;
  for(let i=0;i<n;i++){const pick=boardPick(worlds,reserve);if(!pick)break;const u=pick.u,c0=u.count();buy(u,true);if(u.count()<=c0)break;
    if(givesEp(u))state[XPW[pick.w][0]]-=EP_BUY;  // automatic purchases give no EP
    const d=DEPTS.find(x=>x[1]===pick.w);cBoard.unshift({icon:d[3],name:cardName(u),pay:pick.pay});bought++}
  for(const d of on){if(!worldDone(d[1]))continue;
    for(let i=0;i<state[d[0]];i++){const c=sgCost(d[5]);if(c>(state.coins-reserve)*0.5)break;state.coins-=c;state[d[5]]++;bought++;
      cBoard.unshift({icon:d[3],name:'Synergien Stufe '+state[d[5]],sg:sgMult(d[1])})}}
  cBoard=cBoard.slice(0,4);return bought;
}

const CORP_FOUND={id:'corp',name:'Konzernzentrale gründen',icon:'🏢',alt:[['field',40],['bees',20]],req:()=>state.apid>0,count:()=>state.corp,msg:'Konzern gegründet! Frau Honigmann bringt den ersten Kaffee. Neuer Reiter „🏢 Konzern“.',onBuy:()=>{sfx.corpFound();setTimeout(()=>setWorld('corp'),500)},tiers:[{lvl:60,c:4e7,desc:'Aus dem Familienbetrieb wird ein Konzern, der für dich einkauft'}]};
const CORP_UPGRADES=[
{world:'corp',id:'interns',name:'Praktikantin einstellen',desc:'Hält automatisch Meetings im Konferenzraum, Ergebnis: Geschäftsideen',base:1e7,scale:1.5,max:30,icon:'🧑‍💼',res:'coins',x:()=>({furn:5+2*state.interns}),count:()=>state.interns},
{world:'corp',id:'secretary',name:'Sekretärin einstellen',desc:'Frau Honigmann verkauft automatisch Ideen an die Konkurrenz',base:2e7,scale:1.7,max:20,icon:'👩‍💼',res:'coins',x:()=>({furn:10+5*state.secretary}),count:()=>state.secretary},
{world:'corp',id:'deptF',name:'Abteilungsleiterin Wald',desc:'Sitzt in der Vorstandsrunde: +1 Wald-Kauf pro Takt, gekauft wird, was sich am schnellsten lohnt',base:4e7,scale:1.8,max:20,icon:'🌲',res:'coins',x:()=>({furn:15+5*state.deptF}),count:()=>state.deptF},
{world:'corp',id:'deptFi',name:'Abteilungsleiterin Feld',desc:'Sitzt in der Vorstandsrunde: +1 Feld-Kauf pro Takt, gekauft wird, was sich am schnellsten lohnt',base:4e7,scale:1.8,max:20,icon:'🐑',res:'coins',x:()=>({furn:15+5*state.deptFi}),count:()=>state.deptFi},
{world:'corp',id:'deptB',name:'Abteilungsleiterin Imkerei',desc:'Sitzt in der Vorstandsrunde: +1 Imkerei-Kauf pro Takt, gekauft wird, was sich am schnellsten lohnt',base:4e7,scale:1.8,max:20,icon:'🐝',res:'coins',x:()=>({furn:15+5*state.deptB}),count:()=>state.deptB},
{world:'corp',id:'meetRoom',name:'Konferenzraum',names:['Besprechungsecke','Großer Konferenzraum','Tagungszentrum','Villa am See','Wolkenkratzer-Etage','Raumstation','Mondbasis'],icon:'🪑',count:()=>state.meetRoom,tiers:[
  {lvl:5,c:2e7,desc:'Schönerer Raum: mehr Ideen pro Meeting'},
  {lvl:10,c:1e8,desc:'Schönerer Raum: mehr Ideen pro Meeting'},
  {lvl:16,c:5e8,desc:'Schönerer Raum: mehr Ideen pro Meeting'},
  {lvl:22,c:2.5e9,desc:'Mit Seeblick'},
  {lvl:28,c:1.2e10,desc:'Mit Weitblick'},
  {lvl:34,c:6e10,desc:'Schwerelos brainstormen'},
  {lvl:40,c:3e11,desc:'Aussicht inklusive'}]},
{world:'corp',id:'consult',name:'Unternehmensberatung',names:['Berater-Azubi','Junior-Beraterin','Senior-Beratung','Partner-Beratung','Weltmarktführer-Beratung'],icon:'📊',count:()=>state.consult,tiers:[
  {lvl:6,c:4e7,desc:'Ideen bringen mehr. „Wording geschärft“'},
  {lvl:12,c:2e8,desc:'Ideen bringen mehr'},
  {lvl:20,c:1e9,desc:'Ideen bringen mehr'},
  {lvl:28,c:6e9,desc:'Die Folien sind teurer als der Plan'},
  {lvl:36,c:4e10,desc:'Berät die Welt, auch ungefragt'}]}
,
// Office chain and branches
{world:'corp',id:'slideEdu',name:'Präsentations-Weiterbildung',icon:'🎓',msg:'Weiterbildung abgeschlossen! „Pitch-Deck bauen“ (Taste D) ist jetzt freigeschaltet.',count:()=>state.slideEdu,tiers:[
  {lvl:3,c:2e7,desc:'Schaltet „Pitch-Deck bauen“ frei; mehr Decks je Idee'},
  {lvl:8,c:1e8,desc:'PowerPoint-Profi: mehr Decks je Idee'},
  {lvl:14,c:5e8,desc:'Pitch-Meisterkurs'}]},
{world:'corp',id:'stratEdu',name:'BWL-Weiterbildung',icon:'🎓',msg:'Weiterbildung abgeschlossen! „Businessplan schreiben“ (Taste G) ist jetzt freigeschaltet.',count:()=>state.stratEdu,tiers:[
  {lvl:5,c:4e7,desc:'Schaltet „Businessplan schreiben“ frei'},
  {lvl:11,c:2e8,desc:'Buzzword-Seminar: mehr Pläne je Deck'},
  {lvl:18,c:1e9,desc:'MBA im Wochenendkurs'}]},
{world:'corp',id:'foundEdu',name:'Gründer-Weiterbildung',icon:'🎓',msg:'Weiterbildung abgeschlossen! „Startup gründen“ (Taste J) ist jetzt freigeschaltet.',count:()=>state.foundEdu,req:()=>state.stratEdu>0,tiers:[
  {lvl:9,c:3e8,desc:'Schaltet „Startup gründen“ frei: Businesspläne + Möbel, Pullover, Honig → Startup'},
  {lvl:15,c:1.5e9,desc:'Lean-Startup-Seminar: mehr Startups je Gründung'},
  {lvl:22,c:8e9,desc:'Disruptions-Bootcamp'}]},
{world:'corp',id:'slideStaff',name:'Pitch-Praktikantin',desc:'Baut aus Ideen Pitch-Decks. Layout ist alles',base:3e7,scale:1.6,max:20,icon:'📑',res:'coins',req:()=>state.slideEdu>0,x:()=>({furn:5+2*state.slideStaff}),count:()=>state.slideStaff},
{world:'corp',id:'stratStaff',name:'Strategieberaterin',desc:'Schreibt aus Pitch-Decks Businesspläne. Der Plan ist die Folie',base:8e7,scale:1.7,max:20,icon:'📈',res:'coins',req:()=>state.stratEdu>0,x:()=>({furn:8+3*state.stratStaff}),count:()=>state.stratStaff},
{world:'corp',id:'controller',name:'Controllerin',desc:'Pitcht Decks bei Investoren und verkauft Franchise-Lizenzen',base:6e7,scale:1.7,max:20,icon:'🧮',res:'coins',req:()=>state.slideEdu>0,x:()=>({furn:8+3*state.controller}),count:()=>state.controller},
{world:'corp',id:'founders',name:'Gründerin',desc:'Gründet aus Businessplänen Startups. Braucht Möbel, Pullover und Honig aus den Welten',base:3e8,scale:1.7,max:20,icon:'🚀',res:'coins',req:()=>state.foundEdu>0,x:()=>({furn:10+4*state.founders}),count:()=>state.founders},
{world:'corp',id:'bankers',name:'Investmentbankerin',desc:'Bringt Startups an die Börse (Exit). Klingelt die Glocke selbst',base:4e8,scale:1.7,max:20,icon:'🔔',res:'coins',req:()=>state.foundEdu>0,x:()=>({furn:10+4*state.bankers}),count:()=>state.bankers},
{world:'corp',id:'brM',name:'Möbelhaus eröffnen',desc:'Verkauft Möbel zum Markenpreis. Anleitung ohne Worte',base:3e7,scale:1.5,max:25,icon:'🏬',res:'coins',count:()=>state.brM,minLevel:6},
{world:'corp',id:'brF',name:'Modehaus eröffnen',desc:'Verkauft Pullover zum Markenpreis. Ständig neue Kollektion',base:6e7,scale:1.5,max:25,icon:'🏬',res:'coins',count:()=>state.brF,minLevel:8},
{world:'corp',id:'brC',name:'Veganes Café eröffnen',desc:'Verkauft Honiggläser zum Markenpreis. Mit WLAN',base:1.2e8,scale:1.5,max:25,icon:'☕',res:'coins',count:()=>state.brC,minLevel:10},
{world:'corp',id:'brandM',name:'Möbel-Marke',names:['Imbusschlüssel dazulegen','Katalog mit Anleitungen','Kantine mit Hackbällchen','Labyrinth-Grundriss (kein Ausgang)','Sofa-Abo','Weltweiter Katalog'],icon:'🪑',count:()=>state.brandM,tiers:[
  {lvl:9,c:1e8,desc:'Möbel-Filialen erzielen höhere Preise'},
  {lvl:14,c:4e8,desc:'Möbel-Filialen erzielen höhere Preise'},
  {lvl:20,c:1.6e9,desc:'Die Leute kommen nur wegen der Bällchen'},
  {lvl:26,c:6e9,desc:'Man kommt nie raus und kauft dabei'},
  {lvl:32,c:2.4e10,desc:'Das Sofa gehört dir nie'},
  {lvl:38,c:1e11,desc:'In allen Sprachen fehlt die Schraube'}]},
{world:'corp',id:'brandF',name:'Mode-Marke',names:['Saison-Kollektion','Influencer-Kollektion','Designer-Kooperation (den Designer gibt es nicht)','Wegwerf-Abo','Nachhaltigkeits-Kollektion (aus Plastik)','Weltweite Kollektion'],icon:'🧥',count:()=>state.brandF,tiers:[
  {lvl:9,c:2e8,desc:'Mode-Filialen erzielen höhere Preise'},
  {lvl:14,c:8e8,desc:'Rabattcode inklusive'},
  {lvl:20,c:3.2e9,desc:'Der Designer ist ein Praktikant'},
  {lvl:26,c:1.2e10,desc:'Jede Woche ein neuer Pullover, ein alter im Müll'},
  {lvl:32,c:4.8e10,desc:'Nachhaltig aus Plastik'},
  {lvl:38,c:2e11,desc:'Überall gleich unpassend'}]},
{world:'corp',id:'brandC',name:'Café-Marke',names:['Barista-Ausbildung','Hafermilch-Aufschlag','Gratis-WLAN (Passwort kostet)','Honig-Latte','Co-Working-Bereich (ohne Steckdosen)','Weltweite Kette'],icon:'☕',count:()=>state.brandC,tiers:[
  {lvl:9,c:4e8,desc:'Cafés erzielen höhere Preise. „Seit Montag dabei“'},
  {lvl:14,c:1.6e9,desc:'Hafer ist übrigens Gras'},
  {lvl:20,c:6.4e9,desc:'Das Passwort kostet extra'},
  {lvl:26,c:2.4e10,desc:'Honig aus eigener Imkerei'},
  {lvl:32,c:9.6e10,desc:'Alle arbeiten, niemand lädt'},
  {lvl:38,c:4e11,desc:'Überall derselbe Kaffee'}]},
// Expansion: global corporation and the Moon (the ending)
{world:'corp',id:'expand',name:'Expansion',names:EXP_NAMES,icon:'🌍',count:()=>state.expand,tiers:[
  {lvl:12,c:1e9,desc:'Raus aus der Region: Ideen bringen mehr. Gleicher Plan, eigene Kaffeemaschine'},
  {lvl:16,c:5e9,desc:'Im ganzen Land: Ideen bringen mehr'},
  {lvl:20,c:2.5e10,desc:'Über die Grenze: Ideen bringen mehr. „Wir sprechen alle Englisch“'},
  {lvl:25,c:1.2e11,desc:'In der ganzen Union: Ideen bringen mehr. Formulare in 24 Sprachen'},
  {lvl:30,c:6e11,desc:'Auf dem ganzen Kontinent: Ideen bringen mehr'},
  {lvl:35,c:3e12,desc:'Auf dem ganzen Planeten. Als Nächstes: der Mond'}]},
{world:'corp',id:'supply',name:'Lieferkette',names:['Regionale Lieferkette','Landesweite Lieferkette','Grenzüberschreitende Lieferkette','Unionsweite Lieferkette','Kontinentale Lieferkette','Globale Lieferkette','Interplanetare Lieferkette'],icon:'🚚',count:()=>state.supply,can:()=>state.supply<6?state.expand>state.supply:state.moon>=2,tiers:[
  {lvl:14,c:2e9,desc:'Mehr Ideen pro Meeting. „Man kennt sich“'},
  {lvl:18,c:8e9,desc:'Mehr Ideen pro Meeting'},
  {lvl:22,c:3.2e10,desc:'Mehr Ideen pro Meeting. Zoll ist Verhandlungssache'},
  {lvl:27,c:1.3e11,desc:'Mehr Ideen pro Meeting'},
  {lvl:32,c:5e11,desc:'Mehr Ideen pro Meeting'},
  {lvl:37,c:2e12,desc:'Alles kommt von überall'},
  {lvl:44,c:1e13,desc:'Der Mond liefert, aber nur mittwochs'}]},
{world:'corp',id:'moon',name:'Mond-Projekt',names:['Raketenstart','Mondlandung','Mondbasis eröffnen'],icon:'🌕',req:()=>state.expand>=6||state.moon>0,msg:'Das Mond-Projekt kommt voran! Das Pitch-Deck dazu ist größer als die Rakete.',onBuy:()=>{if(state.moon>=3){sfx.corpFound();setTimeout(()=>toast('🌕 Der Mond gehört jetzt dem Konzern. Mondhonig wird ab sofort in Mondgläsern verkauft, Mondwolle in Mondpullovern, Mondholz gibt es nicht. SPIEL GEWONNEN (vorerst).',25000),700)}},count:()=>state.moon,tiers:[
  {lvl:38,c:5e12,desc:'Der Weltkonzern braucht neue Märkte. Der Aufsichtsrat nickt, ohne gelesen zu haben'},
  {lvl:41,c:1.5e13,desc:'Ein großer Schritt für die Quartalszahlen'},
  {lvl:46,c:4e13,desc:'Der Konzern erobert seinen letzten Markt'}]},
// Protection grows with the expansion: tier t needs expansion step t (the first one none); each tier lowers the damage, see PROT
{world:'corp',id:'taxadv',name:'Steueroptimierung',names:['Steuerberater','Steuerkanzlei','Briefkastenfirma','Steueroase','Holding in Übersee','Steuerabkommen mit sich selbst'],icon:'🧾',count:()=>state.taxadv,can:()=>state.expand>=state.taxadv,unlock:'Gefahr im Konzern! Schutzabteilungen sind verfügbar.',tiers:[
  {lvl:6,c:6e7,desc:'Betriebsprüfungen kosten nur noch die Hälfte. Völlig legal, versprochen'},
  {lvl:12,c:3e8,desc:'Betriebsprüfungen kosten nur noch 35 %. Die Kanzlei hat mehr Anwälte als der Staat'},
  {lvl:16,c:1.5e9,desc:'Betriebsprüfungen kosten nur noch 25 %. Ein Briefkasten, zwölf Firmen'},
  {lvl:20,c:7e9,desc:'Betriebsprüfungen kosten nur noch 15 %. Palmen, Sonne, null Prozent'},
  {lvl:25,c:3.5e10,desc:'Betriebsprüfungen kosten nur noch 10 %. Niemand weiß, wem was gehört'},
  {lvl:30,c:1.8e11,desc:'Betriebsprüfungen kosten nur noch 5 %. Der Prüfer ist jetzt Berater'}]},
{world:'corp',id:'comms',name:'Kommunikationsabteilung',names:['Pressesprecherin','Kommunikationsabteilung','PR-Agentur','Krisenstab','Lobbybüro bei der Union','Eigener Nachrichtensender'],icon:'📱',count:()=>state.comms,can:()=>state.expand>=state.comms,tiers:[
  {lvl:6,c:8e7,desc:'Shitstorms verbrennen nur noch die Hälfte. „Wir nehmen das sehr ernst“'},
  {lvl:12,c:4e8,desc:'Shitstorms verbrennen nur noch 35 %. Jetzt mit Hashtag'},
  {lvl:16,c:2e9,desc:'Shitstorms verbrennen nur noch 25 %. Die Agentur antwortet mit Emojis'},
  {lvl:20,c:1e10,desc:'Shitstorms verbrennen nur noch 15 %. Rund um die Uhr betroffen'},
  {lvl:25,c:5e10,desc:'Shitstorms verbrennen nur noch 10 %. Die Gesetze schreiben sich fast von selbst'},
  {lvl:30,c:2.4e11,desc:'Shitstorms verbrennen nur noch 5 %. Was nicht gesendet wird, ist nicht passiert'}]}
];
const PROT=[1,0.5,0.35,0.25,0.15,0.1,0.05];

const CORP_TITLES=['Praktikantin','Sachbearbeiterin','Teamleiterin','Abteilungsleiterin','Bereichsleiterin','Direktorin','Vorständin','CEO','Aufsichtsrätin','Weltkonzern-Chefin','Mondbasis-Kommandantin'];
const CEVENTS=[
  {key:'taxadv',ok:()=>state.coins>=1e6,hit:p=>{const n=Math.max(1,Math.floor(state.coins*0.04*p));state.coins-=n;return '🧾 Betriebsprüfung! '+fmtN(n)+' Taler Nachzahlung.'}},
  {key:'comms',ok:()=>state.syn>=10,hit:p=>{const n=Math.max(1,Math.floor(state.syn*0.5*p));state.syn-=n;return '📱 Shitstorm! '+fmtN(n)+' Geschäftsideen verbrannt.'}}
];
function corpFire(e){
  const shielded=state[e.key]>0;
  const msg=e.hit(PROT[Math.min(state[e.key],6)]);
  (e.key==='taxadv'?sfx.taxAudit:sfx.shitstorm)();if(shielded)setTimeout(sfx.shield,500);
  const w=$('corpWorld');w.classList.add('hit');setTimeout(()=>w.classList.remove('hit'),600);
  flagDot('corp','red','🏢 '+msg);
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

let cLastNet=0,cLastIn=0,cLastOut=0;
function corpStep(){
  if(!state.corp)return{};
  const c0=state.coins;
  const am=attEff(),cnt=n=>Math.floor(n*am+Math.random());
  let meet=0,sold=0,bought=0,paid=0;
  if(state.autoIntern&&state.interns>0){const mc=meetCost(),n=Math.min(cnt(state.interns),Math.floor(state.coins/mc));if(n>0){state.syn+=n*meetGain();state.coins-=n*mc;paid+=n*mc;meet=n}}
  for(const [a,k,pk] of [['autoSlide','slideStaff','cSlide'],['autoStrat','stratStaff','cStrat'],['autoFound','founders','cFound']])if(state[a]&&state[k]>0){const b=procFit(pk,cnt(state[k]));if(b>0)procRun(pk,b)}
  // the secretary sells only what the pitch staff left over (selling first starved the decks)
  if(state.autoSec&&state.secretary>0){const n=Math.min(Math.floor(state.syn),secCap());if(n>0){state.syn-=n;state.coins+=n*pSyn();sold+=n}}
  if((state.autoCtrl||state.autoCtrlS)&&state.controller>0){const f=Math.min(Math.floor(state.folien),10*state.controller),t=Math.min(Math.floor(state.strat),5*state.controller);if(state.autoCtrl&&f>0){state.folien-=f;state.coins+=f*pFolie();sold+=f}if(state.autoCtrlS&&t>0){state.strat-=t;state.coins+=t*pStrat();sold+=t}}
  if(state.autoBank&&state.bankers>0){const n=Math.min(Math.floor(state.startups),2*state.bankers);if(n>0){state.startups-=n;state.coins+=n*pExit();sold+=n}}
  for(const [k,a,stock,bk,per,price] of BRANCHES){if(!state[a]||!state[k])continue;const n=Math.min(Math.floor(state[stock])-(stock==='furn'?furnNeed():0),per*state[k]);if(n>0){state[stock]-=n;state.coins+=n*price*BR_MULT[Math.min(state[bk],6)];sold++}}
  const cIn=state.coins-c0+paid;
  bought=boardRound();
  cLastIn=cIn;cLastOut=Math.max(0,cIn-(state.coins-c0));cLastNet=state.coins-c0;
  return{ok:true,meet,sold,bought};
}

const CLOCKS={cSlide:()=>!(state.slideEdu||state.slideStaff),cSellSlide:()=>!(state.folien>0||state.slideStaff>0||state.slideEdu>0),cStrat:()=>!(state.stratEdu||state.stratStaff),cSellStrat:()=>!(state.strat>0||state.stratStaff>0||state.stratEdu>0),cFound:()=>!(state.foundEdu||state.founders),cExit:()=>!(state.startups>0||state.founders>0||state.foundEdu>0)};
const cgate=id=>CLOCKS[id]&&CLOCKS[id]();
const CKEYMAP={a:'cMeet',s:'cSell',d:'cSlide',f:'cSellSlide',g:'cStrat',h:'cSellStrat',j:'cFound',k:'cExit',1:'autoIntern',2:'autoSec',3:'autoDeptF'};
const CHOLDABLE=['cMeet','cSell','cSlide','cSellSlide','cStrat','cSellStrat','cFound','cExit'];
const CTOGGLES=[['autoIntern','🧑‍💼','1','Praktikantinnen halten Meetings',()=>state.interns>0],['autoSec','👩‍💼','2','Sekretärin verkauft Ideen',()=>state.secretary>0],['autoDeptF','🌲','3','Abteilung Wald in der Vorstandsrunde: an = kauft im Wald mit, aus = der Wald bleibt unangetastet',()=>state.deptF>0],['autoDeptFi','🐑','','Abteilung Feld in der Vorstandsrunde: an = kauft im Feld mit, aus = das Feld bleibt unangetastet',()=>state.deptFi>0],['autoDeptB','🐝','','Abteilung Imkerei in der Vorstandsrunde: an = kauft in der Imkerei mit, aus = die Imkerei bleibt unangetastet',()=>state.deptB>0],['autoSlide','📑','','Pitch-Praktikantinnen bauen Decks',()=>state.slideStaff>0],['autoStrat','📘','','Strategieberaterinnen schreiben Businesspläne',()=>state.stratStaff>0],['autoCtrl','🧮','','Controllerinnen pitchen Decks bei Investoren',()=>state.controller>0&&!cgate('cSellSlide')],['autoCtrlS','🧮','','Controllerinnen verkaufen Franchise-Lizenzen',()=>state.controller>0&&!cgate('cSellStrat')],['autoFound','🚀','','Gründerinnen gründen Startups',()=>state.founders>0],['autoBank','🔔','','Investmentbankerinnen bringen Startups an die Börse',()=>state.bankers>0&&!cgate('cExit')],['autoBrM','🏬','','Möbelhäuser verkaufen',()=>state.brM>0],['autoBrF','🏬','','Modehäuser verkaufen',()=>state.brF>0],['autoBrC','☕','','Cafés verkaufen',()=>state.brC>0]];
const CORP_HTML=`
<div class="production">
    <div id="cSynCard"><span>🪑 Konferenzraum</span><strong id="cSyn">0</strong><small id="cSynInfo"></small></div>
    <div><span>💰 Bilanz</span><strong id="cNet">0</strong><small id="cNetInfo">Einnahmen − Ausgaben</small></div>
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
  <div class="section-heading"><div><h2>Deine Konzernzentrale</h2><p>Aus dem Wissen der Welten werden Startups. Idee → Pitch-Deck → Businessplan → Startup → Exit.</p></div></div>
  <div class="actions" id="cactions">
    <button class="primary" id="cMeet" title="Meeting im Konferenzraum einberufen (Taste A): kostet Taler, bringt Geschäftsideen"><span>🗓️</span><strong><i class="lbl">Meeting einberufen </i>(A)</strong><small id="cMeetInfo"></small></button>
    <button id="cSell" title="Geschäftsideen an die Konkurrenz verkaufen (Taste S)"><span>🪙</span><strong><i class="lbl">Ideen verkaufen </i>(S)</strong><small id="cSellInfo"></small></button>
    <button id="cSlide"><span>📑</span><strong><i class="lbl">Pitch-Deck bauen </i>(D)</strong><small id="cSlideInfo"></small></button>
    <button id="cSellSlide"><span>💼</span><strong><i class="lbl">Investoren pitchen </i>(F)</strong><small id="cSellSlideInfo"></small></button>
    <button id="cStrat"><span>📘</span><strong><i class="lbl">Businessplan schreiben </i>(G)</strong><small id="cStratInfo"></small></button>
    <button id="cSellStrat"><span>🏪</span><strong><i class="lbl">Franchise verkaufen </i>(H)</strong><small id="cSellStratInfo"></small></button>
    <button id="cFound"><span>🚀</span><strong><i class="lbl">Startup gründen </i>(J)</strong><small id="cFoundInfo"></small></button>
    <button id="cExit"><span>🔔</span><strong><i class="lbl">Exit </i>(K)</strong><small id="cExitInfo"></small></button>
  </div>
  <div class="autorow" id="cAutoRow">
    <span id="cAuBrM">🏬 Möbelhäuser</span><span id="cAuBrF">🏬 Modehäuser</span><span id="cAuBrC">☕ Cafés</span>
  </div>
</section>
<section class="controls board" id="cBoard" hidden>
  <div class="section-heading"><div><h2>👔 Geschäftsführung</h2><p>Die Abteilungsleiterinnen beraten sich jeden Takt in der Vorstandsrunde. Sie teilen ein Budget und kaufen in ihren Welten, was sich am schnellsten bezahlt macht: zuerst, was einen Engpass löst. Schutz und Kleinkram nur, wenn er billig ist. Ist in einer Welt alles gekauft, nutzt die Abteilung Synergien: jede Stufe hebt den Profit pro Takt dieser Welt um 40 %.</p></div></div>
  <div class="autorow depts">
    <span id="cAuDF"><b>🌲 Abteilung Wald</b><em id="cDFn"></em></span><span id="cAuDFi"><b>🐑 Abteilung Feld</b><em id="cDFin"></em></span><span id="cAuDB"><b>🐝 Abteilung Imkerei</b><em id="cDBn"></em></span>
  </div>
  <div class="boardlog" id="cBoardLog"></div>
</section>
<section class="upgrades">
  <div class="section-heading"><div><h2>Ausbau & Upgrades</h2><p>Mehr Abteilungen, weniger Arbeit.</p></div></div>
  <div class="upgrade-list" id="cupgrades"></div>
</section>`;

function corpInit(){
  $('pageCorp').innerHTML=CORP_HTML;
  const on=(id,fn)=>$(id).addEventListener('click',fn);
  const cool=(id,ms)=>{$(id).disabled=true;setTimeout(()=>{$(id).disabled=false},ms)};
  const sell=(id,stock,n,price,none,done)=>{if(cgate(id))return;n=Math.min(Math.floor(state[stock]),n);if(n<1){sfx.error();toast(none);return}state[stock]-=n;state.coins+=n*price;sfx.stamp();toast(done(n)+': +'+fmtN(n*price)+' Taler');cool(id,id==='cSell'?2000:1000);render();save()};
  on('cMeet',()=>{const mc=meetCost();if(state.coins<mc){sfx.error();toast('Zu wenig Taler: ein Meeting kostet '+fmtN(mc)+' Taler.');return}state.coins-=mc;state.syn+=meetGain();sfx.meeting();const L=['Meeting ohne Ergebnis.','Man müsste mal darüber reden.','Das nehmen wir mit in den Folgetermin.','Alle sind sich einig, dass man sich einig ist.','Es gab Kaffee.','Uber, aber für Holz.'];if(Math.random()<0.15)toast('🗓️ '+L[Math.floor(Math.random()*L.length)]+' Ideen +'+fmtN(meetGain()),2500);cool('cMeet',2000);render();save()});
  on('cSell',()=>sell('cSell','syn',synSellN(),pSyn(),'Keine Geschäftsideen zum Verkaufen.',n=>fmtN(n)+' Ideen an die Konkurrenz verkauft'));
  on('cSlide',()=>{if(cgate('cSlide'))return;if(!procClick('cSlide'))return;sfx.corpSlide();cool('cSlide',1000);render();save()});
  on('cSellSlide',()=>sell('cSellSlide','folien',folSellN(),pFolie(),'Keine Pitch-Decks zum Pitchen.',n=>fmtN(n)+' Pitch-Decks bei Investoren gepitcht'));
  on('cStrat',()=>{if(cgate('cStrat'))return;if(!procClick('cStrat'))return;sfx.corpStrategy();cool('cStrat',1000);render();save()});
  on('cSellStrat',()=>sell('cSellStrat','strat',stratSellN(),pStrat(),'Keine Businesspläne für Franchise-Lizenzen.',n=>fmtN(n)+' Franchise-Lizenzen verkauft'));
  on('cFound',()=>{if(cgate('cFound'))return;if(!procClick('cFound'))return;sfx.corpStrategy();toast('🚀 Startup gegründet! Büro mit Möbeln, Team in Hoodies, Honig in der Kaffeeküche.',2500);cool('cFound',1000);render();save()});
  on('cExit',()=>sell('cExit','startups',exitSellN(),pExit(),'Kein Startup für einen Exit.',n=>'🔔 Exit! '+fmtN(n)+' Startup'+(n>1?'s':'')+' an die Börse gebracht'));
  on('tabCorp',()=>setWorld('corp'));
}

function renderCorp(){
  const has=!!state.corp;
  $('tabCorp').parentElement.hidden=!has;
  if(!has&&world==='corp')setWorld('forest');
  $('csynBox').hidden=!has;$('cfolBox').hidden=!(has&&(state.folien>0||state.slideEdu>0||state.slideStaff>0));$('cstratBox').hidden=!(has&&(state.strat>0||state.stratEdu>0||state.stratStaff>0));$('cstartBox').hidden=!(has&&(state.startups>0||state.foundEdu>0||state.founders>0));
  if(!has)return;
  $('csyn').textContent=fmtN(state.syn);$('cfol').textContent=fmtN(state.folien);$('cstrat').textContent=fmtN(state.strat);$('cstart').textContent=fmtN(state.startups);
  $('ctitle').textContent='DEIN KONZERN · '+CORP_TITLES[Math.min(10,Math.floor((corpLevel()-1)/4))].toUpperCase();
  $('clevel').textContent='LEVEL '+corpLevel();$('cday').textContent='TAG '+state.day;
  $('cSyn').textContent=state.interns>0?'×'+state.interns:'–';
  $('cSynInfo').textContent=(state.interns>0&&state.autoIntern?'+'+fmtN(Math.floor(state.interns*attEff())*meetGain())+' Ideen/Takt':'Meetings von Hand')+' · '+fmtN(meetCost())+' Taler/Meeting';
  $('cSynCard').title='Konferenzraum: hier finden die Meetings statt. Zahl = Praktikantinnen, die automatisch Meetings halten. Ein Meeting kostet '+fmtN(meetCost())+' Taler und bringt '+fmtN(meetGain())+' Geschäftsideen.';
  {let n=2;for(const id in CLOCKS){const hide=CLOCKS[id]();$(id).style.display=hide?'none':'';if(!hide)n++}$('cactions').dataset.n=n}
  if(!cgate('cSlide'))$('cSlideInfo').textContent=procPair('cSlide')[0]+' → '+procPair('cSlide')[1];
  if(!cgate('cSellSlide'))$('cSellSlideInfo').textContent=fmtN(folSellN())+' à '+fmtN(pFolie());
  if(!cgate('cStrat'))$('cStratInfo').textContent=procPair('cStrat')[0]+' → '+procPair('cStrat')[1];
  if(!cgate('cSellStrat'))$('cSellStratInfo').textContent=fmtN(stratSellN())+' à '+fmtN(pStrat());
  if(!cgate('cFound')){const [a,b]=procPair('cFound'),x=PROC.cFound.extra,k=procBatches('cFound');$('cFoundInfo').textContent=a+' 📘 + Waren → '+b;$('cFound').title='Startup gründen (Taste J): '+a+' Businesspläne + '+fmtN(k*x.furn)+' Möbel (Büro) + '+fmtN(k*x.sweater)+' Pullover (Team-Hoodies) + '+fmtN(k*x.jars)+' Gläser Honig (Kaffeeküche) → '+b+' Startups'}
  if(!cgate('cExit'))$('cExitInfo').textContent=fmtN(exitSellN())+' à '+fmtN(pExit());
  $('cMeetInfo').textContent='+'+fmtN(meetGain())+' Ideen · '+fmtN(meetCost())+' Taler';
  $('cSellInfo').textContent=fmtN(synSellN())+' à '+fmtN(pSyn());
  chkSync(CTOGGLES,{autoIntern:'cMeet',autoSec:'cSell',autoDeptF:'cAuDF',autoDeptFi:'cAuDFi',autoDeptB:'cAuDB',autoSlide:'cSlide',autoStrat:'cStrat',autoCtrl:'cSellSlide',autoCtrlS:'cSellStrat',autoFound:'cFound',autoBank:'cExit',autoBrM:'cAuBrM',autoBrF:'cAuBrF',autoBrC:'cAuBrC'});
  for(const id of ['cAuDF','cAuDFi','cAuDB','cAuBrM','cAuBrF','cAuBrC'])$(id).style.display=$(id).querySelector('.chk')?'':'none';
  $('cAutoRow').style.display=state.brM||state.brF||state.brC?'':'none';
  // Geschäftsführung: one row per department head, the shared budget and the last decisions of the Vorstandsrunde
  {const any=DEPTS.some(d=>state[d[0]]>0);$('cBoard').hidden=!any;
   if(any){for(const [k,w,a] of DEPTS){const el=$({deptF:'cDFn',deptFi:'cDFin',deptB:'cDBn'}[k]);const sk=DEPTS.find(d=>d[0]===k)[5],done=worldDone(w);el.textContent=' ×'+state[k]+' · '+(state[a]?state[k]+' Kauf'+(state[k]>1?'e':'')+'/Takt':'pausiert')+(done?' · alles gekauft':'')+(done||state[sk]?' · Synergien Stufe '+state[sk]+': Profit ×'+fmtD(sgMult(w))+(done?', nächste '+fmtN(sgCost(sk))+' Taler':''):'')}
    const n=DEPTS.reduce((s,d)=>s+(state[d[2]]?state[d[0]]:0),0),res=state.autoIntern?state.interns*meetCost():0;
    const log=cBoard.length?cBoard.map(b=>b.icon+' '+b.name+' <small>('+(b.sg?'Profit ×'+fmtD(b.sg):b.pay>0?'lohnt sich nach '+fmtN(Math.ceil(b.pay))+' Takten':'günstig mitgenommen')+')</small>').join(' · '):'noch nichts';
    setHtml($('cBoardLog'),'<b>Budget:</b> '+n+' Käufe/Takt'+(res?' · Reserve für Meetings '+fmtN(res)+' Taler':'')+'<br><b>Zuletzt gekauft:</b> '+log)}}
  {const d1=x=>x<1e4?x.toLocaleString('de-DE',{maximumFractionDigits:1}):fmtN(x),net=cLastNet,nb=$('cNet');nb.textContent=(net>=0?'+':'−')+d1(Math.abs(net))+'/Takt';nb.classList.toggle('pos',net>0);nb.classList.toggle('neg',net<0);$('cNetInfo').textContent='+'+d1(cLastIn)+' Einnahmen − '+d1(cLastOut)+' Ausgaben'}
  {const st=corpStage(corpLevel()),b=$('csite');if(b.dataset.st!==String(st)){b.dataset.st=st;b.innerHTML=corpSvg(st);b.title=CORP_NAMES[st]}}
  const sig=Math.min(state.interns,6)+','+Math.min(state.secretary,2);
  const cc=$('ccrew');
  if(cc.dataset.sig!==sig){cc.dataset.sig=sig;let c='<div class="cgroup"><div><span>🧔</span></div><span class="plabel">Woodie Ellen</span></div>';if(state.interns>0){c+='<div class="cgroup"><div>';for(let i=0;i<Math.min(3,state.interns);i++)c+='<span style="animation-delay:'+(i*0.3)+'s">🧑‍💼</span>';c+='</div><span class="plabel">Praktikantinnen ×'+state.interns+'</span></div>'}if(state.secretary>0)c+='<div class="cgroup"><div><span>👩‍💼</span></div><span class="plabel">Frau Honigmann</span></div>';cc.innerHTML=c}
}
