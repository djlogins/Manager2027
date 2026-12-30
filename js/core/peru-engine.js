import { createMatchEngine } from "./match-engine.js";

const LEAGUE = "peru-liga-1-2027";
const validTeams = teams => Array.isArray(teams) && teams.length === 18 &&
  teams.every(team => team && typeof team.id === "string" && typeof team.name === "string") &&
  new Set(teams.map(team => team.id)).size === 18;
const iso = (year, month, day) => new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);
const emptyRow = team => ({ clubId: team.id, clubName: team.name, played: 0, wins: 0, draws: 0, losses: 0, goalsFor: 0, goalsAgainst: 0, goalDifference: 0, points: 0, yellowCards: 0, redCards: 0 });

function makeRounds(teams, year, phase, reverse = false) {
  const rotation = teams.map(team => team.id), matches = [];
  for (let round = 1; round <= 17; round++) {
    for (let i = 0; i < 9; i++) {
      let home = rotation[i], away = rotation[17 - i];
      if ((round + i) % 2 === 0) [home, away] = [away, home];
      if (reverse) [home, away] = [away, home];
      const globalRound = reverse ? round + 17 : round;
      const start = reverse ? iso(year, 6, 20) : iso(year, 0, 29);
      const date = new Date(start + "T12:00:00Z");
      date.setUTCDate(date.getUTCDate() + (round - 1) * 7);
      matches.push({
        id: `${LEAGUE}-${year}-${phase}-r${round}-${i + 1}`,
        competitionId: LEAGUE, seasonYear: year, phase, round: globalRound,
        home, away, homeName: teams.find(t => t.id === home)?.name ?? home,
        awayName: teams.find(t => t.id === away)?.name ?? away,
        date: date.toISOString().slice(0, 10), status: "scheduled",
        homeGoals: null, awayGoals: null, dateSource: "game-generated"
      });
    }
    rotation.splice(1, 0, rotation.pop());
  }
  return matches;
}
function rank(rows) {
  return rows.sort((a, b) => b.points - a.points || b.wins - a.wins ||
    b.goalDifference - a.goalDifference || b.goalsFor - a.goalsFor ||
    a.redCards - b.redCards || a.yellowCards - b.yellowCards ||
    a.clubName.localeCompare(b.clubName, "pt-BR"));
}
function tieLoser(firstLeg, secondLeg, winner) {
  if (!winner) return null;
  return firstLeg.home === winner ? firstLeg.away : firstLeg.home;
}
function aggregateWinner(firstLeg, secondLeg, resultMap) {
  const a = resultMap.get(firstLeg.id), b = resultMap.get(secondLeg.id);
  if (!a || !b) return null;
  const homeId = firstLeg.home, awayId = firstLeg.away;
  const homeGoals = a.homeGoals + b.awayGoals;
  const awayGoals = a.awayGoals + b.homeGoals;
  if (homeGoals !== awayGoals) return homeGoals > awayGoals ? homeId : awayId;
  const homePens = b.homePenalties, awayPens = b.awayPenalties;
  if (Number.isInteger(homePens) && Number.isInteger(awayPens) && homePens !== awayPens) return homePens > awayPens ? secondLeg.home : secondLeg.away;
  return null;
}

