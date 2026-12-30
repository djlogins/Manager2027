import { createMatchEngine } from "./match-engine.js";

const LEAGUE = "uruguay-primera-2027";
const CUP = "copa-auf-uruguay-2027";
const iso = (year, month, day) => new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);
const validTeams = (teams, count) => Array.isArray(teams) && teams.length === count && new Set(teams.map(team => team.id)).size === count;

function roundRobin(ids, teams, year, phase, startMonth, startDay, roundsPerMatchday = 7) {
  const rotation = [...ids], fixtures = [];
  for (let round = 1; round < ids.length; round++) {
    for (let i = 0; i < ids.length / 2; i++) {
      let home = rotation[i], away = rotation[ids.length - 1 - i];
      if ((round + i) % 2 === 0) [home, away] = [away, home];
      const date = new Date(iso(year, startMonth, startDay) + "T12:00:00Z");
      date.setUTCDate(date.getUTCDate() + (round - 1) * roundsPerMatchday);
      fixtures.push({ id: `${LEAGUE}-${year}-${phase}-r${round}-${i + 1}`, competitionId: LEAGUE, seasonYear: year, phase, round, home, away, homeName: teams.find(t => t.id === home).name, awayName: teams.find(t => t.id === away).name, date: date.toISOString().slice(0, 10), dateSource: "Calendário AUF 2027; confrontos gerados pelo Manager2027", status: "scheduled" });
    }
    rotation.splice(1, 0, rotation.pop());
  }
  return fixtures;
}
function table(ids, teams, matches, results) {
  const rows = new Map(ids.map(id => [id, { clubId: id, clubName: teams.find(t => t.id === id).name, played: 0, wins: 0, draws: 0, losses: 0, goalsFor: 0, goalsAgainst: 0, goalDifference: 0, points: 0 }]));
  for (const match of matches) {
    const result = results.get(match.id); if (!result) continue;
    const home = rows.get(match.home), away = rows.get(match.away);
    home.played++; away.played++; home.goalsFor += result.homeGoals; home.goalsAgainst += result.awayGoals; away.goalsFor += result.awayGoals; away.goalsAgainst += result.homeGoals;
    if (result.homeGoals > result.awayGoals) { home.wins++; home.points += 3; away.losses++; }
    else if (result.homeGoals < result.awayGoals) { away.wins++; away.points += 3; home.losses++; }
    else { home.draws++; away.draws++; home.points++; away.points++; }
  }
  return [...rows.values()].map(row => ({ ...row, goalDifference: row.goalsFor - row.goalsAgainst })).sort((a,b) => b.points-a.points || b.goalDifference-a.goalDifference || b.goalsFor-a.goalsFor || a.clubName.localeCompare(b.clubName,"pt-BR"));
}
/** Consolida as três vagas da tabela anual e a vaga do campeão da Copa AUF. */
export function getUruguayContinentalPlaces({ leagueProgress, cupProgress, teams = [] } = {}) {
  if (!leagueProgress?.competitionComplete || !cupProgress?.competitionComplete || !cupProgress.champion) {
    return { status: "awaiting-completion", places: {} };
  }
  const ranking = (leagueProgress.annualStandings ?? leagueProgress.finalRanking ?? [])
    .map(row => typeof row === "string" ? row : row?.clubId).filter(Boolean);
  const eligible = new Set(teams.map(team => team.id));
  if (ranking.length < 8) return { status: "insufficient-qualification-data", places: {} };

  const finalMatch = leagueProgress.phases?.find(phase => phase.id === "final-campeonato")?.matches?.[0];
  const champion = leagueProgress.champion;
  const runnerUp = finalMatch
    ? (finalMatch.home === champion ? finalMatch.away : finalMatch.home)
    : ranking.find(id => id !== champion) ?? null;
  const libertadores = [];
  const add = id => { if (id && eligible.has(id) && !libertadores.includes(id)) libertadores.push(id); };
  add(champion);
  add(runnerUp);
  add(ranking.find(id => id !== champion && id !== runnerUp));
  // A Copa AUF winner only uses Uruguay 4 if it belongs to the first division
  // in the continental season; otherwise the slot is repassed through the annual table.
  add(cupProgress.champion);
  for (const id of ranking) { if (libertadores.length >= 4) break; add(id); }
  const sudamericana = ranking.filter(id => !libertadores.includes(id)).slice(0, 4);
  return {
    status: libertadores.length === 4 && sudamericana.length === 4 ? "completed" : "insufficient-qualification-data",
    places: {
      copaLibertadores2028: { clubs: libertadores, required: 4, status: libertadores.length === 4 ? "allocated" : "incomplete",
        source: "Campeão e vice da Liga AUF, melhor posição seguinte da tabela anual e campeão elegível da Copa AUF Uruguay; vagas duplicadas ou inelegíveis são repassadas pela tabela anual." },
      copaSulAmericana2028: { clubs: sudamericana, required: 4, status: sudamericana.length === 4 ? "allocated" : "incomplete",
        source: "Quatro melhores posições elegíveis da tabela anual que não estejam classificadas à Libertadores." }
    }
  };
}

