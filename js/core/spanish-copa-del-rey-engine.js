import { createMatchEngine } from "./match-engine.js";
import { getSpanishCopaDelReyParticipants } from "../data/spanish-copa-del-rey-2026-27.js";
const ID="spain-copa-del-rey-2026-27";
const TIER=Object.freeze({primera:1,segunda:2,"primera-federacion":3,"segunda-federacion":4,"tercera-federacion":5,"copa-federacion":6,territorial:7});
const clone=value=>JSON.parse(JSON.stringify(value));
const addDays=(value,days)=>{const d=new Date(value+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10);};
const sorted=teams=>[...teams].sort((a,b)=>(TIER[b.tier]??0)-(TIER[a.tier]??0)||a.name.localeCompare(b.name,"pt-BR"));
function pairOpposites(teams){const list=sorted(teams),pairs=[];while(list.length>1)pairs.push([list.shift(),list.pop()]);return pairs;}
function resolveSingle(match,results){const r=results.get(match.id);if(!r)return null;const h=r.homeGoals+Number(r.extraTimeHomeGoals??0),a=r.awayGoals+Number(r.extraTimeAwayGoals??0);if(h!==a)return h>a?match.home:match.away;if(Number.isInteger(r.homePenalties)&&Number.isInteger(r.awayPenalties)&&r.homePenalties!==r.awayPenalties)return r.homePenalties>r.awayPenalties?match.home:match.away;return null;}
function resolveTwo(matches,results){if(matches.length!==2)return null;const a=results.get(matches[0].id),b=results.get(matches[1].id);if(!a||!b)return null;const home=a.homeGoals+b.awayGoals+Number(b.extraTimeAwayGoals??0),away=a.awayGoals+b.homeGoals+Number(b.extraTimeHomeGoals??0);if(home!==away)return home>away?matches[0].home:matches[0].away;if(Number.isInteger(b.homePenalties)&&Number.isInteger(b.awayPenalties)&&b.homePenalties!==b.awayPenalties)return b.homePenalties>b.awayPenalties?matches[1].home:matches[1].away;return null;}
export function createSpanishCopaDelReySeasonEngine({seasonYear=2027,savedResults=[],participants=null}={}){
 const teams=participants??(seasonYear===2027?getSpanishCopaDelReyParticipants():null);
 if(!Array.isArray(teams)||teams.length!==126||new Set(teams.map(t=>t?.id)).size!==126)throw new TypeError("A Copa del Rey exige 126 participantes únicos nesta edição.");
 const superTeams=teams.filter(t=>t.supercopa===true||["barcelona","real-madrid","atletico-madrid","real-sociedad"].includes(t.id));
 const territorial=teams.filter(t=>t.tier==="territorial"),nonTerritorial=teams.filter(t=>t.tier!=="territorial");
 if(superTeams.length!==4||territorial.length!==20||nonTerritorial.length!==106)throw new TypeError("A distribuição oficial de participantes da Copa del Rey está incompleta.");
 const byId=new Map(teams.map(t=>[t.id,t])),engine=createMatchEngine(savedResults.filter(r=>String(r.matchId).startsWith(ID+"-"+seasonYear+"-")));
 const base=String(seasonYear-1),date={pre1:base+"-09-16",pre2:base+"-09-23",r1:base+"-10-28",r2:base+"-12-02",r32:base+"-12-16",r16:String(seasonYear)+"-01-06",qf:String(seasonYear)+"-01-13",sf1:String(seasonYear)+"-02-10",sf2:String(seasonYear)+"-03-03",final:String(seasonYear)+"-04-24"};
 const resultMap=()=>new Map(engine.getResults().map(r=>[r.matchId,r]));
 const match=(phase,tie,leg,home,away,matchDate,extra={})=>({id:ID+"-"+seasonYear+"-"+phase+"-"+tie+(leg?"-l"+leg:""),competitionId:ID,seasonYear,phase,tieId:tie,...(leg?{leg}:{}),round:({preliminary:1,"first-round":2,"second-round":3,"round-of-32":4,"round-of-16":5,"quarter-final":6,"semi-final":7,final:8})[phase],home:home.id??home,away:away.id??away,date:matchDate,status:"scheduled",allowExtraTime:!leg||leg===2,allowExtraTimeOnAggregateTie:leg===2,allowPenalties:true,dateSource:"official-competition-window",...extra});
 const team=id=>byId.get(id)??{id,name:id,tier:"segunda"};
 function build(){
  const results=resultMap(),phases=[];
  const prelimPairs=pairOpposites(territorial);
  const prelim=prelimPairs.flatMap(([a,b],i)=>[match("preliminary","p"+i,1,a,b,date.pre1),match("preliminary","p"+i,2,b,a,date.pre2)]);
  const prelimWinners=prelimPairs.map((_,i)=>resolveTwo(prelim.filter(m=>m.tieId==="p"+i),results));
  phases.push({id:"preliminary",name:"Eliminatória prévia — 20 territoriais",matches:prelim,state:prelimWinners.every(Boolean)?"completed":prelim.some(m=>results.has(m.id))?"in-progress":"scheduled"});
  if(!prelimWinners.every(Boolean))return {phases,complete:false};
  const firstTeams=[...nonTerritorial.filter(t=>!superTeams.some(s=>s.id===t.id)),...prelimWinners.map(team)];
  const first=pairOpposites(firstTeams).map(([a,b],i)=>match("first-round","r1-"+i,null,a,b,date.r1));
  const firstWinners=first.map(m=>resolveSingle(m,results));
  phases.push({id:"first-round",name:"Primeira eliminatória — 56 jogos",matches:first,state:firstWinners.every(Boolean)?"completed":first.some(m=>results.has(m.id))?"in-progress":"scheduled"});
  if(!firstWinners.every(Boolean))return {phases,complete:false};
  const second=pairOpposites(firstWinners.map(team)).map(([a,b],i)=>match("second-round","r2-"+i,null,a,b,date.r2));
  const secondWinners=second.map(m=>resolveSingle(m,results));
  phases.push({id:"second-round",name:"Segunda eliminatória — 28 jogos",matches:second,state:secondWinners.every(Boolean)?"completed":second.some(m=>results.has(m.id))?"in-progress":"scheduled"});
  if(!secondWinners.every(Boolean))return {phases,complete:false};
  const seededSecond=sorted(secondWinners.map(team)),low=seededSecond.slice(0,4),rest=seededSecond.slice(4);
  const round32Pairs=[...superTeams.map((club,i)=>[low[i],club]),...pairOpposites(rest)];
  const round32=round32Pairs.map(([a,b],i)=>match("round-of-32","r32-"+i,null,a,b,date.r32));
  const r32Winners=round32.map(m=>resolveSingle(m,results));
  phases.push({id:"round-of-32",name:"Dezesseis-avos de final — 32 clubes",matches:round32,state:r32Winners.every(Boolean)?"completed":round32.some(m=>results.has(m.id))?"in-progress":"scheduled"});
  if(!r32Winners.every(Boolean))return {phases,complete:false};
  const r16=pairOpposites(r32Winners.map(team)).map(([a,b],i)=>match("round-of-16","r16-"+i,null,a,b,date.r16));
  const r16Winners=r16.map(m=>resolveSingle(m,results));
  phases.push({id:"round-of-16",name:"Oitavas de final — 16 clubes",matches:r16,state:r16Winners.every(Boolean)?"completed":r16.some(m=>results.has(m.id))?"in-progress":"scheduled"});
  if(!r16Winners.every(Boolean))return {phases,complete:false};
  const qf=pairOpposites(r16Winners.map(team)).map(([a,b],i)=>match("quarter-final","qf-"+i,null,a,b,date.qf));
  const qfWinners=qf.map(m=>resolveSingle(m,results));
  phases.push({id:"quarter-final",name:"Quartas de final — 8 clubes",matches:qf,state:qfWinners.every(Boolean)?"completed":qf.some(m=>results.has(m.id))?"in-progress":"scheduled"});
  if(!qfWinners.every(Boolean))return {phases,complete:false};
  const sfPairs=pairOpposites(qfWinners.map(team));
  const sf=sfPairs.flatMap(([a,b],i)=>[match("semi-final","sf-"+i,1,a,b,date.sf1),match("semi-final","sf-"+i,2,b,a,date.sf2)]);
  const sfWinners=sfPairs.map((_,i)=>resolveTwo(sf.filter(m=>m.tieId==="sf-"+i),results));
  phases.push({id:"semi-final",name:"Semifinais — ida e volta",matches:sf,state:sfWinners.every(Boolean)?"completed":sf.some(m=>results.has(m.id))?"in-progress":"scheduled"});
  if(!sfWinners.every(Boolean))return {phases,complete:false};
  const final=[match("final","final",null,sfWinners[0],sfWinners[1],date.final,{neutralVenue:true})];
  const champion=resolveSingle(final[0],results);
  phases.push({id:"final",name:"Final — partida única",matches:final,state:champion?"completed":results.has(final[0].id)?"in-progress":"scheduled"});
  return {phases,complete:Boolean(champion),champion,runnerUp:champion?(final[0].home===champion?final[0].away:final[0].home):null};
 }
 function getFixtures(){const built=build(),results=resultMap();return built.phases.flatMap(p=>p.matches).map(m=>({...m,homeName:byId.get(m.home)?.name??m.home,awayName:byId.get(m.away)?.name??m.away,...(results.has(m.id)?{...results.get(m.id),status:"played"}:{})}));}
 function getProgress(){const built=build(),matches=getFixtures(),played=matches.filter(m=>m.status==="played").length;return {competitionId:ID,seasonYear,totalMatches:matches.length,matchesPlayed:played,competitionComplete:built.complete,champion:built.champion??null,runnerUp:built.runnerUp??null,finalist:built.champion??null,finalists:built.complete?[built.champion,built.runnerUp]:null,phases:built.phases.map(({id,name,state})=>({id,name,state})),participants:teams.map(t=>t.id),format:"126 clubes; eliminatória prévia e semifinais em ida e volta; demais fases em jogo único."};}
 return Object.freeze({getFixtures,getAvailableMatches:getFixtures,getResults:()=>engine.getResults(),recordMatchResult:(id,input)=>{const match=getFixtures().find(m=>m.id===id);return match?engine.record(match,input):{ok:false,reason:"match-not-available"};},getProgress,getGroups:()=>[],getStandings:()=>[],getTopScorers:()=>[],getStatistics:()=>({matchesPlayed:getProgress().matchesPlayed,matchesRemaining:Math.max(0,getProgress().totalMatches-getProgress().matchesPlayed)}),getRules:()=>({format:"126 participantes; eliminatória prévia a duas mãos; 56 jogos na primeira eliminatória; 28 na segunda; os quatro da Supercopa entram nos dezesseis-avos; oitavas, quartas e final em jogo único; semifinais em ida e volta; jogos únicos empatados seguem para prorrogação e pênaltis."})});
}
