import test from "node:test";
import assert from "node:assert/strict";
import { createRosterEngine } from "../js/core/roster-engine.js";
import { calculateOverall } from "../js/core/player-attributes.js";
import { vascoRoster } from "../js/data/rosters/vasco.js";
import { flamengoRoster } from "../js/data/rosters/flamengo.js";
import { botafogoRoster } from "../js/data/rosters/botafogo.js";
import { fluminenseRoster } from "../js/data/rosters/fluminense.js";
import { americanoRoster } from "../js/data/rosters/americano.js";
import { banguRoster } from "../js/data/rosters/bangu.js";
import { voltaRedondaRoster } from "../js/data/rosters/volta-redonda.js";
import { novaIguacuRoster } from "../js/data/rosters/nova-iguacu.js";
import { madureiraRoster } from "../js/data/rosters/madureira.js";
import { boavistaRoster } from "../js/data/rosters/boavista.js";
import { portuguesaRjRoster } from "../js/data/rosters/portuguesa-rj.js";
import { sampaioCorreaRjRoster } from "../js/data/rosters/sampaio-correa-rj.js";
import { clubsModule } from "../js/modules/clubs/module.js";
const bid={status:"confirmed",checkedAt:"2026-12-17",publicationDate:"2026-12-16",clubName:"Vasco da Gama SAF",sourceUrl:"https://bid.cbf.com.br/"};
const player={id:"p1",name:"Jogador Teste",age:24,position:"ATA",overall:null,status:"legacy",contractStatus:"confirmed",registrationStatus:"verified",shirtNumber:9,bid};
const roster={clubId:"vasco",asOf:"2026-12-17",sources:["Fonte oficial"],players:[player]};
test("candidate pool can be selected without treating candidates as signed or BID-cleared",()=>{
 const e=createRosterEngine([vascoRoster]);assert.equal(e.getValidationErrors().length,0);
 assert.equal(e.getRoster("vasco").players.length,51);assert.equal(e.getEligiblePlayers("vasco").length,42);
 assert.equal(e.getCandidates("vasco").length,37);assert.equal(e.getSquadSummary("vasco").candidateCount,37);assert.equal(e.getSquadSummary("vasco").selectableCount,42);
 assert.equal(e.getSquadSummary("vasco").playerCount,7);assert.equal(e.getSquadSummary("vasco").departedCount,5);assert.equal(e.getSquadSummary("vasco").loanedOutCount,1);assert.equal(e.getSquadSummary("vasco").youthCount,1);
 assert.equal(e.getPlayer("vasco","vasco-euder").contractStatus,"confirmed");
 assert.equal(e.getPlayer("vasco","vasco-phillipe-gabriel").contractStatus,"confirmed");
 assert.equal(e.getPlayer("vasco","vasco-carlos-vinicius").registrationStatus,"unverified");
 assert.equal(e.getPlayer("vasco","vasco-henry-mosquera").contractStatus,"candidate");
});
test("BID verification is informational and does not block selection",()=>{
 const unverified={...player,registrationStatus:"unverified",bid:null};
 const e=createRosterEngine([{...roster,players:[unverified]}]);
 assert.equal(e.getEligiblePlayers("vasco").length,1);
 assert.equal(e.getSelectablePlayers("vasco").length,1);
 assert.equal(e.getBidVerifiedPlayers("vasco").length,0);
 assert.equal(e.getSquadSummary("vasco").selectableCount,1);
 assert.equal(e.getSquadSummary("vasco").bidVerifiedCount,0);
});
test("confirmed player can be selected before BID verification",()=>{
 const p={...player,registrationStatus:"unverified",bid:null};const e=createRosterEngine([{...roster,players:[p]}]);
 assert.equal(e.getPendingRegistration("vasco").length,1);assert.equal(e.getEligiblePlayers("vasco").length,1);
});
test("rejects false BID verification without official BID evidence",()=>{
 const e=createRosterEngine([{...roster,players:[{...player,bid:null}]}]);assert.equal(e.getValidationErrors()[0].reason,"missing-bid-proof");
});
test("loaned and departed players are unavailable; integrated youth can be selected",()=>{
 const players=["loaned-out","departed","youth"].map((contractStatus,i)=>({...player,id:String(i),contractStatus,registrationStatus:"unknown",bid:null}));
 const e=createRosterEngine([{...roster,players}]);assert.equal(e.getEligiblePlayers("vasco").length,1);
 const s=e.getSquadSummary("vasco");assert.equal(s.loanedOutCount,1);assert.equal(s.departedCount,1);assert.equal(s.youthCount,1);
});
test("rejects non-official BID URL and malformed dates",()=>{
 const bad={...player,bid:{...bid,sourceUrl:"https://example.com",checkedAt:"2026-02-31"}};
 const e=createRosterEngine([{...roster,players:[bad]}]);assert.equal(e.getValidationErrors()[0].reason,"invalid-bid-evidence");
});
test("returns defensive copies",()=>{
 const e=createRosterEngine([roster]);const copy=e.getRoster("vasco");copy.players[0].bid.status="changed";
 assert.equal(e.getPlayer("vasco","p1").bid.status,"confirmed");
});

test("Vasco arrivals pending do not enter selection, while integrated youth remain selectable",()=>{
 const e=createRosterEngine([vascoRoster]);
 for (const id of ["vasco-carlos-vinicius","vasco-lucas-rodrigues","vasco-henry-mosquera"]) {
  assert.equal(e.getPlayer("vasco",id).selectionStatus,"pending-arrival");
  assert.equal(e.getSelectablePlayers("vasco").some(p=>p.id===id),false);
 }
 for (const id of ["vasco-andrey","vasco-diego-minete"]) {
  assert.equal(e.getPlayer("vasco",id).contractStatus,"candidate");
  assert.equal(e.getSelectablePlayers("vasco").some(p=>p.id===id),true);
 }
 assert.equal(e.getPlayer("vasco","vasco-breno-sales").contractStatus,"youth");
 assert.equal(e.getSelectablePlayers("vasco").some(p=>p.id==="vasco-breno-sales"),true);
});

test("clubs screen renders the available Vasco roster with age and position",()=>{
 const root={innerHTML:""};
 clubsModule.init().render(root);
 assert.match(root.innerHTML,/Ver elenco disponível para escalação \(42\)/);
 assert.match(root.innerHTML,/Léo Jardim/);
 assert.match(root.innerHTML,/Goleiro/);
 assert.match(root.innerHTML,/Permanência confirmada/);
 assert.match(root.innerHTML,/Ver avaliações iniciais/);
 assert.match(root.innerHTML,/Mercado de jogadores • cadastro global/);
 assert.match(root.innerHTML,/Ver área Sem Clube \(\d+\)/);
 assert.match(root.innerHTML,/Ver empréstimos ativos \(\d+\)/);
 assert.match(root.innerHTML,/Gusttavo/);
 assert.match(root.innerHTML,/Walace Falcão/);
});

test("Andrés Gómez and Marino Hinestroza are separate players",()=>{
 const e=createRosterEngine([vascoRoster]);
 const andres=e.getPlayer("vasco","vasco-andres-gomez");
 const marino=e.getPlayer("vasco","vasco-marino");
 assert.equal(andres.name,"Andrés Gómez");
 assert.equal(andres.fullName,"Carlos Andres Gomez Hinestroza");
 assert.equal(marino.name,"Marino Hinestroza");
 assert.equal(marino.fullName,"Marino Hinestroza Angulo");
 assert.notEqual(andres.id,marino.id);
});
test("Vasco goalkeeper pilot ratings use the positional attribute model",()=>{
 const e=createRosterEngine([vascoRoster]);
 for(const id of ["vasco-leo-jardim","vasco-pablo-de-paula","vasco-phillipe-gabriel"]){
  const p=e.getPlayer("vasco",id);
  assert.equal(p.position,"GOL");
  assert.equal(p.overall,p.attributes && Math.round(Object.values(p.attributes).reduce((a,b)=>a+b,0)/6));
  assert.ok(p.ratingAssessment?.model==="Manager2027-1.0");
  assert.ok(p.potential>=p.overall);
 }
 assert.equal(e.getValidationErrors().length,0);
});


test("Vasco midfield pilot ratings follow positional weights and evidence confidence",()=>{
 const e=createRosterEngine([vascoRoster]);
 const expected={
  "vasco-thiago-mendes":78,
  "vasco-sosa":74,
  "vasco-barros":69,
  "vasco-lescano":77,
  "vasco-ramon-rique":64
 };
 for(const [id,overall] of Object.entries(expected)){
  const p=e.getPlayer("vasco",id);
  assert.equal(p.overall,overall);
  assert.equal(p.overall,Math.round((p.position==="VOL"
   ? p.attributes.pace*.10+p.attributes.shooting*.06+p.attributes.passing*.20+p.attributes.dribbling*.12+p.attributes.defending*.30+p.attributes.physical*.22
   : p.position==="MEI"
    ? p.attributes.pace*.12+p.attributes.shooting*.18+p.attributes.passing*.24+p.attributes.dribbling*.28+p.attributes.defending*.05+p.attributes.physical*.13
    : p.attributes.pace*.11+p.attributes.shooting*.12+p.attributes.passing*.24+p.attributes.dribbling*.20+p.attributes.defending*.18+p.attributes.physical*.15)));
  assert.equal(p.ratingAssessment.model,"Manager2027-1.0");
  assert.ok(p.potential>=p.overall);
 }
 assert.equal(e.getValidationErrors().length,0);
});