export function createUruguayLeagueEngine({ seasonYear = 2027, teams = [], savedResults = [] } = {}) {
  if (!validTeams(teams, 16)) throw new TypeError("A Primera División uruguaia exige 16 clubes.");
  const ids = teams.map(team => team.id), matchEngine = createMatchEngine(savedResults);
  const groups = { A: ["penarol","deportivo-maldonado","liverpool-uru","albion-uru","central-espanol","juventud-las-piedras","boston-river","colon-uru"], B: ["montevideo-city-torque","racing-uru","nacional-uru","wanderers-uru","defensor-sporting","cerro-uru","plaza-colonia","rentistas"] };
  const fixtures = [];
  for (const [group, members] of Object.entries(groups)) {
    const rotation = [...members];
    for (let round=1; round<=7; round++) {
      for(let i=0;i<4;i++){let home=rotation[i],away=rotation[7-i];if((round+i)%2===0)[home,away]=[away,home];fixtures.push({id:`${LEAGUE}-${seasonYear}-copa-liga-${group.toLowerCase()}-r${round}-${i+1}`,competitionId:LEAGUE,seasonYear,phase:"copa-de-la-liga",group,round,home,away,homeName:teams.find(t=>t.id===home).name,awayName:teams.find(t=>t.id===away).name,date:iso(seasonYear,0,22+((round-1)*7)),dateSource:"Janela AUF 2027; confrontos gerados pelo Manager2027",status:"scheduled"});}
      rotation.splice(1,0,rotation.pop());
    }
  }
  fixtures.push(...roundRobin(ids,teams,seasonYear,"apertura",2,20),...roundRobin(ids,teams,seasonYear,"clausura",7,7));
  const results=()=>new Map(matchEngine.getResults().map(r=>[r.matchId,r]));
  const standings=phase=>table(ids,teams,fixtures.filter(m=>phase?m.phase===phase:m.phase!=="final-copa-de-la-liga"),results());
  const groupsProgress=()=>Object.entries(groups).map(([id,clubIds])=>({id:`copa-liga-${id.toLowerCase()}`,name:`Copa de la Liga — Grupo ${id}`,clubIds,standings:table(clubIds,teams,fixtures.filter(m=>m.group===id),results())}));
  const getFixtures=()=>{
    const r=results();
    const groupsComplete=Object.values(groups).every(clubIds=>fixtures.filter(m=>m.group===Object.keys(groups).find(key=>groups[key]===clubIds)).every(m=>r.has(m.id)));
    if(groupsComplete&&!fixtures.some(m=>m.phase==="final-copa-de-la-liga")){
      const leaders=Object.entries(groups).map(([group,clubIds])=>({group,row:table(clubIds,teams,fixtures.filter(m=>m.group===group),r)[0]}));
      fixtures.push({id:LEAGUE+"-"+seasonYear+"-copa-liga-final",competitionId:LEAGUE,seasonYear,phase:"final-copa-de-la-liga",home:leaders[0].row.clubId,away:leaders[1].row.clubId,homeName:leaders[0].row.clubName,awayName:leaders[1].row.clubName,date:iso(seasonYear,2,14),dateSource:"Data-base AUF 2027; final única",status:"scheduled",requiresWinner:true,allowPenalties:true});
    }
    const apertureMatches=fixtures.filter(m=>m.phase==="apertura"),clausuraMatches=fixtures.filter(m=>m.phase==="clausura");
    const apertureDone=apertureMatches.every(m=>r.has(m.id)),clausuraDone=clausuraMatches.every(m=>r.has(m.id));
    if(apertureDone&&clausuraDone&&!fixtures.some(m=>m.phase==="semifinal-campeonato")){
      const a=table(ids,teams,apertureMatches,r)[0]?.clubId,c=table(ids,teams,clausuraMatches,r)[0]?.clubId;
      if(a&&c&&a!==c)fixtures.push({id:LEAGUE+"-"+seasonYear+"-semifinal-campeonato",competitionId:LEAGUE,seasonYear,phase:"semifinal-campeonato",home:a,away:c,homeName:teams.find(t=>t.id===a).name,awayName:teams.find(t=>t.id===c).name,date:iso(seasonYear,10,21),dateSource:"Janela de definição AUF 2027; partida gerada pelo Manager2027",status:"scheduled",requiresWinner:true,allowPenalties:true});
    }
    const semifinal=fixtures.find(m=>m.phase==="semifinal-campeonato"),sr=semifinal?r.get(semifinal.id):null;
    const semifinalWinner=sr?(sr.homeGoals>sr.awayGoals?semifinal.home:sr.awayGoals>sr.homeGoals?semifinal.away:Number(sr.homePenalties)>Number(sr.awayPenalties)?semifinal.home:semifinal.away):null;
    const annualMatches=fixtures.filter(m=>["copa-de-la-liga","apertura","clausura"].includes(m.phase));
    const annualLeader=table(ids,teams,annualMatches,r)[0]?.clubId;
    const finalist=semifinal?semifinalWinner:table(ids,teams,apertureMatches,r)[0]?.clubId;
    if(finalist&&annualLeader&&finalist!==annualLeader&&!fixtures.some(m=>m.phase==="final-campeonato"))fixtures.push({id:LEAGUE+"-"+seasonYear+"-final-campeonato",competitionId:LEAGUE,seasonYear,phase:"final-campeonato",home:finalist,away:annualLeader,homeName:teams.find(t=>t.id===finalist).name,awayName:teams.find(t=>t.id===annualLeader).name,date:iso(seasonYear,10,28),dateSource:"Janela de definição AUF 2027; partida gerada pelo Manager2027",status:"scheduled",requiresWinner:true,allowPenalties:true});
    return [...fixtures];
  };
  const progress=()=>{
    const all=getFixtures(),r=results(),annualMatches=all.filter(m=>["copa-de-la-liga","apertura","clausura"].includes(m.phase));
    const annualComplete=annualMatches.every(m=>r.has(m.id));
    const final=all.find(m=>m.phase==="final-campeonato"),finalResult=final?r.get(final.id):null;
    const champion=finalResult?(finalResult.homeGoals>finalResult.awayGoals?final.home:finalResult.awayGoals>finalResult.homeGoals?final.away:Number(finalResult.homePenalties)>Number(finalResult.awayPenalties)?final.home:final.away):(!final?table(ids,teams,annualMatches,r)[0]?.clubId:null);
    const phases=["copa-de-la-liga","final-copa-de-la-liga","apertura","clausura","semifinal-campeonato","final-campeonato"].map(phase=>{const matches=all.filter(m=>m.phase===phase);return{id:phase,name:phase.replaceAll("-"," "),matches,state:matches.length&&matches.every(m=>r.has(m.id))?"completed":matches.some(m=>r.has(m.id))?"in-progress":"scheduled"};});
    return{competitionId:LEAGUE,seasonYear,totalMatches:all.length,matchesPlayed:all.filter(m=>r.has(m.id)).length,competitionComplete:Boolean(champion)&&annualComplete,champion,annualStandings:table(ids,teams,annualMatches,r),phases};
  };
    return Object.freeze({getFixtures,getAvailableMatches:()=>getFixtures().map(m=>({...m,...(results().has(m.id)?{...results().get(m.id),status:"played"}:{})})),recordMatchResult:(id,value)=>{const match=getFixtures().find(m=>m.id===id);if(!match)return{ok:false,reason:"match-not-available"};if(!Number.isInteger(value?.homeGoals)||value.homeGoals<0||!Number.isInteger(value?.awayGoals)||value.awayGoals<0)return{ok:false,reason:"invalid-score"};if(match.requiresWinner&&value.homeGoals===value.awayGoals&&(!Number.isInteger(value.homePenalties)||!Number.isInteger(value.awayPenalties)||value.homePenalties===value.awayPenalties))return{ok:false,reason:"winner-required-penalties"};return matchEngine.record(match,value);},getResults:()=>matchEngine.getResults(),getProgress:progress,getGroups:groupsProgress,getStandings:standings,getTopScorers:()=>[],getStatistics:()=>({totalMatches:fixtures.length,matchesPlayed:matchEngine.getResults().length}),getRules:()=>({participants:16,copaDeLaLiga:"Dois grupos de oito, turno único; campeões de grupo disputam final única. Pontos da fase de grupos integram a Tabla Anual.",apertura:"15 rodadas, turno único.",clausura:"15 rodadas, turno único.",annualTable:"Soma dos 7 jogos da Copa de la Liga, 15 do Apertura e 15 do Clausura.",relegation:"Não simulado sem base histórica trienal completa."}),getNationalPlaces:()=>{const current=progress();const ranking=current.annualStandings??[];return{status:current.competitionComplete?"determined-by-final-ranking":"awaiting-season-completion",places:{copaLibertadores2028:{clubs:current.competitionComplete?ranking.slice(0,3).map(row=>row.clubId):[],required:3,status:current.competitionComplete?"determined":"pending",source:"Tabela Anual da Primera División 2027; posições 1º a 3º."}}}},getCoverage:()=>"Janelas AUF 2027; confrontos individuais gerados pelo Manager2027."});
}


