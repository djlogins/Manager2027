import { mineiro2027Clubs } from "../data/brazilian-state-competitions.js";
import { createMatchEngine } from "./match-engine.js";

const ID = "mineiro-2027";
const CLUBS = new Map(mineiro2027Clubs.map(club => [club.id, club]));
const GROUPS = {
  A: ["atletico-mg", "pouso-alegre", "north", "tombense", "betim", "villa-nova"],
  B: ["cruzeiro", "america-mg", "urt", "uberlandia", "minas-do-sul", "democrata-sl"]
};
const RAW = [
  ["2027-01-03","17:00","north","urt","Arena Credinor, Montes Claros"],
  ["2027-01-06","19:00","pouso-alegre","america-mg","Manduzão, Pouso Alegre"],
  ["2027-01-06","19:00","tombense","democrata-sl","Almeidão, Tombos"],
  ["2027-01-06","19:30","betim","uberlandia","Arena Urbsan, Betim"],
  ["2027-01-06","21:30","villa-nova","cruzeiro","Castor Cifuentes, Nova Lima"],
  ["2027-01-06","19:00","atletico-mg","minas-do-sul","Arena MRV, Belo Horizonte"],
  ["2027-01-09","16:30","uberlandia","atletico-mg","Parque do Sabiá, Uberlândia"],
  ["2027-01-09","19:00","america-mg","north","Arena Independência, Belo Horizonte"],
  ["2027-01-10","16:00","democrata-sl","villa-nova","Arena do Jacaré, Sete Lagoas"],
  ["2027-01-10","16:00","minas-do-sul","pouso-alegre","Melão, Varginha"],
  ["2027-01-10","18:00","cruzeiro","betim","Mineirão, Belo Horizonte"],
  ["2027-01-10","18:30","urt","tombense","Arena DB, Patos de Minas"],
  ["2027-01-13","19:00","tombense","uberlandia","Almeidão, Tombos"],
  ["2027-01-13","19:00","north","cruzeiro","Arena Credinor, Montes Claros"],
  ["2027-01-13","19:30","pouso-alegre","democrata-sl","Manduzão, Pouso Alegre"],
  ["2027-01-13","19:30","betim","america-mg","Arena Urbsan, Betim"],
  ["2027-01-13","19:30","villa-nova","minas-do-sul","Castor Cifuentes, Nova Lima"],
  ["2027-01-13","21:30","atletico-mg","urt","Arena MRV, Belo Horizonte"],
  ["2027-01-16","16:00","minas-do-sul","betim","Melão, Varginha"],
  ["2027-01-16","16:30","america-mg","tombense","Arena Independência, Belo Horizonte"],
  ["2027-01-16","18:00","uberlandia","villa-nova","Parque do Sabiá, Uberlândia"],
  ["2027-01-16","19:30","urt","pouso-alegre","Arena DB, Patos de Minas"],
  ["2027-01-17","16:00","democrata-sl","north","Arena do Jacaré, Sete Lagoas"],
  ["2027-01-17","18:00","cruzeiro","atletico-mg","Mineirão, Belo Horizonte"],
  ["2027-01-20","19:00","tombense","cruzeiro","Almeidão, Tombos"],
  ["2027-01-20","19:30","pouso-alegre","uberlandia","Manduzão, Pouso Alegre"],
  ["2027-01-20","19:30","betim","democrata-sl","Arena Urbsan, Betim"],
  ["2027-01-20","19:30","villa-nova","urt","Castor Cifuentes, Nova Lima"],
  ["2027-01-20","21:30","atletico-mg","america-mg","Arena MRV, Belo Horizonte"],
  ["2027-01-20","20:00","north","minas-do-sul","Arena Credinor, Montes Claros"],
  ["2027-01-23","16:30","america-mg","villa-nova","Arena Independência, Belo Horizonte"],
  ["2027-01-23","16:30","cruzeiro","pouso-alegre","Mineirão, Belo Horizonte"],
  ["2027-01-23","16:30","democrata-sl","atletico-mg","Arena do Jacaré, Sete Lagoas"],
  ["2027-01-23","16:30","minas-do-sul","tombense","Melão, Varginha"],
  ["2027-01-23","16:30","urt","betim","Arena DB, Patos de Minas"],
  ["2027-01-23","16:30","uberlandia","north","Parque do Sabiá, Uberlândia"]
];
const INTERIOR = new Set(mineiro2027Clubs.map(c => c.id).filter(id => !["atletico-mg","cruzeiro","america-mg"].includes(id)));
const row = club => ({ clubId: club.id, clubName: club.name, played: 0, wins: 0, draws: 0, losses: 0, goalsFor: 0, goalsAgainst: 0, goalDifference: 0, points: 0, yellowCards: 0, redCards: 0 });
const validScore = result => Boolean(result && Number.isInteger(result.homeGoals) && Number.isInteger(result.awayGoals));
const resultMap = results => new Map(results.map(result => [result.matchId, result]));
const compareRows = (a,b) => b.points-a.points || b.wins-a.wins || b.goalDifference-a.goalDifference || b.goalsFor-a.goalsFor || a.redCards-b.redCards || a.yellowCards-b.yellowCards || a.clubName.localeCompare(b.clubName,"pt-BR");
function compareOverall(a,b,fixtures,results) {
  const basic = b.points-a.points || b.wins-a.wins || b.goalDifference-a.goalDifference || b.goalsFor-a.goalsFor;
  if (basic) return basic;
  const direct = fixtures.find(match => (match.home===a.clubId&&match.away===b.clubId)||(match.home===b.clubId&&match.away===a.clubId));
  const directResult = direct ? results.get(direct.id) : null;
  if (direct && validScore(directResult)) {
    const headToHead = pointsFor(direct,directResult,b.clubId)-pointsFor(direct,directResult,a.clubId);
    if (headToHead) return headToHead;
  }
  return a.redCards-b.redCards || a.yellowCards-b.yellowCards || a.clubName.localeCompare(b.clubName,"pt-BR");
}
const pointsFor = (match,result,clubId) => {
  const home = match.home === clubId;
  const gf = home ? result.homeGoals : result.awayGoals;
  const ga = home ? result.awayGoals : result.homeGoals;
  return gf > ga ? 3 : gf < ga ? 0 : 1;
};
const goalDifferenceFor = (match,result,clubId) => match.home === clubId ? result.homeGoals-result.awayGoals : result.awayGoals-result.homeGoals;