export function createPeruLeagueEngine({ seasonYear = 2027, teams = [], savedResults = [] } = {}) {
  if (!Number.isInteger(seasonYear) || seasonYear < 2027 || !validTeams(teams)) throw new Error("A Liga 1 do Peru exige exatamente 18 clubes cadastrados.");
  const first = makeRounds(teams, seasonYear, "apertura");
  const second = makeRounds(teams, seasonYear, "clausura", true);
  const regular = [...first, ...second];
  const matchEngine = createMatchEngine(savedResults);
  const teamById = new Map(teams.map(team => [team.id, team]));
  const results = () => new Map(matchEngine.getResults().map(result => [result.matchId, result]));
  const table = matches => {
    const rows = new Map(teams.map(team => [team.id, emptyRow(team)]));
    const recorded = results();
    for (const match of matches) {
      const result = recorded.get(match.id);
      if (!result) continue;
      const home = rows.get(match.home), away = rows.get(match.away);
      for (const [row, gf, ga, yc, rc] of [
        [home, result.homeGoals, result.awayGoals, result.homeYellowCards, result.homeRedCards],
        [away, result.awayGoals, result.homeGoals, result.awayYellowCards, result.awayRedCards]
      ]) {
        row.played++; row.goalsFor += gf; row.goalsAgainst += ga;
        row.yellowCards += yc ?? 0; row.redCards += rc ?? 0;
        if (gf > ga) { row.wins++; row.points += 3; }
        else if (gf === ga) { row.draws++; row.points++; }
        else row.losses++;
      }
    }
    return rank([...rows.values()].map(row => ({ ...row, goalDifference: row.goalsFor - row.goalsAgainst })));
  };
  const isComplete = matches => matches.every(match => results().has(match.id));
  const roundMatches = (phase, round) => regular.filter(match => match.phase === phase && match.round === round);

  function buildPlayoffs() {
    if (!isComplete(regular)) return { matches: [], info: null };
    const recorded = results();
    const apertura = table(first), clausura = table(second), overall = table(regular);
    const aWinner = apertura[0].clubId, cWinner = clausura[0].clubId;
    const ranking = overall.map(row => row.clubId);
    const eligibleWinners = [...new Set([aWinner, cWinner])].filter(id => ranking.indexOf(id) < 8);
    const matches = [];
    let info = { mode: "title", directFinalists: [], semifinalPairs: [], champion: null, runnerUp: null };

    const addTie = (tieId, phase, homeAway, laterDate) => {
      const [awayFirst, homeSecond] = homeAway;
      const firstLeg = {
        id: `${LEAGUE}-${seasonYear}-${tieId}-ida`, competitionId: LEAGUE, seasonYear,
        phase, tieId, leg: 1, round: 35, home: awayFirst, away: homeSecond,
        homeName: teamById.get(awayFirst)?.name ?? awayFirst, awayName: teamById.get(homeSecond)?.name ?? homeSecond,
        date: laterDate === "final" ? iso(seasonYear, 11, 20) : iso(seasonYear, 10, 20),
        status: "scheduled", allowPenalties: false
      };
      const secondLeg = {
        ...firstLeg, id: `${LEAGUE}-${seasonYear}-${tieId}-volta`, leg: 2,
        home: homeSecond, away: awayFirst,
        homeName: teamById.get(homeSecond)?.name ?? homeSecond, awayName: teamById.get(awayFirst)?.name ?? awayFirst,
        date: laterDate === "final" ? iso(seasonYear, 11, 27) : iso(seasonYear, 10, 27),
        allowPenalties: true
      };
      matches.push(firstLeg, secondLeg);
      return { firstLeg, secondLeg };
    };
    const addFinal = (idA, idB, phase = "final") => addTie("final", phase, [idB, idA], "final");

    if (aWinner === cWinner) {
      info.mode = "double-champion";
      const secondPlace = ranking[1], third = ranking[2], fourth = ranking[3];
      info.directFinalists = [aWinner, secondPlace];
      const phase1 = addTie("fase-1", "playoff-fase-1", [fourth, third], "semifinal");
      const phase1Winner = aggregateWinner(phase1.firstLeg, phase1.secondLeg, recorded);
      if (phase1Winner) {
        const finalTie = addTie("final", "playoff-fase-2", [phase1Winner, secondPlace], "final");
        const winner = aggregateWinner(finalTie.firstLeg, finalTie.secondLeg, recorded);
        info.champion = aWinner;
        info.runnerUp = winner ?? null;
        info.phase1Winner = phase1Winner;
        info.phase1Loser = tieLoser(phase1.firstLeg, phase1.secondLeg, phase1Winner);
        info.finalLoser = tieLoser(finalTie.firstLeg, finalTie.secondLeg, winner);
      }
      return { matches, info };
    }

    if (eligibleWinners.length === 2 && ranking.indexOf(aWinner) !== 0 && ranking.indexOf(aWinner) !== 1 && ranking.indexOf(cWinner) !== 0 && ranking.indexOf(cWinner) !== 1) {
      const qualifiers = [...new Set([aWinner, cWinner, ranking[0], ranking[1]])].sort((a, b) => ranking.indexOf(a) - ranking.indexOf(b));
      const semi1 = addTie("semifinal-1", "playoff-semifinal", [qualifiers[3], qualifiers[0]], "semifinal");
      const semi2 = addTie("semifinal-2", "playoff-semifinal", [qualifiers[2], qualifiers[1]], "semifinal");
      info.semifinalPairs = [semi1, semi2];
      const winner1 = aggregateWinner(semi1.firstLeg, semi1.secondLeg, recorded);
      const winner2 = aggregateWinner(semi2.firstLeg, semi2.secondLeg, recorded);
      if (winner1 && winner2) {
        const finalistOne = qualifiers.indexOf(winner1) < qualifiers.indexOf(winner2) ? winner1 : winner2;
        const finalistTwo = finalistOne === winner1 ? winner2 : winner1;
        const finalTie = addFinal(finalistOne, finalistTwo);
        info.champion = aggregateWinner(finalTie.firstLeg, finalTie.secondLeg, recorded);
        info.finalLoser = tieLoser(finalTie.firstLeg, finalTie.secondLeg, info.champion);
      }
    } else {
      // Regras 7.3.1.6–7.3.1.9: semifinal simplificada ou final direta.
      info.mode = "simplified";
      let direct = null, semifinal = null;
      if (eligibleWinners.length === 0) {
        direct = [ranking[0], ranking[1]];
      } else if (eligibleWinners.length === 1) {
        const otherTop = ranking.slice(0, 2).find(id => id !== eligibleWinners[0]);
        direct = [eligibleWinners[0], otherTop];
      } else {
        const topQualified = eligibleWinners.filter(id => ranking.indexOf(id) < 2);
        if (topQualified.length === 2) direct = [topQualified[0], topQualified[1]];
        else {
          direct = [topQualified[0], null];
          const otherWinner = eligibleWinners.find(id => id !== topQualified[0]);
          const otherTop = ranking.slice(0, 2).find(id => id !== topQualified[0]);
          semifinal = addTie("semifinal-unica", "playoff-semifinal", [otherWinner, otherTop], "semifinal");
        }
      }
      if (semifinal) {
        const winner = aggregateWinner(semifinal.firstLeg, semifinal.secondLeg, recorded);
        if (winner) {
          const finalTie = addFinal(direct[0], winner);
          info.champion = aggregateWinner(finalTie.firstLeg, finalTie.secondLeg, recorded);
          info.finalLoser = tieLoser(finalTie.firstLeg, finalTie.secondLeg, info.champion);
          info.semifinalLoser = tieLoser(semifinal.firstLeg, semifinal.secondLeg, winner);
        }
      } else if (direct?.[0] && direct?.[1]) {
        const finalTie = addFinal(direct[0], direct[1]);
        info.champion = aggregateWinner(finalTie.firstLeg, finalTie.secondLeg, recorded);
        info.finalLoser = tieLoser(finalTie.firstLeg, finalTie.secondLeg, info.champion);
      }
      info.directFinalists = direct ?? [];
    }
    return { matches, info };
  }

  function allFixtures() {
    const playoff = buildPlayoffs().matches;
    return [...regular, ...playoff].map(match => {
      const result = results().get(match.id);
      return result ? { ...match, ...result, status: "played" } : { ...match };
    });
  }
  function getProgress() {
    const apertura = table(first), clausura = table(second), overall = table(regular);
    const completed = isComplete(regular);
    const playoff = buildPlayoffs();
    const playoffMatches = playoff.matches;
    const playoffComplete = playoffMatches.length > 0 && playoffMatches.every(match => results().has(match.id));
    const phases = [
      { id: "apertura", name: "Torneo Apertura", state: isComplete(first) ? "completed" : first.some(match => results().has(match.id)) ? "in-progress" : "scheduled", matches: first, standings: apertura, champion: isComplete(first) ? apertura[0]?.clubId : null },
      { id: "clausura", name: "Torneo Clausura", state: isComplete(second) ? "completed" : second.some(match => results().has(match.id)) ? "in-progress" : "scheduled", matches: second, standings: clausura, champion: isComplete(second) ? clausura[0]?.clubId : null }
    ];
    if (completed) phases.push({ id: "playoffs", name: "Play-Offs", state: playoffComplete ? "completed" : playoffMatches.length ? playoffMatches.some(match => results().has(match.id)) ? "in-progress" : "scheduled" : "not-required", matches: playoffMatches, mode: playoff.info?.mode });
    const phases = [
      { id: "apertura", name: "Torneo Apertura", state: isComplete(first) ? "completed" : first.some(match => results().has(match.id)) ? "in-progress" : "scheduled", matches: first, standings: apertura, champion: isComplete(first) ? apertura[0]?.clubId : null },
      { id: "clausura", name: "Torneo Clausura", state: isComplete(second) ? "completed" : second.some(match => results().has(match.id)) ? "in-progress" : "scheduled", matches: second, standings: clausura, champion: isComplete(second) ? clausura[0]?.clubId : null }
    ];
    if (completed) phases.push({ id: "playoffs", name: "Play-Offs", state: playoffComplete ? "completed" : playoffMatches.length ? playoffMatches.some(match => results().has(match.id)) ? "in-progress" : "scheduled" : "not-required", matches: playoffMatches, mode: playoff.info?.mode });
    let finalRanking = null;
    if (playoff.info?.mode === "double-champion" && playoff.info.runnerUp && playoff.info.phase1Loser && playoff.info.finalLoser) {
      finalRanking = [playoff.info.champion, playoff.info.runnerUp, playoff.info.finalLoser, playoff.info.phase1Loser,
        ...overall.map(row => row.clubId).filter(id => ![playoff.info.champion, playoff.info.runnerUp, playoff.info.finalLoser, playoff.info.phase1Loser].includes(id))];
    } else if (playoff.info?.champion && playoff.info.finalLoser) {
      const semifinalLosers = playoff.info.semifinalLosers ?? (playoff.info.semifinalPairs ?? []).map(tie => {
        const winner = aggregateWinner(tie.firstLeg, tie.secondLeg, results());
        return tieLoser(tie.firstLeg, tie.secondLeg, winner);
      }).filter(Boolean);
      if (playoff.info.semifinalLoser) semifinalLosers.push(playoff.info.semifinalLoser);
      semifinalLosers.sort((a, b) => overall.findIndex(row => row.clubId === a) - overall.findIndex(row => row.clubId === b));
      finalRanking = [playoff.info.champion, playoff.info.finalLoser, ...semifinalLosers,
        ...overall.map(row => row.clubId).filter(id => ![playoff.info.champion, playoff.info.finalLoser, ...semifinalLosers].includes(id))];
    }
    return {
      competitionId: LEAGUE, seasonYear, phases, totalMatches: regular.length + playoffMatches.length,
      matchesPlayed: results().size, competitionComplete: completed && (playoffMatches.length === 0 || playoffComplete),
      champion: playoff.info?.mode === "double-champion" ? (completed ? playoff.info.champion : null) : playoff.info?.champion ?? null,
      finalRanking, finalRankingPending: !finalRanking,
      finalStandings: overall, overallStandings: overall,
      aperturaStandings: apertura, clausuraStandings: clausura,
      aperturaChampion: completed ? apertura[0]?.clubId : null,
      clausuraChampion: completed ? clausura[0]?.clubId : null,
      qualifiers: playoff.info?.directFinalists ?? []
    };
  }
  function recordMatchResult(id, input) {
    const match = allFixtures().find(item => item.id === id);
    if (!match) return { ok: false, reason: "match-not-available" };
    if (match.status === "played") return { ok: false, reason: "result-already-recorded" };
    return matchEngine.record(match, input);
  }
  function getNationalPlaces() {
    const progress = getProgress();
    if (!progress.competitionComplete || !progress.finalRanking) return { status: "awaiting-season-completion", places: {} };
    return {
      status: "completed",
      places: {
        copaLibertadores2028: { clubs: progress.finalRanking.slice(0, 4), required: 4, status: "allocated", source: "1º ao 4º lugar final da Liga 1, conforme referência do artigo 9.1(a) do regulamento FPF 2026." },
        copaSulAmericana2028: { clubs: progress.finalRanking.slice(4, 8), required: 4, status: "allocated", source: "5º ao 8º lugar final da Liga 1, conforme referência do artigo 9.1(b) do regulamento FPF 2026." }
      }
    };
  }
  return Object.freeze({
    getFixtures: allFixtures,
    getAvailableMatches: () => allFixtures().filter(match => match.status !== "played" && match.phase !== "apertura" && match.phase !== "clausura" ? true : match.status !== "played"),
    recordMatchResult, getResults: matchEngine.getResults, getProgress,
    getGroups: () => [{ id: "apertura", name: "Apertura", clubIds: teams.map(team => team.id) }, { id: "clausura", name: "Clausura", clubIds: teams.map(team => team.id) }],
    getStandings: groupId => table(groupId === "apertura" ? first : groupId === "clausura" ? second : regular),
    getTopScorers: () => [], getStatistics: () => ({ totalMatches: allFixtures().length, matchesPlayed: results().size }),
    getRules: () => ({ reference: "Regulamento FPF Liga 1 2026 adaptado pelo Manager2027 para 18 clubes em 2027", points: [3, 1, 0], playoffs: "Semifinais e final em ida e volta; critérios de classificação conforme artigos 7.3.1 a 7.3.3.", tiebreakers: ["points", "wins", "goalDifference", "goalsFor"] }),
    getNationalPlaces, getCoverage: () => "18 clubes; Apertura e Clausura em turno único, 17 rodadas cada; 306 partidas regulares. Play-Offs gerados conforme regras de 2026 adaptadas. Calendário de 2027 ainda não publicado."
  });
}
