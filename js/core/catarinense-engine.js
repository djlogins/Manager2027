import { catarinense2027Clubs } from "../data/brazilian-state-competitions.js";
import { createMatchEngine } from "./match-engine.js";

const COMPETITION_ID = "catarinense-2027";
const CLUBS = new Map(catarinense2027Clubs.map(club => [club.id, club]));
const FIRST_PHASE = [
  ["2027-01-09",1,"santa-catarina","brusque","16:00","Alfredo João Krieck, Rio do Sul"],
  ["2027-01-09",1,"camboriu","hercilio-luz","17:00","Orlando Scarpelli, Florianópolis"],
  ["2027-01-10",1,"barra-sc","avai","18:00","Arena Barra FC, Itajaí"],
  ["2027-01-10",1,"criciuma","concordia-sc","18:00","Heriberto Hülse, Criciúma"],
  ["2027-01-10",1,"chapecoense","marcilio-dias","19:00","Arena Condá, Chapecó"],
  ["2027-01-13",2,"hercilio-luz","barra-sc","19:00","Orlando Scarpelli, Florianópolis"],
  ["2027-01-13",2,"concordia-sc","santa-catarina","19:00","Domingos Machado de Lima, Concórdia"],
  ["2027-01-13",2,"brusque","criciuma","20:00","Arena Simon, Brusque"],
  ["2027-01-13",2,"avai","chapecoense","21:30","Dr. Aderbal Ramos da Silva, Florianópolis"],
  ["2027-01-14",2,"marcilio-dias","camboriu","20:30","Dr. Hercílio Luz, Itajaí"],
  ["2027-01-17",3,"marcilio-dias","concordia-sc","17:00","Dr. Hercílio Luz, Itajaí"],
  ["2027-01-17",3,"criciuma","santa-catarina","17:00","Heriberto Hülse, Criciúma"],
  ["2027-01-17",3,"avai","hercilio-luz","17:00","Dr. Aderbal Ramos da Silva, Florianópolis"],
  ["2027-01-17",3,"barra-sc","camboriu","17:00","Arena Barra FC, Itajaí"],
  ["2027-01-17",3,"chapecoense","brusque","18:00","Arena Condá, Chapecó"],
  ["2027-01-20",4,"concordia-sc","avai","20:00","Domingos Machado de Lima, Concórdia"],
  ["2027-01-20",4,"santa-catarina","barra-sc","20:00","Alfredo João Krieck, Rio do Sul"],
  ["2027-01-20",4,"brusque","marcilio-dias","20:00","Arena Simon, Brusque"],
  ["2027-01-20",4,"camboriu","chapecoense","20:00","Orlando Scarpelli, Florianópolis"],
  ["2027-01-20",4,"criciuma","hercilio-luz","21:30","Heriberto Hülse, Criciúma"],
  ["2027-01-23",5,"chapecoense","criciuma","16:30","Arena Condá, Chapecó"],
  ["2027-01-24",5,"hercilio-luz","brusque","17:00","Aníbal Torres Costa, Tubarão"],
  ["2027-01-24",5,"avai","marcilio-dias","17:00","Dr. Aderbal Ramos da Silva, Florianópolis"],
  ["2027-01-24",5,"barra-sc","concordia-sc","17:00","Arena Barra FC, Itajaí"],
  ["2027-01-24",5,"camboriu","santa-catarina","17:00","Orlando Scarpelli, Florianópolis"],
  ["2027-01-31",6,"concordia-sc","hercilio-luz","17:00","Domingos Machado de Lima, Concórdia"],
  ["2027-01-31",6,"criciuma","camboriu","17:00","Heriberto Hülse, Criciúma"],
  ["2027-01-31",6,"marcilio-dias","santa-catarina","17:00","Dr. Hercílio Luz, Itajaí"],
  ["2027-01-31",6,"chapecoense","barra-sc","17:00","Arena Condá, Chapecó"],
  ["2027-01-31",6,"avai","brusque","18:00","Dr. Aderbal Ramos da Silva, Florianópolis"],
  ["2027-02-06",7,"hercilio-luz","marcilio-dias","17:00","Aníbal Torres Costa, Tubarão"],
  ["2027-02-06",7,"barra-sc","criciuma","17:00","Arena Barra FC, Itajaí"],
  ["2027-02-06",7,"brusque","concordia-sc","17:00","Arena Simon, Brusque"],
  ["2027-02-06",7,"santa-catarina","chapecoense","17:00","Alfredo João Krieck, Rio do Sul"],
  ["2027-02-07",7,"camboriu","avai","17:00","Orlando Scarpelli, Florianópolis"],
  ["2027-02-14",8,"barra-sc","marcilio-dias","17:00","Arena Barra FC, Itajaí"],
  ["2027-02-14",8,"camboriu","brusque","17:00","Orlando Scarpelli, Florianópolis"],
  ["2027-02-14",8,"chapecoense","concordia-sc","17:00","Arena Condá, Chapecó"],
  ["2027-02-14",8,"santa-catarina","hercilio-luz","17:00","Alfredo João Krieck, Rio do Sul"],
  ["2027-02-14",8,"criciuma","avai","17:00","Heriberto Hülse, Criciúma"],
  ["2027-02-17",9,"brusque","barra-sc","17:00","Arena Simon, Brusque"],
  ["2027-02-17",9,"concordia-sc","camboriu","17:00","Domingos Machado de Lima, Concórdia"],
  ["2027-02-17",9,"hercilio-luz","chapecoense","17:00","Aníbal Torres Costa, Tubarão"],
  ["2027-02-17",9,"avai","santa-catarina","17:00","Dr. Aderbal Ramos da Silva, Florianópolis"],
  ["2027-02-17",9,"marcilio-dias","criciuma","17:00","Dr. Hercílio Luz, Itajaí"]
];

