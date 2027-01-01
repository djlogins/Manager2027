function validTeams(teams){return Array.isArray(teams)&&teams.length===10&&teams.every(t=>t?.id&&t?.name)&&new Set(teams.map(t=>t.id)).size===10;}
function validScore(n){return Number.isInteger(n)&&n>=0;}
function clone(v){return JSON.parse(JSON.stringify(v));}
function roundRobin(teams,competitionId,seasonYear,phase,startRound,startDate,legs=1){
 const base=teams.map(t=>t.id), fixed=base[0], rotating=base.slice(1), rounds=[];
 for(let r=0;r<base.length-1;r++){
  const pool=[fixed,...rotating], games=[];
  for(let i=0;i<pool.length/2;i++){
   let home=pool[i],away=pool[pool.length-1-i];
   if((r+i)%2===1)[home,away]=[away,home];
   games.push({home,away});
  }
  rounds.push(games);rotating.unshift(rotating.pop());
 }
 const fixtures=[];
 for(let leg=0;leg<legs;leg++)for(let r=0;r<rounds.length;r++)for(let g=0;g<rounds[r].length;g++){
  const x=rounds[r][g],home=leg%2?x.away:x.home,away=leg%2?x.home:x.away,round=startRound+leg*rounds.length+r;
  const date=new Date(startDate+"T12:00:00Z");date.setUTCDate(date.getUTCDate()+(round-startRound)*7);
  fixtures.push({id:`${competitionId}-${seasonYear}-${phase}-r${round}-m${g+1}`,round,phase,home,away,date:date.toISOString().slice(0,10),status:"scheduled",homeGoals:null,awayGoals:null,dateSource:"game-generated"});
 }
 return fixtures;
}
function blank(t){return {clubId:t.id,clubName:t.name,played:0,wins:0,draws:0,losses:0,goalsFor:0,goalsAgainst:0,goalDifference:0,points:0};}
function apply(rows,m,result){const h=rows.get(m.home),a=rows.get(m.away);h.played++;a.played++;h.goalsFor+=result.homeGoals;h.goalsAgainst+=result.awayGoals;a.goalsFor+=result.awayGoals;a.goalsAgainst+=result.homeGoals;if(result.homeGoals>result.awayGoals){h.wins++;h.points+=3;a.losses++;}else if(result.homeGoals<result.awayGoals){a.wins++;a.points+=3;h.losses++;}else{h.draws++;a.draws++;h.points++;a.points++;}}
function sortRows(rows){return rows.sort((a,b)=>b.points-a.points||b.goalDifference-a.goalDifference||b.goalsFor-a.goalsFor||a.clubName.localeCompare(b.clubName,"pt-BR"));}
export function createAlbaniaLeagueSeasonEngine({seasonYear=2027,teams=[],savedResults=[]}={}){
 if(!validTeams(teams))throw new RangeError("A Abissnet Superiore deve ter exatamente 10 clubes válidos.");
 const id="albania-superiore-2026-27", regular=roundRobin(teams,id,seasonYear,"regular",1,"2026-08-22",3), results=new Map();
 for(const x of savedResults){if(x&&validScore(x.homeGoals)&&validScore(x.awayGoals))results.set(x.matchId,clone(x));}
 let finalFixtures=null, finalSeed=null;
 const regularDone=()=>regular.every(m=>results.has(m.id));
 function regularTable(){const rows=new Map(teams.map(t=>[t.id,blank(t)]));for(const m of regular){const r=results.get(m.id);if(r)apply(rows,m,r);}return sortRows([...rows.values()]);}
 function ensureFinal(){if(!regularDone()||finalFixtures)return;const table=regularTable();finalSeed={top:table.slice(0,6).map(x=>x.clubId),bottom:table.slice(6).map(x=>x.clubId),points:Object.fromEntries(table.map(x=>[x.clubId,Math.floor(x.points/2)]))};const byId=new Map(teams.map(t=>[t.id,t]));finalFixtures=[...roundRobin(finalSeed.top.map(x=>byId.get(x)),id,seasonYear,"playoff",28,"2027-03-06",2),...roundRobin(finalSeed.bottom.map(x=>byId.get(x)),id,seasonYear,"playout",28,"2027-03-06",3)];}
 function allFixtures(){ensureFinal();return [...regular,...(finalFixtures??[])];}
 function tableFor(ids,phase){const rows=new Map(ids.map(cid=>{const t=teams.find(x=>x.id===cid);const row=blank(t);row.points=finalSeed.points[cid];return [cid,row];}));for(const m of finalFixtures.filter(x=>x.phase===phase)){const r=results.get(m.id);if(r)apply(rows,m,r);}return sortRows([...rows.values()]);}
 function getStandings(){if(!regularDone())return regularTable();ensureFinal();return {regular:regularTable(),playoff:tableFor(finalSeed.top,"playoff"),playout:tableFor(finalSeed.bottom,"playout"),pointsHalved:true};}
 function getFixtures(){return allFixtures().map(m=>results.has(m.id)?{...m,...clone(results.get(m.id)),status:"played"}:{...m});}
 function recordMatchResult(matchId,input){const m=allFixtures().find(x=>x.id===matchId);if(!m)return {ok:false,reason:"match-not-found"};if(results.has(matchId))return {ok:false,reason:"result-already-recorded"};if(!validScore(input?.homeGoals)||!validScore(input?.awayGoals))return {ok:false,reason:"invalid-score"};const result={matchId,homeGoals:input.homeGoals,awayGoals:input.awayGoals};results.set(matchId,result);return {ok:true,result:clone(result),results:getResults()};}
 function getResults(){return [...results.values()].map(clone);}
 function getProgress(){const fixtures=allFixtures(),complete=fixtures.length===regular.length+29&&fixtures.every(m=>results.has(m.id));const standings=getStandings();return {competitionId:id,seasonYear,totalMatches:fixtures.length,matchesPlayed:results.size,competitionComplete:complete,champion:complete?standings.playoff[0]?.clubId??null:null,relegated:complete?[]:null,finalRanking:complete?[...standings.playoff,...standings.playout].map(x=>x.clubId):null};}
 return Object.freeze({getFixtures,getAvailableMatches:getFixtures,recordMatchResult,getResults,getProgress,getStandings,getTopScorers:()=>[],getStatistics:()=>({totalMatches:allFixtures().length,matchesPlayed:results.size}),getGroups:()=>{ensureFinal();return finalSeed?{playoff:finalSeed.top,playout:finalSeed.bottom}:null;},getRules:()=>({pointsHalved:true,relegationPlaces:0}),getNationalPlaces:()=>({}),getCoverage:()=>"27 rodadas regulares; depois, seis clubes no play-off (10 jogos) e quatro no play-out (12 jogos), com pontos reduzidos à metade. Sem rebaixamento."});
}