function makeFixture(id, phase, round, home, away, date, year, options={}) {
  return {
    id, competitionId: ID, phase, round, home, away,
    homeName: CLUBS.get(home)?.name ?? home,
    awayName: CLUBS.get(away)?.name ?? away,
    date: date.replace(/^2027/, String(year)),
    status: "scheduled", homeGoals: null, awayGoals: null,
    dateSource: options.dateSource ?? "official-detailed-table",
    ...(options.time ? { time: options.time } : {}),
    ...(options.venue ? { venue: options.venue } : {}),
    ...(options.leg ? { leg: options.leg } : {}),
    ...(options.allowPenalties ? { allowPenalties: true } : {})
  };
}
const firstFixtures = year => RAW.map((item,index) => makeFixture(
  "mineiro-2027-first-" + String(index+1).padStart(2,"0"),
  "first", Math.floor(index/6)+1, item[2], item[3], item[0], year,
  { time: item[1], venue: item[4] }
));
function makeTie(prefix, phase, round, lowerSeed, higherSeed, year, dates) {
  return [
    makeFixture(prefix+"-01",phase,round,lowerSeed,higherSeed,dates[0],year,{leg:1,dateSource:"official-date-window"}),
    makeFixture(prefix+"-02",phase,round,higherSeed,lowerSeed,dates[1],year,{leg:2,allowPenalties:true,dateSource:"official-date-window"})
  ];
}
function calculateTable(clubIds, fixtures, results) {
  const rows = new Map(clubIds.map(id => [id,row(CLUBS.get(id))]));
  for (const match of fixtures) {
    const result = results.get(match.id);
    if (!validScore(result)) continue;
    const home = rows.get(match.home), away = rows.get(match.away);
    if (!home && !away) continue;
    if (home) {
      home.played++;
      home.goalsFor += result.homeGoals; home.goalsAgainst += result.awayGoals;
      home.yellowCards += Number(result.homeYellowCards ?? 0);
      home.redCards += Number(result.homeRedCards ?? 0);
      if (result.homeGoals > result.awayGoals) { home.wins++; home.points += 3; }
      else if (result.homeGoals < result.awayGoals) home.losses++;
      else { home.draws++; home.points++; }
    }
    if (away) {
      away.played++;
      away.goalsFor += result.awayGoals; away.goalsAgainst += result.homeGoals;
      away.yellowCards += Number(result.awayYellowCards ?? 0);
      away.redCards += Number(result.awayRedCards ?? 0);
      if (result.awayGoals > result.homeGoals) { away.wins++; away.points += 3; }
      else if (result.awayGoals < result.homeGoals) away.losses++;
      else { away.draws++; away.points++; }
    }
  }
  return [...rows.values()].map(item => ({...item,goalDifference:item.goalsFor-item.goalsAgainst})).sort(compareRows);
}
function resolveTie(legs, results) {
  const first = results.get(legs[0].id), second = results.get(legs[1].id);
  if (!validScore(first) || !validScore(second)) return null;
  const clubs = [legs[0].home, legs[0].away];
  const points = clubs.map(id => pointsFor(legs[0],first,id)+pointsFor(legs[1],second,id));
  if (points[0] !== points[1]) return {winner:points[0]>points[1]?clubs[0]:clubs[1],loser:points[0]>points[1]?clubs[1]:clubs[0]};
  const goalDiff = clubs.map(id => goalDifferenceFor(legs[0],first,id)+goalDifferenceFor(legs[1],second,id));
  if (goalDiff[0] !== goalDiff[1]) return {winner:goalDiff[0]>goalDiff[1]?clubs[0]:clubs[1],loser:goalDiff[0]>goalDiff[1]?clubs[1]:clubs[0]};
  if (Number.isInteger(second.homePenalties) && Number.isInteger(second.awayPenalties) && second.homePenalties !== second.awayPenalties) {
    return second.homePenalties > second.awayPenalties
      ? {winner:legs[1].home,loser:legs[1].away}
      : {winner:legs[1].away,loser:legs[1].home};
  }
  return null;
}
const phaseState = (matches,results,complete) => !matches.length ? "pending" : matches.every(m=>validScore(results.get(m.id))) ? (complete?"completed":"awaiting-tiebreak") : matches.some(m=>validScore(results.get(m.id))) ? "in-progress" : "scheduled";
const withResults = (matches,results) => matches.map(match => ({...match,...(results.has(match.id)?{...results.get(match.id),status:"played"}:{})}));
const orderedBySeed = (ids, overall) => [...ids].sort((a,b)=>overall.findIndex(x=>x.clubId===a)-overall.findIndex(x=>x.clubId===b));

