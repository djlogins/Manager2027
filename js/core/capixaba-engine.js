import { capixaba2027Clubs } from "../data/brazilian-state-competitions.js";
import { createMatchEngine } from "./match-engine.js";

const COMPETITION_ID = "capixaba-2027";
const CLUBS = new Map(capixaba2027Clubs.map(club => [club.id, club]));
const FIRST_PHASE = [
  ["2027-01-12",1,"vilavelhense","forte-es","18:30",null],
  ["2027-01-12",1,"serra-es","desportiva-ferroviaria","20:30","Robertão, Serra"],
  ["2027-01-13",1,"vitoria-es","estrela-do-norte","19:00","Salvador Costa, Vitória"],
  ["2027-01-13",1,"porto-vitoria","linhares-fc","21:00","Kleber Andrade, Cariacica"],
  ["2027-01-14",1,"real-noroeste","rio-branco-es","16:00","José Olímpio da Rocha, Águia Branca"],

  ["2027-01-15",2,"desportiva-ferroviaria","vilavelhense","18:45","Engenheiro Araripe, Cariacica"],
  ["2027-01-16",2,"vitoria-es","porto-vitoria","16:00","Salvador Costa, Vitória"],
  ["2027-01-16",2,"estrela-do-norte","serra-es","19:00","Sumaré, Cachoeiro de Itapemirim"],
  ["2027-01-17",2,"rio-branco-es","linhares-fc","16:00","Kleber Andrade, Cariacica"],
  ["2027-01-17",2,"forte-es","real-noroeste","16:00","Municipal Almiro Ofranti, Vargem Alta"],

  ["2027-01-19",3,"serra-es","vitoria-es","18:30","Robertão, Serra"],
  ["2027-01-19",3,"porto-vitoria","rio-branco-es","20:30","Kleber Andrade, Cariacica"],
  ["2027-01-20",3,"real-noroeste","desportiva-ferroviaria","18:45","José Olímpio da Rocha, Águia Branca"],
  ["2027-01-20",3,"linhares-fc","forte-es","19:30","Conilon, Linhares"],
  ["2027-01-21",3,"vilavelhense","estrela-do-norte","18:45",null],

  ["2027-01-22",4,"serra-es","porto-vitoria","20:00","Robertão, Serra"],
  ["2027-01-23",4,"desportiva-ferroviaria","linhares-fc","16:00","Engenheiro Araripe, Cariacica"],
  ["2027-01-24",4,"vitoria-es","vilavelhense","16:00","Salvador Costa, Vitória"],
  ["2027-01-24",4,"forte-es","rio-branco-es","18:30","Municipal Almiro Ofranti, Vargem Alta"],
  ["2027-01-25",4,"estrela-do-norte","real-noroeste","20:00","Sumaré, Cachoeiro de Itapemirim"],

  ["2027-01-28",5,"linhares-fc","estrela-do-norte","18:45","Conilon, Linhares"],
  ["2027-01-30",5,"rio-branco-es","desportiva-ferroviaria","16:00","Kleber Andrade, Cariacica"],
  ["2027-01-31",5,"real-noroeste","vitoria-es","16:00","José Olímpio da Rocha, Águia Branca"],
  ["2027-01-31",5,"porto-vitoria","forte-es","16:00","Kleber Andrade, Cariacica"],
  ["2027-02-01",5,"vilavelhense","serra-es","18:45",null],

  ["2027-02-02",6,"estrela-do-norte","rio-branco-es","20:00","Sumaré, Cachoeiro de Itapemirim"],
  ["2027-02-03",6,"vitoria-es","linhares-fc","19:00","Salvador Costa, Vitória"],
  ["2027-02-03",6,"desportiva-ferroviaria","forte-es","20:00","Engenheiro Araripe, Cariacica"],
  ["2027-02-04",6,"vilavelhense","porto-vitoria","18:30",null],
  ["2027-02-04",6,"serra-es","real-noroeste","20:30","Robertão, Serra"],

  ["2027-02-10",7,"linhares-fc","serra-es","19:00","Conilon, Linhares"],
  ["2027-02-10",7,"rio-branco-es","vitoria-es","20:00","Kleber Andrade, Cariacica"],
  ["2027-02-11",7,"forte-es","estrela-do-norte","19:00","Municipal Almiro Ofranti, Vargem Alta"],
  ["2027-02-11",7,"porto-vitoria","desportiva-ferroviaria","20:00","Kleber Andrade, Cariacica"],
  ["2027-02-12",7,"real-noroeste","vilavelhense","18:45","José Olímpio da Rocha, Águia Branca"],

  ["2027-02-13",8,"serra-es","rio-branco-es","16:00","Robertão, Serra"],
  ["2027-02-14",8,"vitoria-es","forte-es","16:00","Salvador Costa, Vitória"],
  ["2027-02-15",8,"real-noroeste","porto-vitoria","18:30","José Olímpio da Rocha, Águia Branca"],
  ["2027-02-15",8,"estrela-do-norte","desportiva-ferroviaria","20:00","Sumaré, Cachoeiro de Itapemirim"],
  ["2027-02-16",8,"vilavelhense","linhares-fc","18:30",null],

  ["2027-02-20",9,"porto-vitoria","estrela-do-norte","16:00",null],
  ["2027-02-20",9,"linhares-fc","real-noroeste","16:00","Conilon, Linhares"],
  ["2027-02-20",9,"desportiva-ferroviaria","vitoria-es","16:00","Engenheiro Araripe, Cariacica"],
  ["2027-02-20",9,"rio-branco-es","vilavelhense","16:00",null],
  ["2027-02-20",9,"forte-es","serra-es","16:00","Municipal Almiro Ofranti, Vargem Alta"]
];

