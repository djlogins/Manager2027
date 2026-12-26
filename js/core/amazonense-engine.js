import { amazonense2027Clubs } from "../data/brazilian-state-competitions.js";
import { createMatchEngine } from "./match-engine.js";

const COMPETITION_ID = "amazonense-2027";
const CLUBS = new Map(amazonense2027Clubs.map(club => [club.id, club]));
const clone = value => JSON.parse(JSON.stringify(value));

const ROUNDS = [
  [
    ["nacional-am","fast-clube","2027-01-09","17:00","Arena da Amazônia"],
    ["amazonas","itacoatiara","2027-01-09","20:00","Carlos Zamith"],
    ["manaus","rpe-parintins","2027-01-10","16:00","Carlos Zamith"],
    ["manauara","princesa-solimoes","2027-01-10","18:00","Arena da Amazônia"]
  ],
  [
    ["fast-clube","princesa-solimoes","2027-01-14","20:00","Carlos Zamith"],
    ["rpe-parintins","manauara","2027-01-13","19:30","Francisco Garcia"],
    ["itacoatiara","manaus","2027-01-13","19:00","Floro de Mendonça"],
    ["nacional-am","amazonas","2027-01-13","20:00","Arena da Amazônia"]
  ],
  [
    ["amazonas","fast-clube","2027-01-18","19:00","Carlos Zamith"],
    ["manaus","nacional-am","2027-01-17","17:00","Carlos Zamith"],
    ["manauara","itacoatiara","2027-01-16","15:30","Arena da Amazônia"],
    ["princesa-solimoes","rpe-parintins","2027-01-17","17:00","Gilbertão"]
  ],
  [
    ["fast-clube","rpe-parintins","2027-01-22","20:00","Carlos Zamith"],
    ["itacoatiara","princesa-solimoes","2027-01-23","19:00","Floro de Mendonça"],
    ["nacional-am","manauara","2027-01-24","17:00","Arena da Amazônia"],
    ["amazonas","manaus","2027-01-23","15:30","Arena da Amazônia"]
  ],
  [
    ["manaus","fast-clube","2027-01-31","15:00","Colina"],
    ["manauara","amazonas","2027-01-31","18:00","Arena da Amazônia"],
    ["princesa-solimoes","nacional-am","2027-01-30","15:30","Gilbertão"],
    ["rpe-parintins","itacoatiara","2027-01-30","17:00","Francisco Garcia"]
  ],
  [
    ["fast-clube","itacoatiara","2027-02-12","19:30","Carlos Zamith"],
    ["nacional-am","rpe-parintins","2027-02-14","17:00","Arena da Amazônia"],
    ["amazonas","princesa-solimoes","2027-02-13","15:30","Arena da Amazônia"],
    ["manaus","manauara","2027-02-15","19:30","Carlos Zamith"]
  ],
  [
    ["manauara","fast-clube","2027-02-20",null,"Arena da Amazônia"],
    ["princesa-solimoes","manaus","2027-02-20",null,"Gilbertão"],
    ["rpe-parintins","amazonas","2027-02-20",null,"Francisco Garcia"],
    ["itacoatiara","nacional-am","2027-02-20",null,"Floro de Mendonça"]
  ]
];

function makeFixture(id, phase, round, home, away, date, seasonYear, extra = {}) {
  const shiftedDate = String(seasonYear) + date.slice(4);
  return {
    id: id.replaceAll("2027", String(seasonYear)),
    competitionId: COMPETITION_ID,
    phase, round, home, away,
    homeName: CLUBS.get(home)?.name ?? home,
    awayName: CLUBS.get(away)?.name ?? away,
    date: shiftedDate,
    status: "scheduled",
    homeGoals: null, awayGoals: null,
    dateSource: extra.dateSource ?? "official-detailed",
    ...(extra.time ? { time: extra.time } : {}),
    ...(extra.venue ? { venue: extra.venue } : {}),
    ...(extra.neutral ? { neutral: true } : {}),
    ...(extra.allowPenalties ? { allowPenalties: true } : {}),
    ...(extra.dateWindow ? { dateWindow: extra.dateWindow.map(value => String(seasonYear) + value.slice(4)) } : {})
  };
}