test("Vasco attacking pilot ratings match the positional attribute model",()=>{
 const e=createRosterEngine([vascoRoster]);
 const expected={
  "vasco-andres-gomez":78,
  "vasco-david":73,
  "vasco-facundo":76,
  "vasco-bruno-duarte":73,
  "vasco-brenner":69,
  "vasco-nuno":71,
  "vasco-marino":75,
  "vasco-adson":72,
  "vasco-spinelli":70,
  "vasco-loide":69
 };
 for(const [id,overall] of Object.entries(expected)){
  const p=e.getPlayer("vasco",id);
  assert.equal(p.overall,overall,id);
  assert.equal(p.overall,calculateOverall(p.position,p.attributes),id);
  assert.equal(p.ratingAssessment.model,"Manager2027-1.0",id);
  assert.ok(p.potential>=p.overall,id);
 }
 assert.equal(e.getValidationErrors().length,0);
});


test("Vasco youth and reserve identities use verified ages and positions",()=>{
 const e=createRosterEngine([vascoRoster]);
 const expected={
  "vasco-samuel":{age:20,position:"MEI"},
  "vasco-juninho":{age:19,position:"MEI"},
  "vasco-paulo":{age:22,position:"LE"},
  "vasco-marcos":{age:20,position:"GOL"}
 };
 for(const [id,values] of Object.entries(expected)){
  const p=e.getPlayer("vasco",id);
  assert.equal(p.age,values.age,id);
  assert.equal(p.position,values.position,id);
 }
 assert.equal(e.getValidationErrors().length,0);
});

test("Vasco young attackers receive cautious youth-based ratings",()=>{
 const e=createRosterEngine([vascoRoster]);
 const expected={
  "vasco-andrey":70,
  "vasco-diego-minete":66,
  "vasco-bruno":69
 };
 for(const [id,overall] of Object.entries(expected)){
  const p=e.getPlayer("vasco",id);
  assert.equal(p.overall,overall,id);
  assert.equal(p.overall,calculateOverall(p.position,p.attributes),id);
  assert.equal(p.ratingAssessment.model,"Manager2027-1.0",id);
  assert.ok(p.ratingAssessment.confidence==="low"||p.ratingAssessment.confidence==="medium",id);
  assert.ok(p.potential>=p.overall,id);
 }
 assert.equal(e.getValidationErrors().length,0);
});

test("Flamengo preliminary 2027 squad separates candidates, youth and departure",()=>{
 const e=createRosterEngine([flamengoRoster]);
 assert.equal(e.getValidationErrors().length,0);
 assert.equal(e.getRoster("flamengo").players.length,36);
 assert.equal(e.getSelectablePlayers("flamengo").length,34);
 assert.equal(e.getSquadSummary("flamengo").candidateCount,32);
 assert.equal(e.getSquadSummary("flamengo").youthCount,2);
 assert.equal(e.getSquadSummary("flamengo").loanedOutCount,1);
 assert.equal(e.getSquadSummary("flamengo").departedCount,1);
 assert.equal(new Set(flamengoRoster.players.map(p=>p.id)).size,36);
 assert.equal(e.getPlayer("flamengo","flamengo-dyogo").selectionStatus,"unavailable");
 assert.equal(e.getPlayer("flamengo","flamengo-allan").position,"VOL");
 assert.equal(e.getPlayer("flamengo","flamengo-joao-victor").shirtNumber,61);
 assert.equal(e.getPlayer("flamengo","flamengo-paqueta").shirtNumber,11);
 assert.equal(e.getPlayer("flamengo","flamengo-anthony-valencia").position,"PD");
 assert.equal(e.getPlayer("flamengo","flamengo-matias-vina").position,"LE");
 assert.equal(e.getPlayer("flamengo","flamengo-matias-vina").age,29);
 assert.equal(e.getPlayer("flamengo","flamengo-josmar").age,18);
 assert.equal(e.getPlayer("flamengo","flamengo-pedro-henrique").contractStatus,"youth");
 assert.equal(e.getPlayer("flamengo","flamengo-leo-nannetti").contractStatus,"candidate");
 assert.equal(e.getPlayer("flamengo","flamengo-josmar").contractStatus,"youth");
 assert.equal(e.getPlayer("flamengo","flamengo-leo-nannetti").age,19);
 assert.equal(e.getPlayer("flamengo","flamengo-leo-nannetti").contractStatus,"candidate");
 assert.equal(e.getPlayer("flamengo","flamengo-daniel-sales").age,20);
 assert.equal(e.getPlayer("flamengo","flamengo-caio-joshua").age,19);
 assert.equal(e.getPlayer("flamengo","flamengo-johnny-goes").age,19);
 assert.equal(e.getPlayer("flamengo","flamengo-gusttavo").selectionStatus,"unavailable");
 assert.equal(e.getPlayer("flamengo","flamengo-gusttavo").contractStatus,"loaned-out");
 const rated={"flamengo-rossi":80,"flamengo-leo-ortiz":83,"flamengo-pulgar":81,"flamengo-arrascaeta":83,"flamengo-pedro":80};
 assert.equal(e.getSquadSummary("flamengo").ratedPlayerCount,34);
 for(const [id,overall] of Object.entries(rated)){
  const p=e.getPlayer("flamengo",id);
  assert.equal(p.overall,overall,id);
  assert.equal(p.overall,calculateOverall(p.position,p.attributes),id);
  assert.equal(p.ratingAssessment.model,"Manager2027-1.0",id);
  assert.ok(p.potential>=p.overall,id);
 }
 assert.ok(flamengoRoster.players.filter(p=>p.selectionStatus!=="unavailable" && p.contractStatus!=="departed" && p.contractStatus!=="loaned-out").every(p=>p.overall!==null && p.attributes && p.ratingAssessment?.model==="Manager2027-1.0"));
 const expectedAges={"flamengo-rossi":31,"flamengo-andrew":25,"flamengo-dyogo":22,"flamengo-leo-ortiz":30,"flamengo-leo-pereira":30,"flamengo-danilo":35,"flamengo-vitao":26,"flamengo-joao-victor":19,"flamengo-varela":33,"flamengo-ayrton-lucas":29,"flamengo-emerson-royal":27,"flamengo-alex-sandro":35,"flamengo-pulgar":32,"flamengo-saul":32,"flamengo-arrascaeta":32,"flamengo-carrascal":28,"flamengo-de-la-cruz":29,"flamengo-paqueta":29,"flamengo-jorginho":34,"flamengo-evertton":23,"flamengo-luiz-araujo":30,"flamengo-pedro":29,"flamengo-anthony-valencia":23,"flamengo-samuel-lino":26,"flamengo-gonzalo-plata":26,"flamengo-bruno-henrique":35,"flamengo-joaquin-freitas":20};
 for(const [id,age] of Object.entries(expectedAges)) assert.equal(e.getPlayer("flamengo",id).age,age,id);
 assert.equal(e.getRoster("flamengo").ageAsOf,"2026-12-17");
});
test("clubs screen shows the updated preliminary Flamengo squad",()=>{
 const root={innerHTML:""};
 clubsModule.init().render(root);
 assert.match(root.innerHTML,/Flamengo • base preliminar/);
 assert.match(root.innerHTML,/Ver elenco e situação individual \(35 jogadores\)/);
 assert.ok(root.innerHTML.includes("Ver avaliações iniciais do Flamengo (34 jogadores)"));
 assert.match(root.innerHTML,/Geral 83/);
 assert.match(root.innerHTML,/Agustín Rossi/);
 assert.match(root.innerHTML,/Lucas Paquetá/);
 assert.match(root.innerHTML,/Allan/);
 assert.match(root.innerHTML,/Josmar/);
 assert.match(root.innerHTML,/Daniel Sales/);
 assert.match(root.innerHTML,/Gusttavo/);
});


test("all selectable Flamengo players have valid Manager2027 positional ratings",()=>{
 const e=createRosterEngine([flamengoRoster]);
 const selectable=e.getSelectablePlayers("flamengo");
 assert.equal(selectable.length,34);
 assert.equal(e.getSquadSummary("flamengo").ratedPlayerCount,34);
 for(const p of selectable){
  assert.ok(p.attributes,p.id);
  assert.equal(p.overall,calculateOverall(p.position,p.attributes),p.id);
  assert.ok(p.potential>=p.overall,p.id);
  assert.equal(p.ratingAssessment?.model,"Manager2027-1.0",p.id);
  assert.ok(["low","medium","high"].includes(p.ratingAssessment.confidence),p.id);
 }
 assert.equal(e.getValidationErrors().length,0);
});


