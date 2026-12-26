import { brasiliense2027Clubs } from "../data/brazilian-state-competitions.js";
import { createMatchEngine } from "./match-engine.js";

const COMPETITION_ID = "brasiliense-2027";
const CLUBS = new Map(brasiliense2027Clubs.map(club => [club.id, club]));
const clone = value => JSON.parse(JSON.stringify(value));
const WINDOWS = [
  ["2027-01-09","2027-01-10"],
  ["2027-01-16","2027-01-17"],
  ["2027-01-20"],
  ["2027-01-23","2027-01-24"],
  ["2027-01-30","2027-01-31"],
  ["2027-02-04","2027-02-05","2027-02-06"],
  ["2027-02-13","2027-02-14"],
  ["2027-02-20","2027-02-21"],
  ["2027-02-27","2027-02-28"]
];
const ROUNDS = [
  [["samambaia-df","brasiliense"],["ceilandia","sobradinho"],["gama","paranoa-df"],["capital-df","taguatinga-df"],["real-brasilia","canaa-df"]],
  [["sobradinho","samambaia-df"],["taguatinga-df","real-brasilia"],["paranoa-df","capital-df"],["brasiliense","gama"],["canaa-df","ceilandia"]],
  [["samambaia-df","canaa-df"],["ceilandia","taguatinga-df"],["gama","sobradinho"],["brasiliense","paranoa-df"],["real-brasilia","capital-df"]],
  [["sobradinho","brasiliense"],["capital-df","ceilandia"],["taguatinga-df","samambaia-df"],["paranoa-df","real-brasilia"],["canaa-df","gama"]],
  [["samambaia-df","capital-df"],["ceilandia","real-brasilia"],["sobradinho","paranoa-df"],["gama","taguatinga-df"],["brasiliense","canaa-df"]],
  [["capital-df","gama"],["taguatinga-df","brasiliense"],["paranoa-df","ceilandia"],["canaa-df","sobradinho"],["real-brasilia","samambaia-df"]],
  [["samambaia-df","ceilandia"],["sobradinho","taguatinga-df"],["gama","real-brasilia"],["brasiliense","capital-df"],["canaa-df","paranoa-df"]],
  [["samambaia-df","paranoa-df"],["ceilandia","gama"],["capital-df","sobradinho"],["taguatinga-df","canaa-df"],["real-brasilia","brasiliense"]],
  [["sobradinho","real-brasilia"],["gama","samambaia-df"],["paranoa-df","taguatinga-df"],["ceilandia","brasiliense"],["capital-df","canaa-df"]]
];
const empty = club => ({clubId:club.id,clubName:club.name,played:0,wins:0,draws:0,losses:0,goalsFor:0,goalsAgainst:0,goalDifference:0,points:0,yellowCards:0,redCards:0});
const resultMap = results => new Map(results.map(result => [result.matchId,result]));
const scored = (map,match) => {const r=map.get(match.id);return Boolean(r&&Number.isInteger(r.homeGoals)&&Number.isInteger(r.awayGoals));};
function fixture(id,phase,round,home,away,date,year,extra={}) {
  return {id:id.replaceAll("2027",String(year)),competitionId:COMPETITION_ID,phase,round,home,away,
    homeName:CLUBS.get(home)?.name??home,awayName:CLUBS.get(away)?.name??away,
    date:String(year)+date.slice(4),status:"scheduled",homeGoals:null,awayGoals:null,
    dateSource:extra.dateSource??"official-basic-date-window",
    ...(extra.dateWindow?{dateWindow:extra.dateWindow.map(d=>String(year)+d.slice(4))}:{}),
    ...(extra.time?{time:extra.time}:{}),...(extra.venue?{venue:extra.venue}:{}),
    ...(extra.neutral?{neutral:true}:{}),...(extra.allowPenalties?{allowPenalties:true}:{})};
}
function firstFixtures(year) {
  return ROUNDS.flatMap((games,ri)=>games.map(([home,away],mi)=>fixture(
    `brasiliense-2027-r${ri+1}-${mi+1}`,"first",ri+1,home,away,WINDOWS[ri][0],year,{dateWindow:WINDOWS[ri]}
  )));
}
function standings(matches,map) {
  const rows=new Map(brasiliense2027Clubs.map(club=>[club.id,empty(club)]));
  for(const match of matches){const r=map.get(match.id);if(!r||!Number.isInteger(r.homeGoals)||!Number.isInteger(r.awayGoals))continue;
    const h=rows.get(match.home),a=rows.get(match.away);h.played++;a.played++;
    h.goalsFor+=r.homeGoals;h.goalsAgainst+=r.awayGoals;a.goalsFor+=r.awayGoals;a.goalsAgainst+=r.homeGoals;
    h.yellowCards+=Number(r.homeYellowCards??0);a.yellowCards+=Number(r.awayYellowCards??0);
    h.redCards+=Number(r.homeRedCards??0);a.redCards+=Number(r.awayRedCards??0);
    if(r.homeGoals>r.awayGoals){h.wins++;h.points+=3;a.losses++;}
    else if(r.homeGoals<r.awayGoals){a.wins++;a.points+=3;h.losses++;}
    else{h.draws++;a.draws++;h.points++;a.points++;}
  }
  return [...rows.values()].map(row=>({...row,goalDifference:row.goalsFor-row.goalsAgainst}))
    .sort((a,b)=>b.points-a.points||b.wins-a.wins||b.goalDifference-a.goalDifference||b.goalsFor-a.goalsFor||a.redCards-b.redCards||a.yellowCards-b.yellowCards||a.clubName.localeCompare(b.clubName,"pt-BR"));
}
function semiWinner(first,second,map,seedOrder) {
  const a=map.get(first.id),b=map.get(second.id);if(!a||!b)return null;
  const firstTotal=a.homeGoals+b.awayGoals,secondTotal=a.awayGoals+b.homeGoals;
  if(firstTotal>secondTotal)return {winner:first.home,loser:first.away};
  if(secondTotal>firstTotal)return {winner:first.away,loser:first.home};
  return {winner:seedOrder[0],loser:seedOrder[1],decidedBy:"higher-seed"};
}
function finalWinner(match,map) {
  const r=map.get(match.id);if(!r)return null;
  if(r.homeGoals>r.awayGoals)return {winner:match.home,loser:match.away};
  if(r.awayGoals>r.homeGoals)return {winner:match.away,loser:match.home};
  if(Number.isInteger(r.homePenalties)&&Number.isInteger(r.awayPenalties)&&r.homePenalties!==r.awayPenalties)
    return r.homePenalties>r.awayPenalties?{winner:match.home,loser:match.away,decidedBy:"penalties"}:{winner:match.away,loser:match.home,decidedBy:"penalties"};
  return null;
}
const phaseState=(matches,map)=>!matches.length?"pending":matches.every(m=>scored(map,m))?"completed":matches.some(m=>scored(map,m))?"in-progress":"scheduled";
const withResults=(matches,map)=>matches.map(m=>({...m,...(map.has(m.id)?{...map.get(m.id),status:"played"}:{})}));
export function createBrasilienseSeasonEngine({seasonYear=2027,savedResults=[]}={}) {
  if(!Number.isInteger(seasonYear)||seasonYear<2027||seasonYear>2100)throw new RangeError("Temporada inválida.");
  const first=firstFixtures(seasonYear),engine=createMatchEngine(savedResults),getResults=()=>engine.getResults();
  function getProgress(){
    const map=resultMap(getResults()),table=standings(first,map),firstDone=first.every(m=>scored(map,m));
    let semis=[],semiResults=[],final=[];
    if(firstDone){
      const top=table.slice(0,4).map(row=>row.clubId);
      semis=[
        fixture("brasiliense-2027-semi-b-leg-1","semifinal",10,top[3],top[0],"2027-03-06",seasonYear,{dateWindow:["2027-03-06","2027-03-07"]}),
        fixture("brasiliense-2027-semi-c-leg-1","semifinal",10,top[2],top[1],"2027-03-06",seasonYear,{dateWindow:["2027-03-06","2027-03-07"]}),
        fixture("brasiliense-2027-semi-b-leg-2","semifinal",11,top[0],top[3],"2027-03-13",seasonYear,{dateWindow:["2027-03-13","2027-03-14"]}),
        fixture("brasiliense-2027-semi-c-leg-2","semifinal",11,top[1],top[2],"2027-03-13",seasonYear,{dateWindow:["2027-03-13","2027-03-14"]})
      ];
      semiResults=[semiWinner(semis[0],semis[2],map,[top[0],top[3]]),semiWinner(semis[1],semis[3],map,[top[1],top[2]])];
    }
    const semisDone=semis.length===4&&semiResults.every(Boolean);
    if(semisDone)final=[fixture("brasiliense-2027-final","final",12,semiResults[0].winner,semiResults[1].winner,"2027-03-20",seasonYear,{time:"16:00",venue:"Arena BRB Mané Garrincha",neutral:true,allowPenalties:true,dateSource:"official-regulation"})];
    const finalResult=final.length?finalWinner(final[0],map):null;
    const semifinalists=semiResults.filter(Boolean).map(result=>result.loser);
    const ranking=finalResult?[finalResult.winner,finalResult.loser,...semifinalists,...table.slice(4).map(row=>row.clubId)]:null;
    const phases=[
      {id:"first",name:"1ª fase — turno único",state:phaseState(first,map),matches:withResults(first,map),note:"Dez clubes em grupo único, nove rodadas e 45 jogos. Os quatro primeiros avançam; os dois últimos são rebaixados."},
      {id:"semifinal",name:"Semifinais — ida e volta",state:phaseState(semis,map),matches:withResults(semis,map),note:"1º x 4º e 2º x 3º. Os dois melhores fazem a volta em casa e avançam em caso de empate no agregado."},
      {id:"final",name:"Final — jogo único",state:phaseState(final,map),matches:withResults(final,map),note:"Final em jogo único na Arena BRB Mané Garrincha; empate no tempo normal decidido nos pênaltis."}
    ];
    return {phases,firstPhaseComplete:firstDone,qualified:firstDone?table.slice(0,4).map(row=>row.clubId):[],relegated:firstDone?table.slice(-2).map(row=>row.clubId):null,champion:finalResult?.winner??null,runnerUp:finalResult?.loser??null,finalRanking:ranking,competitionComplete:Boolean(finalResult),firstPhaseStandings:table};
  }
  const getAvailableMatches=()=>getProgress().phases.flatMap(phase=>phase.matches??[]);
  function recordMatchResult(matchId,input){
    const match=getAvailableMatches().find(item=>item.id===matchId);if(!match)return {ok:false,reason:"match-not-available"};
    const map=resultMap(getResults());
    if(map.has(matchId)){
      const dependent=match.phase==="first"?["semifinal","final"]:match.phase==="semifinal"?["final"]:[];
      if(getAvailableMatches().some(item=>dependent.includes(item.phase)&&map.has(item.id)))return {ok:false,reason:"dependent-results-exist"};
    }
    return engine.record(match,input);
  }
  return Object.freeze({
    getFixtures:()=>first.map(match=>({...match})),getAvailableMatches,recordMatchResult,getResults,getProgress,
    getGroups:()=>[{id:"geral",name:"Classificação geral",clubIds:brasiliense2027Clubs.map(club=>club.id)}],
    getStandings:()=>getProgress().firstPhaseStandings,getTopScorers:()=>[],
    getStatistics:()=>({matches:50,firstPhaseMatches:45,semifinalMatches:4,finalMatches:1,matchesPlayed:getResults().length,matchesRemaining:Math.max(0,50-getResults().length),clubs:10}),
    getRules:()=>({firstPhase:{type:"single-round-robin",clubs:10,rounds:9,matches:45,qualifiers:4,relegated:2},semiFinal:{type:"two-legs",pairings:"1º x 4º; 2º x 3º",higherSeedHomeSecondLeg:true,higherSeedAdvantageOnAggregateTie:true},final:{type:"single-match",penaltiesOnDraw:true}}),
    getNationalPlaces:()=>({status:"champion-guaranteed-runner-up-conditional",places:{brasileiraoSerieD2028:{champion:getProgress().champion},copaDoBrasil2028:{champion:getProgress().champion},copaCentroOeste2028:{champion:getProgress().champion}}}),
    getCoverage:()=>"Regulamento e tabela básica oficial da FFDF de 10/11/2026. As nove rodadas preservam os confrontos e janelas de datas; horários e estádios ainda não publicados ficam sem preenchimento. Pausa de Carnaval respeitada. Semifinais em 6/7 e 13/14 de março; final em 20/03 às 16h, conforme o REC."
  });
}
