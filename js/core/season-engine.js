import { getClubsForCompetition } from "../data/clubs.js";
import { fixtures2027 } from "../data/fixtures-2027.js";

function emptyRow(club) {
  return { clubId: club.id, clubName: club.name, played: 0, wins: 0, draws: 0, losses: 0, goalsFor: 0, goalsAgainst: 0, goalDifference: 0, points: 0 };
}

export function createSeasonEngine(competitionId, savedResults = []) {
  const clubs = getClubsForCompetition(competitionId);
  const fixtures = (fixtures2027[competitionId] ?? []).map(match => ({ ...match }));
  const resultById = new Map(savedResults.map(result => [result.matchId, result]));

  function standings(clubIds = clubs.map(club => club.id)) {
    const allowed = new Set(clubIds);
    const rows = new Map(clubs.filter(club => allowed.has(club.id)).map(club => [club.id, emptyRow(club)]));
    for (const match of fixtures) {
      const result = resultById.get(match.id);
      if (!result || !Number.isInteger(result.homeGoals) || !Number.isInteger(result.awayGoals)) continue;
      const home = rows.get(match.home);
      const away = rows.get(match.away);
      if (!home || !away) continue;
      home.played++; away.played++;
      home.goalsFor += result.homeGoals; home.goalsAgainst += result.awayGoals;
      away.goalsFor += result.awayGoals; away.goalsAgainst += result.homeGoals;
      if (result.homeGoals > result.awayGoals) { home.wins++; home.points += 3; away.losses++; }
      else if (result.homeGoals < result.awayGoals) { away.wins++; away.points += 3; home.losses++; }
      else { home.draws++; away.draws++; home.points++; away.points++; }
    }
    return [...rows.values()].map(row => ({ ...row, goalDifference: row.goalsFor - row.goalsAgainst }))
      .sort((a,b) => b.points-a.points || b.wins-a.wins || b.goalDifference-a.goalDifference || b.goalsFor-a.goalsFor || a.clubName.localeCompare(b.clubName, "pt-BR"));
  }

  function getFixtures() {
    return fixtures.map(match => ({ ...match, ...(resultById.has(match.id) ? { ...resultById.get(match.id), status: "played" } : {}) }));
  }

  function getGroups() {
    if (competitionId !== "carioca-2027") return [{ id: "geral", name: "Classificação geral", clubIds: clubs.map(club => club.id) }];
    return [
      { id: "A", name: "Grupo A", clubIds: ["flamengo","vasco","bangu","sampaio-correa-rj","volta-redonda","nova-iguacu"] },
      { id: "B", name: "Grupo B", clubIds: ["fluminense","botafogo-rj","madureira","portuguesa-rj","boavista","americano"] }
    ];
  }

  return Object.freeze({
    getFixtures,
    getGroups,
    getStandings: groupId => {
      const group = getGroups().find(item => item.id === groupId);
      return standings(group?.clubIds);
    },
    getCoverage: () => competitionId === "carioca-2027"
      ? "A tabela oficial completa ainda será conferida. Por enquanto, somente a rodada de abertura está cadastrada."
      : "Primeira fase: 8 rodadas oficiais cadastradas. O mata-mata será gerado conforme a classificação."
  });
}
