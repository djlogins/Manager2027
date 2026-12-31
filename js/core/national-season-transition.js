// Monta os participantes das divisões nacionais a partir dos resultados da temporada anterior.
// O regulamento cadastrado é aplicado localmente; nenhuma atualização externa é buscada.
import { competitions as competitionCatalog } from "../data/competitions.js";
import { clubs as clubCatalog } from "../data/clubs.js";
import { getCompetitionRules } from "../data/competition-rules.js";
import {
  brasileiraoSerieA2027Clubs,
  brasileiraoSerieB2027Clubs,
  brasileiraoSerieC2027Clubs,
  brasileiraoSerieD2027Clubs
} from "../data/brazilian-national-competitions.js";

const ids = {
  serieA: "brasileirao-serie-a-2027",
  serieB: "brasileirao-serie-b-2027",
  serieC: "brasileirao-serie-c-2027",
  serieD: "brasileirao-serie-d-2027"
};
const clone = value => JSON.parse(JSON.stringify(value));
const unique = values => [...new Set(values.filter(Boolean))];
function progressFor(state, year, competitionId) {
  return state?.seasons?.[String(year)]?.competitions?.[competitionId] ?? null;
}
function completedProgress(value) {
  return value?.competitionComplete === true && Array.isArray(value.finalRanking);
}
function asTeams(clubIds, clubsById) {
  return clubIds.map(id => clubsById.get(id)).filter(Boolean).map(club => ({ ...club }));
}
function stateCompetition(item) {
  const tier = String(item?.tier ?? "").toLowerCase();
  return Boolean(item?.country !== "Bolivia" && item?.federation && item.federation !== "CBF" && item.federation !== "CONMEBOL" &&
    String(item.id ?? "").endsWith("-2027") &&
    !/copa|taça|regional|seletivo/.test(tier + " " + String(item.name ?? "")));
}
function stateQualificationSpec(competitionId, rulesProvider) {
  const rules = rulesProvider(competitionId) ?? {};
  return rules.nationalQualification?.serieD ?? rules.nationalPlaces?.serieD ?? null;
}
function requestedPlaces(spec) {
  if (Number.isInteger(spec?.places) && spec.places > 0) return spec.places;
  if (spec?.championAndRunnerUp || spec?.championRunnerUp) return 2;
  if (spec?.championRunnerUpAndThird) return 3;
  if (Array.isArray(spec?.ranking) && spec.ranking.length) return spec.ranking.length;
  return 2;
}
function isExcludedBySeries(clubId, spec, membership, previousYear) {
  const rawExcluded = Array.isArray(spec?.excludeNationalSeries)
    ? spec.excludeNationalSeries : ["A", "B", "C", "D"];
  const excluded = rawExcluded.map(item => String(item).toUpperCase().replace(/[^ABCD]/g, "")).filter(Boolean);
  const series = membership.get(clubId) ?? new Set();
  if (Number(spec?.excludeSeason) === previousYear) return Boolean(series.size);
  if (["A", "B", "C"].some(item => series.has(item))) return true;
  return excluded.some(item => series.has(item));
}
function getMembership(participants) {
  const membership = new Map();
  for (const [series, teams] of Object.entries(participants)) {
    for (const team of teams ?? []) {
      const id = typeof team === "string" ? team : team?.id;
      if (!id) continue;
      const set = membership.get(id) ?? new Set();
      set.add(series.replace("serie", "").toUpperCase());
      membership.set(id, set);
    }
  }
  return membership;
}
function collectStateQualifiers({
  previousState, previousYear, previousParticipants, catalog, clubsById, rulesProvider
}) {
  const membership = getMembership(previousParticipants);
  const stateRows = [];
  for (const competition of catalog.filter(stateCompetition)) {
    const progress = progressFor(previousState, previousYear, competition.id);
    if (!Array.isArray(progress?.finalRanking)) continue;
    const spec = stateQualificationSpec(competition.id, rulesProvider) ?? {};
    const places = requestedPlaces(spec);
    const eligible = progress.finalRanking.filter(clubId =>
      clubsById.has(clubId) && !isExcludedBySeries(clubId, spec, membership, previousYear)
    );
    stateRows.push({
      competitionId: competition.id,
      spec,
      eligible,
      selected: eligible.slice(0, places)
    });
  }

  const selected = [];
  const selectedSet = new Set();
  for (const row of stateRows) {
    for (const clubId of row.selected) {
      if (selectedSet.has(clubId) || selected.length >= 64) continue;
      selectedSet.add(clubId);
      selected.push(clubId);
    }
  }

  // Quando os regulamentos cadastrados não completam as 64 vagas estaduais,
  // o jogo usa os próximos clubes elegíveis nas classificações estaduais já concluídas.
  if (selected.length < 64) {
    const remaining = [];
    for (const row of stateRows) {
      row.eligible.forEach((clubId, index) => {
        if (!selectedSet.has(clubId)) remaining.push({
          clubId, position: index + 1, competitionId: row.competitionId
        });
      });
    }
    remaining.sort((a, b) =>
      a.position - b.position ||
      a.competitionId.localeCompare(b.competitionId) ||
      a.clubId.localeCompare(b.clubId)
    );
    for (const row of remaining) {
      if (selected.length >= 64) break;
      selectedSet.add(row.clubId);
      selected.push(row.clubId);
    }
  }
  return { clubs: selected, stateRows, membership };
}

