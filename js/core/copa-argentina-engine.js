import { createMatchEngine } from "./match-engine.js";

const COMPETITION_ID = "copa-argentina-2027";
const FIRST_ROUND = [
  ["san-lorenzo","kimberley"],["huracan","gimnasia-chivilcoy"],
  ["boca-juniors","atenas-rio-cuarto"],["river-plate","sol-de-america-formosa"],
  ["racing-club","cipolletti"],["independiente","defensores-villa-ramallo"],
  ["argentinos-juniors","sportivo-italiano"],["platense","berazategui"],
  ["lanus","olimpo"],["banfield","talleres-re"],
  ["estudiantes","arsenal"],["gimnasia-la-plata","excursionistas"],
  ["belgrano","sacachispas"],["talleres","lujan"],
  ["newells-old-boys","canuelas"],["rosario-central","douglas-haig"],
  ["velez-sarsfield","san-martin-formosa"],["tigre","alvarado"],
  ["godoy-cruz","colegiales"],["union-santa-fe","temperley"],
  ["sarmiento","deportivo-maipu"],["aldosivi","almirante-brown"],
  ["deportivo-madryn","gimnasia-y-tiro"],["defensa-y-justicia","colon"],
  ["deportivo-riestra","gimnasia-jujuy"],["barracas-central","atlanta"],
  ["independiente-rivadavia","tristan-suarez"],["gimnasia-mendoza","ferrocarril-midland"],
  ["central-cordoba","deportivo-camioneros"],["atletico-tucuman","ciudad-bolivar"],
  ["estudiantes-rio-cuarto","ferro-carril-oeste"],["instituto","deportivo-moron"]
];
const ROUNDS = [
  { id:"32avos", name:"32 avos de final", count:32, dates:["2027-01-20","2027-01-27","2027-02-03","2027-02-10","2027-02-17","2027-02-24"] },
  { id:"16avos", name:"16 avos de final", count:16, dates:["2027-03-17","2027-03-24","2027-03-31"] },
  { id:"oitavas", name:"Oitavas de final", count:8, dates:["2027-04-21","2027-04-28"] },
  { id:"quartas", name:"Quartas de final", count:4, dates:["2027-07-14"] },
  { id:"semifinal", name:"Semifinais", count:2, dates:["2027-10-13"] },
  { id:"final", name:"Final", count:1, dates:["2027-12-05"] }
];
function hasScore(result) { return Boolean(result && Number.isInteger(result.homeGoals) && Number.isInteger(result.awayGoals)); }
function winner(match, results) {
  const result = results.get(match.id);
  if (!hasScore(result)) return null;
  if (result.homeGoals !== result.awayGoals) return result.homeGoals > result.awayGoals ? match.home : match.away;
  if (Number.isInteger(result.homePenalties) && Number.isInteger(result.awayPenalties) && result.homePenalties !== result.awayPenalties) {
    return result.homePenalties > result.awayPenalties ? match.home : match.away;
  }
  return null;
}
export function createCopaArgentinaSeasonEngine({ seasonYear = 2027, teams = [], savedResults = [] } = {}) {
  if (!Number.isInteger(seasonYear) || seasonYear < 2027 || teams.length !== 64 ||
      new Set(teams.map(team => team.id)).size !== 64 || teams.some(team => !team?.id || !team?.name)) {
    throw new TypeError("A Copa Argentina exige 64 clubes válidos e sem duplicidade.");
  }
  const names = new Map(teams.map(team => [team.id, team.name]));
  if (FIRST_ROUND.some(([home,away]) => !names.has(home) || !names.has(away))) {
    throw new TypeError("Há clubes do sorteio da Copa Argentina ausentes do catálogo.");
  }
  const matchEngine = createMatchEngine(savedResults);
  const resultMap = () => new Map(matchEngine.getResults().map(result => [result.matchId, result]));
  const initial = FIRST_ROUND.map(([home,away],index) => ({
    id: `${COMPETITION_ID}-${seasonYear}-32avos-${index+1}`,
    competitionId: COMPETITION_ID, seasonYear, round: 1, phase: "32avos", phaseRound: 1,
    roundName: "32 avos de final", matchNumber: index+1,
    home, away, homeName: names.get(home), awayName: names.get(away),
    date: ROUNDS[0].dates[index % ROUNDS[0].dates.length],
    dateSource: "draw-confirmed; dates-generated-pending-official-schedule",
    neutralVenue: true, homeAdvantage: false, allowPenalties: true,
    status: "scheduled", homeGoals: null, awayGoals: null
  }));
  function buildRounds(results = resultMap()) {
    const rounds = [initial];
    for (let roundIndex=1; roundIndex<ROUNDS.length; roundIndex++) {
      const previous = rounds[roundIndex-1];
      if (!previous.every(match => winner(match,results))) break;
      const advancing = previous.map(match => winner(match,results));
      const config = ROUNDS[roundIndex];
      const matches = [];
      for (let i=0;i<config.count;i++) {
        const home=advancing[i*2], away=advancing[i*2+1];
        matches.push({
          id:`${COMPETITION_ID}-${seasonYear}-${config.id}-${i+1}`,
          competitionId:COMPETITION_ID, seasonYear, round:roundIndex+1,
          phase:config.id, phaseRound:roundIndex+1, roundName:config.name,
          matchNumber:i+1, home, away, homeName:names.get(home), awayName:names.get(away),
          date:config.dates[i % config.dates.length],
          dateSource:"game-generated-calendar-pending-official-schedule",
          neutralVenue:true, homeAdvantage:false, allowPenalties:true,
          status:"scheduled", homeGoals:null, awayGoals:null
        });
      }
      rounds.push(matches);
    }
    return rounds;
  }
  function available(results=resultMap()) {
    return buildRounds(results).flat().map(match=>({
      ...match, ...(results.has(match.id)?{...results.get(match.id),status:"played"}:{})
    }));
  }
  function getProgress() {
    const results=resultMap(), rounds=buildRounds(results);
    const phases=ROUNDS.map((config,index)=>{
      const matches=rounds[index]??[];
      const completed=matches.length===config.count && matches.every(match=>winner(match,results));
      return {id:config.id,name:config.name,state:!matches.length?"pending":completed?"completed":matches.some(match=>hasScore(results.get(match.id)))?"in-progress":"scheduled",
        matches:matches.map(match=>({...match,...(results.has(match.id)?{...results.get(match.id),status:"played"}:{})})),
        champion:index===ROUNDS.length-1&&completed?winner(matches[0],results):null};
    });
    const played=results.size;
    const champion=phases.at(-1).champion;
    return {competitionId:COMPETITION_ID,seasonYear,totalMatches:63,matchesPlayed:played,competitionComplete:Boolean(champion),champion,
      phases,finalRanking:champion?[champion]:null};
  }
  function recordMatchResult(matchId,input) {
    const match=available().find(item=>item.id===matchId);
    if(!match)return {ok:false,reason:"match-not-available"};
    if(match.allowPenalties) {
      const hasPens=Number.isInteger(input?.homePenalties)||Number.isInteger(input?.awayPenalties);
      if(input?.homeGoals===input?.awayGoals&&!hasPens)return {ok:false,reason:"draw-requires-penalties"};
      if(input?.homeGoals!==input?.awayGoals&&hasPens)return {ok:false,reason:"penalties-require-draw"};
      if(hasPens&&(!Number.isInteger(input.homePenalties)||!Number.isInteger(input.awayPenalties)||input.homePenalties===input.awayPenalties))return {ok:false,reason:"invalid-penalties"};
    }
    return matchEngine.record(match,input);
  }
  return Object.freeze({
    getFixtures:()=>initial.map(match=>({...match})), getAvailableMatches:()=>available(),
    recordMatchResult, getResults:()=>matchEngine.getResults(), getProgress,
    getGroups:()=>[{id:"fase-final",name:"Fase final — 64 clubes",clubIds:teams.map(team=>team.id)}],
    getStandings:()=>[], getTopScorers:()=>[],
    getStatistics:()=>({totalMatches:63,matchesPlayed:matchEngine.getResults().length}),
    getRules:()=>({format:"64 clubes, seis fases eliminatórias em jogo único; todos os jogos em campo neutro e empate decidido por pênaltis.",
      participants:{primeraDivision:30,primeraNacional:15,primeraB:5,primeraC:4,federalA:10},
      rounds:ROUNDS.map(({id,name,count})=>({id,name,matches:count})),singleMatch:true,neutralVenue:true,penaltiesOnDraw:true}),
    getNationalPlaces:()=>{const progress=getProgress();return {status:progress.champion?"completed":"awaiting-completion",
      places:{copaLibertadores2028:{clubs:progress.champion?[progress.champion]:[],required:1,status:progress.champion?"champion-direct-qualification":"pending",source:"Campeão da Copa Argentina 2027."}}};},
    getCoverage:()=>"Copa Argentina 2027: 64 clubes, 32 avos, 16 avos, oitavas, quartas, semifinais e final; 63 jogos em campo neutro, com pênaltis em caso de empate. Confrontos de 32 avos importados do sorteio; datas das fases posteriores geradas até publicação oficial."
  });
}