const CUP_GROUPS = {
  1: ["penarol","montevideo-city-torque","danubio","atenas-san-carlos"],
  2: ["plaza-colonia","cerro-largo","defensor-sporting","rentistas"],
  3: ["deportivo-maldonado","wanderers-uru","cerro-uru","cerrito"],
  4: ["racing-uru","central-espanol","juventud-las-piedras","oriental-la-paz"],
  5: ["nacional-uru","albion-uru","progreso-uru","river-plate-uru"],
  6: ["fenix-uru","liverpool-uru","boston-river","colon-uru"]
};
const CUP_C = ["rampla-juniors","deportivo-colonia","deutscher","lito","bella-vista-uru","terremoto","durazno-fc","deportivo-italiano-uru"];
const CUP_D = ["rincon-fc","real-montevideo"];
const CUP_OFI = ["ferro-carril-salto","gladiador-salto","sportivo-barracas-dolores","porongos-flores","rio-negro-san-jose","wanderers-durazno","racing-durazno","nacional-florida","libertad-san-carlos","atletico-san-carlos"];

export function createUruguayCupEngine({ seasonYear = 2027, teams = [], savedResults = [] } = {}) {
  if (!validTeams(teams, 44)) throw new TypeError("A Copa AUF Uruguay exige 44 participantes únicos.");
  const byId = new Map(teams.map(team => [team.id, team]));
  const professional = Object.values(CUP_GROUPS).flat();
  const allIds = [...professional, ...CUP_C, ...CUP_D, ...CUP_OFI];
  if (new Set(allIds).size !== 44 || allIds.some(id => !byId.has(id))) throw new TypeError("A lista da Copa AUF contém participantes ausentes ou duplicados.");
  const matchEngine = createMatchEngine(savedResults);
  const fixtures = [];
  const add = (phase, round, home, away, index, date) => {
    const id = `${CUP}-${seasonYear}-${phase}-${round}-${index}`;
    if (!fixtures.some(item => item.id === id)) fixtures.push({ id, competitionId: CUP, seasonYear, phase, round, home, away, homeName: byId.get(home).name, awayName: byId.get(away).name, date, dateSource: "Janela prevista da AUF; confrontos gerados pelo Manager2027", status: "scheduled", requiresWinner: true, allowPenalties: true });
    return id;
  };
  const groupMatches = [];
  for (const [group, ids] of Object.entries(CUP_GROUPS)) {
    const rotation = [...ids];
    for (let round = 1; round <= 3; round++) {
      for (let i = 0; i < 2; i++) {
        const home = rotation[i], away = rotation[3-i];
        groupMatches.push(add("fase-de-grupos-profissional", round, home, away, `${group}-${i+1}`, iso(seasonYear, 6, 17 + (round-1)*7)));
      }
      rotation.splice(1, 0, rotation.pop());
    }
  }
  const cMatches = [];
  for (let i=0;i<4;i++) cMatches.push(add("classificatoria-divisional-c",1,CUP_C[i*2],CUP_C[i*2+1],i+1,iso(seasonYear,6,24)));
  const resultMap = () => new Map(matchEngine.getResults().map(item => [item.matchId,item]));
  const resultFor = id => resultMap().get(id);
  const winner = id => { const m=fixtures.find(item=>item.id===id), r=resultFor(id); if(!m||!r)return null; if(r.homeGoals!==r.awayGoals)return r.homeGoals>r.awayGoals?m.home:m.away; if(Number.isInteger(r.homePenalties)&&Number.isInteger(r.awayPenalties)&&r.homePenalties!==r.awayPenalties)return r.homePenalties>r.awayPenalties?m.home:m.away; return null; };
  const ranking = ids => {
    const rows = new Map(ids.map(id=>[id,{clubId:id,clubName:byId.get(id).name,played:0,wins:0,draws:0,losses:0,goalsFor:0,goalsAgainst:0,points:0}]));
    for(const id of groupMatches){const m=fixtures.find(x=>x.id===id),r=resultFor(id);if(!r||!rows.has(m.home)||!rows.has(m.away))continue;const h=rows.get(m.home),a=rows.get(m.away);h.played++;a.played++;h.goalsFor+=r.homeGoals;h.goalsAgainst+=r.awayGoals;a.goalsFor+=r.awayGoals;a.goalsAgainst+=r.homeGoals;if(r.homeGoals>r.awayGoals){h.wins++;h.points+=3;a.losses++;}else if(r.homeGoals<r.awayGoals){a.wins++;a.points+=3;h.losses++;}else{h.draws++;a.draws++;h.points++;a.points++;}}
    return [...rows.values()].map(x=>({...x,goalDifference:x.goalsFor-x.goalsAgainst})).sort((a,b)=>b.points-a.points||b.goalDifference-a.goalDifference||b.goalsFor-a.goalsFor||a.clubName.localeCompare(b.clubName,"pt-BR"));
  };
  const dynamicKnockout = () => {
    const groupDone = groupMatches.every(id=>resultFor(id));
    const cDone = cMatches.every(id=>winner(id));
    if(!groupDone||!cDone)return;
    const professionalRanks=Object.values(CUP_GROUPS).map(ids=>ranking(ids));
    const qualified=[...professionalRanks.flatMap(rows=>rows.slice(0,2).map(row=>row.clubId)),...professionalRanks.map(rows=>rows[2]).sort((a,b)=>b.points-a.points||b.goalDifference-a.goalDifference||b.goalsFor-a.goalsFor).slice(0,4).map(row=>row.clubId)];
    const cWinners=cMatches.map(winner);
    const amateur=[...cWinners,...CUP_D,...CUP_OFI];
    const round32=[];
    for(let i=0;i<16;i++)round32.push(add("dezesseis-avos",1,qualified[i],amateur[i],i+1,iso(seasonYear,7,17+i%4*2)));
    const advance = ids => ids.map(winner);
    if(round32.every(id=>winner(id))){
      const winners=advance(round32);
      const r16=[];for(let i=0;i<8;i++)r16.push(add("oitavas",2,winners[i*2],winners[i*2+1],i+1,iso(seasonYear,8,18+i%2*7)));
      if(r16.every(id=>winner(id))){
        const w=advance(r16),q=[];for(let i=0;i<4;i++)q.push(add("quartas",3,w[i*2],w[i*2+1],i+1,iso(seasonYear,9,15+i%2*7)));
        if(q.every(id=>winner(id))){
          const qw=advance(q),sf=[];for(let i=0;i<2;i++)sf.push(add("semifinal",4,qw[i*2],qw[i*2+1],i+1,iso(seasonYear,10,10)));
          if(sf.every(id=>winner(id))){const sw=advance(sf);add("final",5,sw[0],sw[1],1,iso(seasonYear,10,24));}
        }
      }
    }
  };
  const getFixtures = () => { dynamicKnockout(); return [...fixtures]; };
  const getProgress = () => {
    const all=getFixtures(), results=resultMap(), played=all.filter(m=>results.has(m.id)).length, final=all.find(m=>m.phase==="final"), champion=final?winner(final.id):null;
    return {competitionId:CUP,seasonYear,totalMatches:all.length,matchesPlayed:played,competitionComplete:Boolean(champion),champion,phases:[...new Set(all.map(m=>m.phase))].map(phase=>({id:phase,name:phase.replaceAll("-"," "),matches:all.filter(m=>m.phase===phase),state:all.filter(m=>m.phase===phase).every(m=>results.has(m.id))?"completed":all.some(m=>m.phase===phase&&results.has(m.id))?"in-progress":"scheduled"}))};
  };
  return Object.freeze({
    getFixtures,
    getAvailableMatches:()=>getFixtures().map(m=>({...m,...(resultFor(m.id)?{...resultFor(m.id),status:"played"}:{})})),
    recordMatchResult:(id,value)=>{const match=getFixtures().find(m=>m.id===id);if(!match)return{ok:false,reason:"match-not-available"};if(!Number.isInteger(value?.homeGoals)||value.homeGoals<0||!Number.isInteger(value?.awayGoals)||value.awayGoals<0)return{ok:false,reason:"invalid-score"};if(match.requiresWinner&&value.homeGoals===value.awayGoals&&(!Number.isInteger(value.homePenalties)||!Number.isInteger(value.awayPenalties)||value.homePenalties===value.awayPenalties))return{ok:false,reason:"winner-required-penalties"};return matchEngine.record(match,value);},
    getResults:()=>matchEngine.getResults(),getProgress,getGroups:()=>Object.entries(CUP_GROUPS).map(([id,clubIds])=>({id:`grupo-${id}`,name:`Grupo ${id}`,clubIds,standings:ranking(clubIds)})),
    getStandings:group=>ranking(CUP_GROUPS[group]??professional),getTopScorers:()=>[],getStatistics:()=>({totalMatches:getFixtures().length,matchesPlayed:matchEngine.getResults().length}),
    getRules:()=>({participants:44,startingParticipants:44,secondPhaseParticipants:40,professionalPhase:"24 clubes profissionais em seis grupos de quatro; classificam-se 16 (dois primeiros e quatro melhores terceiros).",divisionalC:"Oito clubes da Divisional C disputam quatro vagas.",amateurPhase:"Quatro classificados da Divisional C, dois da Divisional D e dez da OFI completam 16 clubes amadores.",knockout:"16 profissionais enfrentam 16 amadores nos dezesseis-avos; oitavas, quartas, semifinais e final em jogo único.",continentalPlace:"Campeão: Uruguay 4 na Libertadores 2028."}),
    getNationalPlaces:()=>{const champion=getProgress().champion;return{status:champion?"determined":"awaiting-cup-champion",places:{copaLibertadores2028:{clubs:champion?[champion]:[],required:1,status:champion?"determined":"pending",source:"Campeão da Copa AUF Uruguay 2027 — Uruguay 4 da Libertadores 2028."}}};},
    getCoverage:()=>"44 clubes na fase inicial; quatro da Divisional C disputam eliminatória e os quatro vencedores completam os 40 participantes da fase principal, conforme a estrutura da Copa AUF 2026 adaptada à primeira divisão uruguaia 2027."
  });
}
