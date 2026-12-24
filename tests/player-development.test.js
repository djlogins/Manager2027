import test from "node:test";
import assert from "node:assert/strict";
import { getDevelopmentFocuses, processCareerDevelopment, setPlayerDevelopmentFocus, setPlayerTrainingIntensity, setCareerCollectiveTrainingPlan, setCareerStaffLevel, applyMatchFatigue } from "../js/core/player-development.js";
import { createPlayerMarketEngine } from "../js/core/player-market-engine.js";

function career(player, overrides = {}) {
  return {
    id:"development-test",
    clubId:"club",
    currentDate:"2027-01-01",
    playerMarketState:{version:1,clubs:["club"],rosterClubIds:["club"],players:[{player:{id:"player-1",name:"Atleta",position:"ATA",age:19,overall:60,potential:82,...player},ownershipClubId:"club",currentClubId:"club",marketStatus:"at-club"}]},
    ...overrides
  };
}

test("publica focos individuais de treinamento válidos",()=>{
  const focuses=getDevelopmentFocuses().map(item=>item.id);
  assert.deepEqual(focuses,["balanced","pace","shooting","passing","dribbling","defending","physical","goalkeeper"]);
});

test("permite definir foco individual sem alterar o save original",()=>{
  const original=career({});
  const result=setPlayerDevelopmentFocus(original,"player-1","shooting");
  assert.equal(result.ok,true);
  assert.equal(result.career.playerMarketState.players[0].player.developmentFocus,"shooting");
  assert.equal(original.playerMarketState.players[0].player.developmentFocus,undefined);
  assert.equal(setPlayerDevelopmentFocus(original,"player-1","invalid").ok,false);
});

test("evolui atributos após semanas e respeita o potencial",()=>{
  const original=career({developmentFocus:"shooting"});
  const baseline=processCareerDevelopment(original,{fromDate:"2027-01-01",toDate:"2027-01-08"});
  const baselineFinishing=baseline.career.playerMarketState.players[0].player.attributes.finishing;
  const result=processCareerDevelopment(original,{fromDate:"2027-01-01",toDate:"2027-12-31"});
  assert.equal(result.ok,true);
  const player=result.career.playerMarketState.players[0].player;
  assert.ok(player.attributes.finishing>baselineFinishing);
  assert.ok(player.overall>=60);
  assert.ok(player.overall<=player.potential);
  assert.equal(result.summary.weeksProcessed,52);
  assert.ok(result.summary.attributeGains>0);
  assert.equal(original.playerMarketState.players[0].player.attributes,undefined);
});

test("jogador no potencial não recebe evolução artificial",()=>{
  const original=career({overall:75,potential:75,developmentFocus:"balanced"});
  const result=processCareerDevelopment(original,{fromDate:"2027-01-01",toDate:"2027-03-01"});
  const player=result.career.playerMarketState.players[0].player;
  assert.equal(player.overall,75);
  assert.equal(result.summary.attributeGains,0);
});

test("envelhece uma vez por virada de ano e usa idade na progressão",()=>{
  const original=career({age:22});
  const first=processCareerDevelopment(original,{fromDate:"2027-12-30",toDate:"2028-01-02"});
  assert.equal(first.career.playerMarketState.players[0].player.age,23);
  const second=processCareerDevelopment(first.career,{fromDate:"2028-01-02",toDate:"2028-01-05"});
  assert.equal(second.career.playerMarketState.players[0].player.age,23);
  assert.equal(second.summary.playersAged,0);
});

test("não processa posições desconhecidas nem inventa seus atributos",()=>{
  const original=career({position:"UNK",overall:60,potential:70});
  const result=processCareerDevelopment(original,{fromDate:"2027-01-01",toDate:"2027-02-01"});
  const player=result.career.playerMarketState.players[0].player;
  assert.equal(player.attributes,undefined);
  assert.equal(player.overall,60);
});

test("rejeita datas inválidas e não retrocede a carreira",()=>{
  const original=career({});
  assert.equal(processCareerDevelopment(original,{fromDate:"2027-01-10",toDate:"2027-01-01"}).ok,false);
  assert.equal(processCareerDevelopment(original,{fromDate:"invalid",toDate:"2027-01-01"}).ok,false);
});


test("intensidade intensa acelera o progresso técnico e descanso não treina",()=>{
 const base=career({developmentFocus:"shooting"});
 const intense=setPlayerTrainingIntensity(base,"player-1","intense").career;
 const rest=setPlayerTrainingIntensity(base,"player-1","rest").career;
 const a=processCareerDevelopment(intense,{fromDate:"2027-01-01",toDate:"2027-03-01"}).career.playerMarketState.players[0].player;
 const b=processCareerDevelopment(rest,{fromDate:"2027-01-01",toDate:"2027-03-01"}).career.playerMarketState.players[0].player;
 const sum=p=>Object.values(p.developmentProgress).reduce((total,value)=>total+Number(value||0),0);
 assert.ok(sum(a)>sum(b));
 assert.equal(rest.playerMarketState.players[0].player.trainingIntensity,"rest");
 assert.equal(base.playerMarketState.players[0].player.trainingIntensity,undefined);
});