const empty = club => ({clubId:club.id,clubName:club.name,played:0,wins:0,draws:0,losses:0,goalsFor:0,goalsAgainst:0,goalDifference:0,points:0,yellowCards:0,redCards:0});
const resultMap = results => new Map(results.map(result => [result.matchId,result]));
const scored = (map,match) => { const result=map.get(match.id); return Boolean(result && Number.isInteger(result.homeGoals) && Number.isInteger(result.awayGoals)); };
const shiftDate = (date,year) => String(year)+date.slice(4);
function fixture(id,phase,round,home,away,date,year,extra={}) {
  return {
    id:id.replaceAll("2027",String(year)),competitionId:COMPETITION_ID,phase,round,home,away,
    homeName:CLUBS.get(home)?.name??home,awayName:CLUBS.get(away)?.name??away,
    date:shiftDate(date,year),status:"scheduled",homeGoals:null,awayGoals:null,
    dateSource:extra.dateSource??"official-descriptive-table",
    ...(extra.time?{time:extra.time}:{}),...(extra.venue?{venue:extra.venue}:{}),
    ...(extra.dateWindow?{dateWindow:extra.dateWindow.map(day=>shiftDate(day,year))}:{}),
    ...(extra.allowPenalties?{allowPenalties:true}:{})
  };
}
function firstFixtures(year) {
  return FIRST_PHASE.map(([date,round,home,away,time,venue],index)=>
    fixture(`capixaba-2027-first-${index+1}`,"first",round,home,away,date,year,{time,venue:venue??undefined})
  );
}
function standings(matches,map) {
  const rows=new Map(capixaba2027Clubs.map(club=>[club.id,empty(club)]));
  for(const match of matches) {
    const result=map.get(match.id); if(!result || !Number.isInteger(result.homeGoals) || !Number.isInteger(result.awayGoals)) continue;
    const home=rows.get(match.home),away=rows.get(match.away);
    home.played++;away.played++;
    home.goalsFor+=result.homeGoals;home.goalsAgainst+=result.awayGoals;
    away.goalsFor+=result.awayGoals;away.goalsAgainst+=result.homeGoals;
    home.yellowCards+=Number(result.homeYellowCards??0);away.yellowCards+=Number(result.awayYellowCards??0);
    home.redCards+=Number(result.homeRedCards??0);away.redCards+=Number(result.awayRedCards??0);
    if(result.homeGoals>result.awayGoals){home.wins++;home.points+=3;away.losses++;}
    else if(result.homeGoals<result.awayGoals){away.wins++;away.points+=3;home.losses++;}
    else{home.draws++;away.draws++;home.points++;away.points++;}
  }
  const ranked=[...rows.values()].map(row=>({...row,goalDifference:row.goalsFor-row.goalsAgainst}));
  const key=row=>[row.points,row.wins,row.goalDifference,row.goalsFor].join("|");
  return ranked.sort((a,b)=>{
    const basic=b.points-a.points||b.wins-a.wins||b.goalDifference-a.goalDifference||b.goalsFor-a.goalsFor;
    if(basic)return basic;
    const tied=ranked.filter(row=>key(row)===key(a));
    if(tied.length===2&&tied.includes(b)){
      let aHead=0,bHead=0;
      for(const match of matches){
        if(!((match.home===a.clubId&&match.away===b.clubId)||(match.home===b.clubId&&match.away===a.clubId)))continue;
        const result=map.get(match.id);if(!result)continue;
        const aGoals=match.home===a.clubId?result.homeGoals:result.awayGoals;
        const bGoals=match.home===b.clubId?result.homeGoals:result.awayGoals;
        if(aGoals>bGoals)aHead+=3;else if(aGoals<bGoals)bHead+=3;else{aHead++;bHead++;}
      }
      if(aHead!==bHead)return bHead-aHead;
    }
    return a.redCards-b.redCards||a.yellowCards-b.yellowCards||a.clubName.localeCompare(b.clubName,"pt-BR");
  });
}
const phaseState=(matches,map)=>!matches.length?"pending":matches.every(match=>scored(map,match))?"completed":matches.some(match=>scored(map,match))?"in-progress":"scheduled";
const withResults=(matches,map)=>matches.map(match=>({...match,...(map.has(match.id)?{...map.get(match.id),status:"played"}:{})}));
function tieWinner(first,second,map,seedAdvantage=null) {
  const a=map.get(first.id),b=map.get(second.id);if(!a||!b)return null;
  const firstHome=a.homeGoals,firstAway=a.awayGoals,secondHome=b.homeGoals,secondAway=b.awayGoals;
  const aggregateHome=firstHome+secondAway,aggregateAway=firstAway+secondHome;
  if(aggregateHome>aggregateAway)return {winner:first.home,loser:first.away};
  if(aggregateAway>aggregateHome)return {winner:first.away,loser:first.home};
  if(seedAdvantage)return {winner:seedAdvantage,loser:seedAdvantage===first.home?first.away:first.home};
  if(Number.isInteger(b.homePenalties)&&Number.isInteger(b.awayPenalties)&&b.homePenalties!==b.awayPenalties)
    return b.homePenalties>b.awayPenalties?{winner:second.home,loser:second.away}:{winner:second.away,loser:second.home};
  return null;
}
function orderedPair(a,b,rankByClub) {
  return (rankByClub.get(a)??99)<(rankByClub.get(b)??99)?[a,b]:[b,a];
}
export function createCapixabaSeasonEngine({seasonYear=2027,savedResults=[]}={}) {
  if(!Number.isInteger(seasonYear)||seasonYear<2027||seasonYear>2100)throw new RangeError("Temporada inválida.");
  const first=firstFixtures(seasonYear),engine=createMatchEngine(savedResults),getResults=()=>engine.getResults();
  function getProgress() {
    const map=resultMap(getResults()),table=standings(first,map),firstDone=first.every(match=>scored(map,match));
    const rankByClub=new Map(table.map((row,index)=>[row.clubId,index+1]));
    const qualified=firstDone?table.slice(0,8).map(row=>row.clubId):[];
    const relegated=firstDone?table.slice(-2).map(row=>row.clubId):null;
    let quarters=[],quarterResults=[],semis=[],semiResults=[],final=[],finalResult=null;
    if(firstDone) {
      const [one,two,three,four,five,six,seven,eight]=qualified;
      const pairings=[[eight,one,one],[seven,two,two],[six,three,three],[five,four,four]];
      pairings.forEach(([lower,higher,seed])=>{
        const [awaySeed,homeSeed]=orderedPair(lower,higher,rankByClub);
        const index=pairings.findIndex(pair=>pair[0]===lower);
        const tie=index+1;
        const firstHome=awaySeed,secondHome=homeSeed;
        quarters.push(
          fixture(`capixaba-2027-qf-${tie}-leg-1`,"quarterfinal",10,firstHome,secondHome,"2027-02-24",seasonYear,{dateWindow:["2027-02-24"],allowPenalties:false}),
          fixture(`capixaba-2027-qf-${tie}-leg-2`,"quarterfinal",11,secondHome,firstHome,"2027-02-27",seasonYear,{dateWindow:["2027-02-27"],allowPenalties:false})
        );
      });
      quarterResults=pairings.map((pair,index)=>tieWinner(quarters[index*2],quarters[index*2+1],map,pair[2]));
    }
    const quartersDone=quarters.length===8&&quarterResults.every(Boolean);
    if(quartersDone) {
      const [q1,q2,q3,q4]=quarterResults.map(result=>result.winner);
      const semiPairings=[[q4,q1],[q3,q2]];
      semiPairings.forEach(([a,b],index)=>{
        const [lowerCampaign,higherCampaign]=orderedPair(a,b,rankByClub);
        semis.push(
          fixture(`capixaba-2027-semi-${index+1}-leg-1`,"semifinal",12,lowerCampaign,higherCampaign,"2027-03-06",seasonYear,{dateWindow:["2027-03-06"],allowPenalties:true}),
          fixture(`capixaba-2027-semi-${index+1}-leg-2`,"semifinal",13,higherCampaign,lowerCampaign,"2027-03-13",seasonYear,{dateWindow:["2027-03-13"],allowPenalties:true})
        );
      });
      semiResults=semiPairings.map((_,index)=>tieWinner(semis[index*2],semis[index*2+1],map));
    }
    const semisDone=semis.length===4&&semiResults.every(Boolean);
    if(semisDone) {
      const [lowerCampaign,higherCampaign]=orderedPair(semiResults[0].winner,semiResults[1].winner,rankByClub);
      final=[
        fixture("capixaba-2027-final-leg-1","final",14,lowerCampaign,higherCampaign,"2027-03-20",seasonYear,{dateWindow:["2027-03-20"],allowPenalties:true}),
        fixture("capixaba-2027-final-leg-2","final",15,higherCampaign,lowerCampaign,"2027-03-27",seasonYear,{dateWindow:["2027-03-27"],allowPenalties:true})
      ];
      finalResult=tieWinner(final[0],final[1],map);
    }
    const semifinalLosers=semiResults.filter(Boolean).map(result=>result.loser).sort((a,b)=>(rankByClub.get(a)??99)-(rankByClub.get(b)??99));
    const quarterLosers=quarterResults.filter(Boolean).map(result=>result.loser).sort((a,b)=>(rankByClub.get(a)??99)-(rankByClub.get(b)??99));
    const finalRanking=finalResult?[finalResult.winner,finalResult.loser,...semifinalLosers,...quarterLosers,...(relegated??[])]:null;
    const phases=[
      {id:"first",name:"1ª fase — turno único",state:phaseState(first,map),matches:withResults(first,map),note:"Dez clubes, nove rodadas e 45 partidas. Os oito primeiros avançam às quartas; os dois últimos são rebaixados."},
      {id:"quarterfinal",name:"Quartas de final — ida e volta",state:phaseState(quarters,map),matches:withResults(quarters,map),note:firstDone?"8º x 1º, 7º x 2º, 6º x 3º e 5º x 4º. Os quatro melhores da primeira fase decidem em casa e têm vantagem na igualdade do agregado.":"Aguardando a conclusão da primeira fase."},
      {id:"semifinal",name:"Semifinais — ida e volta",state:phaseState(semis,map),matches:withResults(semis,map),note:quartersDone?"Vencedor do confronto 4 x vencedor do confronto 1; vencedor do confronto 3 x vencedor do confronto 2. Melhor campanha decide em casa; empate no agregado vai aos pênaltis.":"Aguardando a definição dos semifinalistas."},
      {id:"final",name:"Final — ida e volta",state:phaseState(final,map),matches:withResults(final,map),note:semisDone?"Final em dois jogos, com mando da volta para o clube de melhor campanha na primeira fase. Empate no agregado decidido nos pênaltis.":"Aguardando a definição dos finalistas."}
    ];
    return {
      phases,firstPhaseComplete:firstDone,qualified,relegated,champion:finalResult?.winner??null,runnerUp:finalResult?.loser??null,
      finalRanking,competitionComplete:Boolean(finalResult),firstPhaseStandings:table,
      quarterfinalWinners:quarterResults.filter(Boolean).map(result=>result.winner),
      semifinalWinners:semiResults.filter(Boolean).map(result=>result.winner)
    };
  }
  const getAvailableMatches=()=>getProgress().phases.flatMap(phase=>phase.matches??[]);
  function recordMatchResult(matchId,input) {
    const match=getAvailableMatches().find(item=>item.id===matchId);if(!match)return {ok:false,reason:"match-not-available"};
    const map=resultMap(getResults());
    if(map.has(matchId)) {
      const later=match.phase==="first"?["quarterfinal","semifinal","final"]:match.phase==="quarterfinal"?["semifinal","final"]:match.phase==="semifinal"?["final"]:[];
      if(getAvailableMatches().some(item=>later.includes(item.phase)&&map.has(item.id)))return {ok:false,reason:"dependent-results-exist"};
    }
    return engine.record(match,input);
  }
  return Object.freeze({
    getFixtures:()=>first.map(match=>({...match})),getAvailableMatches,recordMatchResult,getResults,getProgress,
    getGroups:()=>[{id:"geral",name:"Classificação geral",clubIds:capixaba2027Clubs.map(club=>club.id)}],
    getStandings:()=>getProgress().firstPhaseStandings,getTopScorers:()=>[],
    getStatistics:()=>({matches:59,firstPhaseMatches:45,quarterFinalMatches:8,semiFinalMatches:4,finalMatches:2,matchesPlayed:getResults().length,matchesRemaining:Math.max(0,59-getResults().length),clubs:10}),
    getRules:()=>({firstPhase:{type:"single-round-robin",clubs:10,rounds:9,matches:45,qualifiers:8,relegated:2},quarterFinal:{type:"two-legs",pairings:"8º x 1º; 7º x 2º; 6º x 3º; 5º x 4º",topFourHomeSecondLeg:true,topFourAggregateTieAdvantage:true},semiFinal:{type:"two-legs",pairings:"vencedor QF4 x vencedor QF1; vencedor QF3 x vencedor QF2",higherCampaignHomeSecondLeg:true,aggregateTie:"penalties"},final:{type:"two-legs",higherCampaignHomeSecondLeg:true,aggregateTie:"penalties"},relegation:{places:2,destination:"capixaba-serie-b-2028"}}),
    getNationalPlaces:()=>{const progress=getProgress();return progress.competitionComplete?{status:"champion-guaranteed",places:{brasileiraoSerieD2028:{club:progress.champion},copaDoBrasil2028:{champion:progress.champion,runnerUp:progress.runnerUp},copaRegional2028:{club:progress.champion,competition:"Copa Verde ou Copa Sul-Sudeste, conforme definição da CBF"}}}:{status:"awaiting-final-ranking",places:{}};},
    getCoverage:()=>"FES — tabela detalhada publicada em 07/12/2026 e Regulamento Específico 2027. Primeira fase com 45 jogos e calendário oficial completo; quartas em 24/27 de fevereiro, semifinais em 06/13 de março e final em 20/27 de março. Horários e estádios do mata-mata ainda não publicados."
  });
}
