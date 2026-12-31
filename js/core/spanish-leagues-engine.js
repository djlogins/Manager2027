import { createNationalLeagueEngine } from "./national-league-engine.js";
import { createMatchEngine } from "./match-engine.js";
import { getClubsForCompetition } from "../data/clubs.js";

const SEGUNDA="spain-segunda-2026-27", FED="spain-primera-federacion-2026-27";
const clone=value=>JSON.parse(JSON.stringify(value));
const addDays=(date,days)=>{const d=new Date(date+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10);};
function wrapLeague(engine, groups) {
  return Object.freeze({
    getFixtures:engine.getFixtures,getAvailableMatches:engine.getAvailableMatches,
    recordMatchResult:engine.recordMatchResult,updateMatchResult:engine.updateMatchResult,
    getResults:engine.getResults,getProgress:engine.getProgress,getStandings:engine.getStandings,
    getTopScorers:engine.getTopScorers,getStatistics:engine.getStatistics,
    getGroups:()=>groups,getRules:()=>({officialFormat:true})
  });
}
export function createSpanishSegundaSeasonEngine({seasonYear=2027,savedResults=[],teams=getClubsForCompetition(SEGUNDA)}={}) {
  if(!Array.isArray(teams)||teams.length!==22) throw new TypeError("A Segunda División exige 22 clubes.");
  const league=createNationalLeagueEngine({competitionId:SEGUNDA,seasonYear,teams,startDate:String(seasonYear-1)+"-08-15",savedResults,relegationPlaces:4});
  const matchEngine=createMatchEngine(savedResults), byId=new Map(teams.map(t=>[t.id,t]));
  function playoff() {
    const progress=league.getProgress(); if(!progress.competitionComplete) return [];
    const table=league.getStandings(), pairs=[[table[2],table[5]],[table[3],table[4]]];
    const start=addDays(league.getFixtures().at(-1)?.date??String(seasonYear)+"-06-01",5);
    return pairs.flatMap(([a,b],i)=>a&&b?[
      {id:SEGUNDA+"-"+seasonYear+"-po"+i+"-1",competitionId:SEGUNDA,seasonYear,phase:"promotion-playoff",round:43,leg:1,home:b.clubId,away:a.clubId,date:start,status:"scheduled",allowExtraTime:true,allowPenalties:true},
      {id:SEGUNDA+"-"+seasonYear+"-po"+i+"-2",competitionId:SEGUNDA,seasonYear,phase:"promotion-playoff",round:44,leg:2,home:a.clubId,away:b.clubId,date:addDays(start,4),status:"scheduled",allowExtraTime:true,allowPenalties:true}
    ]:[]);
  }
  function getFixtures(){const results=new Map(matchEngine.getResults().map(r=>[r.matchId,r]));return [...league.getFixtures(),...playoff()].map(m=>({...m,homeName:byId.get(m.home)?.name??m.home,awayName:byId.get(m.away)?.name??m.away,...(results.has(m.id)?{...results.get(m.id),status:"played"}:{})}));}
  function getProgress(){
    const p=league.getProgress(), matches=playoff(), results=new Map(matchEngine.getResults().map(r=>[r.matchId,r]));
    const winners=[];
    for(let i=0;i<2;i++){const a=matches[i*2],b=matches[i*2+1],ra=a&&results.get(a.id),rb=b&&results.get(b.id);if(!ra||!rb)continue;
      const h=ra.homeGoals+rb.awayGoals+Number(rb.extraTimeAwayGoals??0),v=ra.awayGoals+rb.homeGoals+Number(rb.extraTimeHomeGoals??0);
      if(h!==v)winners.push(h>v?a.away:a.home);
      else if(Number.isInteger(rb.homePenalties)&&Number.isInteger(rb.awayPenalties)&&rb.homePenalties!==rb.awayPenalties)winners.push(rb.homePenalties>rb.awayPenalties?b.home:b.away);
    }
    const promoted=p.competitionComplete&&winners.length===2?[...p.finalRanking.slice(0,2),...winners]:null;
    return {...p,phases:[{id:"league",name:"Liga — 42 rodadas",state:p.competitionComplete?"completed":p.matchesPlayed?"in-progress":"scheduled"},{id:"playoff",name:"Playoff de acesso — 3º ao 6º",state:promoted?"completed":matches.length?"scheduled":"waiting"}],promoted,playoffWinners:winners,finalRanking:promoted?[...promoted,...p.finalRanking.filter(id=>!promoted.includes(id))]:p.finalRanking};
  }
  return Object.freeze({...wrapLeague(league,[{id:"geral",name:"Classificação geral",clubIds:teams.map(t=>t.id)}]),getFixtures, getAvailableMatches:getFixtures,
    recordMatchResult:(id,input)=>league.getFixtures().some(m=>m.id===id)?league.recordMatchResult(id,input):matchEngine.record(getFixtures().find(m=>m.id===id),input),
    getResults:()=>[...league.getResults(),...matchEngine.getResults()],getProgress,
    getStandings:league.getStandings,getRules:()=>({promotion:"2 acessos diretos; 3º a 6º disputam playoff por uma vaga.",relegation:"4 últimos rebaixados."})});
}
export function createSpanishPrimeraFederacionSeasonEngine({seasonYear=2027,savedResults=[],groups=null}={}) {
 const source=groups??{group1:getClubsForCompetition(FED).slice(0,20),group2:getClubsForCompetition(FED).slice(20)};
 if(source.group1?.length!==20||source.group2?.length!==20)throw new TypeError("A Primera Federación exige dois grupos de 20 clubes.");
 const a=createNationalLeagueEngine({competitionId:FED+"-g1",seasonYear,teams:source.group1,startDate:String(seasonYear-1)+"-08-29",savedResults});
 const b=createNationalLeagueEngine({competitionId:FED+"-g2",seasonYear,teams:source.group2,startDate:String(seasonYear-1)+"-08-29",savedResults});
 const playoffEngine=createMatchEngine(savedResults),byId=new Map([...source.group1,...source.group2].map(t=>[t.id,t]));
 const results=()=>new Map(playoffEngine.getResults().map(r=>[r.matchId,r]));
 const groupsMeta=[{id:"grupo-1",name:"Grupo 1",clubIds:source.group1.map(t=>t.id)},{id:"grupo-2",name:"Grupo 2",clubIds:source.group2.map(t=>t.id)}];
 const groupComplete=()=>a.getProgress().competitionComplete&&b.getProgress().competitionComplete;
 const fixture=(phase,tie,leg,home,away,date)=>({id:FED+"-"+seasonYear+"-"+phase+"-"+tie+"-l"+leg,competitionId:FED,seasonYear,phase,tieId:tie,leg,round:phase==="playoff-quarter-final"?39+leg:41+leg,home,away,date,status:"scheduled",allowExtraTime:leg===2,allowExtraTimeOnAggregateTie:leg===2,allowPenalties:true,dateSource:"game-generated"});
 function outcome(two,map){if(two.length!==2)return null;const x=map.get(two[0].id),y=map.get(two[1].id);if(!x||!y)return null;const hg=x.homeGoals+y.awayGoals+Number(y.extraTimeAwayGoals??0),ag=x.awayGoals+y.homeGoals+Number(y.extraTimeHomeGoals??0);if(hg!==ag)return hg>ag?two[0].home:two[0].away;if(Number.isInteger(y.homePenalties)&&Number.isInteger(y.awayPenalties)&&y.homePenalties!==y.awayPenalties)return y.homePenalties>y.awayPenalties?two[1].home:two[1].away;return null;}
 function playoffFixtures(){
  if(!groupComplete())return [];
  const t1=a.getStandings(),t2=b.getStandings(),map=results(),first=[];
  const pairs=[[t1[1],t2[4]],[t1[2],t2[3]],[t2[1],t1[4]],[t2[2],t1[3]]];
  const base=String(seasonYear)+"-05-20";
  for(let i=0;i<4;i++){const [home,away]=pairs[i];if(!home||!away)continue;first.push(fixture("playoff-quarter-final","q"+(i+1),1,away.clubId,home.clubId,base),fixture("playoff-quarter-final","q"+(i+1),2,home.clubId,away.clubId,addDays(base,7)));}
  const winners=Array.from({length:4},(_,i)=>outcome(first.filter(m=>m.tieId==="q"+(i+1)),map));
  const second=[];
  if(winners.every(Boolean)){
   for(let i=0;i<2;i++){const high=winners[i*2],low=winners[i*2+1];second.push(fixture("playoff-final","f"+(i+1),1,low,high,addDays(base,14)),fixture("playoff-final","f"+(i+1),2,high,low,addDays(base,21)));}
  }
  return [...first,...second];
 }
 function combined(){const extra=playoffFixtures(),map=results();return [...a.getFixtures(),...b.getFixtures(),...extra].map(m=>({...m,homeName:byId.get(m.home)?.name??m.home,awayName:byId.get(m.away)?.name??m.away,...(map.has(m.id)?{...map.get(m.id),status:"played"}:{})}));}
 function getProgress(){
  const pa=a.getProgress(),pb=b.getProgress(),ready=pa.competitionComplete&&pb.competitionComplete,map=results(),fixtures=playoffFixtures();
  const champions=ready?[pa.champion,pb.champion]:[];
  const finalWinners=["f1","f2"].map(tie=>outcome(fixtures.filter(m=>m.tieId===tie),map)).filter(Boolean);
  const playoffComplete=ready&&finalWinners.length===2;
  return {competitionId:FED,seasonYear,totalMatches:a.getFixtures().length+b.getFixtures().length+fixtures.length,matchesPlayed:a.getResults().length+b.getResults().length+playoffEngine.getResults().filter(r=>fixtures.some(m=>m.id===r.matchId)).length,competitionComplete:ready&&playoffComplete,champion:null,promoted:playoffComplete?[...champions,...finalWinners]:ready?champions:[],playoffCandidates:ready?[...a.getStandings().slice(1,5),...b.getStandings().slice(1,5)].map(r=>r.clubId):[],playoffWinners:finalWinners,relegated:[],finalRanking:ready?[...a.getStandings(),...b.getStandings()].map(r=>r.clubId):null,groups:[{id:"grupo-1",champion:pa.champion,standings:a.getStandings()},{id:"grupo-2",champion:pb.champion,standings:b.getStandings()}]};
 }
 return Object.freeze({getFixtures:combined,getAvailableMatches:combined,getResults:()=>[...a.getResults(),...b.getResults(),...playoffEngine.getResults().filter(r=>playoffFixtures().some(m=>m.id===r.matchId))],getProgress,
  recordMatchResult:(id,input)=>a.getFixtures().some(m=>m.id===id)?a.recordMatchResult(id,input):b.getFixtures().some(m=>m.id===id)?b.recordMatchResult(id,input):playoffFixtures().some(m=>m.id===id)?playoffEngine.record(playoffFixtures().find(m=>m.id===id),input):{ok:false,reason:"match-not-available"},
  getStandings:()=>[...a.getStandings(),...b.getStandings()],getGroups:()=>groupsMeta,
  getTopScorers:()=>[...a.getTopScorers(),...b.getTopScorers()],getStatistics:()=>({totalMatches:combined().length,matchesPlayed:getProgress().matchesPlayed}),
  getRules:()=>({promotion:"Campeões dos dois grupos sobem diretamente; 2º ao 5º disputam playoff cruzado em duas fases, com ida e volta, por duas vagas adicionais.",relegation:"Desativado no Manager2027 conforme decisão do usuário."})});
}