test("Botafogo preliminary 2027 squad validates candidates, youth and departures",()=>{
 const e=createRosterEngine([botafogoRoster]);
 assert.equal(e.getValidationErrors().length,0);
 assert.equal(e.getRoster("botafogo-rj").players.length,62);
 assert.equal(e.getSelectablePlayers("botafogo-rj").length,55);
 assert.equal(e.getSquadSummary("botafogo-rj").candidateCount,37);
 assert.equal(e.getSquadSummary("botafogo-rj").youthCount,18);
 assert.equal(e.getSquadSummary("botafogo-rj").departedCount,1);
 assert.equal(e.getSquadSummary("botafogo-rj").ratedPlayerCount,52);
 assert.equal(e.getPlayer("botafogo-rj","botafogo-danilo-santos").shirtNumber,35);
 assert.equal(e.getPlayer("botafogo-rj","botafogo-alvaro-montoro").shirtNumber,8);
 assert.equal(e.getPlayer("botafogo-rj","botafogo-felipe-januario").shirtNumber,49);
 assert.equal(e.getPlayer("botafogo-rj","botafogo-kauan-toledo").shirtNumber,10);
 assert.equal(e.getPlayer("botafogo-rj","botafogo-cristian-medina").selectionStatus,"available");
 assert.equal(e.getPlayer("botafogo-rj","botafogo-kauan-lindes").selectionStatus,"available");
 for(const id of ["botafogo-adriano-foguete","botafogo-chris-ramos","botafogo-kaiky","botafogo-kayke-queiroz","botafogo-leo-linck","botafogo-nathan-fernandes"]) assert.equal(e.getPlayer("botafogo-rj",id).selectionStatus,"unavailable");
 for(const p of e.getSelectablePlayers("botafogo-rj").filter(x=>x.overall!==null)){
  assert.equal(p.overall,calculateOverall(p.position,p.attributes),p.id);
  assert.ok(p.potential>=p.overall,p.id);
  assert.equal(p.ratingAssessment.model,"Manager2027-1.0",p.id);
 }
});

test("clubs screen displays Botafogo preliminary roster and rating list",()=>{
 const root={innerHTML:""};clubsModule.init().render(root);
 assert.match(root.innerHTML,/Botafogo • base preliminar/);
 assert.match(root.innerHTML,/Ver avaliações iniciais do Botafogo \(52 jogadores\)/);
 assert.match(root.innerHTML,/Ver elenco e situação individual \(61 jogadores\)/);
 assert.match(root.innerHTML,/Danilo dos Santos/);
 assert.match(root.innerHTML,/Álvaro Montoro/);
});


test("Fluminense preliminary roster validates and separates confirmed departures and loans",()=>{
 const e=createRosterEngine([fluminenseRoster]);
 assert.equal(e.getValidationErrors().length,0);
 assert.equal(e.getRoster("fluminense").players.length,60);
 assert.equal(e.getSelectablePlayers("fluminense").length,48);
 assert.equal(e.getSquadSummary("fluminense").ratedPlayerCount,48);
 for(const id of ["fluminense-ganso","fluminense-alisson","fluminense-facundo-bernal"]) assert.equal(e.getPlayer("fluminense",id).selectionStatus,"unavailable");
 for(const id of ["fluminense-gabriel-fuentes","fluminense-santi-moreno"]){
  assert.equal(e.getPlayer("fluminense",id).contractStatus,"loaned-out");
  assert.equal(e.getPlayer("fluminense",id).selectionStatus,"unavailable");
 }
 for(const id of ["fluminense-lavega","fluminense-lima","fluminense-loiola"]) assert.equal(e.getPlayer("fluminense",id).selectionStatus,"available");
 for(const id of ["fluminense-ruben-lezcano","fluminense-terans","fluminense-kayky-almeida","fluminense-gustavo-dohmann"]) assert.equal(e.getPlayer("fluminense",id).selectionStatus,"pending-arrival");
 assert.equal(e.getPlayer("fluminense","fluminense-joao-neto").selectionStatus,"unavailable");
 assert.equal(e.getPlayer("fluminense","fluminense-cano").contractStatus,"confirmed");
 assert.equal(e.getPlayer("fluminense","fluminense-wesley-nata").contractStatus,"confirmed");
 assert.equal(e.getPlayer("fluminense","fluminense-matheus-reis").contractStatus,"candidate");
 assert.equal(e.getPlayer("fluminense","fluminense-joao-lourenco").contractStatus,"candidate");
 assert.equal(e.getPlayer("fluminense","fluminense-thiago-silva").contractStatus,"confirmed");
 assert.equal(e.getPlayer("fluminense","fluminense-jemmes").shirtNumber,44);
 assert.equal(e.getPlayer("fluminense","fluminense-julio-fidelis").shirtNumber,46);
 assert.equal(e.getPlayer("fluminense","fluminense-kaio").shirtNumber,12);
 assert.equal(e.getPlayer("fluminense","fluminense-lavega").age,21);
 assert.equal(e.getPlayer("fluminense","fluminense-lima").age,30);
 assert.equal(e.getPlayer("fluminense","fluminense-loiola").age,21);
});

test("Fluminense academy categories separate Sub-20 players from integrated professionals",()=>{
 const e=createRosterEngine([fluminenseRoster]);
 assert.equal(e.getPlayersBySquadCategory("fluminense","sub20").length,12);
 assert.equal(e.getPlayersBySquadCategory("fluminense","professional").length,48);
 for(const id of ["fluminense-julio-fidelis","fluminense-riquelme","fluminense-wesley-nata","fluminense-matheus-reis","fluminense-joao-lourenco"]){
  const p=e.getPlayer("fluminense",id);
  assert.equal(p.squadCategory,"professional",id);
  assert.deepEqual(p.academyCategories,["sub20"],id);
 }
 assert.equal(e.getPlayersWithAcademyHistory("fluminense").length,17);
});

test("Fluminense player ratings follow the Manager2027 positional model",()=>{
 const e=createRosterEngine([fluminenseRoster]);
 for(const p of e.getSelectablePlayers("fluminense").filter(x=>x.overall!==null)){
  assert.equal(p.overall,calculateOverall(p.position,p.attributes),p.id);
  assert.equal(p.ratingAssessment.model,"Manager2027-1.0",p.id);
  assert.ok(p.potential>=p.overall,p.id);
 }
 assert.equal(e.getValidationErrors().length,0);
});

test("clubs screen displays the Fluminense preliminary roster and ratings",()=>{
 const root={innerHTML:""};
 clubsModule.init().render(root);
 assert.match(root.innerHTML,/Fluminense • base preliminar/);
 assert.match(root.innerHTML,/Ver elenco e situação individual \(51 jogadores\)/);
 assert.match(root.innerHTML,/Ver avaliações iniciais do Fluminense \(48 jogadores\)/);
});

