import { createMatchEngine } from "./match-engine.js";

const APERTURA_DATES = ["2027-01-24","2027-01-31","2027-02-07","2027-02-14","2027-02-21","2027-02-28","2027-03-07","2027-03-14","2027-03-21","2027-04-04","2027-04-11","2027-04-18","2027-04-25","2027-05-02","2027-05-09"];
const CLAUSURA_DATES = ["2027-07-04","2027-07-11","2027-07-18","2027-07-25","2027-08-01","2027-08-15","2027-08-22","2027-08-29","2027-09-05","2027-09-12","2027-09-19","2027-10-10","2027-10-17","2027-10-31","2027-11-07"];
const PAIRS = [
  ["tigre","velez-sarsfield"],["atletico-tucuman","central-cordoba"],
  ["gimnasia-mendoza","independiente-rivadavia"],["newells-old-boys","rosario-central"],
  ["godoy-cruz","deportivo-madryn"],["lanus","banfield"],
  ["gimnasia-la-plata","estudiantes"],["union-santa-fe","instituto"],
  ["belgrano","talleres"],["boca-juniors","river-plate"],
  ["san-lorenzo","huracan"],["racing-club","independiente"],
  ["barracas-central","deportivo-riestra"],["argentinos-juniors","platense"],
  ["defensa-y-justicia","sarmiento"]
];
const PLAYOFFS = [
  { id:"oitavas", name:"Oitavas de final", count:8, date:"05-16" },
  { id:"quartas", name:"Quartas de final", count:4, date:"05-23" },
  { id:"semifinal", name:"Semifinais", count:2, date:"05-30" },
  { id:"final", name:"Final", count:1, date:"06-06" }
];
const CLAUSURA_PLAYOFF_DATES = ["11-14","11-21","11-28","12-05"];
function shifted(value, year) { return String(year) + value.slice(4); }
function scoreExists(result) { return Boolean(result && Number.isInteger(result.homeGoals) && Number.isInteger(result.awayGoals)); }
function winnerOf(match, results) {
  const result = results.get(match.id);
  if (!scoreExists(result)) return null;
  if (result.homeGoals !== result.awayGoals) {
    const winner = result.homeGoals > result.awayGoals ? match.home : match.away;
    return { winner, loser: winner === match.home ? match.away : match.home };
  }
  if (Number.isInteger(result.homePenalties) && Number.isInteger(result.awayPenalties) && result.homePenalties !== result.awayPenalties) {
    const winner = result.homePenalties > result.awayPenalties ? match.home : match.away;
    return { winner, loser: winner === match.home ? match.away : match.home };
  }
  return null;
}
/**
 * Consolida as vagas argentinas da Liga Profesional e da Copa Argentina.
 * Usa a tabela anual como fila de repasse para evitar vagas duplicadas.
 */
export function getArgentinaContinentalPlaces({ leagueProgress, cupProgress, teams = [] } = {}) {
  if (!leagueProgress?.competitionComplete || !cupProgress?.competitionComplete) return { status: "awaiting-completion", places: {} };
  const ranking = (leagueProgress.annualStandings ?? leagueProgress.finalRanking ?? []).map(row => typeof row === "string" ? row : row?.clubId).filter(Boolean);
  const eligible = new Set(teams.map(team => team.id));
  const phaseChampions = (leagueProgress.phases ?? []).map(phase => phase.champion).filter(id => eligible.has(id));
  if (ranking.length < 12 || !phaseChampions.length) return { status: "insufficient-qualification-data", places: {} };
  const cupChampion = cupProgress.champion && eligible.has(cupProgress.champion) ? cupProgress.champion : null;
  const libertadores = [];
  const add = id => { if (id && eligible.has(id) && !libertadores.includes(id)) libertadores.push(id); };
  add(ranking[0]);
  phaseChampions.forEach(add);
  ranking.slice(1, 3).forEach(add);
  add(cupChampion);
  for (const id of ranking) { if (libertadores.length >= 6) break; add(id); }
  const sudamericana = ranking.filter(id => !libertadores.includes(id)).slice(0, 6);
  return {
    status: libertadores.length === 6 && sudamericana.length === 6 ? "completed" : "insufficient-qualification-data",
    places: {
      copaLibertadores2028: { clubs: libertadores, required: 6, status: libertadores.length === 6 ? "allocated" : "incomplete", source: "Campeão anual, campeões do Apertura e Clausura, melhores posições seguintes da tabela anual e campeão elegível da Copa Argentina; repasses pela tabela anual." },
      copaSulAmericana2028: { clubs: sudamericana, required: 6, status: sudamericana.length === 6 ? "allocated" : "incomplete", source: "Seis melhores posições elegíveis da tabela anual que não estejam classificadas à Libertadores." }
    }
  };
}

