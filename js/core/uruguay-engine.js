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
  const standings=phase=>table(ids,teams,fixtures.filter(m=>!phase||m.phase===phase),results());
  const groupsProgress=()=>Object.entries(groups).map(([id,clubIds])=>({id:`copa-liga-${id.toLowerCase()}`,name:`Copa de la Liga — Grupo ${id}`,clubIds,standings:table(clubIds,teams,fixtures.filter(m=>m.group===id),results())}));
  const progress=()=>{const r=results(),played=fixtures.filter(m=>r.has(m.id)).length,complete=played===fixtures.length;return{competitionId:LEAGUE,seasonYear,totalMatches:fixtures.length,matchesPlayed:played,competitionComplete:complete,annualStandings:standings(),phases:["copa-de-la-liga","apertura","clausura"].map(phase=>({id:phase,name:phase==="copa-de-la-liga"?"Copa de la Liga AUF":phase==="apertura"?"Apertura":"Clausura",matches:fixtures.filter(m=>m.phase===phase),state:fixtures.filter(m=>m.phase===phase).every(m=>r.has(m.id))?"completed":fixtures.some(m=>m.phase===phase&&r.has(m.id))?"in-progress":"scheduled"}))};};
  return Object.freeze({getFixtures:()=>fixtures,getAvailableMatches:()=>fixtures.map(m=>({...m,...(results().has(m.id)?{...results().get(m.id),status:"played"}:{})})),recordMatchResult:(id,value)=>{const match=fixtures.find(m=>m.id===id);if(!match)return{ok:false,reason:"match-not-available"};if(!Number.isInteger(value?.homeGoals)||value.homeGoals<0||!Number.isInteger(value?.awayGoals)||value.awayGoals<0)return{ok:false,reason:"invalid-score"};return matchEngine.record(match,value);},getResults:()=>matchEngine.getResults(),getProgress:progress,getGroups:groupsProgress,getStandings:standings,getTopScorers:()=>[],getStatistics:()=>({totalMatches:fixtures.length,matchesPlayed:matchEngine.getResults().length}),getRules:()=>({participants:16,copaDeLaLiga:"Dois grupos de oito, turno único; campeões de grupo disputam final única. Pontos da fase de grupos integram a Tabla Anual.",apertura:"15 rodadas, turno único.",clausura:"15 rodadas, turno único.",annualTable:"Soma dos 7 jogos da Copa de la Liga, 15 do Apertura e 15 do Clausura.",relegation:"Não simulado sem base histórica trienal completa."}),getNationalPlaces:()=>{const progress=progress();const ranking=progress.annualStandings??[];return{status:progress.competitionComplete?"determined-by-final-ranking":"awaiting-season-completion",places:{copaLibertadores2028:{clubs:progress.competitionComplete?ranking.slice(0,3).map(row=>row.clubId):[],required:3,status:progress.competitionComplete?"determined":"pending",source:"Tabela Anual da Primera División 2027; posições 1º a 3º."}}}},getCoverage:()=>"Janelas AUF 2027; confrontos individuais gerados pelo Manager2027."});
}
