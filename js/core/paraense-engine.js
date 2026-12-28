import { paraense2027Clubs } from "../data/brazilian-state-competitions.js";
import { createMatchEngine } from "./match-engine.js";

const ID = "paraense-2027";
const CLUBS = new Map(paraense2027Clubs.map(club => [club.id, club]));
const GROUPS = Object.freeze({
  A: ["paysandu", "tuna-luso", "castanhal", "aguia-maraba", "urumajo", "sao-raimundo-pa"],
  B: ["remo", "capitao-poco", "izabelense", "cameta", "santa-rosa-pa", "amazonia-independente"]
});
const RAW = [
  ["2027-01-09",null,"izabelense","urumajo","Modelão"],
  ["2027-01-09","18:00","remo","sao-raimundo-pa","Mangueirão"],
  ["2027-01-10","17:00","paysandu","capitao-poco","Mangueirão"],
  ["2027-01-10",null,"amazonia-independente","tuna-luso","A definir — Belterra ou Santarém"],
  ["2027-01-10",null,"cameta","castanhal","Parque do Bacurau"],
  ["2027-01-10",null,"santa-rosa-pa","aguia-maraba","Diogão"],
  ["2027-01-16",null,"castanhal","amazonia-independente","Modelão"],
  ["2027-01-16",null,"aguia-maraba","izabelense","Zinho Oliveira"],
  ["2027-01-16",null,"urumajo","cameta","Estrelão"],
  ["2027-01-16",null,"sao-raimundo-pa","capitao-poco","Panterão"],
  ["2027-01-17",null,"remo","paysandu","Mangueirão"],
  ["2027-01-17",null,"tuna-luso","santa-rosa-pa","Souza"],
  ["2027-01-20",null,"capitao-poco","tuna-luso","Rufinão"],
  ["2027-01-20",null,"santa-rosa-pa","castanhal","Diogão"],
  ["2027-01-20",null,"amazonia-independente","aguia-maraba","A definir — Belterra ou Santarém"],
  ["2027-01-20",null,"urumajo","remo","Estrelão"],
  ["2027-01-20",null,"izabelense","sao-raimundo-pa","Modelão"],
  ["2027-01-21",null,"cameta","paysandu","Parque do Bacurau"],
  ["2027-01-23",null,"amazonia-independente","urumajo","A definir — Belterra ou Santarém"],
  ["2027-01-24",null,"paysandu","izabelense","Mangueirão"],
  ["2027-01-24",null,"tuna-luso","remo","Souza"],
  ["2027-01-24",null,"castanhal","capitao-poco","Modelão"],
  ["2027-01-24",null,"aguia-maraba","cameta","Zinho Oliveira"],
  ["2027-01-24",null,"sao-raimundo-pa","santa-rosa-pa","Panterão"],
  ["2027-01-29",null,"paysandu","amazonia-independente","Mangueirão"],
  ["2027-01-30",null,"izabelense","tuna-luso","Modelão"],
  ["2027-01-30",null,"remo","castanhal","Mangueirão"],
  ["2027-01-30",null,"urumajo","santa-rosa-pa","Estrelão"],
  ["2027-01-31",null,"capitao-poco","aguia-maraba","Rufinão"],
  ["2027-01-31",null,"cameta","sao-raimundo-pa","Parque do Bacurau"],
  ["2027-02-14",null,"santa-rosa-pa","paysandu","Diogão"],
  ["2027-02-14",null,"tuna-luso","cameta","Souza"],
  ["2027-02-14",null,"castanhal","izabelense","Modelão"],
  ["2027-02-14",null,"aguia-maraba","remo","Zinho Oliveira"],
  ["2027-02-14",null,"capitao-poco","urumajo","Rufinão"],
  ["2027-02-14",null,"sao-raimundo-pa","amazonia-independente","Panterão"]
];
const emptyRow = club => ({clubId:club.id,clubName:club.name,played:0,wins:0,draws:0,losses:0,goalsFor:0,goalsAgainst:0,goalDifference:0,points:0,yellowCards:0,redCards:0});
const resultMap = results => new Map(results.map(result => [result.matchId,result]));
const valid = result => Boolean(result && Number.isInteger(result.homeGoals) && Number.isInteger(result.awayGoals));
const shiftYear = (date,year) => date.replace("2027",String(year));
function fixture(id,phase,round,home,away,date,year,options={}) {
  return {id:id.replaceAll("2027",String(year)),competitionId:ID,phase,round,home,away,homeName:CLUBS.get(home)?.name??home,awayName:CLUBS.get(away)?.name??away,date:shiftYear(date,year),status:"scheduled",homeGoals:null,awayGoals:null,dateSource:options.dateSource??"official-detailed-table",...(options.time?{time:options.time}:{}),...(options.venue?{venue:options.venue}:{}),...(options.leg?{leg:options.leg}:{}),...(options.allowPenalties?{allowPenalties:true}:{}),...(options.specialTitle?{specialTitle:options.specialTitle}:{}),...(options.dateWindow?{dateWindow:options.dateWindow.map(day=>shiftYear(day,year))}:{})};
}
const FIRST = RAW.map((item,index)=>fixture("paraense-2027-first-"+String(index+1).padStart(2,"0"),"first",Math.floor(index/6)+1,item[2],item[3],item[0],2027,{time:item[1],venue:item[4],specialTitle:index===2?"Supercopa Grão-Pará 2027":undefined}));
function standings(fixtures,results) {
  const rows=new Map(paraense2027Clubs.map(club=>[club.id,emptyRow(club)]));
  for(const match of fixtures) {
    const result=results.get(match.id);if(!valid(result))continue;
    const home=rows.get(match.home),away=rows.get(match.away);if(!home||!away)continue;
    home.played++;away.played++;home.goalsFor+=result.homeGoals;home.goalsAgainst+=result.awayGoals;away.goalsFor+=result.awayGoals;away.goalsAgainst+=result.homeGoals;
    home.yellowCards+=Number(result.homeYellowCards??0);away.yellowCards+=Number(result.awayYellowCards??0);home.redCards+=Number(result.homeRedCards??0);away.redCards+=Number(result.awayRedCards??0);
    if(result.homeGoals>result.awayGoals){home.wins++;home.points+=3;away.losses++;}
    else if(result.homeGoals<result.awayGoals){away.wins++;away.points+=3;home.losses++;}
    else{home.draws++;away.draws++;home.points++;away.points++;}
  }
  return [...rows.values()].map(row=>({...row,goalDifference:row.goalsFor-row.goalsAgainst})).sort((a,b)=>b.points-a.points||b.wins-a.wins||b.goalDifference-a.goalDifference||b.goalsFor-a.goalsFor||a.redCards-b.redCards||a.yellowCards-b.yellowCards||a.clubName.localeCompare(b.clubName,"pt-BR"));
}
const phaseState=(matches,map,done)=>!matches.length?"pending":done?"completed":matches.some(match=>valid(map.get(match.id)))?"in-progress":"scheduled";
const withResults=(matches,map)=>matches.map(match=>({...match,...(valid(map.get(match.id))?{...map.get(match.id),status:"played"}:{})}));
function singleWinner(match,map) {
  const result=map.get(match.id);if(!valid(result))return null;
  if(result.homeGoals>result.awayGoals)return {winner:match.home,loser:match.away};
  if(result.awayGoals>result.homeGoals)return {winner:match.away,loser:match.home};
  if(Number.isInteger(result.homePenalties)&&Number.isInteger(result.awayPenalties)&&result.homePenalties!==result.awayPenalties)return result.homePenalties>result.awayPenalties?{winner:match.home,loser:match.away}:{winner:match.away,loser:match.home};
  return null;
}
function finalWinner(first,second,map) {
  const a=map.get(first.id),b=map.get(second.id);if(!valid(a)||!valid(b))return null;
  const home=a.homeGoals+b.awayGoals,away=a.awayGoals+b.homeGoals;
  if(home>away)return {winner:first.home,loser:first.away};
  if(away>home)return {winner:first.away,loser:first.home};
  if(Number.isInteger(b.homePenalties)&&Number.isInteger(b.awayPenalties)&&b.homePenalties!==b.awayPenalties)return b.homePenalties>b.awayPenalties?{winner:second.home,loser:second.away}:{winner:second.away,loser:second.home};
  return null;
}
export function createParaenseSeasonEngine({seasonYear=2027,savedResults=[]}={}) {
  if(!Number.isInteger(seasonYear)||seasonYear<2027||seasonYear>2100)throw new RangeError("Temporada inválida.");
  const first=FIRST.map(match=>({...match,date:shiftYear(match.date,seasonYear),id:match.id.replaceAll("2027",String(seasonYear))})),matchEngine=createMatchEngine(savedResults),getResults=()=>matchEngine.getResults();
  function getProgress() {
    const map=resultMap(getResults()),table=standings(first,map),firstDone=first.every(match=>valid(map.get(match.id))),rank=new Map(table.map((row,index)=>[row.clubId,index+1]));
    const qualified=firstDone?table.slice(0,8).map(row=>row.clubId):[],relegated=firstDone?table.slice(-2).map(row=>row.clubId):null;
    let quarter=[],quarterResults=[],semi=[],semiResults=[],final=[],titleResult=null;
    if(firstDone) {
      const pairs=[[0,7],[1,6],[2,5],[3,4]];
      pairs.forEach(([high,low],index)=>quarter.push(fixture("paraense-2027-qf-"+(index+1),"quarterfinal",7,qualified[high],qualified[low],"2027-02-20",seasonYear,{allowPenalties:true,dateSource:"generated-window",dateWindow:["2027-02-20","2027-02-21"]})));
      quarterResults=quarter.map(match=>singleWinner(match,map));
    }
    const quarterDone=quarterResults.length===4&&quarterResults.every(Boolean);
    if(quarterDone) {
      const winners=quarterResults.map(result=>result.winner);
      const pairs=[[winners[0],winners[3]],[winners[1],winners[2]]];
      pairs.forEach(([a,b],index)=>{const home=rank.get(a)<rank.get(b)?a:b,away=home===a?b:a;semi.push(fixture("paraense-2027-semi-"+(index+1),"semifinal",8,home,away,"2027-02-27",seasonYear,{allowPenalties:true,dateSource:"generated-window",dateWindow:["2027-02-27","2027-02-28"]}));});
      semiResults=semi.map(match=>singleWinner(match,map));
    }
    const semiDone=semiResults.length===2&&semiResults.every(Boolean);
    if(semiDone) {
      const finalists=semiResults.map(result=>result.winner),home=rank.get(finalists[0])<rank.get(finalists[1])?finalists[0]:finalists[1],away=home===finalists[0]?finalists[1]:finalists[0];
      final=[
        fixture("paraense-2027-final-leg-1","final",9,away,home,"2027-03-07",seasonYear,{leg:1,dateSource:"generated-window",dateWindow:["2027-03-06","2027-03-07"]}),
        fixture("paraense-2027-final-leg-2","final",10,home,away,"2027-03-14",seasonYear,{leg:2,allowPenalties:true,dateSource:"generated-window",dateWindow:["2027-03-13","2027-03-14"]})
      ];
      titleResult=finalWinner(final[0],final[1],map);
    }
    const supercopaMatch=first.find(match=>match.specialTitle),supercopaScore=map.get(supercopaMatch.id),supercopaResult=valid(supercopaScore)?(supercopaScore.homeGoals>supercopaScore.awayGoals?{winner:supercopaMatch.home}:supercopaScore.awayGoals>supercopaScore.homeGoals?{winner:supercopaMatch.away}:Number.isInteger(supercopaScore.homePenalties)&&Number.isInteger(supercopaScore.awayPenalties)&&supercopaScore.homePenalties!==supercopaScore.awayPenalties?{winner:supercopaScore.homePenalties>supercopaScore.awayPenalties?supercopaMatch.home:supercopaMatch.away}:null):null;
    const finalRanking=titleResult?[titleResult.winner,titleResult.loser,...semiResults.map(result=>result.loser),...table.filter(row=>!qualified.includes(row.clubId)).map(row=>row.clubId),...qualified.filter(id=>!semiResults.some(result=>result.winner===id&&result.loser===id))].filter((id,index,array)=>array.indexOf(id)===index):null;
    const phases=[
      {id:"first",name:"1ª fase — grupos cruzados",state:phaseState(first,map,firstDone),matches:withResults(first,map),note:"12 clubes em dois grupos; cada equipe enfrenta os seis clubes da chave oposta. Paysandu x Capitão Poço também vale a Supercopa Grão-Pará."},
      {id:"quarterfinal",name:"Quartas de final — jogo único",state:phaseState(quarter,map,quarterDone),matches:withResults(quarter,map),note:firstDone?"1º x 8º, 2º x 7º, 3º x 6º e 4º x 5º; mando dos quatro melhores. Empate decidido nos pênaltis.":"Aguardando o encerramento da primeira fase."},
      {id:"semifinal",name:"Semifinais — jogo único",state:phaseState(semi,map,semiDone),matches:withResults(semi,map),note:quarterDone?"Cruzamentos conforme chaveamento oficial; mando para a equipe de melhor campanha acumulada. Empate decidido nos pênaltis.":"Aguardando a definição dos semifinalistas."},
      {id:"final",name:"Final — ida e volta",state:phaseState(final,map,Boolean(titleResult)),matches:withResults(final,map),note:semiDone?"Dois jogos; o clube de melhor campanha decide em casa. Empate no agregado decidido nos pênaltis.":"Aguardando a definição dos finalistas."}
    ];
    return {phases,firstPhaseComplete:firstDone,qualified,relegated,champion:titleResult?.winner??null,runnerUp:titleResult?.loser??null,finalRanking,competitionComplete:Boolean(titleResult),firstPhaseStandings:table,supercopaChampion:supercopaResult?.winner??null,supercopaComplete:Boolean(supercopaResult)};
  }
  const getAvailableMatches=()=>getProgress().phases.flatMap(phase=>phase.matches??[]);
  function recordMatchResult(matchId,input) {
    const match=getAvailableMatches().find(item=>item.id===matchId);if(!match)return {ok:false,reason:"match-not-available"};
    const map=resultMap(getResults());
    if(map.has(matchId)) {
      const later=match.phase==="first"?["quarterfinal","semifinal","final"]:match.phase==="quarterfinal"?["semifinal","final"]:match.phase==="semifinal"?["final"]:[];
      if(getAvailableMatches().some(item=>later.includes(item.phase)&&map.has(item.id)))return {ok:false,reason:"dependent-results-exist"};
    }
    return matchEngine.record(match,input);
  }
  return Object.freeze({
    getFixtures:()=>first.map(match=>({...match})),getAvailableMatches,recordMatchResult,getResults,getProgress,
    getGroups:()=>[{id:"A",name:"Grupo A",clubIds:[...GROUPS.A]},{id:"B",name:"Grupo B",clubIds:[...GROUPS.B]}],
    getStandings:()=>getProgress().firstPhaseStandings,getTopScorers:()=>[],
    getStatistics:()=>({matches:44,firstPhaseMatches:36,quarterFinalMatches:4,semiFinalMatches:2,finalMatches:2,matchesPlayed:getResults().length,matchesRemaining:Math.max(0,44-getResults().length),clubs:12}),
    getRules:()=>({firstPhase:{type:"cross-groups",groups:2,clubsPerGroup:6,rounds:6,matches:36,qualifiers:8,relegated:2},quarterFinal:{type:"single",pairings:"1º x 8º; 2º x 7º; 3º x 6º; 4º x 5º",higherCampaignHome:true,draw:"penalties"},semiFinal:{type:"single",higherCampaignHome:true,draw:"penalties"},final:{type:"two-legs",higherCampaignHomeSecondLeg:true,aggregateTie:"penalties"},relegation:{places:2,destination:"paraense-serie-a2-2028"},supercopa:{match:"Paysandu x Capitão Poço",countsForFirstRound:true,draw:"penalties-for-title-only"}}),
    getNationalPlaces:()=>({status:"subject-to-final-ranking-and-national-rules",places:{}}),
    getCoverage:()=>"FPF — REC e tabela detalhada do Parazão Série A1 2027 publicados em 22/11/2026. Primeira fase com 36 confrontos oficiais, datas e estádios conforme tabela divulgada; horários só são informados quando publicados. Quartas e semifinais em jogo único e final em ida e volta. Datas das fases finais permanecem como janelas geradas pelo Manager2027. A partida Paysandu x Capitão Poço também decide a Supercopa Grão-Pará."
  });
}
