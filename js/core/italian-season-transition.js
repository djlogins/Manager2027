import { clubs as clubCatalog, getClubsForCompetition } from "../data/clubs.js";

const IDS = Object.freeze({
  serieA:"italy-serie-a-2026-27",
  serieB:"italy-serie-b-2026-27",
  serieC:"italy-serie-c-2026-27"
});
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

/**
 * Produces the Italian B/C transition only from completed official-format seasons.
 * Serie C needs nine promoted clubs from Serie D to replace its nine relegated clubs.
 * Since Serie D is outside this stage, its roster is an explicit required input.
 */
export function getItalianSeasonParticipants(globalFootballState, seasonYear, {
  clubs,
  serieDPromoted = []
} = {}) {
  if(!Number.isInteger(seasonYear)||seasonYear<2028||seasonYear>2100) return null;
  const previousYear=seasonYear-1;
  const catalog=Array.isArray(clubs)?clubs:clubCatalog;
  const prior=globalFootballState?.seasonParticipants?.[String(previousYear)] ?? {
    italySerieA:getClubsForCompetition(IDS.serieA),
    italySerieB:getClubsForCompetition(IDS.serieB),
    italySerieC:getClubsForCompetition(IDS.serieC)
  };
  const serieA=savedProgress(globalFootballState,previousYear,IDS.serieA);
  const serieB=savedProgress(globalFootballState,previousYear,IDS.serieB);
  const serieC=savedProgress(globalFootballState,previousYear,IDS.serieC);
  if(!serieA?.competitionComplete||!serieB?.competitionComplete||!serieC?.competitionComplete) return null;
  const aRelegated=unique(serieA.relegated);
  const bPromoted=unique(serieB.promoted);
  const bRelegated=unique(serieB.relegated);
  const cPromoted=unique(serieC.promoted);
  const cRelegated=unique(serieC.relegated);
  const aIds=idsOf(prior.italySerieA ?? getClubsForCompetition(IDS.serieA));
  const bIds=idsOf(prior.italySerieB ?? getClubsForCompetition(IDS.serieB));
  const cIds=idsOf(prior.italySerieC ?? getClubsForCompetition(IDS.serieC));
  if(aRelegated.length!==3||bPromoted.length!==3||bRelegated.length!==4||cPromoted.length!==4||cRelegated.length!==9) return null;
  const nextBIds=unique([
    ...bIds.filter(id=>!bPromoted.includes(id)&&!bRelegated.includes(id)),
    ...aRelegated,...cPromoted
  ]);
  if(nextBIds.length!==20) return null;
  const dPromoted=unique(serieDPromoted);
  const nextCIds=unique([
    ...cIds.filter(id=>!cPromoted.includes(id)&&!cRelegated.includes(id)),
    ...bRelegated,...dPromoted
  ]);
  const clubsForLookup=catalog.length?catalog:[
    ...getClubsForCompetition(IDS.serieA),...getClubsForCompetition(IDS.serieB),...getClubsForCompetition(IDS.serieC)
  ];
  const serieBTeams=teamObjects(nextBIds,clubsForLookup);
  const serieCTeams=teamObjects(nextCIds,clubsForLookup);
  if(serieBTeams.length!==20) return null;
  return {
    seasonYear,
    status:serieCTeams.length===60?"complete":"awaiting-serie-d",
    serieB:serieBTeams,
    ...(serieCTeams.length===60?{serieC:serieCTeams}:{}),
    missingSerieDPlaces:Math.max(0,9-dPromoted.length),
    transition:{
      fromSeason:previousYear,
      serieARelegated:aRelegated,
      serieBPromoted:bPromoted,
      serieBRelegated:bRelegated,
      serieCPromoted:cPromoted,
      serieCRelegated:cRelegated,
      serieDPromoted:dPromoted
    }
  };
}