export function createArgentineSeasonEngine({ seasonYear = 2027, teams = [], savedResults = [] } = {}) {
  if (!Number.isInteger(seasonYear) || seasonYear < 2027 || teams.length !== 30 ||
      new Set(teams.map(team => team.id)).size !== 30 || teams.some(team => !team?.id || !team?.name)) {
    throw new TypeError("A Liga Argentina exige 30 clubes válidos.");
  }
  const names = new Map(teams.map(team => [team.id, team.name]));
  const fixtures = [];
  const pairIds = PAIRS.map(([home, away]) => ({ home, away }));
  function addMatch(home, away, date, round, phase, matchIndex) {
    fixtures.push({
      id: `liga-profesional-argentina-${seasonYear}-r${round}-${matchIndex}`,
      competitionId: "liga-profesional-argentina-2027", seasonYear, round,
      phase, phaseRound: ((round - 1) % 15) + 1,
      roundName: `${phase === "apertura" ? "Apertura" : "Clausura"} — rodada ${((round - 1) % 15) + 1}`,
      home, away, homeName: names.get(home), awayName: names.get(away),
      date: shifted(date, seasonYear), dateSource: "official-afA-2027-round-date; generated-pairings",
      status: "scheduled", homeGoals: null, awayGoals: null
    });
  }
  function orient(homeId, awayId) {
    const distance = (awayId - homeId + 15) % 15;
    return distance >= 1 && distance <= 7 ? [homeId, awayId] : [awayId, homeId];
  }
  for (let roundIndex = 0; roundIndex < 15; roundIndex++) {
    const { home: pairHome, away: pairAway } = pairIds[roundIndex];
    let matchIndex = 1;
    addMatch(pairHome, pairAway, APERTURA_DATES[roundIndex], roundIndex + 1, "apertura", matchIndex++);
    for (let i = 0; i < 15; i++) {
      if (i === roundIndex) continue;
      const j = (2 * roundIndex - i + 30) % 15;
      if (i >= j) continue;
      const [homeA, awayA] = orient(i, j);
      const [homeB, awayB] = orient(i, j);
      addMatch(pairIds[homeA].home, pairIds[awayA].home, APERTURA_DATES[roundIndex], roundIndex + 1, "apertura", matchIndex++);
      addMatch(pairIds[homeB].away, pairIds[awayB].away, APERTURA_DATES[roundIndex], roundIndex + 1, "apertura", matchIndex++);
    }
    matchIndex = 1;
    addMatch(pairAway, pairHome, CLAUSURA_DATES[roundIndex], roundIndex + 16, "clausura", matchIndex++);
    for (let i = 0; i < 15; i++) {
      if (i === roundIndex) continue;
      const j = (2 * roundIndex - i + 30) % 15;
      if (i >= j) continue;
      const [homeA, awayA] = orient(i, j);
      const [homeB, awayB] = orient(i, j);
      addMatch(pairIds[homeA].home, pairIds[awayA].away, CLAUSURA_DATES[roundIndex], roundIndex + 16, "clausura", matchIndex++);
      addMatch(pairIds[homeB].away, pairIds[awayB].home, CLAUSURA_DATES[roundIndex], roundIndex + 16, "clausura", matchIndex++);
    }
  }
  const matchEngine = createMatchEngine(savedResults);
  const resultMap = () => new Map(matchEngine.getResults().map(result => [result.matchId, result]));
  function tableFor(selected, results) {
    const rows = new Map(teams.map(team => [team.id, {
      clubId: team.id, clubName: team.name, played: 0, wins: 0, draws: 0, losses: 0,
      goalsFor: 0, goalsAgainst: 0, goalDifference: 0, points: 0, yellowCards: 0, redCards: 0
    }]));
    for (const match of selected) {
      const result = results.get(match.id);
      if (!scoreExists(result)) continue;
      const home = rows.get(match.home), away = rows.get(match.away);
      home.played++; away.played++;
      home.goalsFor += result.homeGoals; home.goalsAgainst += result.awayGoals;
      away.goalsFor += result.awayGoals; away.goalsAgainst += result.homeGoals;
      home.yellowCards += Number(result.homeYellowCards ?? 0); away.yellowCards += Number(result.awayYellowCards ?? 0);
      home.redCards += Number(result.homeRedCards ?? 0); away.redCards += Number(result.awayRedCards ?? 0);
      if (result.homeGoals > result.awayGoals) { home.wins++; home.points += 3; away.losses++; }
      else if (result.homeGoals < result.awayGoals) { away.wins++; away.points += 3; home.losses++; }
      else { home.draws++; away.draws++; home.points++; away.points++; }
    }
    return [...rows.values()].map(row => ({ ...row, goalDifference: row.goalsFor - row.goalsAgainst }))
      .sort((a,b) => b.points-a.points || b.wins-a.wins || b.goalDifference-a.goalDifference || b.goalsFor-a.goalsFor || a.clubName.localeCompare(b.clubName,"pt-BR"));
  }
  function buildPlayoff(phase, results) {
    const regular = fixtures.filter(match => match.phase === phase);
    if (!regular.every(match => scoreExists(results.get(match.id)))) return [];
    const ranking = tableFor(regular, results);
    const phaseConfig = PLAYOFFS;
    const all = [];
    let advancing = ranking.slice(0,16).map(row => row.clubId);
    const seed = new Map(advancing.map((clubId, index) => [clubId, index]));
    for (let roundIndex = 0; roundIndex < phaseConfig.length; roundIndex++) {
      const config = phaseConfig[roundIndex];
      const previous = all.filter(match => match.playoffRound === roundIndex - 1);
      if (roundIndex > 0) {
        const decisions = previous.map(match => winnerOf(match, results));
        if (decisions.length !== config.count * 2 || decisions.some(item => !item)) break;
        advancing = decisions.map(item => item.winner);
      }
      const datePart = phase === "apertura" ? config.date : CLAUSURA_PLAYOFF_DATES[roundIndex];
      const matches = [];
      for (let i = 0; i < config.count; i++) {
        let home, away;
        if (roundIndex === 0) { home = advancing[i]; away = advancing[15-i]; }
        else {
          home = advancing[i*2]; away = advancing[i*2+1];
          if (roundIndex === 1 && seed.get(away) < seed.get(home)) [home, away] = [away, home];
        }
        const neutral = roundIndex >= 2;
        const match = {
          id: `liga-profesional-argentina-${seasonYear}-${phase}-${config.id}-${i+1}`,
          competitionId: "liga-profesional-argentina-2027", seasonYear,
          phase: config.id, phaseGroup: phase, playoffRound: roundIndex,
          round: phase === "apertura" ? 31 + roundIndex : 35 + roundIndex,
          roundName: `${phase === "apertura" ? "Apertura" : "Clausura"} — ${config.name}`,
          home, away, homeName: names.get(home), awayName: names.get(away),
          date: shifted(`${seasonYear}-${datePart}`, seasonYear),
          dateSource: "game-generated-playoff-calendar", allowPenalties: true, neutralVenue: neutral,
          homeAdvantage: !neutral, status: "scheduled", homeGoals: null, awayGoals: null
        };
        matches.push(match);
      }
      all.push(...matches);
      if (matches.some(match => scoreExists(results.get(match.id)))) {
        if (!matches.every(match => scoreExists(results.get(match.id)) && winnerOf(match, results))) break;
      }
    }
    return all;
  }
  function getAllPlayoffs(results = resultMap()) {
    return ["apertura","clausura"].flatMap(phase => buildPlayoff(phase, results));
  }
  function getStandings(phase = null) {
    const results = resultMap();
    const selected = fixtures.filter(match => !phase || match.phase === phase);
    return tableFor(selected, results);
  }
  function getAvailableMatches() {
    const results = resultMap();
    return [...fixtures, ...getAllPlayoffs(results)].map(match => ({
      ...match, ...(results.has(match.id) ? { ...results.get(match.id), status: "played" } : {})
    }));
  }
  function getProgress() {
    const results = resultMap();
    const regularPlayed = fixtures.filter(match => scoreExists(results.get(match.id))).length;
    const phaseProgress = ["apertura","clausura"].map(phase => {
      const regular = fixtures.filter(match => match.phase === phase);
      const regularComplete = regular.every(match => scoreExists(results.get(match.id)));
      const playoffs = buildPlayoff(phase, results);
      const stages = PLAYOFFS.map((config,index) => {
        const matches = playoffs.filter(match => match.playoffRound === index);
        const completed = matches.length === config.count && matches.every(match => winnerOf(match, results));
        const visible = matches.length > 0;
        return {
          id: `${phase}-${config.id}`, name: config.name,
          state: !visible ? "pending" : completed ? "completed" : matches.some(match => scoreExists(results.get(match.id))) ? "in-progress" : "scheduled",
          matches: matches.map(match => ({ ...match, ...(results.has(match.id) ? { ...results.get(match.id), status: "played" } : {}) })),
          note: index === 0 ? "Os 16 melhores da fase avançam. Oitavas e quartas com mando do clube de melhor campanha; semifinais e final em campo neutro." : "Jogo único; empate decidido nos pênaltis."
        };
      });
      const champion = stages[3].state === "completed" ? winnerOf(stages[3].matches[0], results)?.winner ?? null : null;
      return {
        id: phase, name: phase === "apertura" ? "Torneo Apertura" : "Torneo Clausura",
        state: champion ? "completed" : regularComplete ? "in-progress" : regularPlayed ? "in-progress" : "scheduled",
        matches: regular.map(match => ({ ...match, ...(results.has(match.id) ? { ...results.get(match.id), status: "played" } : {}) })),
        playoffs: stages, champion
      };
    });
    const annualComplete = regularPlayed === fixtures.length;
    const annualTable = getStandings();
    const aperturaChampion = phaseProgress[0].champion;
    const clausuraChampion = phaseProgress[1].champion;
    const competitionComplete = annualComplete && Boolean(aperturaChampion) && Boolean(clausuraChampion);
    return {
      competitionId: "liga-profesional-argentina-2027", seasonYear,
      totalMatches: 480, matchesPlayed: results.size,
      regularMatches: 450, regularMatchesPlayed: regularPlayed,
      competitionComplete, champion: competitionComplete ? annualTable[0]?.clubId ?? null : null,
      finalRanking: competitionComplete ? annualTable.map(row => row.clubId) : null,
      phases: phaseProgress, annualStandings: annualTable
    };
  }
  function getNationalPlaces() {
    const progress = getProgress();
    if (!progress.competitionComplete) return { status: "awaiting-season-completion", places: {} };
    const ranking = progress.annualStandings.map(row => row.clubId);
    const libertadores = [ranking[0], progress.phases[0].champion, progress.phases[1].champion, ranking[1], ranking[2]];
    const uniqueLibertadores = [...new Set(libertadores.filter(Boolean))];
    const sudamericana = [];
    for (const clubId of ranking.slice(3)) {
      if (uniqueLibertadores.includes(clubId)) continue;
      sudamericana.push(clubId);
      if (sudamericana.length === 6) break;
    }
    return {
      status: "provisional-awaiting-copa-argentina",
      places: {
        copaLibertadores2028: {
          clubs: uniqueLibertadores, required: 6, determined: uniqueLibertadores.length,
          pending: [{ place: 1, competition: "Copa Argentina 2027", status: "external-competition-not-implemented" }],
          thirdAnnualTable: ranking[2] ?? null, thirdAnnualTablePhase: "fase-2",
          status: "provisional-awaiting-copa-argentina",
          source: "Liga Profissional Argentina 2027: campeão anual, campeões do Apertura e Clausura, 2º e 3º da tabela anual; a sexta vaga é do campeão da Copa Argentina."
        },
        copaSulAmericana2028: {
          clubs: sudamericana, required: 6, status: sudamericana.length === 6 ? "provisional" : "incomplete",
          source: "Tabela anual: seis melhores elegíveis a partir da 4ª posição, excluídos os classificados à Libertadores."
        }
      }
    };
  }
  function recordMatchResult(matchId, input) {
    const match = getAvailableMatches().find(item => item.id === matchId);
    if (!match) return { ok: false, reason: "match-not-available" };
    const results = resultMap();
    if (match.allowPenalties) {
      const hasPenalties = input?.homePenalties !== undefined || input?.awayPenalties !== undefined;
      if (input?.homeGoals === input?.awayGoals && !hasPenalties) return { ok: false, reason: "draw-requires-penalties" };
      if (input?.homeGoals !== input?.awayGoals && hasPenalties) return { ok: false, reason: "penalties-require-draw" };
    }
    if (results.has(matchId)) {
      const later = getAvailableMatches().filter(item => item.phaseGroup === match.phaseGroup && item.playoffRound > match.playoffRound);
      if (later.some(item => results.has(item.id))) return { ok: false, reason: "dependent-results-exist" };
    }
    return matchEngine.record(match, input);
  }
  return Object.freeze({
    getFixtures: () => fixtures.map(match => ({ ...match })),
    getAvailableMatches, recordMatchResult,
    getResults: () => matchEngine.getResults(), getProgress,
    getStandings,
    getGroups: () => [{ id: "geral", name: "Tabela anual", clubIds: teams.map(team => team.id) }],
    getTopScorers: () => [],
    getStatistics: () => ({ totalMatches: getProgress().totalMatches, matchesPlayed: matchEngine.getResults().length }),
    getRules: () => ({
      format: "30 rodadas regulares: Apertura e Clausura, 15 rodadas cada; os 16 melhores de cada fase disputam mata-mata em jogo único.",
      playoffs: { qualifiers: 16, rounds: ["oitavas","quartas","semifinal","final"], singleMatch: true, penaltiesOnDraw: true, homeAdvantage: ["oitavas","quartas"], neutralVenue: ["semifinal","final"] },
      annualTable: "Soma exclusivamente os pontos das 30 rodadas regulares.",
      relegation: false, secondDivision: false,
      tiebreakers: ["points","wins","goalDifference","goalsFor"]
    }),
    getNationalPlaces,
    getCoverage: () => "30 clubes, 450 partidas de fase regular e mata-matas do Apertura e Clausura com 16 classificados. Calendário dos mata-matas gerado pelo Manager2027. Não há rebaixamento nem segunda divisão argentina. Copa Argentina permanece externa ao jogo."
  });
}