function firstPhaseFixtures(seasonYear) {
  return ROUNDS.flatMap((games, roundIndex) => games.map(([home, away, date, time, venue], matchIndex) =>
    makeFixture(`amazonense-2027-r${roundIndex + 1}-${matchIndex + 1}`, "first", roundIndex + 1, home, away, date, seasonYear, { time, venue })
  ));
}
function emptyRow(club) {
  return { clubId: club.id, clubName: club.name, played: 0, wins: 0, draws: 0, losses: 0, goalsFor: 0, goalsAgainst: 0, goalDifference: 0, points: 0, yellowCards: 0, redCards: 0 };
}
function resultMap(results) { return new Map(results.map(item => [item.matchId, item])); }
function hasScore(results, match) {
  const result = results.get(match.id);
  return Boolean(result && Number.isInteger(result.homeGoals) && Number.isInteger(result.awayGoals));
}
function singleWinner(match, results) {
  const result = results.get(match.id);
  if (!result || !Number.isInteger(result.homeGoals) || !Number.isInteger(result.awayGoals)) return null;
  if (result.homeGoals > result.awayGoals) return { winner: match.home, loser: match.away, decidedBy: "score" };
  if (result.awayGoals > result.homeGoals) return { winner: match.away, loser: match.home, decidedBy: "score" };
  if (Number.isInteger(result.homePenalties) && Number.isInteger(result.awayPenalties) && result.homePenalties !== result.awayPenalties) {
    return result.homePenalties > result.awayPenalties
      ? { winner: match.home, loser: match.away, decidedBy: "penalties" }
      : { winner: match.away, loser: match.home, decidedBy: "penalties" };
  }
  return null;
}
function twoLegWinner(first, second, results, higherSeed = null) {
  const a = results.get(first.id), b = results.get(second.id);
  if (!a || !b || !Number.isInteger(a.homeGoals) || !Number.isInteger(a.awayGoals) || !Number.isInteger(b.homeGoals) || !Number.isInteger(b.awayGoals)) return null;
  const goals = { [first.home]: 0, [first.away]: 0 };
  goals[first.home] += a.homeGoals; goals[first.away] += a.awayGoals;
  goals[second.home] += b.homeGoals; goals[second.away] += b.awayGoals;
  const clubs = [first.home, first.away];
  if (goals[clubs[0]] !== goals[clubs[1]]) {
    const winner = goals[clubs[0]] > goals[clubs[1]] ? clubs[0] : clubs[1];
    return { winner, loser: clubs.find(id => id !== winner), decidedBy: "aggregate" };
  }
  if (higherSeed) return { winner: higherSeed, loser: clubs.find(id => id !== higherSeed), decidedBy: "higher-seed" };
  if (Number.isInteger(b.homePenalties) && Number.isInteger(b.awayPenalties) && b.homePenalties !== b.awayPenalties) {
    const winner = b.homePenalties > b.awayPenalties ? second.home : second.away;
    return { winner, loser: clubs.find(id => id !== winner), decidedBy: "penalties" };
  }
  return null;
}
function stateOf(matches, results, resolver = null) {
  if (!matches.length) return "pending";
  if (!matches.every(match => hasScore(results, match))) return matches.some(match => hasScore(results, match)) ? "in-progress" : "scheduled";
  return resolver && !resolver() ? "awaiting-tiebreak" : "completed";
}
function compareRows(a,b,fixtures,results) {
  const primary = b.points-a.points || b.wins-a.wins || b.goalDifference-a.goalDifference || b.goalsFor-a.goalsFor;
  if (primary) return primary;
  const direct = fixtures.filter(match => [match.home,match.away].includes(a.clubId) && [match.home,match.away].includes(b.clubId) && hasScore(results,match));
  let aPts=0,bPts=0,aGoals=0,bGoals=0;
  for (const match of direct) {
    const result=results.get(match.id), aHome=match.home===a.clubId;
    const af=aHome?result.homeGoals:result.awayGoals, bf=aHome?result.awayGoals:result.homeGoals;
    aGoals+=af; bGoals+=bf;
    if(af>bf)aPts+=3; else if(af<bf)bPts+=3; else {aPts++;bPts++;}
  }
  return bPts-aPts || bGoals-aGoals || a.redCards-b.redCards || a.yellowCards-b.yellowCards || a.clubName.localeCompare(b.clubName,"pt-BR");
}
function buildTable(fixtures, results) {
  const rows = new Map(amazonense2027Clubs.map(club => [club.id, emptyRow(club)]));
  for (const match of fixtures) {
    const result=results.get(match.id);
    if(!result || !Number.isInteger(result.homeGoals) || !Number.isInteger(result.awayGoals))continue;
    const home=rows.get(match.home), away=rows.get(match.away);
    home.played++;away.played++;
    home.goalsFor+=result.homeGoals;home.goalsAgainst+=result.awayGoals;
    away.goalsFor+=result.awayGoals;away.goalsAgainst+=result.homeGoals;
    home.yellowCards+=Number(result.homeYellowCards??0);away.yellowCards+=Number(result.awayYellowCards??0);
    home.redCards+=Number(result.homeRedCards??0);away.redCards+=Number(result.awayRedCards??0);
    if(result.homeGoals>result.awayGoals){home.wins++;home.points+=3;away.losses++;}
    else if(result.homeGoals<result.awayGoals){away.wins++;away.points+=3;home.losses++;}
    else{home.draws++;away.draws++;home.points++;away.points++;}
  }
  return [...rows.values()].map(row=>({...row,goalDifference:row.goalsFor-row.goalsAgainst}))
    .sort((a,b)=>compareRows(a,b,fixtures,results));
}
function knockoutFixture(id,phase,round,home,away,date,seasonYear,extra={}) {
  return makeFixture(id,phase,round,home,away,date,seasonYear,{dateSource:"official-detailed",allowPenalties:true,...extra});
}
function fixturesWithResults(matches,results) {
  return matches.map(match=>({...match,...(results.has(match.id)?{...results.get(match.id),status:"played"}:{})}));
}

