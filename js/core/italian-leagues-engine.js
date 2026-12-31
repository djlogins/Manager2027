import { createNationalLeagueEngine } from "./national-league-engine.js";
import { italianSerieCGroups2026_27 } from "../data/italian-leagues-2026-27.js";
import { getCompetitionRules } from "../data/competition-rules.js";

function dateForSeason(seasonYear, monthDay) {
  return String(seasonYear - 1) + monthDay;
}

export function createItalianSerieBSeasonEngine({ seasonYear = 2027, savedResults = [], teams = [], competitionId = "italy-serie-b-2026-27" } = {}) {
  const league = createNationalLeagueEngine({
    competitionId, seasonYear, teams,
    startDate: dateForSeason(seasonYear, "-08-21"),
    calendar: seasonYear === 2027 ? { roundIntervals: Array.from({ length: 37 }, (_, index) => [5, 13, 21, 29].includes(index) ? 3 : 7), minRestDays: 3 } : { minRestDays: 3 },
    savedResults, relegationPlaces: 3,
    tiebreakers: getCompetitionRules(competitionId)?.tiebreakers
  });
  const rules = getCompetitionRules(competitionId);
  const getProgress = () => {
    const progress = league.getProgress();
    if (!progress.competitionComplete) return { ...progress, promoted: null, promotionPlayoffQualifiers: null, relegationPlayout: null };
    const table = league.getStandings();
    const third = table[2], fourth = table[3];
    const thirdDirect = Boolean(third && fourth && third.points - fourth.points > 14);
    const relegationCutoff = table[15], relegationCandidate = table[16];
    const fourthDirectRelegation = Boolean(relegationCutoff && relegationCandidate && relegationCutoff.points - relegationCandidate.points > 4);
    const directPromoted = table.slice(0, 2).map(row => row.clubId);
    if (thirdDirect && third) directPromoted.push(third.clubId);
    const directRelegated = table.slice(-3).map(row => row.clubId);
    if (fourthDirectRelegation && table[16]) directRelegated.push(table[16].clubId);
    return {
      ...progress,
      promoted: thirdDirect ? directPromoted : null,
      directPromoted,
      promotionPlayoffQualifiers: thirdDirect ? [] : table.slice(2, 8).map(row => row.clubId),
      relegated: fourthDirectRelegation ? directRelegated : directRelegated,
      directRelegated,
      relegationPlayout: fourthDirectRelegation ? [] : table.slice(15, 17).map(row => row.clubId),
      promotionRules: rules.promotion,
      relegationRules: rules.relegation
    };
  };
  return Object.freeze({
    getFixtures: league.getFixtures,
    getAvailableMatches: league.getAvailableMatches,
    recordMatchResult: league.recordMatchResult,
    getResults: league.getResults,
    getProgress,
    getGroups: () => [{ id: "geral", name: "Classificação geral", clubIds: teams.map(team => team.id) }],
    getStandings: league.getStandings,
    getTopScorers: league.getTopScorers,
    getStatistics: league.getStatistics,
    getRules: () => rules,
    getCoverage: () => "20 clubes; 38 rodadas e 380 partidas geradas pelo Manager2027. Playoffs e play-out ficam identificados no regulamento e na classificação final."
  });
}

export function createItalianSerieCSeasonEngine({ seasonYear = 2027, savedResults = [], teams = [], competitionId = "italy-serie-c-2026-27" } = {}) {
  const groups = Object.entries(italianSerieCGroups2026_27);
  const groupEngines = groups.map(([groupId, clubIds]) => {
    const selected = teams.filter(team => clubIds.includes(team.id));
    if (selected.length !== 20) throw new TypeError("O " + groupId + " da Serie C italiana precisa ter 20 clubes.");
    return {
      groupId,
      clubIds,
      league: createNationalLeagueEngine({
        competitionId: competitionId + "-" + groupId,
        seasonYear,
        teams: selected,
        startDate: dateForSeason(seasonYear, "-08-23"),
        calendar: { roundIntervals: Array.from({ length: 37 }, (_, index) => [3, 12, 19, 26].includes(index) ? 3 : 7), minRestDays: 3 },
        savedResults,
        relegationPlaces: 0,
        tiebreakers: getCompetitionRules(competitionId)?.tiebreakers
      })
    };
  });
  const rules = getCompetitionRules(competitionId);
  const getFixtures = () => groupEngines.flatMap(group => group.league.getFixtures().map(match => ({ ...match, competitionId, groupId: group.groupId, groupName: "Girone " + group.groupId })));
  const getResults = () => groupEngines.flatMap(group => group.league.getResults());
  const recordMatchResult = (matchId, input) => {
    const owner = groupEngines.find(group => group.league.getFixtures().some(match => match.id === matchId));
    return owner ? owner.league.recordMatchResult(matchId, input) : { ok: false, reason: "match-not-found" };
  };
  const getGroups = () => groupEngines.map(group => ({
    id: group.groupId,
    name: "Girone " + group.groupId,
    clubIds: group.clubIds
  }));
  const getStandings = groupId => {
    if (groupId) return groupEngines.find(group => group.groupId === groupId)?.league.getStandings() ?? [];
    return groupEngines.flatMap(group => group.league.getStandings().map(row => ({ ...row, groupId: group.groupId, groupName: "Girone " + group.groupId })));
  };
  const getProgress = () => {
    const perGroup = Object.fromEntries(groupEngines.map(group => [group.groupId, group.league.getProgress()]));
    const complete = Object.values(perGroup).every(progress => progress.competitionComplete);
    const directPromoted = complete ? groupEngines.map(group => group.league.getStandings()[0]?.clubId).filter(Boolean) : null;
    const playoffCandidates = complete ? groupEngines.flatMap(group => group.league.getStandings().slice(1, 10).map(row => row.clubId)) : null;
    return {
      competitionId, seasonYear,
      totalMatches: groupEngines.reduce((total, group) => total + group.league.getProgress().totalMatches, 0),
      matchesPlayed: groupEngines.reduce((total, group) => total + group.league.getProgress().matchesPlayed, 0),
      competitionComplete: complete,
      champion: null,
      promoted: directPromoted,
      directPromoted,
      promotionPlayoffQualifiers: playoffCandidates,
      relegated: null,
      groupProgress: perGroup,
      finalRanking: complete ? getGroups().flatMap(group => groupEngines.find(item => item.groupId === group.id).league.getStandings().map(row => row.clubId)) : null,
      promotionRules: rules.promotion,
      relegationRules: rules.relegation,
      note: "Os três campeões de grupo sobem diretamente. A quarta vaga depende do playoff nacional; equipes Sub-23 não podem ser promovidas. O regulamento específico de rebaixamento 2026/27 não foi publicado no catálogo consultado e não é simulado."
    };
  };
  return Object.freeze({
    getFixtures, getAvailableMatches: getFixtures, recordMatchResult, getResults, getProgress,
    getGroups, getStandings,
    getTopScorers: () => groupEngines.flatMap(group => group.league.getTopScorers()).sort((a, b) => b.goals - a.goals),
    getStatistics: () => groupEngines.reduce((sum, group) => {
      const stats = group.league.getStatistics();
      for (const [key, value] of Object.entries(stats)) sum[key] = (sum[key] ?? 0) + value;
      return sum;
    }, {}),
    getRules: () => rules,
    getCoverage: () => "60 clubes em três grupos regionais; 38 rodadas por grupo, 1.140 partidas geradas pelo Manager2027. Datas não substituem a tabela oficial da Lega Pro."
  });
}
