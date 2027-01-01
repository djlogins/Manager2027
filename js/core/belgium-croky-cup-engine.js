import { createMatchEngine } from "./match-engine.js";

const validScore = value => Number.isInteger(value) && value >= 0;
const makeMatch = (id, round, phase, home, away, date, leg = 1) => ({
  id, round, phase, home, away, date:date.replace(/^2026-/,`${seasonYear-1}-`), leg, status:"scheduled", competitionId:"belgium-croky-cup-2026-27", allowPenalties:true, ...(phase!=="preliminary"?{allowExtraTime:true}:{}), ...(phase==="semi-final"?{allowExtraTimeOnAggregateTie:true}:{})
});

export function createBelgiumCupSeasonEngine({seasonYear=2027,teams=[],savedResults=[]}={}) {
  const id="belgium-croky-cup-2026-27";
  const results=new Map(savedResults.filter(r=>r?.matchId&&validScore(r.homeGoals)&&validScore(r.awayGoals)).map(r=>[r.matchId,{...r}]));
  const fixtures=[];
  const sorted=[...teams];
  const firstRound=[];
  // Restrição deliberada do Manager2027: somente os 18 clubes da divisão 1.
  // Dois jogos preliminares reduzem a chave a 16; os outros 14 recebem bye.
  for(let i=0;i<2;i++) firstRound.push(makeMatch(`${id}-${seasonYear}-preliminary-${i+1}`,1,"preliminary",sorted[i*2].id,sorted[i*2+1].id,"2026-10-17"));
  fixtures.push(...firstRound);
  let round16=[],quarter=[],semi=[],final=null;
  const matchEngine=createMatchEngine(savedResults);
  const resultById=()=>new Map(matchEngine.getResults().map(r=>[r.matchId,r]));
  function winner(match) {
    const r=resultById().get(match.id); if(!r)return null;
    const h=r.homeGoals+(r.extraTimeHomeGoals??0),a=r.awayGoals+(r.extraTimeAwayGoals??0);
    if(h!==a)return h>a?match.home:match.away;
    if(Number.isInteger(r.homePenalties)&&Number.isInteger(r.awayPenalties)&&r.homePenalties!==r.awayPenalties)return r.homePenalties>r.awayPenalties?match.home:match.away;
    return null;
  }
  function aggregateWinner(tieIndex) {
    const games=fixtures.filter(m=>m.phase==="semi-final"&&m.tieIndex===tieIndex).sort((a,b)=>a.leg-b.leg);
    if(games.length!==2||games.some(m=>!resultById().has(m.id)))return null;
    const [a,b]=games,ra=resultById().get(a.id),rb=resultById().get(b.id);
    const home=ra.homeGoals+rb.awayGoals+(rb.extraTimeAwayGoals??0);
    const away=ra.awayGoals+rb.homeGoals+(rb.extraTimeHomeGoals??0);
    if(home!==away)return home>away?a.home:a.away;
    if(Number.isInteger(rb.homePenalties)&&Number.isInteger(rb.awayPenalties)&&rb.homePenalties!==rb.awayPenalties)return rb.homePenalties>rb.awayPenalties?b.home:b.away;
    return null;
  }
  function ensureKnockouts() {
    if(!firstRound.every(m=>winner(m)))return;
    if(!round16.length) {
      const entrants=[...sorted.slice(4).map(t=>t.id),...firstRound.map(winner)];
      const unique=entrants.filter((v,i,a)=>a.indexOf(v)===i).slice(0,16);
      while(unique.length<16) unique.push(sorted[unique.length].id);
      round16=Array.from({length:8},(_,i)=>makeMatch(`${id}-${seasonYear}-round16-${i+1}`,2,"round-of-16",unique[i*2],unique[i*2+1],"2026-12-05"));
      fixtures.push(...round16);
    }
    if(!round16.every(m=>winner(m)))return;
    if(!quarter.length) {
      const w=round16.map(winner);
      quarter=Array.from({length:4},(_,i)=>makeMatch(`${id}-${seasonYear}-quarter-${i+1}`,3,"quarter-final",w[i*2],w[i*2+1],"2027-02-03"));
      fixtures.push(...quarter);
    }
    if(!quarter.every(m=>winner(m)))return;
    if(!semi.length) {
      const w=quarter.map(winner);
      semi=[[w[0],w[3]],[w[1],w[2]]].flatMap(([home,away],i)=>[
        {...makeMatch(`${id}-${seasonYear}-semi-${i+1}-1`,4,"semi-final",away,home,"2027-03-03",1),tieIndex:i},
        {...makeMatch(`${id}-${seasonYear}-semi-${i+1}-2`,4,"semi-final",home,away,"2027-04-21",2),tieIndex:i}
      ]);
      fixtures.push(...semi);
    }
    if(!semi.every(m=>resultById().has(m.id)))return;
    const winners=[aggregateWinner(0),aggregateWinner(1)];
    if(!winners.every(Boolean))return;
    if(!final) {final=makeMatch(`${id}-${seasonYear}-final`,5,"final",winners[0],winners[1],"2027-05-29");fixtures.push(final);}
  }
  function getFixtures(){ensureKnockouts();return fixtures.map(m=>({...m,...(resultById().has(m.id)?{...resultById().get(m.id),status:"played"}:{})}));}
  function recordMatchResult(matchId,input) {
    const match=getFixtures().find(m=>m.id===matchId);if(!match)return {ok:false,reason:"match-not-found"};
    if(!validScore(input?.homeGoals)||!validScore(input?.awayGoals))return {ok:false,reason:"invalid-score"};
    const tie=match.phase==="semi-final"&&match.leg===2?fixtures.find(m=>m.phase==="semi-final"&&m.tieIndex===match.tieIndex&&m.leg===1):null;
    let needsExtra=false,needsPens=false;
    if(match.phase==="preliminary"&&input.homeGoals===input.awayGoals)needsPens=true;
    if(["round-of-16","quarter-final","final"].includes(match.phase)&&input.homeGoals===input.awayGoals){needsExtra=!validScore(input.extraTimeHomeGoals)||!validScore(input.extraTimeAwayGoals);if(!needsExtra&&input.homeGoals+input.extraTimeHomeGoals===input.awayGoals+input.extraTimeAwayGoals)needsPens=true;}
    
    if(tie&&resultById().has(tie.id)){
      const prior=resultById().get(tie.id),home=prior.homeGoals+input.awayGoals,away=prior.awayGoals+input.homeGoals;
      if(home===away){needsExtra=!validScore(input.extraTimeHomeGoals)||!validScore(input.extraTimeAwayGoals);if(!needsExtra&&home+input.extraTimeAwayGoals===away+input.extraTimeHomeGoals)needsPens=true;}
    }
    if(needsExtra)return {ok:false,reason:"extra-time-required"};
    if(needsPens&&(!Number.isInteger(input.homePenalties)||!Number.isInteger(input.awayPenalties)||input.homePenalties===input.awayPenalties))return {ok:false,reason:"penalties-required"};
    const result=matchEngine.record(match,input);if(result.ok)ensureKnockouts();return result;
  }
  function getProgress(){const all=getFixtures(),last=all.find(m=>m.phase==="final"),complete=!!last&&resultById().has(last.id);return {competitionId:id,seasonYear,totalMatches:all.length,matchesPlayed:resultById().size,competitionComplete:complete,champion:complete?winner(last):null,finalRanking:null,relegated:[]};}
  return Object.freeze({getFixtures,getAvailableMatches:getFixtures,recordMatchResult,getResults:()=>matchEngine.getResults(),getProgress,getStandings:()=>[],getTopScorers:()=>[],getStatistics:()=>({totalMatches:getFixtures().length,matchesPlayed:resultById().size}),getGroups:()=>[{id:"cup",name:"Croky Cup",clubIds:sorted.map(t=>t.id)}],getRules:()=>({format:"Eliminação direta; semifinais em ida e volta; final única.",officialStages:"1/16 avos, oitavas, quartas, semifinais e final.",adaptation:"Somente os 18 clubes da Jupiler Pro League são cadastrados; eliminatórias amadoras e de divisões inferiores não são simuladas.",extraTime:"A partir da quarta rodada; 2 x 15 minutos.",penalties:"Sem prorrogação até a terceira rodada; pênaltis. A partir da quarta, prorrogação e pênaltis.",semiFinals:{legs:2,awayGoals:false,extraTimeOnAggregateTie:true,penaltiesAfterExtraTime:true},final:{legs:1,extraTime:true,penaltiesAfterExtraTime:true}}),getNationalPlaces:()=>({status:getProgress().competitionComplete?"provisional-awaiting-UEFA-admission":"awaiting-cup-completion",europeanLeaguePlayoffRound:"play-off-round",qualification:"Campeão da Croky Cup recebe vaga na Europa League 2027/28, sujeita à redistribuição UEFA."}),getCoverage:()=>"18 clubes da elite; duas eliminatórias preliminares adaptadas, oitavas, quartas, semifinais em ida e volta e final única."});
}
