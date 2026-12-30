import { createMatchEngine } from "./match-engine.js";

const ID = "venezuela-liga-futve-2027";
const CLUBS = ["academia-puerto-cabello","barquisimeto-sc","carabobo","caracas","deportivo-la-guaira","deportivo-tachira","estudiantes-merida","metropolitanos","monagas","portuguesa-ven","rayo-zuliano","trujillanos","ucv-venezuela","zamora"];
const REGULAR_DATES = { apertura: "2027-01-22", clausura: "2027-07-09" };
const PLAYOFF_DATES = {
  apertura: [["2027-04-30","2027-05-07"],["2027-05-14","2027-05-21"],["2027-05-28","2027-06-04"]],
  clausura: [["2027-10-15","2027-10-22"],["2027-10-29","2027-11-05"],["2027-11-12","2027-11-19"]]
};
const ABSOLUTE_DATES = ["2027-11-26","2027-12-03"];
const validScore = n => Number.isInteger(n) && n >= 0;

/** Aplica as prioridades da norma FUTVE 2026, usada como referência para 2027. */
export function getVenezuelaContinentalPlaces(progress, teams = []) {
  if (!progress?.competitionComplete || !Array.isArray(progress.annualStandings) ||
      !progress.champion || !Array.isArray(progress.phases)) {
    return { status: "awaiting-season-completion", places: {} };
  }
  const ranking = progress.annualStandings.map(row => typeof row === "string" ? row : row?.clubId).filter(Boolean);
  const eligible = new Set(teams.map(team => team.id));
  // O último da tabela acumulada perde a categoria e não pode usar vaga continental.
  const relegated = ranking.at(-1);
  const eligibleRanking = ranking.filter(id => eligible.has(id) && id !== relegated);
  const add = (list, id) => { if (id && eligible.has(id) && id !== relegated && !list.includes(id)) list.push(id); };
  const libertadores = [];
  add(libertadores, progress.champion);
  const annualLeader = eligibleRanking[0] ?? null;
  if (annualLeader === progress.champion) {
    add(libertadores, progress.runnerUp);
  } else {
    add(libertadores, annualLeader);
    add(libertadores, progress.runnerUp);
  }
  for (const id of eligibleRanking) { if (libertadores.length >= 4) break; add(libertadores, id); }
  if (libertadores.length !== 4) return { status: "insufficient-qualification-data", places: {} };

  const sudamericana = [];
  const addSudamericana = id => {
    if (id && eligible.has(id) && id !== relegated && !libertadores.includes(id) && !sudamericana.includes(id)) sudamericana.push(id);
  };
  const phaseRunnersUp = progress.phases.map(phase => phase.runnerUp).filter(Boolean);
  for (const id of phaseRunnersUp) addSudamericana(id);
  for (const id of eligibleRanking) {
    if (sudamericana.length >= 4) break;
    addSudamericana(id);
  }
  return {
    status: sudamericana.length === 4 ? "completed" : "insufficient-qualification-data",
    places: {
      copaLibertadores2028: { clubs: libertadores, required: 4, status: "allocated",
        source: "Campeão absoluto, vice-campeão e melhores posições seguintes da tabela acumulada; o último colocado, rebaixado, não pode usar a vaga." },
      copaSulAmericana2028: { clubs: sudamericana, required: 4, status: sudamericana.length === 4 ? "allocated" : "incomplete",
        source: "Vice-campeões do Apertura e Clausura; vagas de quem já está na Libertadores são repassadas pela tabela acumulada, excluído o rebaixado." }
    }
  };
}
const hasScore = r => Boolean(r && validScore(r.homeGoals) && validScore(r.awayGoals));
const dateAt = (start, weeks) => { const d = new Date(start + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + weeks * 7); return d.toISOString().slice(0,10); };
function tableFor(matches, results, teams) {
  const rows = new Map(teams.map(t => [t.id,{clubId:t.id,clubName:t.name,played:0,wins:0,draws:0,losses:0,goalsFor:0,goalsAgainst:0,goalDifference:0,points:0,yellowCards:0,redCards:0}]));
  for (const m of matches) { const r=results.get(m.id); if(!hasScore(r)) continue; const h=rows.get(m.home),a=rows.get(m.away); h.played++;a.played++;h.goalsFor+=r.homeGoals;h.goalsAgainst+=r.awayGoals;a.goalsFor+=r.awayGoals;a.goalsAgainst+=r.homeGoals;h.yellowCards+=Number(r.homeYellowCards??0);a.yellowCards+=Number(r.awayYellowCards??0);h.redCards+=Number(r.homeRedCards??0);a.redCards+=Number(r.awayRedCards??0);if(r.homeGoals>r.awayGoals){h.wins++;h.points+=3;a.losses++;}else if(r.homeGoals<r.awayGoals){a.wins++;a.points+=3;h.losses++;}else{h.draws++;a.draws++;h.points++;a.points++;}}
  return [...rows.values()].map(r=>({...r,goalDifference:r.goalsFor-r.goalsAgainst})).sort((a,b)=>b.points-a.points||b.wins-a.wins||b.goalDifference-a.goalDifference||b.goalsFor-a.goalsFor||a.clubName.localeCompare(b.clubName,"es"));
}
function roundRobin(ids, phase, year, start, names) {
  const rotation=[...ids], rounds=[];
  for(let r=0;r<ids.length-1;r++){const games=[];for(let i=0;i<ids.length/2;i++){let home=rotation[i],away=rotation[rotation.length-1-i];if((r+i)%2)[home,away]=[away,home];games.push({home,away});}rounds.push(games);rotation.splice(1,0,rotation.pop());}
  return rounds.flatMap((games,r)=>games.map((g,i)=>({id:`${ID}-${year}-${phase}-r${r+1}-${i+1}`,competitionId:ID,seasonYear:year,phase,round:r+1,roundName:`${phase==="apertura"?"Apertura":"Clausura"} — rodada ${r+1}`,home:g.home,away:g.away,homeName:names.get(g.home),awayName:names.get(g.away),date:dateAt(start,r),dateSource:"calendário gerado pelo Manager2027 dentro da janela oficial",status:"scheduled",homeGoals:null,awayGoals:null})));
}
function seriesWinner(home, away, first, second, results) {
  const a=results.get(first.id),b=results.get(second.id); if(!hasScore(a)||!hasScore(b)) return null;
  const homeGoals=a.homeGoals+b.awayGoals, awayGoals=a.awayGoals+b.homeGoals;
  if(homeGoals!==awayGoals)return homeGoals>awayGoals?home:away;
  if(Number.isInteger(b.homePenalties)&&Number.isInteger(b.awayPenalties)&&b.homePenalties!==b.awayPenalties)return b.homePenalties>b.awayPenalties?second.home:second.away;
  return null;
}
export function createVenezuelaLeagueEngine({seasonYear=2027,teams=[],savedResults=[]}={}) {
  if(!Number.isInteger(seasonYear)||seasonYear<2027||seasonYear>2100||teams.length!==14||new Set(teams.map(t=>t.id)).size!==14||teams.some(t=>!t.id||!t.name))throw new TypeError("A Liga FUTVE exige 14 clubes únicos.");
  const names=new Map(teams.map(t=>[t.id,t.name])),ids=teams.map(t=>t.id);
  const regular=[...roundRobin(ids,"apertura",seasonYear,REGULAR_DATES.apertura,names),...roundRobin(ids,"clausura",seasonYear,REGULAR_DATES.clausura,names)];
  const matchEngine=createMatchEngine(savedResults);
  const results=()=>new Map(matchEngine.getResults().map(r=>[r.matchId,r]));
  function makeTie(phase,stage,index,home,away,seedHome,roundNo,res) {
    const dates=stage==="cuartos"?PLAYOFF_DATES[phase][0]:stage==="semifinal"?PLAYOFF_DATES[phase][1]:PLAYOFF_DATES[phase][2];
    const first={id:`${ID}-${seasonYear}-${phase}-${stage}-${index+1}-ida`,competitionId:ID,seasonYear,phase:stage,phaseGroup:phase,round:roundNo,roundName:`${phase==="apertura"?"Apertura":"Clausura"} — ${stage} (ida)`,home:away,away:home,homeName:names.get(away),awayName:names.get(home),date:dates[0].replace("2027",String(seasonYear)),allowPenalties:false,status:"scheduled",homeGoals:null,awayGoals:null};
    const second={id:`${ID}-${seasonYear}-${phase}-${stage}-${index+1}-volta`,competitionId:ID,seasonYear,phase:stage,phaseGroup:phase,round:roundNo+1,roundName:`${phase==="apertura"?"Apertura":"Clausura"} — ${stage} (volta)`,home,away,homeName:names.get(home),awayName:names.get(away),date:dates[1].replace("2027",String(seasonYear)),allowPenalties:true,status:"scheduled",homeGoals:null,awayGoals:null};
    return [first,second];
  }
  function stageMatches(phase,stage,res) {
    const regularPhase=regular.filter(m=>m.phase===phase);
    if(!regularPhase.every(m=>hasScore(res.get(m.id))))return [];
    const ranking=tableFor(regularPhase,res,teams);
    let pairs=[];
    if(stage==="cuartos") pairs=[[ranking[0].clubId,ranking[7].clubId],[ranking[1].clubId,ranking[6].clubId],[ranking[2].clubId,ranking[5].clubId],[ranking[3].clubId,ranking[4].clubId]];
    else {
      const previous=stageMatches(phase,stage==="semifinal"?"cuartos":"semifinal",res);
      const ties=[];for(let i=0;i<previous.length;i+=2){const winner=seriesWinner(previous[i].home,previous[i].away,previous[i],previous[i+1],res);if(!winner)return [];ties.push(winner);}
      pairs=stage==="semifinal"?[[ties[0],ties[3]],[ties[1],ties[2]]]:[[ties[0],ties[1]]];
    }
    return pairs.flatMap((p,i)=>makeTie(phase,stage,i,p[0],p[1],p[0],stage==="cuartos"?30:stage==="semifinal"?34:38,res));
  }
  function phaseChampion(phase,res) {const f=stageMatches(phase,"final",res);return f.length===2?seriesWinner(f[0].home,f[0].away,f[0],f[1],res):null;}
  function phaseRunnerUp(phase,res) {
    const f=stageMatches(phase,"final",res);
    const winner= f.length===2 ? seriesWinner(f[0].home,f[0].away,f[0],f[1],res) : null;
    return winner ? (winner===f[0].home?f[0].away:f[0].home) : null;
  }
  function allPlayoffs(res) {return ["apertura","clausura"].flatMap(p=>["cuartos","semifinal","final"].flatMap(s=>stageMatches(p,s,res)));}
  function absolute(res) {
    const a=phaseChampion("apertura",res),c=phaseChampion("clausura",res);if(!a||!c||a===c)return [];
    const d=ABSOLUTE_DATES.map(x=>x.replace("2027",String(seasonYear)));
    return [{id:`${ID}-${seasonYear}-final-absoluta-ida`,competitionId:ID,seasonYear,phase:"final-absoluta",round:40,roundName:"Final Absoluta — ida",home:c,away:a,homeName:names.get(c),awayName:names.get(a),date:d[0],status:"scheduled",homeGoals:null,awayGoals:null},{id:`${ID}-${seasonYear}-final-absoluta-volta`,competitionId:ID,seasonYear,phase:"final-absoluta",round:41,roundName:"Final Absoluta — volta",home:a,away:c,homeName:names.get(a),awayName:names.get(c),date:d[1],allowPenalties:true,status:"scheduled",homeGoals:null,awayGoals:null}];
  }
  function allMatches(res=results()){return [...regular,...allPlayoffs(res),...absolute(res)];}
  function getAvailableMatches(){const res=results();return allMatches(res).map(m=>({...m,...(res.has(m.id)?{...res.get(m.id),status:"played"}:{})}));}
  function getStandings(phase=null){const res=results();return tableFor(regular.filter(m=>!phase||m.phase===phase),res,teams);}
  function getProgress(){const res=results(),played=regular.filter(m=>hasScore(res.get(m.id))).length,a=phaseChampion("apertura",res),c=phaseChampion("clausura",res),annual=getStandings(),final=absolute(res);let champion=null,runnerUp=null;if(a&&c&&a===c){champion=a;runnerUp=annual.find(row=>row.clubId!==champion)?.clubId??null;}else if(final.length===2){champion=seriesWinner(final[0].home,final[0].away,final[0],final[1],res);runnerUp=champion?(champion===final[0].home?final[0].away:final[0].home):null;}return {competitionId:ID,seasonYear,totalMatches:regular.length+allPlayoffs(res).length+final.length,matchesPlayed:res.size,regularMatches:regular.length,regularMatchesPlayed:played,competitionComplete:Boolean(champion),champion,runnerUp,finalRanking:champion?annual.map(r=>r.clubId):null,annualStandings:annual,phases:["apertura","clausura"].map(p=>({id:p,name:p==="apertura"?"Torneo Apertura":"Torneo Clausura",state:phaseChampion(p,res)?"completed":regular.filter(m=>m.phase===p).every(m=>hasScore(res.get(m.id)))?"in-progress":"scheduled",champion:phaseChampion(p,res),runnerUp:phaseRunnerUp(p,res)}))};}
  function getNationalPlaces(){return getVenezuelaContinentalPlaces(getProgress(),teams);}
  function recordMatchResult(matchId,input){const m=getAvailableMatches().find(x=>x.id===matchId);if(!m)return {ok:false,reason:"match-not-available"};if(m.allowPenalties){const hasP=input?.homePenalties!==undefined||input?.awayPenalties!==undefined;if(input?.homeGoals===input?.awayGoals&&!hasP)return {ok:false,reason:"draw-requires-penalties"};if(input?.homeGoals!==input?.awayGoals&&hasP)return {ok:false,reason:"penalties-require-draw"};}return matchEngine.record(m,input);}
  return Object.freeze({getFixtures:()=>regular.map(m=>({...m})),getAvailableMatches,recordMatchResult,getResults:()=>matchEngine.getResults(),getProgress,getStandings,getGroups:()=>[{id:"geral",name:"Tabela acumulada",clubIds:ids}],getTopScorers:()=>[],getStatistics:()=>({totalMatches:getProgress().totalMatches,matchesPlayed:matchEngine.getResults().length}),getRules:()=>({apertura:"14 clubes, turno único, 13 rodadas; os oito primeiros avançam.",clausura:"14 clubes, turno único, 13 rodadas; os oito primeiros avançam.",playoffs:"Quartas, semifinais e final em ida e volta; melhor classificado decide em casa.",absoluteFinal:"Campeões diferentes disputam Final Absoluta em ida e volta; o melhor na tabela acumulada decide em casa.",annualTable:"Soma exclusivamente os pontos das 13 rodadas do Apertura e do Clausura.",relegation:"Último colocado da tabela acumulada, conforme referência do regulamento 2026.",continentalPlaces:"Quatro vagas na Libertadores e quatro na Sul-Americana 2028, com repasses pela tabela acumulada."}),getNationalPlaces,getCoverage:()=>"14 clubes, 182 jogos de fase regular e mata-matas dos dois torneios. Datas dos mata-matas geradas pelo Manager2027 dentro da janela 2027."});
}