export function createMineiroSeasonEngine({seasonYear=2027,savedResults=[]}={}) {
  if (!Number.isInteger(seasonYear) || seasonYear < 2027 || seasonYear > 2100) throw new RangeError("Temporada inválida.");
  const first = firstFixtures(seasonYear);
  const engine = createMatchEngine(savedResults);
  const getResults = () => engine.getResults();
  const mapNow = () => resultMap(getResults());
  const groups = () => [
    {id:"A",name:"Grupo A",clubIds:[...GROUPS.A]},
    {id:"B",name:"Grupo B",clubIds:[...GROUPS.B]}
  ];
  function getProgress() {
    const results = mapNow();
    const tables = {A:calculateTable(GROUPS.A,first,results),B:calculateTable(GROUPS.B,first,results)};
    const firstDone = first.every(match=>validScore(results.get(match.id)));
    const overall = Array.from({length:6},(_,index)=>[tables.A[index],tables.B[index]].filter(Boolean).sort((a,b)=>compareOverall(a,b,first,results))).flat();
    const rank = new Map(overall.map((item,index)=>[item.clubId,index+1]));
    const quarters = firstDone ? [
      ...makeTie("mineiro-2027-qf-c","quarterfinal",7,tables.A[3].clubId,tables.A[0].clubId,seasonYear,["2027-01-31","2027-02-06"]),
      ...makeTie("mineiro-2027-qf-d","quarterfinal",7,tables.A[2].clubId,tables.A[1].clubId,seasonYear,["2027-01-31","2027-02-06"]),
      ...makeTie("mineiro-2027-qf-e","quarterfinal",7,tables.B[3].clubId,tables.B[0].clubId,seasonYear,["2027-01-31","2027-02-06"]),
      ...makeTie("mineiro-2027-qf-f","quarterfinal",7,tables.B[2].clubId,tables.B[1].clubId,seasonYear,["2027-01-31","2027-02-06"])
    ] : [];
    const qResults = quarters.length ? [
      resolveTie(quarters.slice(0,2),results), resolveTie(quarters.slice(2,4),results),
      resolveTie(quarters.slice(4,6),results), resolveTie(quarters.slice(6,8),results)
    ] : [];
    const qDone = quarters.length===8 && qResults.every(Boolean);
    const mainSemis = qDone ? [
      ...makeTie("mineiro-2027-semi-g","semifinal",8,...orderedBySeed([qResults[0].winner,qResults[1].winner],overall).reverse(),seasonYear,["2027-02-14","2027-02-21"]),
      ...makeTie("mineiro-2027-semi-h","semifinal",8,...orderedBySeed([qResults[2].winner,qResults[3].winner],overall).reverse(),seasonYear,["2027-02-14","2027-02-21"])
    ] : [];
    const consolationSemis = qDone ? [
      ...makeTie("mineiro-2027-inconf-semifinal-i","inconfed-semifinal",8,...orderedBySeed([qResults[0].loser,qResults[1].loser],overall).reverse(),seasonYear,["2027-02-14","2027-02-21"]),
      ...makeTie("mineiro-2027-inconf-semifinal-j","inconfed-semifinal",8,...orderedBySeed([qResults[2].loser,qResults[3].loser],overall).reverse(),seasonYear,["2027-02-14","2027-02-21"])
    ] : [];
    const semiResults = mainSemis.length ? [resolveTie(mainSemis.slice(0,2),results),resolveTie(mainSemis.slice(2,4),results)] : [];
    const consolationResults = consolationSemis.length ? [resolveTie(consolationSemis.slice(0,2),results),resolveTie(consolationSemis.slice(2,4),results)] : [];
    const semisDone = mainSemis.length===4 && semiResults.every(Boolean);
    const consolationSemisDone = consolationSemis.length===4 && consolationResults.every(Boolean);
    const mainFinal = semisDone ? makeTie("mineiro-2027-final","final",9,...orderedBySeed(semiResults.map(x=>x.winner),overall).reverse(),seasonYear,["2027-02-28","2027-03-07"]) : [];
    const consolationFinal = consolationSemisDone ? makeTie("mineiro-2027-inconf-final","inconfed-final",9,...orderedBySeed(consolationResults.map(x=>x.winner),overall).reverse(),seasonYear,["2027-02-28","2027-03-07"]) : [];
    const championResult = mainFinal.length ? resolveTie(mainFinal,results) : null;
    const consolationChampionResult = consolationFinal.length ? resolveTie(consolationFinal,results) : null;
    const mainSemiLosers = semisDone ? semiResults.map(x=>x.loser) : [];
    const mainFinalists = semisDone ? semiResults.map(x=>x.winner) : [];
    const interiorFinalists = mainFinalists.filter(id=>INTERIOR.has(id));
    const interiorSemiLosers = mainSemiLosers.filter(id=>INTERIOR.has(id));
    let interiorChampion = null;
    if (interiorFinalists.length===2 && championResult) interiorChampion=championResult.winner;
    else if (interiorFinalists.length===1) interiorChampion=interiorFinalists[0];
    else if (interiorFinalists.length===0 && interiorSemiLosers.length===1) interiorChampion=interiorSemiLosers[0];
    const interiorFinal = semisDone && interiorFinalists.length===0 && interiorSemiLosers.length===2
      ? makeTie("mineiro-2027-interior-final","interior-final",9,...orderedBySeed(interiorSemiLosers,overall).reverse(),seasonYear,["2027-02-28","2027-03-07"])
      : [];
    const interiorFinalResult = interiorFinal.length ? resolveTie(interiorFinal,results) : null;
    if (interiorFinalResult) interiorChampion=interiorFinalResult.winner;
    const ranking = championResult && consolationChampionResult
      ? [
          championResult.winner,championResult.loser,
          ...(interiorFinalResult ? [interiorFinalResult.winner,interiorFinalResult.loser] : orderedBySeed(mainSemiLosers,overall)),
          consolationChampionResult.winner,consolationChampionResult.loser,
          ...orderedBySeed(consolationResults.map(x=>x.loser),overall),
          ...overall.filter(x=>rank.get(x.clubId)>=9).map(x=>x.clubId)
        ]
      : null;
    const phases = [
      {id:"first",name:"Fase classificatória — seis rodadas",state:phaseState(first,results,firstDone),matches:withResults(first,results),note:"Dois grupos de seis; cada clube enfrenta os seis adversários do outro grupo, em turno único."},
      {id:"quarterfinal",name:"Quartas de final — ida e volta",state:phaseState(quarters,results,qDone),matches:withResults(quarters,results),note:"Dentro de cada grupo: 4º x 1º e 3º x 2º. Os melhores colocados decidem em casa."},
      {id:"semifinal",name:"Semifinais — ida e volta",state:phaseState(mainSemis,results,semisDone),matches:withResults(mainSemis,results),note:"Vencedor de C x vencedor de D; vencedor de E x vencedor de F."},
      {id:"final",name:"Final — ida e volta",state:phaseState(mainFinal,results,Boolean(championResult)),matches:withResults(mainFinal,results),note:"Decisão do Campeonato Mineiro em dois jogos."},
      {id:"inconfed-semifinal",name:"Troféu Inconfidência — semifinais",state:phaseState(consolationSemis,results,consolationSemisDone),matches:withResults(consolationSemis,results),note:"Os quatro eliminados nas quartas disputam o Troféu Inconfidência, em cruzamentos dentro de cada grupo."},
      {id:"inconfed-final",name:"Troféu Inconfidência — final",state:phaseState(consolationFinal,results,Boolean(consolationChampionResult)),matches:withResults(consolationFinal,results),note:"Final em ida e volta entre os vencedores das semifinais."},
      {id:"interior-final",name:"Troféu Campeão do Interior",state:phaseState(interiorFinal,results,Boolean(interiorFinalResult)),matches:withResults(interiorFinal,results),note:"Disputa condicional prevista no regulamento, quando nenhum clube do interior chega à final do Campeonato e dois clubes do interior são eliminados nas semifinais."}
    ];
    return {
      phases, firstPhaseComplete:firstDone,
      qualified:firstDone?overall.slice(0,8).map(x=>x.clubId):[],
      relegated:firstDone?overall.slice(-2).map(x=>x.clubId):[],
      champion:championResult?.winner??null, runnerUp:championResult?.loser??null,
      consolationChampion:consolationChampionResult?.winner??null,
      interiorChampion, firstPhaseStandings:overall,
      groupStandings:tables, finalRanking:ranking,
      finalRankingTable:ranking?.map((id,index)=>({clubId:id,position:index+1}))??null,
      competitionComplete:Boolean(championResult && consolationChampionResult && (!interiorFinal.length || interiorFinalResult))
    };
  }
  const getAvailableMatches = () => getProgress().phases.flatMap(phase=>phase.matches??[]);
  function recordMatchResult(matchId,input) {
    const match=getAvailableMatches().find(item=>item.id===matchId);
    if(!match) return {ok:false,reason:"match-not-available"};
    const map=mapNow(),penalties=Number.isInteger(input.homePenalties)&&Number.isInteger(input.awayPenalties);
    if(match.phase==="first" && penalties) return {ok:false,reason:"penalties-not-allowed"};
    if(match.leg===1 && penalties) return {ok:false,reason:"penalties-only-in-return-leg"};
    if(match.leg===2) {
      const firstLeg=getAvailableMatches().find(item=>item.id===match.id.replace(/-02$/,"-01"));
      const firstResult=firstLeg?map.get(firstLeg.id):null;
      if(!validScore(firstResult)) return {ok:false,reason:"first-leg-not-played"};
      const clubs=[firstLeg.home,firstLeg.away];
      const points=clubs.map(id=>pointsFor(firstLeg,firstResult,id)+pointsFor(match,input,id));
      const goals=clubs.map(id=>goalDifferenceFor(firstLeg,firstResult,id)+goalDifferenceFor(match,input,id));
      const tied=points[0]===points[1]&&goals[0]===goals[1];
      if(tied&&!penalties) return {ok:false,reason:"aggregate-tie-requires-penalties"};
      if(!tied&&penalties) return {ok:false,reason:"penalties-not-required"};
    }
    return engine.record(match,input);
  }
  return Object.freeze({
    getFixtures:()=>withResults(first,mapNow()),
    getAvailableMatches,recordMatchResult,getResults,
    getProgress,getGroups:groups,
    getStandings:groupId=>groupId==="A"||groupId==="B"?getProgress().groupStandings[groupId]:getProgress().firstPhaseStandings,
    getTopScorers:()=>[],
    getStatistics:()=>({matches:56,firstPhaseMatches:36,quarterFinalMatches:8,semiFinalMatches:4,finalMatches:2,inconfedMatches:6,matchesPlayed:getResults().length,clubs:12}),
    getRules:()=>({firstPhase:{groups:2,clubsPerGroup:6,rounds:6,matches:36,qualifiersPerGroup:4,relegated:2},quarterFinals:{pairings:["4º A x 1º A","3º A x 2º A","4º B x 1º B","3º B x 2º B"],legs:2},semiFinals:{legs:2},final:{legs:2},inconfidencia:{clubs:4,semiFinals:2,finalLegs:2},interiorChampion:{conditional:true},tiebreakers:["wins","goalDifference","goalsFor","headToHead","redCards","yellowCards"]}),
    getNationalPlaces:()=>({status:"not-specified-in-rec",note:"O REC do Mineiro 2027 não detalha vagas nacionais; nenhuma vaga foi presumida."}),
    getCoverage:()=>"FMF — REC 2027 e tabela detalhada atualizada pelas Notas Oficiais 297/2026, 298/2026 e 299/2026. 36 jogos da primeira fase com datas, horários, mandos e estádios oficiais; fases eliminatórias usam as janelas oficiais, sem inventar horários ou locais."
  });
}