test("Americano 2027 candidate pool includes 2026 professionals and announced reinforcements",()=>{
 const e=createRosterEngine([americanoRoster]);
 assert.equal(e.getValidationErrors().length,0);
 assert.equal(e.getRoster("americano").players.length,42);
 assert.equal(e.getSelectablePlayers("americano").length,42);
 assert.equal(e.getSquadSummary("americano").candidateCount,39);
 assert.equal(e.getSquadSummary("americano").playerCount,3);
 assert.equal(e.getSquadSummary("americano").ratedPlayerCount,42);
 for (const id of ["americano-pedro-henrique-malacarne-zanette","americano-ifeanyi-valentine-onwudiwe","americano-michel-celestino-pires-chaves"]) {
  assert.equal(e.getPlayer("americano",id).contractStatus,"confirmed");
 }
 assert.equal(e.getPlayer("americano","americano-robinho-ferreira").age,32);
 assert.equal(e.getPlayer("americano","americano-joao-bom").position,"ATA");
 assert.equal(e.getPlayer("americano","americano-daniel-amorim").age,37);
 assert.equal(e.getPlayer("americano","americano-philipe-guimaraes").position,"VOL");
 assert.equal(e.getPlayer("americano","americano-fernando-costa").position,"GOL");
 assert.equal(e.getPlayer("americano","americano-vitinho-santana").position,"LD");
 assert.equal(e.getPlayer("americano","americano-vitinho-santana").age,25);
});
test("Americano ratings cover the candidate pool and preserve academy history",()=>{
 const e=createRosterEngine([americanoRoster]);
 assert.equal(e.getValidationErrors().length,0);
 assert.equal(e.getSquadSummary("americano").ratedPlayerCount,42);
 assert.equal(e.getPlayersBySquadCategory("americano","sub20").length,1);
 assert.equal(e.getPlayersBySquadCategory("americano","professional").length,41);
 const rhayan=e.getPlayer("americano","americano-rhayan-dos-santos-hilario-de-oliveira");
 assert.equal(rhayan.overall,63);
 assert.equal(rhayan.potential,77);
 assert.equal(rhayan.squadCategory,"sub20");
 assert.deepEqual(rhayan.academyCategories,["sub20"]);
 const claudio=e.getPlayer("americano","americano-claudio-de-souza-raul-militao");
 assert.equal(claudio.squadCategory,"professional");
 assert.deepEqual(claudio.academyCategories,["sub20"]);
 for(const p of e.getSelectablePlayers("americano")){
  assert.ok(Number.isInteger(p.overall),p.id);
  assert.ok(Number.isInteger(p.potential),p.id);
  assert.ok(p.potential>=p.overall,p.id);
  assert.match(p.ratingSource,/^https?:\/\//,p.id);
 }
});
test("Bangu uses the announced 2027 squad, not an assumed 2026 carryover",()=>{
 const e=createRosterEngine([banguRoster]);
 assert.equal(e.getValidationErrors().length,0);
 assert.equal(e.getRoster("bangu").players.length,26);
 assert.equal(e.getPlayer("bangu","bangu-dudu-bizoni").contractStatus,"loaned-out");
 assert.equal(e.getPlayer("bangu","bangu-vitinho").contractStatus,"confirmed");
 assert.equal(e.getSelectablePlayers("bangu").length,25);
 assert.equal(e.getSquadSummary("bangu").candidateCount,23);
 assert.equal(e.getSquadSummary("bangu").ratedPlayerCount,25);
 assert.ok(e.getRoster("bangu").players.every(p=>Number.isInteger(p.overall)&&Number.isInteger(p.potential)&&p.potential>=p.overall));
 assert.equal(e.getRoster("bangu").players.filter(p=>p.ratingConfidence==="low").length,24);
 assert.equal(e.getSelectablePlayers("bangu").filter(p=>Number.isInteger(p.overall)).length,25);
 assert.equal(e.getPlayer("bangu","vasco-walace-falcao").contractStatus,"confirmed");
 assert.equal(e.getPlayer("bangu","bangu-eduardo-jose").age,21);
 assert.equal(e.getPlayer("bangu","bangu-kawan-thomaz").position,"ZAG");
});
test("clubs screen renders Americano and Bangu preliminary squads",()=>{
 const root={innerHTML:""};clubsModule.init().render(root);
 assert.match(root.innerHTML,/Americano • base preliminar 2027/);
 assert.match(root.innerHTML,/Ver elenco e situação individual \(42 jogadores\)/);
 assert.match(root.innerHTML,/Ver avaliações iniciais do Americano \(42 jogadores\)/);
 assert.match(root.innerHTML,/Bangu • avaliações iniciais 2027/);
 assert.match(root.innerHTML,/Ver avaliações iniciais do Bangu \(26 jogadores\)/);
 assert.match(root.innerHTML,/Ver elenco e situação individual \(26 jogadores\)/);
});

test("Volta Redonda 2027 preliminary roster validates and separates availability from BID",()=>{
 const e=createRosterEngine([voltaRedondaRoster]);
 assert.equal(e.getValidationErrors().length,0);
 assert.equal(e.getRoster("volta-redonda").players.length,31);
 assert.equal(e.getSelectablePlayers("volta-redonda").length,31);
 assert.equal(e.getPlayer("volta-redonda","volta-redonda-vitinho-lopes").contractStatus,"confirmed");
 assert.equal(e.getPlayer("volta-redonda","volta-redonda-juninho-ramos").contractStatus,"confirmed");
 assert.equal(e.getPlayer("volta-redonda","volta-redonda-victor-feitosa").contractStatus,"confirmed");
 assert.equal(e.getPlayer("volta-redonda","volta-redonda-ygor-catatau").contractStatus,"confirmed");
 assert.equal(e.getSquadSummary("volta-redonda").ratedPlayerCount,31);
  assert.ok(e.getRoster("volta-redonda").players.every(p=>Number.isInteger(p.overall)&&Number.isInteger(p.potential)&&p.potential>=p.overall));
  assert.equal(e.getSelectablePlayers("volta-redonda").filter(p=>Number.isInteger(p.overall)).length,31);
 assert.equal(e.getPlayer("volta-redonda","volta-redonda-bruno-barra").age,40);
 assert.equal(e.getPlayer("volta-redonda","volta-redonda-bruno-barra").overall,71);
 assert.equal(e.getPlayer("volta-redonda","volta-redonda-pato-nunez").overall,66);
 assert.ok(e.getRoster("volta-redonda").players.every(p=>p.registrationStatus==="unverified"));
 assert.equal(e.getSelectablePlayers("volta-redonda").filter(p=>p.overall!==null).length,e.getSquadSummary("volta-redonda").ratedPlayerCount);
});

test("Nova Iguaçu 2027 preliminary roster validates and separates availability from BID",()=>{
 const e=createRosterEngine([novaIguacuRoster]);
 assert.equal(e.getValidationErrors().length,0);
 assert.equal(e.getRoster("nova-iguacu").players.length,44);
 assert.equal(e.getSelectablePlayers("nova-iguacu").length,43);
 assert.equal(e.getSquadSummary("nova-iguacu").ratedPlayerCount,39);
 assert.ok(e.getRoster("nova-iguacu").players.every(p=>p.registrationStatus==="unverified"));
 assert.equal(e.getSelectablePlayers("nova-iguacu").filter(p=>p.overall!==null).length,e.getSquadSummary("nova-iguacu").ratedPlayerCount);
 assert.equal(e.getPlayer("nova-iguacu","nova-iguacu-joao-pedro").position,"ATA");
 assert.equal(e.getPlayer("nova-iguacu","nova-iguacu-rickelme").position,"ATA");
 assert.equal(e.getPlayer("nova-iguacu","nova-iguacu-mota").name,"Willis Mota");
 assert.equal(e.getPlayer("nova-iguacu","nova-iguacu-alexandre").position,"ATA");
 for(const id of ["nova-iguacu-rian-pereira","nova-iguacu-geovani","nova-iguacu-wdson"]){
  assert.equal(e.getPlayer("nova-iguacu",id).contractStatus,"candidate",id);
  assert.equal(e.getPlayer("nova-iguacu",id).selectionStatus,"available",id);
 }
});

test("Madureira 2027 preliminary roster validates and separates availability from BID",()=>{
 const e=createRosterEngine([madureiraRoster]);
 assert.equal(e.getValidationErrors().length,0);
 assert.equal(e.getRoster("madureira").players.length,52);
 assert.equal(e.getSelectablePlayers("madureira").length,49);
 assert.equal(e.getSquadSummary("madureira").ratedPlayerCount,49);
 assert.equal(e.getPlayer("madureira","madureira-geovane-maranhao").age,37);
 assert.equal(e.getPlayer("madureira","madureira-geovane-maranhao").overall,67);
 assert.equal(e.getPlayer("madureira","madureira-vinicius-balotelli").overall,67);
 assert.ok(e.getRoster("madureira").players.every(p=>p.registrationStatus==="unverified"));
 assert.equal(e.getSelectablePlayers("madureira").filter(p=>p.overall!==null).length,e.getSquadSummary("madureira").ratedPlayerCount);
 for(const [id,age,position] of [
  ["madureira-arthur-vignoli",26,"LE"],
  ["madureira-henrique-evangelista",23,"MEI"],
  ["madureira-romulo",31,"ATA"],
  ["madureira-islan-ricardo",22,"ATA"]
 ]){
  const p=e.getPlayer("madureira",id);
  assert.equal(p.age,age,id);
  assert.equal(p.position,position,id);
  assert.equal(p.contractStatus,"confirmed",id);
  assert.equal(p.registrationStatus,"unverified",id);
 }
 assert.equal(e.getPlayer("madureira","madureira-rodrigo-lindoso").contractStatus,"confirmed");
 for(const id of ["madureira-fuba","madureira-michael-fashanu","madureira-leandro-candido","madureira-marcos-eduardo-costa","madureira-vinicius-balotelli","madureira-werley-capanema","madureira-jose-luiz","madureira-juan-gilbert","madureira-rodrigo-andrade","madureira-guilherme-cabo","madureira-edilson-barbosa"]){
  assert.equal(e.getPlayer("madureira",id).contractStatus,"candidate",id);
 }
  assert.equal(e.getPlayer("madureira","madureira-matheus-juliao").contractStatus,"departed");
  assert.equal(e.getPlayer("madureira","madureira-isaias-pereira").contractStatus,"departed");
 assert.equal(e.getPlayer("madureira","madureira-robson-tosta").contractStatus,"departed");
  assert.equal(e.getPlayer("madureira","madureira-neguete").contractStatus,"confirmed");
 assert.equal(e.getPlayer("madureira","madureira-neguete").age,36);
});

test("Boavista 2027 preliminary roster validates and separates availability from BID",()=>{
 const e=createRosterEngine([boavistaRoster]);
 assert.equal(e.getValidationErrors().length,0);
 assert.equal(e.getRoster("boavista").players.length,55);
 assert.equal(e.getSelectablePlayers("boavista").length,41);
 assert.equal(e.getSquadSummary("boavista").ratedPlayerCount,40);
 assert.equal(e.getPlayer("boavista","boavista-cassiano").overall,72);
 assert.equal(e.getPlayer("boavista","boavista-junior-fialho").overall,70);
 assert.equal(e.getPlayer("boavista","boavista-pedro-vitor").overall,69);
 assert.equal(e.getPlayer("boavista","boavista-karl-cachoeira").overall,69);
 assert.ok(e.getRoster("boavista").players.every(p=>p.registrationStatus==="unverified"));
 assert.equal(e.getSelectablePlayers("boavista").filter(p=>p.overall!==null).length,e.getSquadSummary("boavista").ratedPlayerCount);
 assert.equal(e.getPlayer("boavista","boavista-bere").selectionStatus,"unavailable");
 assert.equal(e.getPlayer("boavista","boavista-andre-rodrigues").selectionStatus,"unavailable");
 assert.equal(e.getPlayer("boavista","boavista-lucas-silva").selectionStatus,"unavailable");
 assert.equal(e.getPlayer("boavista","boavista-manu").contractStatus,"confirmed");
 assert.equal(e.getPlayer("boavista","boavista-matheus-iacovelli").contractStatus,"confirmed");
 for(const id of ["boavista-rafael-pascoal","boavista-wellington-manzoli","boavista-thiago-acosta","boavista-grigor"]) assert.equal(e.getPlayer("boavista",id).contractStatus,"confirmed");
 for(const id of ["boavista-fernando-vinicius","boavista-rodolfo-tito","boavista-bruno-vitor-ribeiro","boavista-wavzinkevicz-ribeiro","boavista-ryan-couto","boavista-kadu","boavista-guilherme-lacerda","boavista-leandrinho","boavista-luis-henrique","boavista-guilherme-sales"]) assert.equal(e.getPlayer("boavista",id).selectionStatus,"unavailable");
});

test("Portuguesa-RJ 2027 preliminary roster validates and separates availability from BID",()=>{
 const e=createRosterEngine([portuguesaRjRoster]);
 assert.equal(e.getValidationErrors().length,0);
 assert.equal(e.getRoster("portuguesa-rj").players.length,45);
 assert.equal(e.getSelectablePlayers("portuguesa-rj").length,33);
 assert.equal(e.getSquadSummary("portuguesa-rj").ratedPlayerCount,31);
 assert.ok(e.getRoster("portuguesa-rj").players.every(p=>p.registrationStatus==="unverified"));
 assert.equal(e.getSelectablePlayers("portuguesa-rj").filter(p=>p.overall!==null).length,e.getSquadSummary("portuguesa-rj").ratedPlayerCount);
 assert.equal(e.getPlayer("portuguesa-rj","portuguesa-rj-anderson-indalencio-da-rosa").contractStatus,"confirmed");
  assert.equal(e.getPlayer("portuguesa-rj","portuguesa-rj-carlos-henrique-batista").contractStatus,"candidate");
  for(const id of ["portuguesa-rj-bruno-rodrigues-fernandes","portuguesa-rj-rhuan-silveira-castro","portuguesa-rj-elicley-soares","madureira-robson-tosta","portuguesa-rj-wallace-camilo"]) assert.equal(e.getPlayer("portuguesa-rj",id).selectionStatus,"unavailable",id);
});

test("Sampaio Corrêa-RJ 2027 preliminary roster validates and separates availability from BID",()=>{
 const e=createRosterEngine([sampaioCorreaRjRoster]);
 assert.equal(e.getValidationErrors().length,0);
 assert.equal(e.getRoster("sampaio-correa-rj").players.length,45);
 assert.equal(e.getSelectablePlayers("sampaio-correa-rj").length,38);
 assert.equal(e.getSquadSummary("sampaio-correa-rj").ratedPlayerCount,37);
 assert.equal(e.getPlayer("sampaio-correa-rj","sampaio-correa-rj-gustavo-tonoli").overall,73);
 assert.equal(e.getPlayer("sampaio-correa-rj","sampaio-correa-rj-gustavo-bochecha").overall,68);
 assert.ok(e.getRoster("sampaio-correa-rj").players.every(p=>p.registrationStatus==="unverified"));
 assert.equal(e.getSelectablePlayers("sampaio-correa-rj").filter(p=>p.overall!==null).length,e.getSquadSummary("sampaio-correa-rj").ratedPlayerCount);
 assert.equal(e.getSelectablePlayers("sampaio-correa-rj").filter(p=>Number.isInteger(p.overall)).length,37);
  assert.ok(e.getSelectablePlayers("sampaio-correa-rj").filter(p=>Number.isInteger(p.overall)).every(p=>Number.isInteger(p.potential)&&p.potential>=p.overall));
 assert.equal(e.getRoster("sampaio-correa-rj").players.filter(p=>Number.isInteger(p.overall)).length,42);
 assert.equal(e.getRoster("sampaio-correa-rj").players.filter(p=>Number.isInteger(p.potential)).length,42);
 for(const id of ["sampaio-correa-rj-rodrigo-andrade-silva","sampaio-correa-rj-magno-ribeiro-ferreira","sampaio-correa-rj-silvio-alan-batista","sampaio-correa-rj-paulo-henrique-pimentel","sampaio-correa-rj-higor-santos-pires","sampaio-correa-rj-natan-lima-e-silva","sampaio-correa-rj-carlos-emanuel-souza"]) assert.equal(e.getPlayer("sampaio-correa-rj",id).contractStatus,"candidate",id);
 for(const id of ["sampaio-correa-rj-gustavo-bochecha","sampaio-correa-rj-gustavo-tonoli","sampaio-correa-rj-eduardo-thurram","sampaio-correa-rj-alison-matheus","sampaio-correa-rj-rodrigo-carioca"]) assert.equal(e.getPlayer("sampaio-correa-rj",id).contractStatus,"confirmed",id);
});

test("clubs screen renders all eight Carioca clubs with roster data",()=>{
 const root={innerHTML:""};clubsModule.init().render(root);
 assert.match(root.innerHTML,/Volta Redonda • avaliações iniciais 2027/);
  assert.match(root.innerHTML,/Ver avaliações iniciais do Volta Redonda \(31 jogadores\)/);
  assert.match(root.innerHTML,/Ver elenco e situação individual \(31 jogadores\)/);
 assert.match(root.innerHTML,/Nova Iguaçu • avaliações iniciais 2027/);
 assert.match(root.innerHTML,/Madureira • avaliações iniciais 2027/);
 assert.match(root.innerHTML,/Boavista • avaliações iniciais 2027/);
 assert.match(root.innerHTML,/Emprestado a outro clube; indisponível/);
 assert.match(root.innerHTML,/Empréstimo recebido; disponível/);
 assert.match(root.innerHTML,/Portuguesa-RJ • avaliações iniciais 2027/);
 assert.match(root.innerHTML,/Sampaio Corrêa-RJ • avaliações iniciais 2027/);
 assert.match(root.innerHTML,/Ver avaliações e situação individual \(38 jogadores\)/);
 assert.match(root.innerHTML,/38 jogadores disponíveis • 37 avaliados/);
});


test("data quality summary exposes missing information without inventing values",()=>{
 const e=createRosterEngine([flamengoRoster,americanoRoster,fluminenseRoster]);
 const flamengo=e.getDataQualitySummary("flamengo");
 assert.equal(flamengo.totalPlayers,36);
 assert.equal(flamengo.selectableCount,34);
 assert.equal(flamengo.ratedCount,34);
 assert.equal(flamengo.unratedCount,0);
 assert.equal(flamengo.missingAgeCount,0);
 assert.equal(flamengo.unknownPositionCount,0);
 assert.equal(flamengo.missingShirtNumberCount,0);
 const americano=e.getDataQualitySummary("americano");
 assert.equal(americano.totalPlayers,42);
 assert.equal(americano.selectableCount,42);
 assert.equal(americano.ratedCount,42);
 assert.equal(americano.unratedCount,0);
 assert.equal(americano.missingAgeCount,0);
 assert.equal(americano.missingShirtNumberCount,0);
 assert.equal(e.getDataQualitySummary("fluminense").pendingArrivalCount,4);
 assert.equal(e.getDataQualitySummary("clube-inexistente"),null);
});


test("clubs screen shows data quality review for all twelve Carioca clubs",()=>{
 const root={innerHTML:""};
 clubsModule.init().render(root);
 assert.match(root.innerHTML,/Conferência da base de jogadores/);
 for(const name of ["Vasco","Flamengo","Botafogo","Fluminense","Americano","Bangu","Volta Redonda","Nova Iguaçu","Madureira","Boavista","Portuguesa-RJ","Sampaio Corrêa-RJ"]){
  assert.ok(root.innerHTML.includes(name),name);
 }
 assert.match(root.innerHTML,/BID não verificado/);
});


test("age confidence and shirt number origin are tracked without changing player eligibility",()=>{
 const players=[
  {...player,id:"verified",ageConfidence:"verified",shirtNumberSource:"official"},
  {...player,id:"estimated",age:21,ageConfidence:"estimated",shirtNumber:47,shirtNumberSource:"assigned",registrationStatus:"unverified",bid:null}
 ];
 const e=createRosterEngine([{...roster,players}]);
 assert.equal(e.getValidationErrors().length,0);
 assert.equal(e.getSelectablePlayers("vasco").length,2);
 const q=e.getDataQualitySummary("vasco");
 assert.equal(q.estimatedAgeCount,1);
 assert.equal(q.verifiedAgeCount,1);
 assert.equal(q.officialShirtNumberCount,1);
 assert.equal(q.assignedShirtNumberCount,1);
});

test("rejects unsupported age confidence and shirt number source labels",()=>{
 const a=createRosterEngine([{...roster,players:[{...player,ageConfidence:"guess"}]}]);
 assert.equal(a.getValidationErrors()[0].reason,"invalid-age-confidence");
 const b=createRosterEngine([{...roster,players:[{...player,shirtNumberSource:"random"}]}]);
 assert.equal(b.getValidationErrors()[0].reason,"invalid-shirt-number-source");
});


test("Vasco roster has complete, unique shirt numbers and sourced age confidence",()=>{
 const e=createRosterEngine([vascoRoster]);
 assert.equal(e.getValidationErrors().length,0);
 const players=e.getRoster("vasco").players;
 assert.equal(players.length,51);
 assert.ok(players.every(p=>Number.isInteger(p.shirtNumber)&&p.shirtNumber>=1&&p.shirtNumber<=99));
 assert.equal(new Set(players.map(p=>p.shirtNumber)).size,players.length);
 assert.ok(players.every(p=>p.ageConfidence==="verified"));
 assert.equal(e.getPlayer("vasco","vasco-benjamin-garre").age,26);
 assert.equal(e.getPlayer("vasco","vasco-benjamin-garre").shirtNumberSource,"assigned");
 assert.equal(e.getPlayer("vasco","vasco-leo-jardim").shirtNumber,1);
 assert.equal(e.getPlayer("vasco","vasco-leo-jardim").shirtNumberSource,"official");
 assert.equal(e.getPlayer("vasco","vasco-carlos-vinicius").selectionStatus,"pending-arrival");
 assert.equal(e.getPlayer("vasco","vasco-lucas-rodrigues").selectionStatus,"pending-arrival");
 assert.equal(e.getPlayer("vasco","vasco-henry-mosquera").selectionStatus,"pending-arrival");
});


test("Flamengo roster has complete unique shirt numbers and verified ages",()=>{
 const e=createRosterEngine([flamengoRoster]);
 assert.equal(e.getValidationErrors().length,0);
 const players=e.getRoster("flamengo").players;
 assert.equal(players.length,36);
 assert.ok(players.every(p=>Number.isInteger(p.shirtNumber)&&p.shirtNumber>=1&&p.shirtNumber<=99));
 assert.equal(new Set(players.map(p=>p.shirtNumber)).size,players.length);
 assert.ok(players.every(p=>p.ageConfidence==="verified"));
 assert.equal(e.getPlayer("flamengo","flamengo-pedro-henrique").age,19);
 assert.equal(e.getPlayer("flamengo","flamengo-pedro-henrique").shirtNumberSource,"assigned");
 assert.equal(e.getPlayer("flamengo","flamengo-rossi").shirtNumber,1);
 assert.equal(e.getPlayer("flamengo","flamengo-rossi").shirtNumberSource,"official");
 assert.equal(e.getPlayer("flamengo","flamengo-dyogo").selectionStatus,"unavailable");
 assert.equal(e.getPlayer("flamengo","flamengo-gusttavo").selectionStatus,"unavailable");
});


test("Botafogo roster has complete unique shirt numbers and verified ages",()=>{
 const e=createRosterEngine([botafogoRoster]);
 assert.equal(e.getValidationErrors().length,0);
 const players=e.getRoster("botafogo-rj").players;
 assert.equal(players.length,62);
 assert.ok(players.every(p=>Number.isInteger(p.shirtNumber)&&p.shirtNumber>=1&&p.shirtNumber<=99));
 assert.equal(new Set(players.map(p=>p.shirtNumber)).size,players.length);
 assert.ok(players.every(p=>p.ageConfidence==="verified"));
 assert.equal(e.getPlayer("botafogo-rj","botafogo-danilo-santos").shirtNumber,35);
 assert.equal(e.getPlayer("botafogo-rj","botafogo-alvaro-montoro").shirtNumber,8);
 assert.equal(e.getPlayer("botafogo-rj","botafogo-felipe-januario").shirtNumber,49);
 assert.equal(e.getPlayer("botafogo-rj","botafogo-kauan-toledo").shirtNumberSource,"assigned");
 assert.equal(e.getPlayer("botafogo-rj","botafogo-jeffinho").age,26);
 assert.equal(e.getPlayer("botafogo-rj","botafogo-segovinha").selectionStatus,"unavailable");
});


test("Fluminense roster has complete shirt numbers and verified ages",()=>{
 const e=createRosterEngine([fluminenseRoster]);
 assert.equal(e.getValidationErrors().length,0);
 const players=e.getRoster("fluminense").players;
 assert.equal(players.length,60);
 assert.ok(players.every(p=>Number.isInteger(p.shirtNumber)&&p.shirtNumber>=1&&p.shirtNumber<=99));
 assert.equal(new Set(players.map(p=>p.shirtNumber)).size,players.length);
 assert.ok(players.every(p=>p.ageConfidence==="verified"));
 assert.equal(e.getPlayer("fluminense","fluminense-ruben-lezcano").age,22);
 assert.equal(e.getPlayer("fluminense","fluminense-keno").age,37);
 assert.equal(e.getPlayer("fluminense","fluminense-lavega").shirtNumberSource,"assigned");
 assert.equal(e.getPlayer("fluminense","fluminense-leo-jance").shirtNumberSource,"assigned");
 assert.equal(e.getPlayer("fluminense","fluminense-everaldo").shirtNumberSource,"assigned");
 assert.equal(e.getPlayer("fluminense","fluminense-thiago-silva").shirtNumberSource,"official");
 assert.equal(e.getPlayer("fluminense","fluminense-santi-moreno").selectionStatus,"unavailable");
});


test("Americano roster has complete unique shirt numbers and ages with confidence labels",()=>{
 const e=createRosterEngine([americanoRoster]);
 assert.equal(e.getValidationErrors().length,0);
 const players=e.getRoster("americano").players;
 assert.equal(players.length,42);
 assert.ok(players.every(p=>Number.isInteger(p.age)&&p.age>=15&&p.age<=50));
 assert.ok(players.every(p=>Number.isInteger(p.shirtNumber)&&p.shirtNumber>=1&&p.shirtNumber<=99));
 assert.equal(new Set(players.map(p=>p.shirtNumber)).size,42);
 assert.equal(players.filter(p=>p.ageConfidence==="verified").length,40);
 assert.equal(players.filter(p=>p.ageConfidence==="estimated").length,2);
 assert.equal(players.filter(p=>p.shirtNumberSource==="official").length,10);
 assert.equal(players.filter(p=>p.shirtNumberSource==="assigned").length,32);
 assert.equal(e.getPlayer("americano","americano-pedro-henrique-malacarne-zanette").age,27);
 assert.equal(e.getPlayer("americano","americano-valdeci-inacio-de-oliveira-filho").shirtNumber,1);
 assert.equal(e.getPlayer("americano","americano-vitinho-santana").ageConfidence,"estimated");
});


test("Bangu roster has complete unique shirt numbers and age confidence",()=>{
 const e=createRosterEngine([banguRoster]);
 assert.equal(e.getValidationErrors().length,0);
 const players=e.getRoster("bangu").players;
 assert.equal(players.length,26);
 assert.ok(players.every(p=>Number.isInteger(p.age)&&p.age>=15&&p.age<=50));
 assert.ok(players.every(p=>Number.isInteger(p.shirtNumber)&&p.shirtNumber>=1&&p.shirtNumber<=99));
 assert.equal(new Set(players.map(p=>p.shirtNumber)).size,26);
 assert.equal(players.filter(p=>p.ageConfidence==="verified").length,23);
 assert.equal(players.filter(p=>p.ageConfidence==="estimated").length,3);
 assert.equal(players.filter(p=>p.shirtNumberSource==="official").length,7);
 assert.equal(players.filter(p=>p.shirtNumberSource==="assigned").length,19);
 assert.equal(e.getPlayer("bangu","bangu-dudu").shirtNumber,2);
 assert.equal(e.getPlayer("bangu","bangu-sibito").shirtNumber,11);
 assert.equal(e.getPlayer("bangu","bangu-dudu-bizoni").age,26);
 assert.equal(e.getPlayer("bangu","bangu-dudu-bizoni").selectionStatus,"unavailable");
});


test("Volta Redonda roster has complete unique shirt numbers and verified ages",()=>{
 const e=createRosterEngine([voltaRedondaRoster]);
 assert.equal(e.getValidationErrors().length,0);
 const players=e.getRoster("volta-redonda").players;
 assert.equal(players.length,31);
 assert.ok(players.every(p=>Number.isInteger(p.age)&&p.age>=15&&p.age<=50));
 assert.ok(players.every(p=>Number.isInteger(p.shirtNumber)&&p.shirtNumber>=1&&p.shirtNumber<=99));
 assert.equal(new Set(players.map(p=>p.shirtNumber)).size,31);
 assert.ok(players.every(p=>p.ageConfidence==="verified"));
 assert.equal(players.filter(p=>p.shirtNumberSource==="official").length,14);
 assert.equal(players.filter(p=>p.shirtNumberSource==="assigned").length,17);
 assert.equal(players.find(p=>p.id==="volta-redonda-victor-feitosa").age,30);
 assert.equal(players.find(p=>p.id==="volta-redonda-leandro").age,20);
 assert.equal(players.find(p=>p.id==="volta-redonda-marquinhos").shirtNumber,7);
 assert.equal(players.find(p=>p.id==="volta-redonda-matheus-regis").shirtNumberSource,"assigned");
});


test("Nova Iguaçu roster has complete unique shirt numbers, ages, ratings and confirmed exits unavailable",()=>{
 const e=createRosterEngine([novaIguacuRoster]);
 assert.equal(e.getValidationErrors().length,0);
 const players=e.getRoster("nova-iguacu").players;
 assert.equal(players.length,44);
 assert.ok(players.every(p=>Number.isInteger(p.age)&&p.age>=15&&p.age<=50));
 assert.ok(players.every(p=>Number.isInteger(p.shirtNumber)&&p.shirtNumber>=1&&p.shirtNumber<=99));
 assert.equal(new Set(players.map(p=>p.shirtNumber)).size,44);
 assert.equal(players.filter(p=>p.ageConfidence==="verified").length,43);
 assert.equal(players.filter(p=>p.ageConfidence==="estimated").length,1);
 assert.equal(players.filter(p=>p.shirtNumberSource==="official").length,23);
 assert.equal(players.filter(p=>p.shirtNumberSource==="assigned").length,21);
 assert.equal(players.filter(p=>Number.isInteger(p.overall)).length,40);
 assert.equal(players.filter(p=>Number.isInteger(p.potential)).length,40);
 const selectable=e.getSelectablePlayers("nova-iguacu");
 assert.equal(selectable.length,43);
 assert.equal(selectable.filter(p=>Number.isInteger(p.overall)&&Number.isInteger(p.potential)).length,39);
 assert.ok(selectable.filter(p=>Number.isInteger(p.overall)).every(p=>Number.isInteger(p.potential)&&p.potential>=p.overall));
 for(const id of ["nova-iguacu-pedro-zanette","nova-iguacu-yan-silva","nova-iguacu-pedro-ouriques","nova-iguacu-eduardo-thomasel","nova-iguacu-vinicius-charopem","nova-iguacu-philippe-costa"]){
  assert.equal(e.getPlayer("nova-iguacu",id).contractStatus,"candidate",id);
  assert.equal(e.getPlayer("nova-iguacu",id).selectionStatus,"available",id);
 }
 assert.equal(e.getPlayer("nova-iguacu","nova-iguacu-jorge-pedra").contractStatus,"departed");
 assert.equal(e.getPlayer("nova-iguacu","nova-iguacu-matheus-miranda").age,28);
 assert.equal(e.getPlayer("nova-iguacu","nova-iguacu-matheus-miranda").overall,70);
 assert.equal(e.getPlayer("nova-iguacu","nova-iguacu-isaque-santanna").age,22);
 assert.equal(e.getPlayer("nova-iguacu","nova-iguacu-tche-tche").overall,62);
 assert.equal(e.getPlayer("nova-iguacu","nova-iguacu-rian-pereira").squadCategory,"professional");
 assert.deepEqual(e.getPlayer("nova-iguacu","nova-iguacu-rian-pereira").academyCategories,["sub20"]);
 assert.equal(e.getPlayer("nova-iguacu","nova-iguacu-geovani").squadCategory,"professional");
 assert.deepEqual(e.getPlayer("nova-iguacu","nova-iguacu-geovani").academyCategories,["sub20"]);
});


test("Madureira roster has complete unique shirt numbers, age confidence, ratings and potentials",()=>{
 const e=createRosterEngine([madureiraRoster]);
 assert.equal(e.getValidationErrors().length,0);
 const players=e.getRoster("madureira").players;
 assert.equal(players.length,52);
 assert.ok(players.every(p=>Number.isInteger(p.age)&&p.age>=15&&p.age<=50));
 assert.ok(players.every(p=>Number.isInteger(p.shirtNumber)&&p.shirtNumber>=1&&p.shirtNumber<=99));
 assert.equal(new Set(players.map(p=>p.shirtNumber)).size,52);
 assert.ok(players.every(p=>p.ageConfidence==="verified"));
 assert.equal(players.filter(p=>p.shirtNumberSource==="official").length,13);
 assert.equal(players.filter(p=>p.shirtNumberSource==="assigned").length,39);
 const selectable=e.getSelectablePlayers("madureira");
 assert.equal(selectable.length,49);
 assert.equal(selectable.filter(p=>Number.isInteger(p.overall)).length,49);
 assert.ok(selectable.every(p=>Number.isInteger(p.potential)&&p.potential>=p.overall));
 assert.equal(players.filter(p=>Number.isInteger(p.overall)).length,51);
 assert.equal(players.filter(p=>Number.isInteger(p.potential)).length,51);
 assert.equal(e.getPlayer("madureira","madureira-fuba").age,23);
 assert.equal(e.getPlayer("madureira","madureira-fuba").shirtNumber,30);
 assert.equal(e.getPlayer("madureira","madureira-vinicius-balotelli").age,28);
 assert.equal(e.getPlayer("madureira","madureira-octavio").overall,69);
 assert.equal(e.getPlayer("madureira","madureira-octavio").potential,69);
 assert.equal(e.getPlayer("madureira","madureira-henrique-rocha").overall,68);
 assert.equal(e.getPlayer("madureira","madureira-joao-amancio").overall,66);
 for(const id of ["madureira-julio-cesar","madureira-ricardo-de-sousa-oliveira"]){
  assert.equal(e.getPlayer("madureira",id).contractStatus,"candidate",id);
  assert.equal(e.getPlayer("madureira",id).selectionStatus,"available",id);
 }
 for(const id of ["madureira-robson-tosta","madureira-matheus-juliao","madureira-isaias-pereira"]){
  assert.equal(e.getPlayer("madureira",id).contractStatus,"departed",id);
  assert.equal(e.getPlayer("madureira",id).selectionStatus,"unavailable",id);
 }
});


test("Boavista roster has complete ratings, potentials, corrected loans and academy categories",()=>{
 const e=createRosterEngine([boavistaRoster]);
 assert.equal(e.getValidationErrors().length,0);
 const players=e.getRoster("boavista").players;
 assert.equal(players.length,55);
 const selectable=e.getSelectablePlayers("boavista");
 assert.equal(selectable.length,41);
 assert.equal(selectable.filter(p=>Number.isInteger(p.overall)&&Number.isInteger(p.potential)).length,40);
 assert.ok(selectable.filter(p=>Number.isInteger(p.overall)).every(p=>Number.isInteger(p.potential)&&p.potential>=p.overall));
 assert.equal(players.filter(p=>Number.isInteger(p.overall)).length,48);
 assert.ok(players.filter(p=>Number.isInteger(p.overall)).every(p=>Number.isInteger(p.potential)&&p.potential>=p.overall));
 assert.equal(e.getSquadSummary("boavista").ratedPlayerCount,40);
 assert.equal(e.getPlayer("boavista","boavista-matheus-iacovelli").selectionStatus,"available");
 assert.equal(e.getPlayer("boavista","boavista-matheus-iacovelli").contractStatus,"confirmed");
 for(const id of ["boavista-bere","boavista-lucas-silva","boavista-gabriel-pereira-de-azevedo-richvicki","boavista-andre-rodrigues"]){
  assert.equal(e.getPlayer("boavista",id).contractStatus,"loaned-out",id);
  assert.equal(e.getPlayer("boavista",id).selectionStatus,"unavailable",id);
 }
 assert.equal(e.getPlayer("boavista","boavista-gabriel-pereira-de-azevedo-richvicki").position,"VOL");
 assert.equal(e.getPlayer("boavista","boavista-diogo-correia").position,"LE");
 for(const id of ["boavista-cantarin","boavista-kauan-costa","boavista-guilherme-ferezin","boavista-felipe-di-mauro"]){
  assert.equal(e.getPlayer("boavista",id).squadCategory,"sub20",id);
  assert.deepEqual(e.getPlayer("boavista",id).academyCategories,["sub20"],id);
 }
 assert.equal(e.getPlayer("boavista","boavista-caio-nalli").squadCategory,"professional");
 assert.deepEqual(e.getPlayer("boavista","boavista-caio-nalli").academyCategories,["sub20"]);
 assert.ok(players.every(p=>p.registrationStatus==="unverified"));
});


test("Portuguesa-RJ roster has complete unique shirt numbers, ages and updated availability",()=>{
 const e=createRosterEngine([portuguesaRjRoster]);
 assert.equal(e.getValidationErrors().length,0);
 const players=e.getRoster("portuguesa-rj").players;
 assert.equal(players.length,45);
 assert.ok(players.every(p=>Number.isInteger(p.age)&&p.age>=15&&p.age<=50));
 assert.ok(players.every(p=>Number.isInteger(p.shirtNumber)&&p.shirtNumber>=1&&p.shirtNumber<=99));
 assert.equal(new Set(players.map(p=>p.shirtNumber)).size,45);
 assert.equal(players.filter(p=>p.shirtNumberSource==="official").length,25);
 assert.equal(players.filter(p=>p.shirtNumberSource==="assigned").length,20);
 assert.equal(players.filter(p=>p.ageConfidence==="estimated").length,1);
 assert.equal(e.getSelectablePlayers("portuguesa-rj").length,33);
 for(const id of ["portuguesa-rj-vinicius-teodoro-barreta-melo","portuguesa-rj-patrick","madureira-robson-tosta","portuguesa-rj-wellington-cezar-alves-de-lima","boavista-matheus-iacovelli","portuguesa-rj-hugo-santana-iglesias","portuguesa-rj-rhuan-silveira-castro","portuguesa-rj-elicley-soares","bangu-bruno-mota","portuguesa-rj-kevin-leon-cardoso","portuguesa-rj-wallace-camilo","portuguesa-rj-bruno-rodrigues-fernandes"]){
  assert.equal(e.getPlayer("portuguesa-rj",id).selectionStatus,"unavailable",id);
 }
 assert.equal(e.getPlayer("portuguesa-rj","portuguesa-rj-gustavo-luis-aguiar").contractStatus,"candidate");
 assert.equal(e.getPlayer("portuguesa-rj","portuguesa-rj-patrick").contractStatus,"departed");
 assert.equal(e.getPlayer("portuguesa-rj","portuguesa-rj-rodolfo").overall,66);
 assert.equal(e.getPlayer("portuguesa-rj","portuguesa-rj-rodolfo").selectionStatus,"available");
 assert.ok(players.filter(p=>Number.isInteger(p.overall)).every(p=>Number.isInteger(p.potential)&&p.potential>=p.overall));
 assert.ok(e.getSelectablePlayers("portuguesa-rj").filter(p=>Number.isInteger(p.overall)).every(p=>Number.isInteger(p.potential)&&p.potential>=p.overall));

 assert.equal(e.getPlayer("portuguesa-rj","portuguesa-rj-kaue").age,22);
 assert.equal(e.getPlayer("portuguesa-rj","portuguesa-rj-romario-costa-barroso").shirtNumber,10);
 assert.equal(players.some(p=>p.id==="portuguesa-rj-robson-tosta"),false);
 assert.equal(players.some(p=>p.id==="portuguesa-rj-kaue-dias-fernandes"),false);
 assert.equal(players.some(p=>p.id==="portuguesa-rj-wellington-ceza-cezar"),false);
});


test("Sampaio Corrêa-RJ roster has complete unique shirt numbers, ages and availability",()=>{
 const e=createRosterEngine([sampaioCorreaRjRoster]);
 assert.equal(e.getValidationErrors().length,0);
 const players=e.getRoster("sampaio-correa-rj").players;
 assert.equal(players.length,45);
 assert.ok(players.every(p=>Number.isInteger(p.age)&&p.age>=15&&p.age<=50));
 assert.ok(players.every(p=>Number.isInteger(p.shirtNumber)&&p.shirtNumber>=1&&p.shirtNumber<=99));
 assert.equal(new Set(players.map(p=>p.shirtNumber)).size,45);
 assert.equal(players.filter(p=>p.shirtNumberSource==="official").length,22);
 assert.equal(players.filter(p=>p.shirtNumberSource==="assigned").length,23);
 assert.equal(players.filter(p=>p.ageConfidence==="estimated").length,3);
 assert.equal(e.getSelectablePlayers("sampaio-correa-rj").length,38);
 for(const id of ["sampaio-correa-rj-lucas-araujo-sousa","sampaio-correa-rj-matheus-carvalho-resende","sampaio-correa-rj-ryan-da-silva-padilha","sampaio-correa-rj-gregory","sampaio-correa-rj-alexander-lecaros","sampaio-correa-rj-marcello-sa-fernandes","boavista-matheus-iacovelli"]){
  assert.equal(e.getPlayer("sampaio-correa-rj",id).selectionStatus,"unavailable",id);
 }
 assert.equal(e.getPlayer("sampaio-correa-rj","sampaio-correa-rj-gregory").contractStatus,"departed");
 assert.equal(e.getPlayer("sampaio-correa-rj","sampaio-correa-rj-ryan-da-silva-padilha").age,25);
 assert.equal(e.getPlayer("sampaio-correa-rj","sampaio-correa-rj-jose-carlos-miranda").shirtNumber,1);
 assert.equal(players.some(p=>p.id==="sampaio-correa-rj-carlos-miranda"),false);
 assert.equal(players.some(p=>p.id==="sampaio-correa-rj-ryan"),false);
});


test("new 2026-based ratings retain their source, minutes and confidence",()=>{
 const e=createRosterEngine([americanoRoster,banguRoster,voltaRedondaRoster,novaIguacuRoster,madureiraRoster,boavistaRoster,portuguesaRjRoster,sampaioCorreaRjRoster]);
 const examples=[
  ["americano","americano-guilherme-figueiredo-gomes",649,"medium"],
  ["volta-redonda","volta-redonda-caio-henrique",392,"medium"],
  ["nova-iguacu","nova-iguacu-leo-rafael",1140,"medium"],
  ["madureira","madureira-adriano",1386,"medium"],
  ["boavista","boavista-matheus-rocha",615,"medium"],
  ["portuguesa-rj","portuguesa-rj-anderson-indalencio-da-rosa",1089,"medium"],
  ["sampaio-correa-rj","sampaio-correa-rj-joao-martini",768,"medium"],
  ["volta-redonda","volta-redonda-rafael-castro",1370,"medium"],
  ["volta-redonda","volta-redonda-alexandre-souza",1353,"medium"],
  ["nova-iguacu","nova-iguacu-jorge-pedra",1095,"medium"],
  ["sampaio-correa-rj","sampaio-correa-rj-eduardo",370,"low"],
 ];
 for(const [clubId,id,minutes,confidence] of examples){
  const p=e.getPlayer(clubId,id);
  assert.ok(Number.isInteger(p.overall),id);
  assert.equal(p.ratingConfidence,confidence,id);
  assert.match(p.ratingSource,/^https?:\/\//,id);
  assert.ok(p.ratingBasis.includes(String(minutes)),id);
 }
 assert.equal(e.getPlayer("nova-iguacu","nova-iguacu-eduardo-thomasel").overall,null);
 assert.equal(e.getPlayer("portuguesa-rj","portuguesa-rj-hugo-santana-iglesias").overall,null);
 assert.equal(e.getPlayer("sampaio-correa-rj","sampaio-correa-rj-carlos-emanuel-souza").overall,62);
});


test("squad category defaults to professional and exposes the academy separately",()=>{
 const e=createRosterEngine([vascoRoster]);
 assert.equal(e.getValidationErrors().length,0);
 assert.equal(e.getPlayersBySquadCategory("vasco","professional").length,47);
 assert.equal(e.getPlayersBySquadCategory("vasco","sub20").length,4);
 assert.deepEqual(e.getPlayersBySquadCategory("vasco","sub20").map(p=>p.id).sort(),[
  "vasco-breno-sales","vasco-bruno-andre","vasco-juninho","vasco-marcos"
 ]);
 assert.equal(e.getPlayersBySquadCategory("vasco","sub17").length,0);
 assert.equal(e.getSelectablePlayers("vasco").length,42);
 assert.equal(e.getSelectablePlayers("vasco").some(p=>p.id==="vasco-breno-sales"),true);
});

test("professional players preserve Sub-20 and Sub-17 academy history",()=>{
 const e=createRosterEngine([vascoRoster]);
 const andrey=e.getPlayer("vasco","vasco-andrey");
 const phillipe=e.getPlayer("vasco","vasco-phillipe-gabriel");
 assert.equal(andrey.squadCategory,"professional");
 assert.deepEqual(andrey.academyCategories,["sub17","sub20"]);
 assert.equal(phillipe.squadCategory,"professional");
 assert.deepEqual(phillipe.academyCategories,["sub20"]);
 const history=e.getPlayersWithAcademyHistory("vasco");
 assert.ok(history.some(p=>p.id==="vasco-andrey"));
 const copy=history.find(p=>p.id==="vasco-andrey");
 copy.academyCategories.push("sub17");
 assert.deepEqual(e.getPlayer("vasco","vasco-andrey").academyCategories,["sub17","sub20"]);
});

test("legacy rosters default to professional category with empty academy history",()=>{
 const e=createRosterEngine([roster]);
 const p=e.getPlayer("vasco","p1");
 assert.equal(p.squadCategory,"professional");
 assert.deepEqual(p.academyCategories,[]);
 assert.equal(e.getPlayersBySquadCategory("vasco","professional").length,1);
});

test("invalid squad and academy categories are rejected",()=>{
 const badSquad=createRosterEngine([{...roster,players:[{...player,squadCategory:"sub18"}]}]);
 assert.equal(badSquad.getValidationErrors()[0].reason,"invalid-squad-category");
 const badHistory=createRosterEngine([{...roster,players:[{...player,academyCategories:["sub19"]}]}]);
 assert.equal(badHistory.getValidationErrors()[0].reason,"invalid-academy-categories");
 const duplicateHistory=createRosterEngine([{...roster,players:[{...player,academyCategories:["sub20","sub20"]}]}]);
 assert.equal(duplicateHistory.getValidationErrors()[0].reason,"invalid-academy-categories");
});