const emptyRow = club => ({clubId:club.id,clubName:club.name,played:0,wins:0,draws:0,losses:0,goalsFor:0,goalsAgainst:0,goalDifference:0,points:0,yellowCards:0,redCards:0});
const resultMap = results => new Map(results.map(result => [result.matchId,result]));
const scored = (map,match) => { const result=map.get(match.id); return Boolean(result && Number.isInteger(result.homeGoals) && Number.isInteger(result.awayGoals)); };
const shiftDate = (date,year) => String(year)+date.slice(4);
function fixture(id,phase,round,home,away,date,year,extra={}) {
  return {
    id:id.replaceAll("2027",String(year)),competitionId:COMPETITION_ID,phase,round,home,away,
    homeName:CLUBS.get(home)?.name??home,awayName:CLUBS.get(away)?.name??away,
    date:shiftDate(date,year),status:"scheduled",homeGoals:null,awayGoals:null,
    dateSource:extra.dateSource??"manager-generated-window",
    ...(extra.time?{time:extra.time}:{}),...(extra.venue?{venue:extra.venue}:{}),
    ...(extra.dateWindow?{dateWindow:extra.dateWindow.map(day=>shiftDate(day,year))}:{}),
    ...(extra.allowPenalties?{allowPenalties:true}:{}),...(extra.leg?{leg:extra.leg}:{})
  };
}
function firstFixtures(year) {
  return FIRST_PHASE.map(([date,round,home,away,time,venue],index)=>
    fixture("catarinense-2027-first-"+String(index+1).padStart(2,"0"),"first",round,home,away,date,year,{time,venue,dateSource:"official-detailed-table"})
  );
}
function standings(matches,map) {
  const rows=new Map(catarinense2027Clubs.map(club=>[club.id,emptyRow(club)]));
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
const phaseState=(matches,map,complete)=>!matches.length?"pending":matches.every(match=>scored(map,match))?(complete?"completed":"awaiting-tiebreak"):matches.some(match=>scored(map,match))?"in-progress":"scheduled";
const withResults=(matches,map)=>matches.map(match=>({...match,...(map.has(match.id)?{...map.get(match.id),status:"played"}:{})}));
function singleWinner(match,map) {
  const result=map.get(match.id);if(!result)return null;
  if(result.homeGoals>result.awayGoals)return {winner:match.home,loser:match.away};
  if(result.awayGoals>result.homeGoals)return {winner:match.away,loser:match.home};
  if(Number.isInteger(result.homePenalties)&&Number.isInteger(result.awayPenalties)&&result.homePenalties!==result.awayPenalties)
    return result.homePenalties>result.awayPenalties?{winner:match.home,loser:match.away}:{winner:match.away,loser:match.home};
  return null;
}
const matchPoints=(forGoals,againstGoals)=>forGoals>againstGoals?3:forGoals<againstGoals?0:1;
function twoLegWinner(first,second,map) {
  const a=map.get(first.id),b=map.get(second.id);if(!a||!b)return null;
  const homePoints=matchPoints(a.homeGoals,a.awayGoals)+matchPoints(b.awayGoals,b.homeGoals);
  const awayPoints=matchPoints(a.awayGoals,a.homeGoals)+matchPoints(b.homeGoals,b.awayGoals);
  if(homePoints>awayPoints)return {winner:first.home,loser:first.away,decidedBy:"points"};
  if(awayPoints>homePoints)return {winner:first.away,loser:first.home,decidedBy:"points"};
  const homeGoals=a.homeGoals+b.awayGoals,awayGoals=a.awayGoals+b.homeGoals;
  if(homeGoals>awayGoals)return {winner:first.home,loser:first.away,decidedBy:"aggregate-goals"};
  if(awayGoals>homeGoals)return {winner:first.away,loser:first.home,decidedBy:"aggregate-goals"};
  if(Number.isInteger(b.homePenalties)&&Number.isInteger(b.awayPenalties)&&b.homePenalties!==b.awayPenalties)
    return b.homePenalties>b.awayPenalties?{winner:second.home,loser:second.away,decidedBy:"penalties"}:{winner:second.away,loser:second.home,decidedBy:"penalties"};
  return null;
}
function orderedPair(a,b,rankByClub) {
  return (rankByClub.get(a)??99)<(rankByClub.get(b)??99)?[a,b]:[b,a];
}
export function createCatarinenseSeasonEngine({seasonYear=2027,savedResults=[]}={}) {
  if(!Number.isInteger(seasonYear)||seasonYear<2027||seasonYear>2100)throw new RangeError("Temporada inválida.");
  const first=firstFixtures(seasonYear),engine=createMatchEngine(savedResults),getResults=()=>engine.getResults();
  function getProgress() {
    const map=resultMap(getResults()),table=standings(first,map),firstDone=first.every(match=>scored(map,match));
    const rankByClub=new Map(table.map((row,index)=>[row.clubId,index+1]));
    const qualified=firstDone?table.slice(0,4).map(row=>row.clubId):[];
    const relegated=firstDone?table.slice(-2).map(row=>row.clubId):null;
    let semis=[],semiResults=[],third=[],final=[],thirdResult=null,finalResult=null;
    if(firstDone) {
      const top=qualified;
      semis=[
        fixture("catarinense-2027-semi-1","semifinal",10,top[0],top[3],"2027-02-20",seasonYear,{dateWindow:["2027-02-20","2027-02-21"],allowPenalties:true}),
        fixture("catarinense-2027-semi-2","semifinal",10,top[1],top[2],"2027-02-20",seasonYear,{dateWindow:["2027-02-20","2027-02-21"],allowPenalties:true})
      ];
      semiResults=semis.map(match=>singleWinner(match,map));
    }
    const semisDone=semis.length===2&&semiResults.every(Boolean);
    if(semisDone) {
      const losers=semiResults.map(result=>result.loser);
      const [thirdAway,thirdHome]=orderedPair(losers[0],losers[1],rankByClub);
      const [finalAway,finalHome]=orderedPair(semiResults[0].winner,semiResults[1].winner,rankByClub);
      third=[
        fixture("catarinense-2027-third-leg-1","third-place",11,thirdAway,thirdHome,"2027-02-24",seasonYear,{dateWindow:["2027-02-24","2027-02-25"],leg:1}),
        fixture("catarinense-2027-third-leg-2","third-place",12,thirdHome,thirdAway,"2027-03-06",seasonYear,{dateWindow:["2027-03-06","2027-03-07"],leg:2,allowPenalties:true})
      ];
      final=[
        fixture("catarinense-2027-final-leg-1","final",11,finalAway,finalHome,"2027-02-24",seasonYear,{dateWindow:["2027-02-24","2027-02-25"],leg:1}),
        fixture("catarinense-2027-final-leg-2","final",12,finalHome,finalAway,"2027-03-06",seasonYear,{dateWindow:["2027-03-06","2027-03-07"],leg:2,allowPenalties:true})
      ];
      thirdResult=twoLegWinner(third[0],third[1],map);
      finalResult=twoLegWinner(final[0],final[1],map);
    }
    const fourthPlace=thirdResult?.loser??null;
    const semifinalLosers=semiResults.filter(Boolean).map(result=>result.loser).sort((a,b)=>(rankByClub.get(a)??99)-(rankByClub.get(b)??99));
    const finalRanking=finalResult&&thirdResult?[finalResult.winner,finalResult.loser,thirdResult.winner,fourthPlace,...table.slice(4).map(row=>row.clubId)]:null;
    const phases=[
      {id:"first",name:"1ª fase — turno único",state:phaseState(first,map,true),matches:withResults(first,map),note:"Dez clubes em turno único, nove rodadas e 45 partidas. Os quatro primeiros avançam às semifinais; os dois últimos são rebaixados."},
      {id:"semifinal",name:"Semifinais — jogo único",state:phaseState(semis,map,semisDone),matches:withResults(semis,map),note:firstDone?"1º x 4º e 2º x 3º, com mando dos dois melhores da primeira fase. Empate no tempo normal decidido nos pênaltis.":"Aguardando a conclusão da primeira fase."},
      {id:"third-place",name:"Disputa do terceiro lugar — ida e volta",state:phaseState(third,map,Boolean(thirdResult)),matches:withResults(third,map),note:semisDone?"Os eliminados das semifinais disputam o terceiro lugar em dois jogos. A decisão segue pontos ganhos, saldo de gols e pênaltis, nessa ordem.":"Aguardando os eliminados das semifinais."},
      {id:"final",name:"Final — ida e volta",state:phaseState(final,map,Boolean(finalResult)),matches:withResults(final,map),note:semisDone?"Os vencedores das semifinais decidem o título em dois jogos. O clube de melhor campanha faz o segundo jogo em casa; decisão por pontos, saldo de gols e pênaltis.":"Aguardando os finalistas."}
    ];
    return {
      phases,firstPhaseComplete:firstDone,qualified,relegated,champion:finalResult?.winner??null,runnerUp:finalResult?.loser??null,
      thirdPlace:thirdResult?.winner??null,fourthPlace,finalRanking,competitionComplete:Boolean(finalResult&&thirdResult),
      firstPhaseStandings:table,semifinalWinners:semiResults.filter(Boolean).map(result=>result.winner),
      semifinalLosers,finalRankingTable:finalRanking?.map((clubId,index)=>({clubId,position:index+1}))??null
    };
  }
  const getAvailableMatches=()=>getProgress().phases.flatMap(phase=>phase.matches??[]);
  function recordMatchResult(matchId,input) {
    const match=getAvailableMatches().find(item=>item.id===matchId);if(!match)return {ok:false,reason:"match-not-available"};
    const map=resultMap(getResults());
    if(map.has(matchId)) {
      const later=match.phase==="first"?["semifinal","third-place","final"]:match.phase==="semifinal"?["third-place","final"]:[];
      if(getAvailableMatches().some(item=>later.includes(item.phase)&&map.has(item.id)))return {ok:false,reason:"dependent-results-exist"};
    }
    return engine.record(match,input);
  }
  return Object.freeze({
    getFixtures:()=>first.map(match=>({...match})),getAvailableMatches,recordMatchResult,getResults,getProgress,
    getGroups:()=>[{id:"geral",name:"Classificação geral",clubIds:catarinense2027Clubs.map(club=>club.id)}],
    getStandings:()=>getProgress().firstPhaseStandings,getTopScorers:()=>[],
    getStatistics:()=>({matches:51,firstPhaseMatches:45,semiFinalMatches:2,thirdPlaceMatches:2,finalMatches:2,matchesPlayed:getResults().length,matchesRemaining:Math.max(0,51-getResults().length),clubs:10}),
    getRules:()=>({firstPhase:{type:"single-round-robin",clubs:10,rounds:9,matches:45,qualifiers:4,relegated:2},semiFinal:{type:"single-match",pairings:"1º x 4º; 2º x 3º",higherSeedHome:true,aggregateTie:"penalties"},thirdPlace:{type:"two-legs",higherCampaignHomeSecondLeg:true,tiebreakers:["points","aggregateGoalDifference","penalties"],copaDoBrasil2028Place:3},final:{type:"two-legs",higherCampaignHomeSecondLeg:true,tiebreakers:["points","aggregateGoalDifference","penalties"]},relegation:{places:2,destination:"catarinense-serie-b-2028"}}),
    getNationalPlaces:()=>{const progress=getProgress();return progress.competitionComplete?{status:"champion-guaranteed",places:{copaDoBrasil2028:{clubs:[progress.champion,progress.runnerUp,progress.thirdPlace]},brasileiraoSerieD2028:{clubs:progress.finalRanking.slice(0,2),eligibility:"excluir clubes já participantes das Séries A, B ou C de 2028"}}}:{status:"awaiting-final-ranking",places:{}};},
    getCoverage:()=>"FCF — Regulamento Específico homologado em 10/12/2026 e tabela detalhada da primeira fase publicada em 24/11/2026. Os 45 jogos da fase inicial preservam datas, horários e estádios oficiais. A FCF não publicou detalhes de datas, horários e estádios das semifinais, terceiro lugar e final; as janelas do Manager2027 são identificadas como geradas e respeitam o encerramento oficial previsto para 07/03/2027."
  });
}
