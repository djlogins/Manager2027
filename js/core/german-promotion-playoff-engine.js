import { createMatchEngine } from "./match-engine.js";

const unique = values => [...new Set((values ?? []).filter(Boolean))];
function winnerFromAggregate(first, second, teams) {
  if (!first || !second) return null;
  const totals = new Map([[teams[0], 0], [teams[1], 0]]);
  totals.set(first.home, totals.get(first.home) + first.homeGoals + (first.extraTimeHomeGoals ?? 0));
  totals.set(first.away, totals.get(first.away) + first.awayGoals + (first.extraTimeAwayGoals ?? 0));
  totals.set(second.home, totals.get(second.home) + second.homeGoals + (second.extraTimeHomeGoals ?? 0));
  totals.set(second.away, totals.get(second.away) + second.awayGoals + (second.extraTimeAwayGoals ?? 0));
  const [a,b] = teams;
  if (totals.get(a) !== totals.get(b)) return totals.get(a) > totals.get(b) ? a : b;
  if (Number.isInteger(second.homePenalties) && Number.isInteger(second.awayPenalties) && second.homePenalties !== second.awayPenalties) {
    return second.homePenalties > second.awayPenalties ? second.home : second.away;
  }
  return null;
}

/** Playoff oficial alemão em duas partidas, sem regra de gol fora. */
export function createGermanPromotionPlayoffEngine({ competitionId, seasonYear = 2027, participants = [], savedResults = [] } = {}) {
  if (!["germany-bundesliga-playoff-2026-27", "germany-2-bundesliga-playoff-2026-27"].includes(competitionId) ||
      !Array.isArray(participants) || participants.length !== 2 || unique(participants).length !== 2) {
    throw new TypeError("Playoff alemão exige dois clubes distintos e um identificador válido.");
  }
  const [challenger, incumbent] = participants;
  const matchEngine = createMatchEngine(savedResults);
  const firstDate = competitionId === "germany-bundesliga-playoff-2026-27" ? `${seasonYear}-05-20` : `${seasonYear}-05-21`;
  const secondDate = competitionId === "germany-bundesliga-playoff-2026-27" ? `${seasonYear}-05-25` : `${seasonYear}-05-26`;
  const fixtures = [
    { id: `${competitionId}-first-leg-${seasonYear}`, competitionId, seasonYear, phase:"playoff", round:1, home:challenger, away:incumbent, date:firstDate, status:"scheduled", requiresWinner:false },
    { id: `${competitionId}-second-leg-${seasonYear}`, competitionId, seasonYear, phase:"playoff", round:2, home:incumbent, away:challenger, date:secondDate, status:"scheduled", requiresWinner:true, allowExtraTime:true, allowExtraTimeOnAggregateTie:true, allowPenalties:true }
  ];
  const resultFor = match => matchEngine.getResults().find(item => item.matchId === match.id) ?? null;
  const progress = () => {
    const first = resultFor(fixtures[0]), second = resultFor(fixtures[1]);
    const winner = winnerFromAggregate(first, second, participants);
    const matchesPlayed = Number(Boolean(first)) + Number(Boolean(second));
    return { competitionId, seasonYear, totalMatches:2, matchesPlayed, competitionComplete:Boolean(winner),
      champion:winner, runnerUp:winner ? participants.find(id=>id!==winner) : null,
      finalRanking:winner ? [winner,participants.find(id=>id!==winner)] : null,
      phases:[{id:"playoff",name:"Playoff de acesso/permanência — ida e volta",state:winner?"completed":matchesPlayed?"in-progress":"scheduled",
        matches:fixtures.map(match=>({...match,...(resultFor(match)?{...resultFor(match),status:"played"}:{})}))}] };
  };
  return Object.freeze({
    getFixtures:()=>fixtures.map(match=>({...match})),
    getAvailableMatches:()=>fixtures.map(match=>({...match,...(resultFor(match)?{...resultFor(match),status:"played"}:{})})),
    recordMatchResult:(id,input)=>{
      const match=fixtures.find(item=>item.id===id);
      if(!match)return {ok:false,reason:"match-not-available"};
      if(match.round===2 && !resultFor(fixtures[0]))return {ok:false,reason:"first-leg-required"};
      if(!Number.isInteger(input?.homeGoals)||input.homeGoals<0||!Number.isInteger(input?.awayGoals)||input.awayGoals<0)return {ok:false,reason:"invalid-score"};
      if(match.round===1 && (input.homePenalties!==undefined||input.awayPenalties!==undefined))return {ok:false,reason:"penalties-not-allowed"};
      if(match.round===2){
        const first=resultFor(fixtures[0]);
        const firstTotals=new Map([[participants[0],0],[participants[1],0]]);
        firstTotals.set(fixtures[0].home,firstTotals.get(fixtures[0].home)+first.homeGoals);
        firstTotals.set(fixtures[0].away,firstTotals.get(fixtures[0].away)+first.awayGoals);
        const currentTotals=new Map(firstTotals);
        currentTotals.set(match.home,currentTotals.get(match.home)+input.homeGoals);
        currentTotals.set(match.away,currentTotals.get(match.away)+input.awayGoals);
        const tiedAfterRegulation=currentTotals.get(participants[0])===currentTotals.get(participants[1]);
        const hasExtraTime=Number.isInteger(input.extraTimeHomeGoals)&&Number.isInteger(input.extraTimeAwayGoals);
        if(tiedAfterRegulation&&!hasExtraTime)return {ok:false,reason:"extra-time-required"};
        if(!tiedAfterRegulation&&(input.extraTimeHomeGoals!==undefined||input.extraTimeAwayGoals!==undefined||input.homePenalties!==undefined||input.awayPenalties!==undefined))return {ok:false,reason:"extra-time-not-required"};
        if(hasExtraTime){
          const extraTotals=new Map(currentTotals);
          extraTotals.set(match.home,extraTotals.get(match.home)+input.extraTimeHomeGoals);
          extraTotals.set(match.away,extraTotals.get(match.away)+input.extraTimeAwayGoals);
          const tiedAfterExtraTime=extraTotals.get(participants[0])===extraTotals.get(participants[1]);
          if(tiedAfterExtraTime&&(!Number.isInteger(input.homePenalties)||!Number.isInteger(input.awayPenalties)||input.homePenalties===input.awayPenalties))return {ok:false,reason:"penalties-required"};
          if(!tiedAfterExtraTime&&(input.homePenalties!==undefined||input.awayPenalties!==undefined))return {ok:false,reason:"penalties-not-required"};
        }
      }
      return matchEngine.record(match,input);
    },
    getResults:()=>matchEngine.getResults(),getProgress:progress,
    getGroups:()=>[{id:"playoff",name:"Playoff",clubIds:participants}],
    getStandings:()=>[],getTopScorers:()=>[],getStatistics:()=>({totalMatches:2,matchesPlayed:progress().matchesPlayed}),
    getRules:()=>({format:"Duas partidas, ida e volta; sem regra de gol fora. Empate no agregado após 90 minutos: prorrogação; persistindo, pênaltis.",participants}),
    getNationalPlaces:()=>({status:progress().competitionComplete?"completed":"awaiting-playoff",places:{promotionPlayoff:{clubs:progress().finalRanking??[],required:1,status:progress().competitionComplete?"decided":"pending"}}})
  });
}
