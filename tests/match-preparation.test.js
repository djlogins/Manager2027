import test from"node:test";import assert from"node:assert/strict";import{createMatchPreparation,validateMatchPreparation,getFormationSlots,getMatchPreparationFormations,getFormationPositionSlots,swapMatchPreparationPlayers}from"../js/core/match-preparation.js";const players=Array.from({length:18},(_,i)=>({id:"p"+i,name:"Jogador "+i,position:i===0?"GOL":i<5?"ZAG":i<11?"MEI":"ATA",overall:60+i,shirtNumber:i+1,selectable:true,currentClubId:"vasco"}));test("lista formações táticas",()=>{assert.ok(getMatchPreparationFormations().includes("4-3-3"));assert.equal(getFormationSlots("3-5-2").length,11);});test("sugere onze titulares válidos",()=>{const p=createMatchPreparation({players});assert.equal(p.playerIds.length,11);assert.equal(validateMatchPreparation(p,players).ok,true);});test("impede duplicidade",()=>{const p=createMatchPreparation({players});p.playerIds[1]=p.playerIds[0];assert.equal(validateMatchPreparation(p,players).reason,"duplicate-player");});test("não inventa titulares para elenco incompleto",()=>{const p=createMatchPreparation({players:players.slice(0,5)});assert.equal(validateMatchPreparation(p,players.slice(0,5)).reason,"incomplete-lineup");});test("preserva formação e instruções",()=>{const p=createMatchPreparation({players,formation:"4-2-3-1",tactics:{mentality:"attacking",tempo:"fast"}});assert.equal(p.formation,"4-2-3-1");assert.equal(p.tactics.tempo,"fast");});
test("troca a posição entre dois titulares",()=>{const p=createMatchPreparation({players});const before=[...p.playerIds];const swapped=swapMatchPreparationPlayers(p,before[1],before[2]);assert.equal(swapped.playerIds[1],before[2]);assert.equal(swapped.playerIds[2],before[1]);});
test("substitui titular por reserva e envia o titular ao banco",()=>{const p=createMatchPreparation({players});const reserve=players.find(x=>!p.playerIds.includes(x.id));assert.ok(reserve);const starter=p.playerIds[1];const swapped=swapMatchPreparationPlayers(p,reserve.id,starter);assert.equal(swapped.playerIds[1],reserve.id);assert.ok(!swapped.playerIds.includes(starter));});
test("permite iniciar a troca pelo reserva ou pelo titular",()=>{const p=createMatchPreparation({players});const reserve=players.find(x=>!p.playerIds.includes(x.id));const starter=p.playerIds[2];assert.deepEqual(swapMatchPreparationPlayers(p,reserve.id,starter).playerIds,swapMatchPreparationPlayers(p,starter,reserve.id).playerIds);});

test("define posições específicas para cada vaga da formação",()=>{assert.deepEqual(getFormationPositionSlots("4-3-3"),["GOL","LE","ZAG","ZAG","LD","VOL","MC","MEI","PE","ATA","PD"]);});
test("prioriza atletas na posição natural antes de recorrer a outras funções",()=>{const positions=getFormationPositionSlots("4-3-3");const squad=positions.map((position,i)=>({id:"natural-"+i,name:"Natural "+position,position,overall:55+i,currentClubId:"vasco"}));squad.push({id:"high-zag",name:"Zagueiro nota alta",position:"ZAG",overall:99,currentClubId:"vasco"});const preparation=createMatchPreparation({players:squad});const chosen=preparation.playerIds.map(id=>squad.find(player=>player.id===id));assert.deepEqual(chosen.map(player=>player.position),positions);});
test("mantém posições originais de lateral, volante e pontas no 4-2-3-1",()=>{assert.deepEqual(getFormationPositionSlots("4-2-3-1"),["GOL","LE","ZAG","ZAG","LD","VOL","VOL","MEI","PE","PD","ATA"]);});

test("preserva a troca de posição entre titulares de funções diferentes",()=>{
 const p=createMatchPreparation({players});
 const before=[...p.playerIds];
 const swapped=swapMatchPreparationPlayers(p,before[1],before[8]);
 const rerendered=createMatchPreparation({players,formation:swapped.formation,playerIds:swapped.playerIds,tactics:swapped.tactics});
 assert.equal(rerendered.playerIds[1],before[8]);
 assert.equal(rerendered.playerIds[8],before[1]);
 assert.equal(validateMatchPreparation(rerendered,players).ok,true);
});
test("preserva a substituição por reserva mesmo quando a posição natural é diferente",()=>{
 const p=createMatchPreparation({players});
 const reserve=players.find(x=>!p.playerIds.includes(x.id));
 const starter=p.playerIds[8];
 const swapped=swapMatchPreparationPlayers(p,reserve.id,starter);
 const rerendered=createMatchPreparation({players,formation:swapped.formation,playerIds:swapped.playerIds,tactics:swapped.tactics});
 assert.equal(rerendered.playerIds[8],reserve.id);
 assert.equal(rerendered.playerIds.includes(starter),false);
 assert.equal(validateMatchPreparation(rerendered,players).ok,true);
});

test("não considera elegível jogador sem vínculo atual com o clube",()=>{
 const squad=[...players,{id:"former-player",name:"Sem vínculo",position:"ATA",overall:99,currentClubId:null}];
 const prep=createMatchPreparation({players:squad});
 assert.equal(prep.playerIds.includes("former-player"),false);
 const invalid={...prep,playerIds:prep.playerIds.map((id,index)=>index===10?"former-player":id)};
 assert.equal(validateMatchPreparation(invalid,squad).reason,"unavailable-player");
});
test("substituição por reserva relacionado e elegível mantém os onze válidos",()=>{
 const prep=createMatchPreparation({players});
 const reserve=players.find(player=>!prep.playerIds.includes(player.id));
 const updated=swapMatchPreparationPlayers(prep,reserve.id,prep.playerIds[10]);
 const result=validateMatchPreparation(updated,players);
 assert.equal(result.ok,true);
 assert.equal(result.players.length,11);
 assert.equal(updated.playerIds.includes(reserve.id),true);
});