export function createAmazonenseSeasonEngine({seasonYear=2027,savedResults=[]}={}) {
  if(!Number.isInteger(seasonYear)||seasonYear<2027||seasonYear>2100)throw new RangeError("Temporada inválida.");
  const first=firstPhaseFixtures(seasonYear);
  const matchEngine=createMatchEngine(savedResults);
  const getResults=()=>matchEngine.getResults();

  function getProgress() {
    const results=resultMap(getResults());
    const table=buildTable(first,results);
    const firstComplete=first.every(match=>hasScore(results,match));
    const top=firstComplete?table.slice(0,6).map(row=>row.clubId):[];
    const seed=(clubId)=>table.findIndex(row=>row.clubId===clubId);
    let playoffs=[], playoffWinners=[], playoffLosers=[];
    if(firstComplete) {
      const third=table[2].clubId,sixth=table[5].clubId,fourth=table[3].clubId,fifth=table[4].clubId;
      playoffs=[
        knockoutFixture("amazonense-2027-playoff-1-leg-1","playoff",8,sixth,third,"2027-02-27",seasonYear,{dateWindow:["2027-02-27","2027-02-28"]}),
        knockoutFixture("amazonense-2027-playoff-2-leg-1","playoff",8,fifth,fourth,"2027-02-28",seasonYear,{dateWindow:["2027-02-27","2027-02-28"]}),
        knockoutFixture("amazonense-2027-playoff-1-leg-2","playoff",9,third,sixth,"2027-03-06",seasonYear,{dateWindow:["2027-03-06","2027-03-07"]}),
        knockoutFixture("amazonense-2027-playoff-2-leg-2","playoff",9,fourth,fifth,"2027-03-07",seasonYear,{dateWindow:["2027-03-06","2027-03-07"]})
      ];
      const w1=twoLegWinner(playoffs[0],playoffs[2],results,third);
      const w2=twoLegWinner(playoffs[1],playoffs[3],results,fourth);
      playoffWinners=[w1,w2];
      playoffLosers=[w1?.loser,w2?.loser].filter(Boolean);
    }
    const playoffsComplete=playoffs.length===4&&playoffWinners.every(Boolean);
    let semis=[];
    let semiWinners=[];
    if(playoffsComplete) {
      const firstSeed=table[0].clubId,secondSeed=table[1].clubId;
      const winner45=playoffWinners[1].winner,winner36=playoffWinners[0].winner;
      semis=[
        knockoutFixture("amazonense-2027-semi-1-leg-1","semifinal",10,winner45,firstSeed,"2027-03-10",seasonYear,{dateWindow:["2027-03-10","2027-03-11"]}),
        knockoutFixture("amazonense-2027-semi-2-leg-1","semifinal",10,winner36,secondSeed,"2027-03-11",seasonYear,{dateWindow:["2027-03-10","2027-03-11"]}),
        knockoutFixture("amazonense-2027-semi-1-leg-2","semifinal",11,firstSeed,winner45,"2027-03-13",seasonYear,{dateWindow:["2027-03-13","2027-03-14"]}),
        knockoutFixture("amazonense-2027-semi-2-leg-2","semifinal",11,secondSeed,winner36,"2027-03-14",seasonYear,{dateWindow:["2027-03-13","2027-03-14"]})
      ];
      const sw1=twoLegWinner(semis[0],semis[2],results);
      const sw2=twoLegWinner(semis[1],semis[3],results);
      semiWinners=[sw1,sw2];
    }
    const semisComplete=semis.length===4&&semiWinners.every(Boolean);
    let final=[];
    if(semisComplete) {
      final=[knockoutFixture("amazonense-2027-final","final",12,semiWinners[0].winner,semiWinners[1].winner,"2027-03-20",seasonYear,{dateWindow:["2027-03-20","2027-03-21"],neutral:true})];
      final[0].venuePending=true;
    }
    const finalWinner=final.length?singleWinner(final[0],results):null;
    const semiLosers=semiWinners.filter(Boolean).map(item=>item.loser).sort((a,b)=>seed(a)-seed(b));
    const playoffLosers=playoffLosers.sort((a,b)=>seed(a)-seed(b));
    const finalRanking=finalWinner?[
      finalWinner.winner,finalWinner.loser,...semiLosers,...playoffLosers,table[6].clubId,table[7].clubId
    ]:null;
    const phases=[
      {id:"first",name:"1ª fase — classificatória",state:stateOf(first,results),matches:fixturesWithResults(first,results),note:"Oito clubes em turno único, sete rodadas e 28 partidas. Os dois primeiros vão direto às semifinais; 3º a 6º disputam os playoffs; o 7º permanece e o 8º é rebaixado."},
      {id:"playoff",name:"Playoffs — 3º x 6º e 4º x 5º",state:stateOf(playoffs,results,()=>playoffsComplete),matches:fixturesWithResults(playoffs,results),note:firstComplete?"Ida e volta. Em caso de empate no placar agregado, avança o clube de melhor campanha na primeira fase.":"Aguardando a classificação da primeira fase."},
      {id:"semifinal",name:"Semifinais — ida e volta",state:stateOf(semis,results,()=>semisComplete),matches:fixturesWithResults(semis,results),note:playoffsComplete?"1º enfrenta o vencedor de 4º x 5º; 2º enfrenta o vencedor de 3º x 6º. Sem vantagem; empate no agregado decidido nos pênaltis.":"Aguardando os vencedores dos playoffs."},
      {id:"final",name:"Final — jogo único",state:stateOf(final,results,()=>Boolean(finalWinner)),matches:fixturesWithResults(final,results),note:semisComplete?"Partida única; empate decidido nos pênaltis. Estádio e horário ainda não publicados pela FAF.":"Aguardando os finalistas."}
    ];
    return {
      phases,firstPhaseComplete:firstComplete,qualified:top,
      directSemiFinalists:firstComplete?table.slice(0,2).map(row=>row.clubId):[],
      playoffTeams:firstComplete?table.slice(2,6).map(row=>row.clubId):[],
      preserved: firstComplete?table[6].clubId:null,
      relegated:firstComplete?[table[7].clubId]:null,
      champion:finalWinner?.winner??null,runnerUp:finalWinner?.loser??null,
      finalRanking,competitionComplete:Boolean(finalWinner),
      firstPhaseStandings:table,finalRankingTable:finalRanking?.map((clubId,index)=>({clubId,position:index+1}))??null
    };
  }

  function getAvailableMatches() {
    return getProgress().phases.flatMap(phase=>phase.matches??[]);
  }
  function recordMatchResult(matchId,input) {
    const available=getAvailableMatches();
    const match=available.find(item=>item.id===matchId);
    if(!match)return {ok:false,reason:"match-not-available"};
    const results=resultMap(getResults());
    if(results.has(matchId)) {
      const dependent=match.phase==="first"?["playoff","semifinal","final"]:match.phase==="playoff"?["semifinal","final"]:match.phase==="semifinal"?["final"]:[];
      if(getAvailableMatches().some(item=>dependent.includes(item.phase)&&results.has(item.id)))return {ok:false,reason:"dependent-results-exist"};
    }
    return matchEngine.record(match,input);
  }
  function getNationalPlaces() {
    return {status:"not-applicable",places:{}};
  }
  return Object.freeze({
    getFixtures:()=>first.map(match=>({...match})),
    getAvailableMatches,recordMatchResult,getResults,getProgress,
    getGroups:()=>[{id:"geral",name:"Classificação geral",clubIds:amazonense2027Clubs.map(club=>club.id)}],
    getStandings:()=>getProgress().firstPhaseStandings,
    getTopScorers:()=>[],
    getStatistics:()=>({matches:37,firstPhaseMatches:28,playoffMatches:4,semifinalMatches:4,finalMatches:1,matchesPlayed:getResults().length,matchesRemaining:Math.max(0,37-getResults().length),clubs:8}),
    getRules:()=>({
      firstPhase:{type:"single-round-robin",clubs:8,rounds:7,matches:28,directSemiFinalists:2,playoffPlaces:[3,6],preservedPlace:7,relegated:1},
      playoffs:{type:"two-legs",pairings:"3º x 6º; 4º x 5º",higherSeedAdvantageOnAggregateTie:true},
      semifinal:{type:"two-legs",pairings:"1º x vencedor de 4º x 5º; 2º x vencedor de 3º x 6º",higherSeedAdvantage:false,penaltiesOnAggregateTie:true},
      final:{type:"single-match",penaltiesOnDraw:true,neutralVenue:true,venuePending:true},
      var:{knockoutPhases:"FAF-funded",firstPhase:"club-request-and-cost"}
    }),
    getNationalPlaces,
    getCoverage:()=>"Tabela detalhada da FAF: sete rodadas entre 9 de janeiro e 20 de fevereiro; playoffs em 27/28 de fevereiro e 6/7 de março; semifinais em 10/11 e 13/14 de março; final em 20/21 de março. Horários e estádios de parte do mata-mata ainda pendentes."
  });
}
