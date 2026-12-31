import { createMatchEngine } from "./match-engine.js";

const LEAGUE_ID = "liga-betplay-colombia-2027";
const CUP_ID = "copa-betplay-colombia-2027";
const CLASSICS = [
  ["america-cali","deportivo-cali"],["atletico-nacional","independiente-medellin"],
  ["millonarios","independiente-santa-fe"],["junior","real-cartagena"],
  ["atletico-bucaramanga","cucuta-deportivo"],["once-caldas","deportivo-pereira"],
  ["deportes-tolima","deportes-quindio"],["fortaleza-ceif","internacional-bogota"],
  ["alianza-fc","llaneros"],["deportivo-pasto","aguilas-doradas"]
];
const APERTURA_START = "2027-01-23";
const FINALIZACION_START = "2027-07-10";
const DAY = 7;

/**
 * Consolida as vagas colombianas conforme o modelo DIMAYOR 2026 usado como
 * referência para 2027: campeões dos dois torneios semestrais e reclasificación;
 * o campeão elegível da Copa BetPlay recebe uma vaga na Sul-Americana.
 */
export function getColombiaContinentalPlaces({ leagueProgress, cupProgress, teams = [] } = {}) {
  if (!leagueProgress?.competitionComplete || !cupProgress?.competitionComplete) {
    return { status: "awaiting-completion", places: {} };
  }
  const ranking = (leagueProgress.finalRanking ?? []).map(row =>
    typeof row === "string" ? row : row?.clubId
  ).filter(Boolean);
  const eligible = new Set(teams.map(team => team.id));
  const champions = [...new Set((leagueProgress.champions ?? []).filter(id => eligible.has(id)))];
  if (!champions.length || ranking.length < 8) return { status: "insufficient-qualification-data", places: {} };
  const libertadores = [...champions];
  for (const id of ranking) {
    if (!libertadores.includes(id)) libertadores.push(id);
    if (libertadores.length === 4) break;
  }
  const cupChampion = cupProgress.champion && eligible.has(cupProgress.champion) ? cupProgress.champion : null;
  const sudamericana = [];
  if (cupChampion && !libertadores.includes(cupChampion)) sudamericana.push(cupChampion);
  for (const id of ranking) {
    if (libertadores.includes(id) || sudamericana.includes(id)) continue;
    sudamericana.push(id);
    if (sudamericana.length === 4) break;
  }
  return {
    status: libertadores.length === 4 && sudamericana.length === 4 ? "completed" : "insufficient-qualification-data",
    places: {
      copaLibertadores2028: {
        clubs: libertadores, required: 4,
        status: libertadores.length === 4 ? "allocated" : "incomplete",
        source: "Campeões da Liga BetPlay I e II e melhores posições seguintes da reclasificación, conforme referência dos artigos 30 e 31 do regulamento DIMAYOR 2026."
      },
      copaSulAmericana2028: {
        clubs: sudamericana, required: 4,
        status: sudamericana.length === 4 ? "allocated" : "incomplete",
        source: "Campeão elegível da Copa BetPlay e três melhores posições restantes da reclasificación, sem duplicar clubes classificados à Libertadores."
      }
    }
  };
}
function dateAt(start, days) { const d=new Date(start+"T12:00:00Z"); d.setUTCDate(d.getUTCDate()+days); return d.toISOString().slice(0,10); }
function hasScore(r) { return Boolean(r && Number.isInteger(r.homeGoals) && Number.isInteger(r.awayGoals)); }
function winner(match, results) { const r=results.get(match.id); if(!hasScore(r)||r.homeGoals===r.awayGoals)return null; return r.homeGoals>r.awayGoals?match.home:match.away; }
function standings(matches, results, ids, names) {
 const rows=new Map(ids.map(id=>[id,{clubId:id,clubName:names.get(id),played:0,wins:0,draws:0,losses:0,goalsFor:0,goalsAgainst:0,goalDifference:0,points:0}]));
 for(const m of matches){const r=results.get(m.id);if(!hasScore(r))continue;const h=rows.get(m.home),a=rows.get(m.away);if(!h||!a)continue;h.played++;a.played++;h.goalsFor+=r.homeGoals;h.goalsAgainst+=r.awayGoals;a.goalsFor+=r.awayGoals;a.goalsAgainst+=r.homeGoals;if(r.homeGoals>r.awayGoals){h.wins++;h.points+=3;a.losses++;}else if(r.homeGoals<r.awayGoals){a.wins++;a.points+=3;h.losses++;}else{h.draws++;a.draws++;h.points++;a.points++;}}
 return [...rows.values()].map(x=>({...x,goalDifference:x.goalsFor-x.goalsAgainst})).sort((a,b)=>b.points-a.points||b.wins-a.wins||b.goalDifference-a.goalDifference||b.goalsFor-a.goalsFor||a.clubName.localeCompare(b.clubName,"es"));
}
function roundRobin(teams, phase, year, start) {
 const list=[...teams]; if(list.length%2)list.push(null); const n=list.length, rounds=[];
 for(let r=0;r<n-1;r++){const games=[];for(let i=0;i<n/2;i++){const a=list[i],b=list[n-1-i];if(a&&b){let home=(r+i)%2===0?a:b,away=home===a?b:a;games.push({home,away});}}rounds.push(games);list.splice(1,0,list.pop());}
 const classicIds=new Set(CLASSICS.flatMap(p=>p));
 const dates=[];for(let r=0;r<rounds.length+1;r++)dates.push(r===9?CLASSICS.map(([home,away])=>({home,away})):null);
 let fixtures=[],roundIndex=0;
 for(let r=0;r<20;r++){const games=r===9?CLASSICS.map(([home,away])=>({home,away})):rounds[roundIndex++];for(let i=0;i<games.length;i++){let {home,away}=games[i];if(phase==="finalizacion"&&r!==9)[home,away]=[away,home];fixtures.push({id:`${LEAGUE_ID}-${year}-${phase}-r${r+1}-${i+1}`,competitionId:LEAGUE_ID,seasonYear:year,phase,round:r+1,roundName:`${phase==="apertura"?"Apertura":"Finalización"} — Fecha ${r+1}`,home,away,date:dateAt(start,r*DAY),dateSource:r===9?"clásicos-designados; calendário gerado":"calendário gerado pelo Manager2027",status:"scheduled",homeGoals:null,awayGoals:null});}}
 return fixtures;
}
export function createColombiaLeagueEngine({seasonYear=2027,teams=[],savedResults=[]}={}) {
 if(seasonYear!==2027||teams.length!==20||new Set(teams.map(t=>t.id)).size!==20)throw new TypeError("A Liga BetPlay exige exatamente 20 clubes únicos.");
 const names=new Map(teams.map(t=>[t.id,t.name]));for(const [a,b] of CLASSICS)if(!names.has(a)||!names.has(b))throw new TypeError("Clássico colombiano sem clube cadastrado.");
 const fixtures=[...roundRobin(teams.map(t=>t.id),"apertura",seasonYear,APERTURA_START),...roundRobin(teams.map(t=>t.id),"finalizacion",seasonYear,FINALIZACION_START)];
 const matchEngine=createMatchEngine(savedResults), results=()=>new Map(matchEngine.getResults().map(r=>[r.matchId,r]));
 function buildQuadrangles(phase,res){const regular=fixtures.filter(m=>m.phase===phase);if(!regular.every(m=>hasScore(res.get(m.id))))return [];const table=standings(regular,res,teams.map(t=>t.id),names),top=table.slice(0,8).map(x=>x.clubId);const groups=[top.filter((_,i)=>i%2===0),top.filter((_,i)=>i%2===1)];const out=[];for(let g=0;g<2;g++){const ids=groups[g];let n=0;for(let r=0;r<2;r++)for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){const home=r===0?ids[i]:ids[j],away=r===0?ids[j]:ids[i];out.push({id:`${LEAGUE_ID}-${seasonYear}-${phase}-cuadrangular-${g+1}-${++n}`,competitionId:LEAGUE_ID,seasonYear,phase:`cuadrangular-${g+1}`,phaseGroup:phase,round:21+g*6+n,roundName:`Cuadrangular ${g+1}`,home,away,homeName:names.get(home),awayName:names.get(away),date:dateAt(phase==="apertura"?"2027-06-01":"2027-11-01",(n-1)*4),status:"scheduled",homeGoals:null,awayGoals:null});}}return out;}
 function allPlayoffs(res){const out=[...buildQuadrangles("apertura",res),...buildQuadrangles("finalizacion",res)];for(const phase of ["apertura","finalizacion"]){const qs=out.filter(m=>m.phaseGroup===phase);if(qs.length!==24||!qs.every(m=>hasScore(res.get(m.id))))continue;const winners=[];for(let g=0;g<2;g++){const ids=qs.filter(m=>m.phase===`cuadrangular-${g+1}`).flatMap(m=>[m.home,m.away]);const unique=[...new Set(ids)];const table=standings(qs.filter(m=>m.phase===`cuadrangular-${g+1}`),res,unique,names);winners[g]=table[0]?.clubId;}if(winners.every(Boolean)){const [home,away]=winners;out.push({id:`${LEAGUE_ID}-${seasonYear}-${phase}-final-1`,competitionId:LEAGUE_ID,seasonYear,phase:"final",phaseGroup:phase,round:27,roundName:"Final — ida",home,away,homeName:names.get(home),awayName:names.get(away),date:phase==="apertura"?"2027-06-20":"2027-12-05",status:"scheduled",homeGoals:null,awayGoals:null},{id:`${LEAGUE_ID}-${seasonYear}-${phase}-final-2`,competitionId:LEAGUE_ID,seasonYear,phase:"final",phaseGroup:phase,round:28,roundName:"Final — volta",home:away,away:home,homeName:names.get(away),awayName:names.get(home),date:phase==="apertura"?"2027-06-27":"2027-12-12",status:"scheduled",homeGoals:null,awayGoals:null});}}return out;}
 function available(){const res=results();return [...fixtures,...allPlayoffs(res)].map(m=>({...m,homeName:names.get(m.home),awayName:names.get(m.away),...(res.has(m.id)?{...res.get(m.id),status:"played"}:{})}));}
 function getProgress(){const res=results(),matches=available(),phases=["apertura","finalizacion"].map(phase=>{const regular=fixtures.filter(m=>m.phase===phase),quadrangles=matches.filter(m=>m.phaseGroup===phase&&m.phase.startsWith("cuadrangular")),final=matches.filter(m=>m.phaseGroup===phase&&m.phase==="final");return{id:phase,name:phase==="apertura"?"Liga BetPlay I — Apertura":"Liga BetPlay II — Finalización",state:final.length===2&&final.every(m=>hasScore(res.get(m.id)))?"completed":regular.some(m=>hasScore(res.get(m.id)))?"in-progress":"scheduled",matches:regular.map(m=>({...m,...(res.has(m.id)?res.get(m.id):{})})),quadrangles,final,champion:final.length===2&&final.every(m=>hasScore(res.get(m.id)))?winner(final[1],res):null};});const played=matches.filter(m=>hasScore(res.get(m.id))).length;return{competitionId:LEAGUE_ID,seasonYear,totalMatches:fixtures.length+52,matchesPlayed:played,regularMatches:400,competitionComplete:phases.every(p=>p.champion),champions:phases.map(p=>p.champion).filter(Boolean),phases,finalRanking:standings(fixtures,res,teams.map(t=>t.id),names)};}
 return Object.freeze({getFixtures:()=>fixtures.map(m=>({...m,homeName:names.get(m.home),awayName:names.get(m.away)})),getAvailableMatches:available,recordMatchResult:(id,input)=>{const m=available().find(x=>x.id===id);if(!m)return{ok:false,reason:"match-not-available"};return matchEngine.record(m,input);},getResults:matchEngine.getResults,getProgress,getGroups:()=>[{id:"geral",name:"Liga BetPlay",clubIds:teams.map(t=>t.id)}],getStandings:(phase=null)=>{const res=results();return standings(fixtures.filter(m=>!phase||m.phase===phase),res,teams.map(t=>t.id),names);},getTopScorers:()=>[],getStatistics:()=>({totalMatches:fixtures.length+52,matchesPlayed:matchEngine.getResults().length}),getRules:()=>({format:"Apertura e Finalización; 20 datas, 19 rodadas de todos contra todos e uma data de clássicos; oito classificados a dois quadrangulares semifinais; líderes decidem em ida e volta.",clubs:20,rounds:20,playoffGroups:2,clubsPerPlayoffGroup:4}),getNationalPlaces:()=>({status:"awaiting-reclasificacion-rules",places:{copaLibertadores2028:{clubs:[],required:4,status:"pending"},copaSulAmericana2028:{clubs:[],required:4,status:"pending"}}}),getCoverage:()=>"Liga BetPlay 2027: Apertura e Finalización, 20 clubes, 20 datas por torneio, clássicos, quadrangulares e final de ida e volta. Calendário detalhado do Finalización gerado pelo Manager2027."});
}
export function createCopaBetPlayEngine({seasonYear=2027,teams=[],savedResults=[]}={}) {
 if(seasonYear!==2027||teams.length!==36||new Set(teams.map(t=>t.id)).size!==36)throw new TypeError("A Copa BetPlay exige os 36 clubes afiliados.");
 const names=new Map(teams.map(t=>[t.id,t.name])),league=teams.slice(0,20).map(t=>t.id),second=teams.slice(20).map(t=>t.id);
 const engine=createMatchEngine(savedResults),phaseA=[],phaseB=[];
 const groupPattern=[[1,4],[3,2],[0,1],[4,3],[0,3],[2,4],[0,2],[1,3],[4,0],[2,1]];
 for(let g=0;g<4;g++){const torPositions=[[11,15],[10,14],[9,13],[8,12]][g];const ids=[league[8+g],league[12+g],league[16+g],second[torPositions[0]],second[torPositions[1]]];for(let i=0;i<5;i++){const [h,a]=groupPattern[i*2], [h2,a2]=groupPattern[i*2+1];phaseA.push({group:g+1,round:i+1,home:ids[h],away:ids[a]},{group:g+1,round:i+1,home:ids[h2],away:ids[a2]});}}
 const groupFixtures=phaseA.map((x,i)=>({id:`${CUP_ID}-${seasonYear}-fase1a-${x.group}-${x.round}-${i%2+1}`,competitionId:CUP_ID,seasonYear,phase:"fase-1a",group:`A${x.group}`,round:x.round,roundName:`Fase 1A — Grupo ${x.group}, rodada ${x.round}`,home:x.home,away:x.away,homeName:names.get(x.home),awayName:names.get(x.away),date:dateAt("2027-03-03",(x.round-1)*7),status:"scheduled",homeGoals:null,awayGoals:null}));
 const ties=[],phaseBPairings=[[7,0],[5,2],[3,4],[1,6],[0,7],[2,5],[4,3],[6,1]];for(let i=0;i<8;i++){const [leaguePosition,torneoPosition]=phaseBPairings[i],a=league[leaguePosition],b=second[torneoPosition];for(let leg=1;leg<=2;leg++){const home=leg===1?a:b,away=leg===1?b:a;ties.push({id:`${CUP_ID}-${seasonYear}-fase1b-${i+1}-${leg}`,competitionId:CUP_ID,seasonYear,phase:"fase-1b",tie:i+1,leg,roundName:`Fase 1B — Chave ${i+1}, ${leg===1?"ida":"volta"}`,home,away,homeName:names.get(home),awayName:names.get(away),date:dateAt("2027-04-16",(i*2+leg-1)*4),status:"scheduled",homeGoals:null,awayGoals:null});}}
 const allInitial=[...groupFixtures,...ties];
 const resMap=()=>new Map(engine.getResults().map(x=>[x.matchId,x]));
 const tableForGroup=(group,res)=>standings(groupFixtures.filter(m=>m.group===group),res,teams.map(t=>t.id),names);
 function tieWinner(first,secondMatch,res){const a=res.get(first.id),b=res.get(secondMatch.id);if(!hasScore(a)||!hasScore(b))return null;const totalA=a.homeGoals+b.awayGoals,totalB=a.awayGoals+b.homeGoals;if(totalA!==totalB)return totalA>totalB?first.home:first.away;const p=b;if(Number.isInteger(p.homePenalties)&&Number.isInteger(p.awayPenalties)&&p.homePenalties!==p.awayPenalties)return p.homePenalties>p.awayPenalties?secondMatch.home:secondMatch.away;return null;}
 function later(res){const winnersA=[];for(let g=1;g<=4;g++){const table=tableForGroup(`A${g}`,res);const games=groupFixtures.filter(m=>m.group===`A${g}`);if(!games.every(m=>hasScore(res.get(m.id))))return{matches:[],phases:[]};winnersA.push(...table.slice(0,2).map(x=>x.clubId));}
 const winnersB=[];for(let i=0;i<8;i++){const first=ties[i*2],secondMatch=ties[i*2+1],winnerId=tieWinner(first,secondMatch,res);if(!winnerId)return{matches:[],phases:[]};winnersB.push(winnerId);}
 const seeds=[...winnersA,...winnersB],matches=[];const rounds=[{id:"oitavas",count:8,legs:1,start:"2027-06-02"},{id:"quartas",count:4,legs:1,start:"2027-07-14"},{id:"semifinais",count:2,legs:2,start:"2027-09-15"},{id:"final",count:1,legs:2,start:"2027-11-14"}];let adv=seeds;
 for(const round of rounds){const current=[];for(let i=0;i<round.count;i++){const a=adv[i*2],b=adv[i*2+1];for(let leg=1;leg<=round.legs;leg++){const home=leg===1?a:b,away=leg===1?b:a;current.push({id:`${CUP_ID}-${seasonYear}-${round.id}-${i+1}-${leg}`,competitionId:CUP_ID,seasonYear,phase:round.id,tie:i+1,leg,roundName:`${round.id} — Chave ${i+1}`,home,away,homeName:names.get(home),awayName:names.get(away),date:dateAt(round.start,(i*round.legs+leg-1)*4),status:"scheduled",homeGoals:null,awayGoals:null,allowPenalties:round.legs===1||leg===2});}}
 matches.push(...current);const allDone=current.every(m=>hasScore(res.get(m.id)));if(!allDone)break;const next=[];for(let i=0;i<round.count;i++){const group=current.filter(m=>m.tie===i+1);let win;if(round.legs===1){const m=group[0],r=res.get(m.id);win=r.homeGoals===r.awayGoals?(Number.isInteger(r.homePenalties)&&r.homePenalties!==r.awayPenalties?(r.homePenalties>r.awayPenalties?m.home:m.away):null):(r.homeGoals>r.awayGoals?m.home:m.away);}else win=tieWinner(group[0],group[1],res);if(!win)return{matches,phases:[]};next.push(win);}adv=next;}
 return{matches,phases:rounds};}
 function available(){const res=resMap(),next=later(res);return[...allInitial,...next.matches].map(m=>({...m,...(res.has(m.id)?{...res.get(m.id),status:"played"}:{})}));}
 function getProgress(){const res=resMap(),all=available(),next=later(res),final=all.filter(m=>m.phase==="final"),champion=final.length===2&&final.every(m=>hasScore(res.get(m.id)))?tieWinner(final[0],final[1],res):null;return{competitionId:CUP_ID,seasonYear,totalMatches:74,matchesPlayed:res.size,competitionComplete:Boolean(champion),champion,phases:[{id:"fase-1a",name:"Fase 1A — grupos",state:groupFixtures.every(m=>hasScore(res.get(m.id)))?"completed":"in-progress",matches:groupFixtures},{id:"fase-1b",name:"Fase 1B — mata-mata",state:ties.every(m=>tieWinner(ties.filter(x=>x.tie===m.tie)[0],ties.filter(x=>x.tie===m.tie)[1],res))?"completed":"in-progress",matches:ties},...next.phases.map(p=>({id:p.id,name:p.id,matches:all.filter(m=>m.phase===p.id)}))],champion};}
 return Object.freeze({getFixtures:()=>allInitial,getAvailableMatches:available,recordMatchResult:(id,input)=>{const m=available().find(x=>x.id===id);return m?engine.record(m,input):{ok:false,reason:"match-not-available"};},getResults:engine.getResults,getProgress,getGroups:()=>Array.from({length:4},(_,i)=>({id:`A${i+1}`,name:`Grupo ${i+1}`,clubIds:[league[8+i],league[12+i],league[16+i],second[[[11,15],[10,14],[9,13],[8,12]][i][0]],second[[[11,15],[10,14],[9,13],[8,12]][i][1]]]})),getStandings:groupId=>tableForGroup(groupId,resMap()),getTopScorers:()=>[],getStatistics:()=>({totalMatches:74,matchesPlayed:engine.getResults().length}),getRules:()=>({participants:36,firstPhase:"Fase 1A: quatro grupos de cinco (12 clubes da Liga e oito do Torneo); os dois primeiros avançam.",secondPhase:"Fase 1B: oito clubes da Liga contra oito do Torneo, em ida e volta.",knockout:"Oitavas e quartas em jogo único; semifinais e final em ida e volta. Modelo provisório baseado no regulamento 2026 e nas alterações da DIMAYOR em agosto de 2026.",continentalQualification:"Campeão elegível recebe Colombia 1 da Sul-Americana; inelegível ou já classificado: redistribuição pela reclasificación."}),getNationalPlaces:()=>({status:"awaiting-completion",places:{copaSulAmericana2028:{clubs:[],required:1,status:"pending",source:"Campeão elegível da Copa BetPlay; redistribuição pela reclasificación se necessário."}}}),getCoverage:()=>"Copa BetPlay: 36 clubes afiliados, fases 1A e 1B, oitavas, quartas, semifinais e final. Estrutura 2027 provisória baseada nas bases 2026; não cria segunda divisão jogável."});
}
