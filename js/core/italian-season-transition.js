import { clubs as clubCatalog, getClubsForCompetition } from "../data/clubs.js";

const IDS = Object.freeze({serieA:"italy-serie-a-2026-27",serieB:"italy-serie-b-2026-27",serieC:"italy-serie-c-2026-27"});
const unique = values => [...new Set((values ?? []).filter(Boolean))];
const idsOf = teams => (teams ?? []).map(team => typeof team === "string" ? team : team?.id).filter(Boolean);
function savedProgress(state, year, id) {
  const value=state?.seasons?.[String(year)]?.competitions?.[id];
  return value?.progressSnapshot ?? value ?? null;
}
function teamObjects(ids, catalog) {
  const byId=new Map(catalog.map(club=>[club.id,club]));
  return ids.map(id=>byId.get(id)).filter(Boolean).map(club=>({...club}));
}

/** Calcula a transição italiana A/B/C sem dependência de Serie D. */
export function getItalianSeasonParticipants(globalFootballState, seasonYear, { clubs } = {}) {
  if(!Number.isInteger(seasonYear)||seasonYear<2028||seasonYear>2100) return null;
  const previousYear=seasonYear-1, catalog=Array.isArray(clubs)?clubs:clubCatalog;
  const prior=globalFootballState?.seasonParticipants?.[String(previousYear)] ?? {
    italySerieA:getClubsForCompetition(IDS.serieA),italySerieB:getClubsForCompetition(IDS.serieB),italySerieC:getClubsForCompetition(IDS.serieC)
  };
  const serieA=savedProgress(globalFootballState,previousYear,IDS.serieA);
  const serieB=savedProgress(globalFootballState,previousYear,IDS.serieB);
  const serieC=savedProgress(globalFootballState,previousYear,IDS.serieC);
  if(!serieA?.competitionComplete||!serieB?.competitionComplete||!serieC?.competitionComplete) return null;
  const aRelegated=unique(serieA.relegated), bPromoted=unique(serieB.promoted), bRelegated=unique(serieB.relegated), cPromoted=unique(serieC.promoted);
  const aIds=idsOf(prior.italySerieA ?? getClubsForCompetition(IDS.serieA));
  const bIds=idsOf(prior.italySerieB ?? getClubsForCompetition(IDS.serieB));
  const cIds=idsOf(prior.italySerieC ?? getClubsForCompetition(IDS.serieC));
  if(aRelegated.length!==3||bPromoted.length!==3||bRelegated.length!==4||cPromoted.length!==4||(serieC.relegated??[]).length!==0) return null;
  const nextBIds=unique([...bIds.filter(id=>!bPromoted.includes(id)&&!bRelegated.includes(id)),...aRelegated,...cPromoted]);
  const nextCIds=unique([...cIds.filter(id=>!cPromoted.includes(id)),...bRelegated]);
  const lookup=catalog.length?catalog:[...getClubsForCompetition(IDS.serieA),...getClubsForCompetition(IDS.serieB),...getClubsForCompetition(IDS.serieC)];
  const serieBTeams=teamObjects(nextBIds,lookup), serieCTeams=teamObjects(nextCIds,lookup);
  if(serieBTeams.length!==20||serieCTeams.length!==60) return null;
  return {seasonYear,status:"complete",serieB:serieBTeams,serieC:serieCTeams,transition:{fromSeason:previousYear,serieARelegated:aRelegated,serieBPromoted:bPromoted,serieBRelegated:bRelegated,serieCPromoted:cPromoted,serieCRelegated:[]}};
}


/** Define os participantes da Supercoppa seguinte a partir dos campeões da carreira. */
export function getItalianSupercoppaParticipants(globalFootballState, seasonYear, { clubs } = {}) {
  if (!Number.isInteger(seasonYear) || seasonYear < 2028 || seasonYear > 2100) return null;
  const previousYear = seasonYear - 1;
  const serieA = savedProgress(globalFootballState, previousYear, IDS.serieA);
  const coppa = savedProgress(globalFootballState, previousYear, "italy-coppa-italia-2026-27");
  if (serieA?.competitionComplete !== true || coppa?.competitionComplete !== true ||
      typeof serieA.champion !== "string" || typeof coppa.champion !== "string") return null;
  const ids = unique([serieA.champion, coppa.champion === serieA.champion ? coppa.runnerUp : coppa.champion]);
  if (ids.length !== 2) return null;
  const catalog = Array.isArray(clubs) ? clubs : clubCatalog;
  const teams = teamObjects(ids, catalog);
  return teams.length === 2 ? teams : null;
}