test("intensidades oferecem recuperação e desgaste progressivos",()=>{
 const base=career({physicalCondition:60});
 const after=(intensity)=>processCareerDevelopment(setPlayerTrainingIntensity(base,"player-1",intensity).career,{fromDate:"2027-01-01",toDate:"2027-01-08"}).career.playerMarketState.players[0].player.physicalCondition;
 assert.equal(after("intense"),55.1);
 assert.equal(after("moderate"),61.4);
 assert.equal(after("light"),67);
 assert.equal(after("rest"),81);
});

test("descanso recupera condição e treino intenso gera desgaste diário",()=>{
 const original=career({physicalCondition:60,trainingIntensity:"rest"});
 const rested=processCareerDevelopment(original,{fromDate:"2027-01-01",toDate:"2027-01-08"}).career.playerMarketState.players[0].player;
 const intenseCareer=setPlayerTrainingIntensity(original,"player-1","intense").career;
 const intense=processCareerDevelopment(intenseCareer,{fromDate:"2027-01-01",toDate:"2027-01-08"}).career.playerMarketState.players[0].player;
 assert.ok(rested.physicalCondition>60);
 assert.ok(intense.physicalCondition<60);
 assert.ok(rested.physicalCondition<=100&&rested.physicalCondition>=0);
 assert.ok(intense.physicalCondition<=100&&intense.physicalCondition>=0);
});

test("minutos disputados aplicam desgaste somente ao atleta do clube e não ao reserva",()=>{
 const original=career({physicalCondition:100});
 const updated=applyMatchFatigue(original,[
  {id:"player-1",teamId:"club",minutesPlayed:90},
  {id:"bench",teamId:"club",minutesPlayed:0},
  {id:"opponent",teamId:"other",minutesPlayed:90}
 ],"match-1","2027-01-10T12:00:00.000Z");
 const player=updated.playerMarketState.players[0].player;
 assert.equal(player.physicalCondition,87.9);
 assert.equal(player.lastMatchFatigue.minutesPlayed,90);
 assert.equal(original.playerMarketState.players[0].player.physicalCondition,100);
});

test("desgaste nunca ultrapassa os limites de condição física",()=>{
 const exhausted=career({physicalCondition:1});
 const fatigued=applyMatchFatigue(exhausted,[{id:"player-1",teamId:"club",minutesPlayed:90}]);
 assert.equal(fatigued.playerMarketState.players[0].player.physicalCondition,0);
 const rested=processCareerDevelopment(career({physicalCondition:99,trainingIntensity:"rest"}),{fromDate:"2027-01-01",toDate:"2027-01-10"});
 assert.equal(rested.career.playerMarketState.players[0].player.physicalCondition,100);
});


test("intensidade permanece salva após reconstruir o motor e reabrir a carreira",()=>{
 const original=career({trainingIntensity:"moderate"});
 const changed=setPlayerTrainingIntensity(original,"player-1","intense");
 assert.equal(changed.ok,true);
 const reloaded=createPlayerMarketEngine([],changed.career.playerMarketState);
 assert.equal(reloaded.getClubRoster("club").find(player=>player.id==="player-1").trainingIntensity,"intense");
 const reopenedCareer={...changed.career};
 const reopenedEngine=createPlayerMarketEngine([],reopenedCareer.playerMarketState);
 assert.equal(reopenedEngine.getClubRoster("club").find(player=>player.id==="player-1").trainingIntensity,"intense");
});


test("treinamento coletivo acrescenta evolução no grupo de atributos escolhido",()=>{
 const base=career({developmentFocus:"shooting"});
 const physical=setCareerCollectiveTrainingPlan(base,"physical");
 const attack=setCareerCollectiveTrainingPlan(base,"attack");
 assert.equal(physical.ok,true);
 const a=processCareerDevelopment(physical.career,{fromDate:"2027-01-01",toDate:"2027-02-01"}).career.playerMarketState.players[0].player;
 const b=processCareerDevelopment(attack.career,{fromDate:"2027-01-01",toDate:"2027-02-01"}).career.playerMarketState.players[0].player;
 assert.equal(processCareerDevelopment(physical.career,{fromDate:"2027-01-01",toDate:"2027-02-01"}).summary.collectivePlan,"physical");
 assert.notDeepEqual(a.developmentProgress,b.developmentProgress,JSON.stringify({a:a.developmentProgress,b:b.developmentProgress,physical:a.attributes,attack:b.attributes}));
 assert.equal(physical.career.playerDevelopment.collectivePlan,"physical");
 assert.equal(base.playerDevelopment,undefined);
});

test("comissão técnica avançada melhora o progresso e configurações são validadas",()=>{
 const base=career({developmentFocus:"shooting"});
 const basic=setCareerStaffLevel(base,"basic");
 const advanced=setCareerStaffLevel(base,"advanced");
 assert.equal(basic.ok,true);
 assert.equal(advanced.ok,true);
 const a=processCareerDevelopment(basic.career,{fromDate:"2027-01-01",toDate:"2027-02-01"}).career.playerMarketState.players[0].player;
 const b=processCareerDevelopment(advanced.career,{fromDate:"2027-01-01",toDate:"2027-02-01"}).career.playerMarketState.players[0].player;
 assert.ok(b.developmentProgress.finishing>a.developmentProgress.finishing);
 assert.equal(advanced.career.playerDevelopment.staffLevel,"advanced");
 assert.equal(setCareerStaffLevel(base,"impossible").ok,false);
 assert.equal(setCareerCollectiveTrainingPlan(base,"impossible").ok,false);
});
