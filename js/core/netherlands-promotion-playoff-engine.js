import { createMatchEngine } from "./match-engine.js";
const ID="netherlands-promotion-playoff-2026-27";
const unique=v=>[...new Set((v??[]).filter(Boolean))];
const agg=(a,b,home,away)=>{if(!a||!b)return null;const h=a.homeGoals+b.awayGoals+(b.extraTimeAwayGoals??0),v=a.awayGoals+b.homeGoals+(b.extraTimeHomeGoals??0);if(h!==v)return h>v?home:away;if(Number.isInteger(b.homePenalties)&&Number.isInteger(b.awayPenalties)&&b.homePenalties!==b.awayPenalties)return b.homePenalties>b.awayPenalties?away:home;return null;};
export function createNetherlandsPromotionPlayoffEngine({seasonYear=2027,participants=[],savedResults=[]}={}){
 if(!Array.isArray(participants)||participants.length!==7||unique(participants).length!==7) return Object.freeze({getFixtures:()=>[],getAvailableMatches:()=>[],getResults:()=>[],getProgress:()=>({competitionId:ID,seasonYear,totalMatches:0,matchesPlayed:0,competitionComplete:false,status:"awaiting-league-results",phases:[]}),getGroups:()=>[],getStandings:()=>[],getTopScorers:()=>[],getStatistics:()=>({totalMatches:0,matchesPlayed:0}),getRules:()=>({status:"awaiting-league-results"}),getNationalPlaces:()=>({status:"not-applicable",places:{}}),recordMatchResult:()=>({ok:false,reason:"participants-not-ready"})});
 const [eredivisie16,...ed]=participants,engine=createMatchEngine(savedResults);
 const shift=d=>String(seasonYear+(Number(d.slice(0,4))-2027))+d.slice(4);
 const base=[["2027-05-19","2027-05-22"],["2027-05-26","2027-05-29"],["2027-06-02","2027-06-05"],["2027-06-09","2027-06-12"]];
 const played=()=>new Map(engine.getResults().map(r=>[r.matchId,r]));
 const make=(round,tie,leg,home,away)=>({id:ID+"-"+seasonYear+"-r"+round+"-"+tie+"-l"+leg,competitionId:ID,seasonYear,phase:"round-"+round,round,home,away,date:shift(base[round-1][leg-1]),status:"scheduled",allowExtraTime:leg===2,allowExtraTimeOnAggregateTie:leg===2,allowPenalties:leg===2});
 const tieWinner=(fixtures,map)=>agg(map.get(fixtures[0].id),map.get(fixtures[1].id),fixtures[0].home,fixtures[0].away);
 const build=()=>{
  const map=played(),phases=[];
  let pairs=[[ed[2],ed[5]],[ed[3],ed[4]]],fixtures=pairs.flatMap((p,i)=>[make(1,i+1,1,p[0],p[1]),make(1,i+1,2,p[1],p[0])]);
  let winners=pairs.map((_,i)=>tieWinner(fixtures.slice(i*2,i*2+2),map));
  phases.push({id:"round-1",name:"Primeira eliminatória",matches:fixtures,state:winners.every(Boolean)?"completed":map.size?"in-progress":"scheduled"});
  if(!winners.every(Boolean))return {phases,complete:false};
  pairs=[[ed[0],winners[1]],[ed[1],winners[0]]];fixtures=pairs.flatMap((p,i)=>[make(2,i+1,1,p[0],p[1]),make(2,i+1,2,p[1],p[0])]);
  winners=pairs.map((_,i)=>tieWinner(fixtures.slice(i*2,i*2+2),map));
  phases.push({id:"round-2",name:"Segunda eliminatória",matches:fixtures,state:winners.every(Boolean)?"completed":map.size?"in-progress":"scheduled"});
  if(!winners.every(Boolean))return {phases,complete:false};
  pairs=[[winners[0],winners[1]]];fixtures=[make(3,1,1,pairs[0][0],pairs[0][1]),make(3,1,2,pairs[0][1],pairs[0][0])];
  winners=[tieWinner(fixtures,map)];phases.push({id:"semi-final",name:"Semifinal",matches:fixtures,state:winners[0]?"completed":map.size?"in-progress":"scheduled"});
  if(!winners[0])return {phases,complete:false};
  pairs=[[eredivisie16,winners[0]]];fixtures=[make(4,1,1,pairs[0][0],pairs[0][1]),make(4,1,2,pairs[0][1],pairs[0][0])];
  winners=[tieWinner(fixtures,map)];phases.push({id:"final",name:"Final — acesso/permanência",matches:fixtures,state:winners[0]?"completed":map.size?"in-progress":"scheduled"});
  return {phases,complete:Boolean(winners[0]),champion:winners[0]??null,runnerUp:winners[0]?participants.find(id=>id!==winners[0]):null};
 };
 const getFixtures=()=>build().phases.flatMap(p=>p.matches).map(m=>({...m,...(played().has(m.id)?{...played().get(m.id),status:"played"}:{})}));
 const getProgress=()=>{const b=build(),f=getFixtures();return {competitionId:ID,seasonYear,totalMatches:12,matchesPlayed:f.filter(m=>m.status==="played").length,competitionComplete:b.complete,champion:b.champion??null,runnerUp:b.runnerUp??null,promoted:b.complete&&b.champion!==eredivisie16?[b.champion]:[],relegated:b.complete&&b.champion===eredivisie16?[]:[eredivisie16],finalRanking:b.complete?[b.champion,b.runnerUp]:null,phases:b.phases.map(p=>({id:p.id,name:p.name,state:p.state,totalMatches:p.matches.length,completedMatches:p.matches.filter(m=>played().has(m.id)).length}))};};
 return Object.freeze({getFixtures,getAvailableMatches:getFixtures,getResults:()=>engine.getResults(),getProgress,getGroups:()=>[],getStandings:()=>[],getTopScorers:()=>[],getStatistics:()=>({totalMatches:12,matchesPlayed:getProgress().matchesPlayed}),getRules:()=>({format:"Seis clubes elegíveis da Eerste Divisie entram em quatro fases de ida e volta; o 16º da Eredivisie entra na final. Sem gol fora; empate no agregado leva a prorrogação e pênaltis."}),getNationalPlaces:()=>({status:"not-applicable",places:{}}),recordMatchResult:(id,input)=>{const m=getFixtures().find(x=>x.id===id);if(!m)return {ok:false,reason:"match-not-available"};if(!Number.isInteger(input?.homeGoals)||input.homeGoals<0||!Number.isInteger(input?.awayGoals)||input.awayGoals<0)return {ok:false,reason:"invalid-score"};if(m.round>1){const previous=getFixtures().filter(x=>x.round===m.round-1);if(previous.some(x=>x.status!=="played"))return {ok:false,reason:"previous-round-required"};}if(m.round===1&&m.round===undefined)return {ok:false,reason:"invalid-round"};if(m.round>1&&m.id.endsWith("-l2")){const first=getFixtures().find(x=>x.id===m.id.replace("-l2","-l1"));if(!first||first.status!=="played")return {ok:false,reason:"first-leg-required"};const tie=first.home===m.away?first.homeGoals+input.awayGoals===first.awayGoals+input.homeGoals:first.homeGoals+input.homeGoals===first.awayGoals+input.awayGoals;const extra=input.extraTimeHomeGoals!==undefined&&input.extraTimeAwayGoals!==undefined;if(tie&&!extra)return {ok:false,reason:"extra-time-required"};if(tie&&extra&&input.extraTimeHomeGoals===input.extraTimeAwayGoals&&(!Number.isInteger(input.homePenalties)||!Number.isInteger(input.awayPenalties)||input.homePenalties===input.awayPenalties))return {ok:false,reason:"penalties-required"};}return engine.record(m,input);}});
}