export function getBrazilianSeasonParticipants(globalFootballState, seasonYear, {
  catalog = competitionCatalog,
  clubs = clubCatalog,
  rulesProvider = getCompetitionRules
} = {}) {
  if (!Number.isInteger(seasonYear) || seasonYear < 2028 || seasonYear > 2100) return null;
  const stored = globalFootballState?.seasonParticipants?.[String(seasonYear)];
  if (stored && ["serieA", "serieB", "serieC", "serieD"].every(key => Array.isArray(stored[key]))) {
    return clone(stored);
  }

  const previousYear = seasonYear - 1;
  const previousState = globalFootballState;
  const prior = previousState?.seasonParticipants?.[String(previousYear)] ?? {
    serieA: brasileiraoSerieA2027Clubs,
    serieB: brasileiraoSerieB2027Clubs,
    serieC: brasileiraoSerieC2027Clubs,
    serieD: brasileiraoSerieD2027Clubs
  };
  const a = progressFor(previousState, previousYear, ids.serieA);
  const b = progressFor(previousState, previousYear, ids.serieB);
  const c = progressFor(previousState, previousYear, ids.serieC);
  const d = progressFor(previousState, previousYear, ids.serieD);
  if (![a, b, c, d].every(completedProgress)) return null;

  const clubsById = new Map(clubs.map(club => [club.id, club]));
  for (const team of [...brasileiraoSerieA2027Clubs, ...brasileiraoSerieB2027Clubs, ...brasileiraoSerieC2027Clubs, ...brasileiraoSerieD2027Clubs]) {
    if (!clubsById.has(team.id)) clubsById.set(team.id, team);
  }

  const aRelegated = unique(a.relegated ?? a.finalRanking.slice(-4));
  const bPromoted = unique(b.promoted ?? b.finalRanking.slice(0, 4));
  const bRelegated = unique(b.relegated ?? b.finalRanking.slice(-4));
  const cPromoted = unique(c.promoted ?? []);
  const cRelegated = unique(c.relegated ?? c.finalRanking.slice(-2));
  const dPromoted = unique(d.promoted ?? []);
  const dQualified = unique(d.qualifiedForNextSeason ?? d.qualifiedFor2028D ?? []);

  if (bPromoted.length !== 4 || aRelegated.length !== 4 ||
      bRelegated.length !== 4 || cPromoted.length !== 4 ||
      cRelegated.length !== (previousYear === 2027 ? 2 : 6) ||
      dPromoted.length !== 6 || dQualified.length !== 32) return null;

  const previousA = prior.serieA.map(team => typeof team === "string" ? team : team.id);
  const previousB = prior.serieB.map(team => typeof team === "string" ? team : team.id);
  const previousC = prior.serieC.map(team => typeof team === "string" ? team : team.id);
  const previousD = prior.serieD.map(team => typeof team === "string" ? team : team.id);

  const serieAIds = unique([...previousA.filter(id => !aRelegated.includes(id)), ...bPromoted]);
  const serieBIds = unique([
    ...previousB.filter(id => !bPromoted.includes(id) && !bRelegated.includes(id)),
    ...aRelegated, ...cPromoted
  ]);
  const serieCIds = unique([
    ...previousC.filter(id => !cPromoted.includes(id) && !cRelegated.includes(id)),
    ...bRelegated, ...dPromoted
  ]);
  if (serieAIds.length !== 20 || serieBIds.length !== 20 || serieCIds.length !== 28) return null;

  const returningD = dQualified.filter(id => !dPromoted.includes(id));
  const stateAllocation = collectStateQualifiers({
    previousState, previousYear, previousParticipants: prior, catalog, clubsById, rulesProvider
  });
  const relegatedToD = cRelegated;
  if (stateAllocation.clubs.length !== 64) return null;
  const stateAndReturningCount = unique([...returningD, ...relegatedToD, ...stateAllocation.clubs]).length;
  const serieDIds = unique([...returningD, ...relegatedToD, ...stateAllocation.clubs]);
  const rankingFill = d.finalRanking.filter(id => !serieDIds.includes(id) && !dPromoted.includes(id));
  for (const clubId of rankingFill) {
    if (serieDIds.length >= 96) break;
    serieDIds.push(clubId);
  }
  if (serieDIds.length < 96) {
    const fallback = [...clubsById.values()]
      .filter(club => !serieDIds.includes(club.id) &&
        !serieAIds.includes(club.id) && !serieBIds.includes(club.id) && !serieCIds.includes(club.id))
      .sort((x, y) => String(x.name).localeCompare(String(y.name), "pt-BR"));
    for (const club of fallback) {
      if (serieDIds.length >= 96) break;
      serieDIds.push(club.id);
    }
  }
  if (serieDIds.length !== 96) return null;

  const result = {
    seasonYear,
    serieA: asTeams(serieAIds, clubsById),
    serieB: asTeams(serieBIds, clubsById),
    serieC: asTeams(serieCIds, clubsById),
    serieD: asTeams(serieDIds, clubsById),
    transition: {
      fromSeason: previousYear,
      serieARelegated: aRelegated,
      serieBPromoted: bPromoted,
      serieBRelegated: bRelegated,
      serieCPromoted: cPromoted,
      serieCRelegated: cRelegated,
      serieDPromoted: dPromoted,
      serieDReturning: returningD,
      stateQualified: stateAllocation.clubs,
      statePlaces: stateAllocation.clubs.length,
      rankingPlaces: Math.max(0, 96 - stateAndReturningCount)
    }
  };
  if ([result.serieA.length, result.serieB.length, result.serieC.length, result.serieD.length].join(",") !== "20,20,28,96") return null;
  return result;
}
