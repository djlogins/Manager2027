import { getClubsForCompetition } from "../data/clubs.js";
import { europeanLeagues2026_27, uefaAccessList2027_28 } from "../data/european-leagues-2026-27.js";
import { createItalianSerieBSeasonEngine, createItalianSerieCSeasonEngine } from "./italian-leagues-engine.js";
import { createItalianSupercoppaSeasonEngine } from "./italian-supercoppa-engine.js";
import { createItalianCoppaItaliaSeasonEngine } from "./italian-coppa-italia-engine.js";
import { createSpanishSegundaSeasonEngine, createSpanishPrimeraFederacionSeasonEngine } from "./spanish-leagues-engine.js";
import { createSpanishSupercopaSeasonEngine } from "./spanish-supercopa-engine.js";
import { createSpanishCopaDelReySeasonEngine } from "./spanish-copa-del-rey-engine.js";
import { createGermanPromotionPlayoffEngine } from "./german-promotion-playoff-engine.js";
import { createGermanDfbPokalSeasonEngine } from "./german-dfb-pokal-engine.js";
import { createFrenchCoupeDeFranceSeasonEngine } from "./french-coupe-de-france-engine.js";
import { createFrenchLeagueSeasonEngine } from "./french-leagues-engine.js";
import { createFrenchPromotionPlayoffEngine } from "./french-promotion-playoff-engine.js";
import { createPortugalLeagueSeasonEngine } from "./portugal-leagues-engine.js";
import { createAlbaniaLeagueSeasonEngine } from "./albania-engine.js";
import { createAlbaniaCupSeasonEngine } from "./albania-cup-engine.js";
import { createGreeceLeagueSeasonEngine, createGreeceCupSeasonEngine } from "./greece-engine.js";
import { createTurkeyCupSeasonEngine } from "./turkey-cup-engine.js";
import { createAndorraLeagueSeasonEngine, createAndorraCupSeasonEngine } from "./andorra-engine.js";
import { createArmeniaLeagueSeasonEngine, createArmeniaCupSeasonEngine } from "./armenia-engine.js";
import { createAustriaLeagueSeasonEngine, createAustriaCupSeasonEngine } from "./austria-engine.js";
import { createAzerbaijanLeagueSeasonEngine, createAzerbaijanCupSeasonEngine } from "./azerbaijan-engine.js";
import { createBelarusLeagueSeasonEngine, createBelarusCupSeasonEngine } from "./belarus-engine.js";
import { createBosniaLeagueSeasonEngine, createBosniaCupSeasonEngine } from "./bosnia-engine.js";
import { createBulgariaLeagueSeasonEngine, createBulgariaCupSeasonEngine } from "./bulgaria-engine.js";
import { createKazakhstanLeagueSeasonEngine, createKazakhstanCupSeasonEngine } from "./kazakhstan-engine.js";

import { createBelgiumCupSeasonEngine } from "./belgium-croky-cup-engine.js";
import { createPortugalPromotionPlayoffEngine } from "./portugal-promotion-playoff-engine.js";
import { createPortugalTacaDePortugalSeasonEngine } from "./portugal-taca-de-portugal-engine.js";
import { createNetherlandsLeagueSeasonEngine } from "./netherlands-leagues-engine.js";
import { createNetherlandsCupSeasonEngine } from "./netherlands-knvb-beker-engine.js";
import { createNetherlandsPromotionPlayoffEngine } from "./netherlands-promotion-playoff-engine.js";
import { fixtures2027, fixtureCoverage } from "../data/fixtures-2027.js";
import { getCompetitionRules } from "../data/competition-rules.js";
import { getCompetitionById } from "../data/competitions.js";
import { scheduleFixtures } from "./calendar-engine.js";
import { buildCompetitionProgress } from "./competition-progress.js";
import { allocateNationalPlaces } from "./national-qualification.js";
import { createMatchEngine } from "./match-engine.js";
import { createArgentineSeasonEngine } from "./argentina-engine.js";
import { createPeruLeagueEngine } from "./peru-engine.js";
import { createUruguayLeagueEngine, createUruguayCupEngine } from "./uruguay-engine.js";
import { createVenezuelaLeagueEngine } from "./venezuela-engine.js";
import { createColombiaLeagueEngine, createCopaBetPlayEngine } from "./colombia-engine.js";
import { createNationalLeagueEngine } from "./national-league-engine.js";
import { createEnglishFACupSeasonEngine, createEnglishEFLcupSeasonEngine } from "./english-cups-engine.js";
import { createBoliviaCupEngine } from "./bolivia-cup-engine.js";
import { createParaguayLeagueEngine, createParaguayCupEngine } from "./paraguay-engine.js";
import { createCopaChileEngine, createCopaDeLaLigaChileEngine } from "./chile-cup-engine.js";
import { createEcuadorCopaDeLaLigaEngine } from "./ecuador-cup-engine.js";
import { createChile4PlayoffEngine } from "./chile-qualification.js";
import { createSerieBSeasonEngine } from "./serie-b-engine.js";
import { createSerieCSeasonEngine } from "./serie-c-engine.js";
import { createSerieCSeasonEngine2028 } from "./serie-c-engine-2028.js";
import { createSerieDSeasonEngine } from "./serie-d-engine.js";
import { createBaianoSeasonEngine } from "./baiano-engine.js";
import { createAmazonenseSeasonEngine } from "./amazonense-engine.js";
import { createAcreanoSeasonEngine } from "./acreano-engine.js";
import { createAlagoanoSeasonEngine } from "./alagoano-engine.js";
import { createBrasilienseSeasonEngine } from "./brasiliense-engine.js";
import { createCapixabaSeasonEngine } from "./capixaba-engine.js";
import { createCatarinenseSeasonEngine } from "./catarinense-engine.js";
import { createCearenseSeasonEngine } from "./cearense-engine.js";
import { createGauchoSeasonEngine } from "./gaucho-engine.js";
import { createGoianoSeasonEngine } from "./goiano-engine.js";
import { createMaranhenseSeasonEngine } from "./maranhense-engine.js";
import { createMatoGrossenseSeasonEngine } from "./mato-grossense-engine.js";
import { createMineiroSeasonEngine } from "./mineiro-engine.js";
import { createParaibanoSeasonEngine } from "./paraibano-engine.js";
import { createParanaenseSeasonEngine } from "./paranaense-engine.js";
import { createParaenseSeasonEngine } from "./paraense-engine.js";
import { createPernambucanoSeasonEngine } from "./pernambucano-engine.js";
import { createPiauienseSeasonEngine } from "./piauiense-engine.js";
import { createPotiguarSeasonEngine } from "./potiguar-engine.js";
import { createRondonienseSeasonEngine } from "./rondoniense-engine.js";
import { createRoraimenseSeasonEngine } from "./roraimense-engine.js";
import { createSergipanoSeasonEngine } from "./sergipano-engine.js";
import { createSulMatoGrossenseSeasonEngine } from "./sul-mato-grossense-engine.js";
import { createTocantinenseSeasonEngine } from "./tocantinense-engine.js";
import { createCopaCentroOesteSeasonEngine } from "./copa-centro-oeste-engine.js";
import { createCopaDoNordesteSeasonEngine } from "./copa-do-nordeste-engine.js";
import { createCopaNorteSeasonEngine } from "./copa-norte-engine.js";
import { createCopaVerdeSeasonEngine } from "./copa-verde-engine.js";
import { createCopaDoBrasilSeasonEngine } from "./copa-do-brasil-engine.js";
import { createSupercopaSeasonEngine } from "./supercopa-do-brasil-engine.js";
import { createRecopaSeasonEngine } from "./recopa-sul-americana-engine.js";
import { createConmebolSeasonEngine } from "./conmebol-engine.js";
import { createCopaArgentinaSeasonEngine } from "./copa-argentina-engine.js";
import { getBrazilianNationalCompetition, brasileiraoSerieA2027Clubs, brasileiraoSerieB2027Clubs, brasileiraoSerieC2027Clubs, brasileiraoSerieD2027Clubs } from "../data/brazilian-national-competitions.js";

function emptyRow(club) {
  return { clubId: club.id, clubName: club.name, played: 0, wins: 0, draws: 0, losses: 0, goalsFor: 0, goalsAgainst: 0, goalDifference: 0, points: 0, yellowCards: 0, redCards: 0 };
}

function compareByCriteria(a, b, criteria, competitionId, includeName = true) {
  for (const criterion of criteria) {
    let difference = 0;
    if (criterion === "wins") difference = b.wins - a.wins;
    if (criterion === "goalDifference") difference = b.goalDifference - a.goalDifference;
    if (criterion === "goalsFor") difference = b.goalsFor - a.goalsFor;
    if (criterion === "redCards") difference = a.redCards - b.redCards;
    if (criterion === "yellowCards") difference = a.yellowCards - b.yellowCards;
    if (criterion === "fairPlayYellowPoints") {
      const redValue = getCompetitionRules(competitionId)?.discipline?.redCardYellowEquivalent ?? 0;
      difference = (a.yellowCards + a.redCards * redValue) - (b.yellowCards + b.redCards * redValue);
    }
    if (difference) return difference;
  }
  return includeName ? a.clubName.localeCompare(b.clubName, "pt-BR") : 0;
}

function shiftDateYear(value, seasonYear) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const date = new Date(value + "T12:00:00Z");
  date.setUTCFullYear(seasonYear);
  return date.toISOString().slice(0, 10);
}
export function createSeasonEngine(competitionId, savedResults = [], { seasonYear = 2027, participants = null } = {}) {
  if (competitionId === "chile4-playoff-2027") {
    const playoff = createChile4PlayoffEngine({
      seasonYear,
      participants: participants?.chile4Playoff ?? [],
      savedResults
    });
    return Object.freeze({
      getFixtures: playoff.getFixtures, getAvailableMatches: playoff.getAvailableMatches,
      recordMatchResult: playoff.recordMatchResult, getResults: playoff.getResults,
      getProgress: playoff.getProgress, getGroups: playoff.getGroups,
      getStandings: playoff.getStandings, getTopScorers: playoff.getTopScorers,
      getStatistics: playoff.getStatistics, getRules: playoff.getRules,
      getNationalPlaces: playoff.getNationalPlaces, getCoverage: playoff.getCoverage
    });
  }
  if (!Number.isInteger(seasonYear) || seasonYear < 2027 || seasonYear > 2100) throw new RangeError("Temporada inválida.");
  if (competitionId === "belarus-premier-league-2027") return createBelarusLeagueSeasonEngine({seasonYear,teams:getClubsForCompetition(competitionId),savedResults});
  if (competitionId === "belarus-cup-2027-28") return createBelarusCupSeasonEngine({seasonYear,teams:getClubsForCompetition(competitionId),savedResults});
  if (competitionId === "bosnia-premier-league-2026-27") return createBosniaLeagueSeasonEngine({seasonYear,teams:getClubsForCompetition(competitionId),savedResults});
  if (competitionId === "bosnia-cup-2026-27") return createBosniaCupSeasonEngine({seasonYear,teams:getClubsForCompetition(competitionId),savedResults});
  if (competitionId === "bulgaria-first-league-2026-27") return createBulgariaLeagueSeasonEngine({seasonYear,teams:getClubsForCompetition(competitionId),savedResults});
  if (competitionId === "bulgaria-cup-2026-27") return createBulgariaCupSeasonEngine({seasonYear,teams:getClubsForCompetition(competitionId),savedResults});
  if (competitionId === "kazakhstan-premier-league-2027") return createKazakhstanLeagueSeasonEngine({seasonYear,teams:getClubsForCompetition(competitionId),savedResults});
  if (competitionId === "kazakhstan-cup-2027") return createKazakhstanCupSeasonEngine({seasonYear,teams:getClubsForCompetition(competitionId),savedResults});
  if (competitionId === "austria-bundesliga-2026-27") return createAustriaLeagueSeasonEngine({seasonYear,teams:getClubsForCompetition(competitionId),savedResults});
  if (competitionId === "austria-oefb-cup-2026-27") return createAustriaCupSeasonEngine({seasonYear,teams:getClubsForCompetition(competitionId),savedResults});
  if (competitionId === "england-fa-cup-2026-27") return createEnglishFACupSeasonEngine({seasonYear,teams:getClubsForCompetition(competitionId),savedResults});
  if (competitionId === "england-efl-cup-2026-27") return createEnglishEFLcupSeasonEngine({seasonYear,teams:getClubsForCompetition(competitionId),savedResults});
  if (competitionId === "belgium-croky-cup-2026-27") return createBelgiumCupSeasonEngine({seasonYear,teams:getClubsForCompetition(competitionId),savedResults});
  if (competitionId === "albania-cup-2026-27") return createAlbaniaCupSeasonEngine({seasonYear,teams:getClubsForCompetition(competitionId),savedResults});
  if (competitionId === "greece-cup-2026-27") return createGreeceCupSeasonEngine({seasonYear,teams:getClubsForCompetition(competitionId),savedResults});
  if (competitionId === "andorra-copa-constitucio-2027") return createAndorraCupSeasonEngine({seasonYear,teams:getClubsForCompetition(competitionId),savedResults});
  if (competitionId === "andorra-primera-divisio-2026-27") return createAndorraLeagueSeasonEngine({seasonYear,teams:getClubsForCompetition(competitionId),savedResults});
  if (competitionId === "armenia-premier-league-2026-27") return createArmeniaLeagueSeasonEngine({seasonYear,teams:getClubsForCompetition(competitionId),savedResults});
  if (competitionId === "armenia-cup-2026-27") return createArmeniaCupSeasonEngine({seasonYear,teams:getClubsForCompetition(competitionId),savedResults});
  if (competitionId === "turkey-cup-2026-27") return createTurkeyCupSeasonEngine({seasonYear,teams:getClubsForCompetition(competitionId),savedResults});
  if (competitionId === "turkey-super-lig-2026-27") return createNationalLeagueEngine({competitionId,seasonYear,teams:getClubsForCompetition(competitionId),startDate:"2026-08-08",savedResults,relegationPlaces:0,tiebreakers:["headToHeadPoints","headToHeadGoalDifference","goalDifference","goalsFor","wins"]});
  if (competitionId === "greece-super-league-2026-27") {
    const e=createGreeceLeagueSeasonEngine({seasonYear,teams:getClubsForCompetition(competitionId),savedResults});
    return Object.freeze({getFixtures:e.getFixtures,getAvailableMatches:e.getAvailableMatches,recordMatchResult:e.recordMatchResult,getResults:e.getResults,getProgress:e.getProgress,getGroups:e.getGroups,getStandings:e.getStandings,getTopScorers:e.getTopScorers,getStatistics:e.getStatistics,getRules:e.getRules,getNationalPlaces:e.getNationalPlaces,getCoverage:e.getCoverage});
  }
  if (competitionId === "albania-superiore-2026-27") { const e=createAlbaniaLeagueSeasonEngine({seasonYear,teams:getClubsForCompetition(competitionId),savedResults}); return Object.freeze({getFixtures:e.getFixtures,getAvailableMatches:e.getAvailableMatches,recordMatchResult:e.recordMatchResult,getResults:e.getResults,getProgress:e.getProgress,getGroups:e.getGroups,getStandings:e.getStandings,getTopScorers:e.getTopScorers,getStatistics:e.getStatistics,getRules:e.getRules,getNationalPlaces:e.getNationalPlaces,getCoverage:e.getCoverage}); }
  if (competitionId === "libertadores-2027" || competitionId === "sul-americana-2027") {
    const conmebol = createConmebolSeasonEngine({
      competitionId, seasonYear, teams: competitionId === "sul-americana-2027"
        ? [...getClubsForCompetition(competitionId), ...getClubsForCompetition("libertadores-2027")]
        : getClubsForCompetition(competitionId),
      savedResults, participants
    });
    return Object.freeze({
      getFixtures: conmebol.getFixtures, getAvailableMatches: conmebol.getAvailableMatches,
      recordMatchResult: conmebol.recordMatchResult, getResults: conmebol.getResults,
      getProgress: conmebol.getProgress, getGroups: conmebol.getGroups,
      getStandings: conmebol.getStandings, getTopScorers: conmebol.getTopScorers,
      getStatistics: conmebol.getStatistics, getRules: conmebol.getRules,
      getNationalPlaces: conmebol.getNationalPlaces, getCoverage: conmebol.getCoverage
    });
  }
  if (competitionId === "venezuela-liga-futve-2027") { const e=createVenezuelaLeagueEngine({seasonYear,teams:getClubsForCompetition(competitionId),savedResults}); return Object.freeze({getFixtures:e.getFixtures,getAvailableMatches:e.getAvailableMatches,recordMatchResult:e.recordMatchResult,getResults:e.getResults,getProgress:e.getProgress,getGroups:e.getGroups,getStandings:e.getStandings,getTopScorers:e.getTopScorers,getStatistics:e.getStatistics,getRules:e.getRules,getNationalPlaces:e.getNationalPlaces,getCoverage:e.getCoverage}); }
  if (competitionId === "uruguay-primera-2027") { const e=createUruguayLeagueEngine({seasonYear,teams:getClubsForCompetition(competitionId),savedResults}); return Object.freeze({getFixtures:e.getFixtures,getAvailableMatches:e.getAvailableMatches,recordMatchResult:e.recordMatchResult,getResults:e.getResults,getProgress:e.getProgress,getGroups:e.getGroups,getStandings:e.getStandings,getTopScorers:e.getTopScorers,getStatistics:e.getStatistics,getRules:e.getRules,getNationalPlaces:e.getNationalPlaces,getCoverage:e.getCoverage}); }
  if (competitionId === "copa-auf-uruguay-2027") { const e=createUruguayCupEngine({seasonYear,teams:getClubsForCompetition(competitionId),savedResults}); return Object.freeze({getFixtures:e.getFixtures,getAvailableMatches:e.getAvailableMatches,recordMatchResult:e.recordMatchResult,getResults:e.getResults,getProgress:e.getProgress,getGroups:e.getGroups,getStandings:e.getStandings,getTopScorers:e.getTopScorers,getStatistics:e.getStatistics,getRules:e.getRules,getNationalPlaces:e.getNationalPlaces,getCoverage:e.getCoverage}); }
  if (competitionId === "peru-liga-1-2027") {
    const league = createPeruLeagueEngine({ seasonYear, teams: getClubsForCompetition(competitionId), savedResults });
    return Object.freeze({ getFixtures: league.getFixtures, getAvailableMatches: league.getAvailableMatches, recordMatchResult: league.recordMatchResult, getResults: league.getResults, getProgress: league.getProgress, getGroups: league.getGroups, getStandings: league.getStandings, getTopScorers: league.getTopScorers, getStatistics: league.getStatistics, getRules: league.getRules, getNationalPlaces: league.getNationalPlaces, getCoverage: league.getCoverage });
  }
  if (competitionId === "paraguay-primera-2027") { const e=createParaguayLeagueEngine({seasonYear,teams:getClubsForCompetition(competitionId),savedResults}); return Object.freeze({getFixtures:e.getFixtures,getAvailableMatches:e.getAvailableMatches,recordMatchResult:e.recordMatchResult,getResults:e.getResults,getProgress:e.getProgress,getGroups:e.getGroups,getStandings:e.getStandings,getTopScorers:e.getTopScorers,getStatistics:e.getStatistics,getRules:e.getRules,getNationalPlaces:e.getNationalPlaces,getCoverage:e.getCoverage}); }
  if (competitionId === "copa-paraguay-2027") { const e=createParaguayCupEngine({seasonYear,teams:getClubsForCompetition(competitionId),savedResults}); return Object.freeze({getFixtures:e.getFixtures,getAvailableMatches:e.getAvailableMatches,recordMatchResult:e.recordMatchResult,getResults:e.getResults,getProgress:e.getProgress,getGroups:e.getGroups,getStandings:e.getStandings,getTopScorers:e.getTopScorers,getStatistics:e.getStatistics,getRules:e.getRules,getNationalPlaces:e.getNationalPlaces,getCoverage:e.getCoverage}); }
  if (competitionId === "copa-argentina-2027") {
    const teams = getClubsForCompetition(competitionId);
    const cup = createCopaArgentinaSeasonEngine({ seasonYear, teams, savedResults });
    return Object.freeze({
      getFixtures: cup.getFixtures, getAvailableMatches: cup.getAvailableMatches,
      recordMatchResult: cup.recordMatchResult, getResults: cup.getResults,
      getProgress: cup.getProgress, getGroups: cup.getGroups,
      getStandings: cup.getStandings, getTopScorers: cup.getTopScorers,
      getStatistics: cup.getStatistics, getRules: cup.getRules,
      getNationalPlaces: cup.getNationalPlaces, getCoverage: cup.getCoverage
    });
  }
  if (competitionId === "copa-division-profesional-bolivia-2027") {
    const cup = createBoliviaCupEngine({ seasonYear, teams: getClubsForCompetition(competitionId), savedResults });
    return Object.freeze({
      getFixtures: cup.getFixtures, getAvailableMatches: cup.getAvailableMatches,
      recordMatchResult: cup.recordMatchResult, getResults: cup.getResults,
      getProgress: cup.getProgress, getGroups: cup.getGroups,
      getStandings: cup.getStandings, getTopScorers: cup.getTopScorers,
      getStatistics: cup.getStatistics, getRules: cup.getRules,
      getNationalPlaces: cup.getNationalPlaces, getCoverage: cup.getCoverage
    });
  }
  if (competitionId === "division-profesional-bolivia-2027") {
    const teams = getClubsForCompetition(competitionId);
    const league = createNationalLeagueEngine({
      competitionId, seasonYear, teams,
      startDate: `${seasonYear}-06-12`,
      calendar: { roundIntervals: Array(29).fill(6) },
      savedResults, relegationPlaces: 0
    });
    return Object.freeze({
      getFixtures: league.getFixtures, getAvailableMatches: league.getAvailableMatches,
      recordMatchResult: league.recordMatchResult, getResults: league.getResults,
      getProgress: league.getProgress, getStandings: league.getStandings,
      getTopScorers: league.getTopScorers, getStatistics: league.getStatistics,
      getGroups: () => [{ id: "geral", name: "Classificação geral", clubIds: teams.map(team => team.id) }],
      getRules: () => getCompetitionById(competitionId)?.format ?? {},
      getNationalPlaces: () => {
        const progress = league.getProgress();
        const ranking = progress.finalRanking ?? [];
        return { status: progress.competitionComplete ? "completed" : "awaiting-completion",
          places: {
            copaLibertadores2028: { clubs: progress.competitionComplete ? ranking.slice(0, 2) : [], required: 2, status: progress.competitionComplete ? "qualified" : "pending", source: "1º e 2º colocados da División Profesional 2027." },
            copaSulAmericana2028: { clubs: progress.competitionComplete ? ranking.slice(2, 6) : [], required: 4, status: progress.competitionComplete ? "qualified" : "pending", source: "3º ao 6º colocados da División Profesional 2027." }
          } };
      },
      getCoverage: () => "30 rodadas em turno e returno; datas geradas pelo Manager2027 até a publicação da tabela detalhada da FBF."
    });
  }
  if (competitionId === "chile-primera-2027") {
    const teams = competitionId === "germany-2-bundesliga-2026-27"
      ? participants?.germany2Bundesliga ?? getClubsForCompetition(competitionId)
      : participants?.germany3Liga ?? getClubsForCompetition(competitionId);
    const competition = getCompetitionById(competitionId);
    const roundIntervals = Array.from({ length: 29 }, (_, index) => index < 19 ? 11 : 10);
    const league = createNationalLeagueEngine({
      competitionId, seasonYear, teams,
      startDate: seasonYear + "-01-30",
      calendar: { roundIntervals },
      savedResults, relegationPlaces: 2
    });
    const getFixtures = () => league.getFixtures().map(match => ({
      ...match, competitionId,
      homeName: teams.find(team => team.id === match.home)?.name ?? match.home,
      awayName: teams.find(team => team.id === match.away)?.name ?? match.away
    }));
    const getProgress = () => {
      const progress = league.getProgress();
      return { ...progress, phases: [{ id: "league", name: "Liga de Primera — pontos corridos", state: progress.competitionComplete ? "completed" : progress.matchesPlayed ? "in-progress" : "scheduled", matches: [], champion: progress.champion, note: progress.competitionComplete ? "30 rodadas concluídas; campeão e dois rebaixados definidos." : "16 clubes em turno e returno. Consulte o Calendário para acompanhar as 30 rodadas." }] };
    };
    return Object.freeze({
      getFixtures, getAvailableMatches: getFixtures,
      recordMatchResult: league.recordMatchResult,
      getResults: league.getResults, getProgress,
      getGroups: () => [{ id: "geral", name: "Classificação geral", clubIds: teams.map(team => team.id) }],
      getStandings: league.getStandings,
      getTopScorers: league.getTopScorers, getStatistics: league.getStatistics,
      getRules: () => competition?.format ?? {},
      getNationalPlaces: () => {
        const progress = league.getProgress();
        const ranking = progress.finalRanking ?? [];
        return {
          status: progress.competitionComplete ? "completed-with-copa-chile-playoff-pending" : "awaiting-completion",
          places: {
            copaLibertadores2028: { clubs: progress.competitionComplete ? ranking.slice(0, 2) : [], required: 2, status: progress.competitionComplete ? "qualified" : "pending", source: "1º e 2º colocados da Liga de Primera 2027." },
            chile4Playoff2028: { clubs: progress.competitionComplete ? ranking.slice(2, 3) : [], required: 1, status: progress.competitionComplete ? "awaiting-copa-chile-champion" : "pending", source: "3º colocado disputa o Chile 4 com o campeão da Copa Chile 2027." },
            copaSulAmericana2028: { clubs: progress.competitionComplete ? ranking.slice(3, 6) : [], required: 3, status: progress.competitionComplete ? "qualified-pending-chile4-redistribution" : "pending", source: "4º ao 6º colocados; o perdedor do confronto Chile 4 também recebe vaga." }
          }
        };
      },
      getCoverage: () => "30 rodadas e 240 partidas. Participantes e formato confirmados; datas distribuídas pelo Manager2027 entre 30/01 e 05/12/2027, até a publicação da tabela detalhada da ANFP."
    });
  }
  if (competitionId === "copa-chile-2027") {
    const cup = createCopaChileEngine({ seasonYear, teams: getClubsForCompetition(competitionId), savedResults });
    return Object.freeze({
      getFixtures: cup.getFixtures, getAvailableMatches: cup.getAvailableMatches,
      recordMatchResult: cup.recordMatchResult, getResults: cup.getResults,
      getProgress: cup.getProgress, getGroups: cup.getGroups,
      getStandings: cup.getStandings, getTopScorers: cup.getTopScorers,
      getStatistics: cup.getStatistics, getRules: cup.getRules,
      getNationalPlaces: cup.getNationalPlaces, getCoverage: cup.getCoverage
    });
  }
  if (competitionId === "copa-de-la-liga-chile-2027") {
    const cup = createCopaDeLaLigaChileEngine({ seasonYear, teams: getClubsForCompetition(competitionId), savedResults });
    return Object.freeze({
      getFixtures: cup.getFixtures, getAvailableMatches: cup.getAvailableMatches,
      recordMatchResult: cup.recordMatchResult, getResults: cup.getResults,
      getProgress: cup.getProgress, getGroups: cup.getGroups,
      getStandings: cup.getStandings, getTopScorers: cup.getTopScorers,
      getStatistics: cup.getStatistics, getRules: cup.getRules,
      getNationalPlaces: cup.getNationalPlaces, getCoverage: cup.getCoverage
    });
  }
  if (competitionId === "copa-intermedia-ecuador-2027") {
    const cup = createEcuadorCopaDeLaLigaEngine({ seasonYear, teams: getClubsForCompetition(competitionId), savedResults });
    return Object.freeze({
      getFixtures: cup.getFixtures, getAvailableMatches: cup.getAvailableMatches,
      recordMatchResult: cup.recordMatchResult, getResults: cup.getResults,
      getProgress: cup.getProgress, getGroups: cup.getGroups,
      getStandings: cup.getStandings, getTopScorers: cup.getTopScorers,
      getStatistics: cup.getStatistics, getRules: cup.getRules,
      getNationalPlaces: cup.getNationalPlaces, getCoverage: cup.getCoverage
    });
  }
  if (competitionId === "liga-profesional-argentina-2027") {
    const teams = getClubsForCompetition(competitionId);
    const league = createArgentineSeasonEngine({ seasonYear, teams, savedResults });
    return Object.freeze({
      getFixtures: league.getFixtures, getAvailableMatches: league.getAvailableMatches,
      recordMatchResult: league.recordMatchResult, getResults: league.getResults,
      getProgress: league.getProgress, getGroups: league.getGroups,
      getStandings: league.getStandings, getTopScorers: league.getTopScorers,
      getStatistics: league.getStatistics, getRules: league.getRules,
      getNationalPlaces: league.getNationalPlaces, getCoverage: league.getCoverage
    });
  }

  if (competitionId === "liga-betplay-colombia-2027") {
    const league=createColombiaLeagueEngine({seasonYear,teams:getClubsForCompetition(competitionId),savedResults});
    return Object.freeze({getFixtures:league.getFixtures,getAvailableMatches:league.getAvailableMatches,recordMatchResult:league.recordMatchResult,getResults:league.getResults,getProgress:league.getProgress,getGroups:league.getGroups,getStandings:league.getStandings,getTopScorers:league.getTopScorers,getStatistics:league.getStatistics,getRules:league.getRules,getNationalPlaces:league.getNationalPlaces,getCoverage:league.getCoverage});
  }
  if (competitionId === "copa-betplay-colombia-2027") {
    const cup=createCopaBetPlayEngine({seasonYear,teams:getClubsForCompetition(competitionId),savedResults});
    return Object.freeze({getFixtures:cup.getFixtures,getAvailableMatches:cup.getAvailableMatches,recordMatchResult:cup.recordMatchResult,getResults:cup.getResults,getProgress:cup.getProgress,getGroups:cup.getGroups,getStandings:cup.getStandings,getTopScorers:cup.getTopScorers,getStatistics:cup.getStatistics,getRules:cup.getRules,getNationalPlaces:cup.getNationalPlaces,getCoverage:cup.getCoverage});
  }
  const nationalIds = ["brasileirao-serie-a-2027","brasileirao-serie-b-2027","brasileirao-serie-c-2027","brasileirao-serie-d-2027"];
  if (seasonYear >= 2028 && nationalIds.includes(competitionId) && !participants) throw new Error("Participantes da temporada nacional ainda não foram definidos pelos resultados do ano anterior.");
  if (competitionId === "recopa-sul-americana-2027") {
    const recopa = createRecopaSeasonEngine({ seasonYear, savedResults, participants: participants?.recopa });
    return Object.freeze({
      getFixtures: recopa.getFixtures, getAvailableMatches: recopa.getAvailableMatches,
      recordMatchResult: recopa.recordMatchResult, getResults: recopa.getResults,
      getProgress: recopa.getProgress, getGroups: recopa.getGroups,
      getStandings: recopa.getStandings, getTopScorers: recopa.getTopScorers,
      getStatistics: recopa.getStatistics, getRules: recopa.getRules,
      getNationalPlaces: recopa.getNationalPlaces, getCoverage: recopa.getCoverage
    });
  }
  if (competitionId === "supercopa-do-brasil-2027") {
    const cup = createSupercopaSeasonEngine({ seasonYear, savedResults, participants: participants?.supercopa });
    return Object.freeze({
      getFixtures: cup.getFixtures, getAvailableMatches: cup.getAvailableMatches,
      recordMatchResult: cup.recordMatchResult, getResults: cup.getResults,
      getProgress: cup.getProgress, getGroups: cup.getGroups,
      getStandings: cup.getStandings, getTopScorers: cup.getTopScorers,
      getStatistics: cup.getStatistics, getRules: cup.getRules,
      getNationalPlaces: cup.getNationalPlaces, getCoverage: cup.getCoverage
    });
  }
  if (competitionId === "copa-do-brasil-2027") {
    const cup = createCopaDoBrasilSeasonEngine({ seasonYear, savedResults });
    return Object.freeze({
      getFixtures: cup.getFixtures,
      getAvailableMatches: cup.getAvailableMatches,
      recordMatchResult: cup.recordMatchResult,
      getResults: cup.getResults,
      getProgress: cup.getProgress,
      getGroups: cup.getGroups,
      getStandings: cup.getStandings,
      getTopScorers: cup.getTopScorers,
      getStatistics: cup.getStatistics,
      getRules: cup.getRules,
      getNationalPlaces: cup.getNationalPlaces,
      getCoverage: cup.getCoverage
    });
  }
  if (competitionId === "copa-do-nordeste-2027") {
    const league = createCopaDoNordesteSeasonEngine({ seasonYear, savedResults });
    return Object.freeze({ getFixtures: league.getFixtures, getAvailableMatches: league.getAvailableMatches, recordMatchResult: league.recordMatchResult, getResults: league.getResults, getProgress: league.getProgress, getGroups: league.getGroups, getStandings: league.getStandings, getTopScorers: league.getTopScorers, getStatistics: league.getStatistics, getRules: league.getRules, getNationalPlaces: league.getNationalPlaces, getCoverage: league.getCoverage });
  }
  if (competitionId === "copa-verde-2027") {
    const league = createCopaVerdeSeasonEngine({ seasonYear, savedResults });
    return Object.freeze({
      getFixtures: league.getFixtures, getAvailableMatches: league.getAvailableMatches,
      recordMatchResult: league.recordMatchResult, getResults: league.getResults,
      getProgress: league.getProgress, getGroups: league.getGroups,
      getStandings: league.getStandings, getTopScorers: league.getTopScorers,
      getStatistics: league.getStatistics, getRules: league.getRules,
      getNationalPlaces: league.getNationalPlaces, getCoverage: league.getCoverage
    });
  }
  if (competitionId === "copa-norte-2027") {
    const league = createCopaNorteSeasonEngine({ seasonYear, savedResults });
    return Object.freeze({ getFixtures: league.getFixtures, getAvailableMatches: league.getAvailableMatches, recordMatchResult: league.recordMatchResult, getResults: league.getResults, getProgress: league.getProgress, getGroups: league.getGroups, getStandings: league.getStandings, getTopScorers: league.getTopScorers, getStatistics: league.getStatistics, getRules: league.getRules, getNationalPlaces: league.getNationalPlaces, getCoverage: league.getCoverage });
  }
  if (competitionId === "copa-centro-oeste-2027") {
    const league = createCopaCentroOesteSeasonEngine({ seasonYear, savedResults });
    return Object.freeze({ getFixtures: league.getFixtures, getAvailableMatches: league.getAvailableMatches, recordMatchResult: league.recordMatchResult, getResults: league.getResults, getProgress: league.getProgress, getGroups: league.getGroups, getStandings: league.getStandings, getTopScorers: league.getTopScorers, getStatistics: league.getStatistics, getRules: league.getRules, getNationalPlaces: league.getNationalPlaces, getCoverage: league.getCoverage });
  }
  if (competitionId === "tocantinense-2027") {
    const league = createTocantinenseSeasonEngine({ seasonYear, savedResults });
    return Object.freeze({ getFixtures: league.getFixtures, getAvailableMatches: league.getAvailableMatches, recordMatchResult: league.recordMatchResult, getResults: league.getResults, getProgress: league.getProgress, getGroups: league.getGroups, getStandings: league.getStandings, getTopScorers: league.getTopScorers, getStatistics: league.getStatistics, getRules: league.getRules, getNationalPlaces: league.getNationalPlaces, getCoverage: league.getCoverage });
  }
  if (competitionId === "sul-mato-grossense-2027") {
    const league = createSulMatoGrossenseSeasonEngine({ seasonYear, savedResults });
    return Object.freeze({ getFixtures: league.getFixtures, getAvailableMatches: league.getAvailableMatches, recordMatchResult: league.recordMatchResult, getResults: league.getResults, getProgress: league.getProgress, getGroups: league.getGroups, getStandings: league.getStandings, getTopScorers: league.getTopScorers, getStatistics: league.getStatistics, getRules: league.getRules, getNationalPlaces: league.getNationalPlaces, getCoverage: league.getCoverage });
  }
  if (competitionId === "sergipano-2027") {
    const league = createSergipanoSeasonEngine({ seasonYear, savedResults });
    return Object.freeze({ getFixtures: league.getFixtures, getAvailableMatches: league.getAvailableMatches, recordMatchResult: league.recordMatchResult, getResults: league.getResults, getProgress: league.getProgress, getGroups: league.getGroups, getStandings: league.getStandings, getTopScorers: league.getTopScorers, getStatistics: league.getStatistics, getRules: league.getRules, getNationalPlaces: league.getNationalPlaces, getCoverage: league.getCoverage });
  }
  if (competitionId === "roraimense-2027") {
    const league = createRoraimenseSeasonEngine({ seasonYear, savedResults });
    return Object.freeze({ getFixtures: league.getFixtures, getAvailableMatches: league.getAvailableMatches, recordMatchResult: league.recordMatchResult, getResults: league.getResults, getProgress: league.getProgress, getGroups: league.getGroups, getStandings: league.getStandings, getTopScorers: league.getTopScorers, getStatistics: league.getStatistics, getRules: league.getRules, getNationalPlaces: league.getNationalPlaces, getCoverage: league.getCoverage });
  }
  if (competitionId === "rondoniense-2027") {
    const league = createRondonienseSeasonEngine({ seasonYear, savedResults });
    return Object.freeze({ getFixtures: league.getFixtures, getAvailableMatches: league.getAvailableMatches, recordMatchResult: league.recordMatchResult, getResults: league.getResults, getProgress: league.getProgress, getGroups: league.getGroups, getStandings: league.getStandings, getTopScorers: league.getTopScorers, getStatistics: league.getStatistics, getRules: league.getRules, getNationalPlaces: league.getNationalPlaces, getCoverage: league.getCoverage });
  }
  if (competitionId === "potiguar-2027") {
    const league = createPotiguarSeasonEngine({ seasonYear, savedResults });
    return Object.freeze({ getFixtures: league.getFixtures, getAvailableMatches: league.getAvailableMatches, recordMatchResult: league.recordMatchResult, getResults: league.getResults, getProgress: league.getProgress, getGroups: league.getGroups, getStandings: league.getStandings, getTopScorers: league.getTopScorers, getStatistics: league.getStatistics, getRules: league.getRules, getNationalPlaces: league.getNationalPlaces, getCoverage: league.getCoverage });
  }
  if (competitionId === "piauiense-2027") {
    const league = createPiauienseSeasonEngine({ seasonYear, savedResults });
    return Object.freeze({
      getFixtures: league.getFixtures, getAvailableMatches: league.getAvailableMatches,
      recordMatchResult: league.recordMatchResult, getResults: league.getResults,
      getProgress: league.getProgress, getGroups: league.getGroups,
      getStandings: league.getStandings, getTopScorers: league.getTopScorers,
      getStatistics: league.getStatistics, getRules: league.getRules,
      getNationalPlaces: league.getNationalPlaces, getCoverage: league.getCoverage
    });
  }
  if (competitionId === "pernambucano-2027") {
    const league = createPernambucanoSeasonEngine({ seasonYear, savedResults });
    return Object.freeze({
      getFixtures: league.getFixtures, getAvailableMatches: league.getAvailableMatches,
      recordMatchResult: league.recordMatchResult, getResults: league.getResults,
      getProgress: league.getProgress, getGroups: league.getGroups,
      getStandings: league.getStandings, getTopScorers: league.getTopScorers,
      getStatistics: league.getStatistics, getRules: league.getRules,
      getNationalPlaces: league.getNationalPlaces, getCoverage: league.getCoverage
    });
  }
  if (competitionId === "paraense-2027") {
    const league = createParaenseSeasonEngine({ seasonYear, savedResults });
    return Object.freeze({
      getFixtures: league.getFixtures, getAvailableMatches: league.getAvailableMatches,
      recordMatchResult: league.recordMatchResult, getResults: league.getResults,
      getProgress: league.getProgress, getGroups: league.getGroups,
      getStandings: league.getStandings, getTopScorers: league.getTopScorers,
      getStatistics: league.getStatistics, getRules: league.getRules,
      getNationalPlaces: league.getNationalPlaces, getCoverage: league.getCoverage
    });
  }
  if (competitionId === "paranaense-2027") {
    const league = createParanaenseSeasonEngine({ seasonYear, savedResults });
    return Object.freeze({
      getFixtures: league.getFixtures, getAvailableMatches: league.getAvailableMatches,
      recordMatchResult: league.recordMatchResult, getResults: league.getResults,
      getProgress: league.getProgress, getGroups: league.getGroups,
      getStandings: league.getStandings, getTopScorers: league.getTopScorers,
      getStatistics: league.getStatistics, getRules: league.getRules,
      getNationalPlaces: league.getNationalPlaces, getCoverage: league.getCoverage
    });
  }
  if (competitionId === "paraibano-2027") {
    const league = createParaibanoSeasonEngine({ seasonYear, savedResults });
    return Object.freeze({
      getFixtures: league.getFixtures, getAvailableMatches: league.getAvailableMatches,
      recordMatchResult: league.recordMatchResult, getResults: league.getResults,
      getProgress: league.getProgress, getGroups: league.getGroups,
      getStandings: league.getStandings, getTopScorers: league.getTopScorers,
      getStatistics: league.getStatistics, getRules: league.getRules,
      getNationalPlaces: league.getNationalPlaces, getCoverage: league.getCoverage
    });
  }
  if (competitionId === "mineiro-2027") {
    const league = createMineiroSeasonEngine({ seasonYear, savedResults });
    return Object.freeze({
      getFixtures: league.getFixtures, getAvailableMatches: league.getAvailableMatches,
      recordMatchResult: league.recordMatchResult, getResults: league.getResults,
      getProgress: league.getProgress, getGroups: league.getGroups,
      getStandings: league.getStandings, getTopScorers: league.getTopScorers,
      getStatistics: league.getStatistics, getRules: league.getRules,
      getNationalPlaces: league.getNationalPlaces, getCoverage: league.getCoverage
    });
  }
  if (competitionId === "mato-grossense-2027") {
    const league = createMatoGrossenseSeasonEngine({ seasonYear, savedResults });
    return Object.freeze({
      getFixtures: league.getFixtures, getAvailableMatches: league.getAvailableMatches,
      recordMatchResult: league.recordMatchResult, getResults: league.getResults,
      getProgress: league.getProgress, getGroups: league.getGroups,
      getStandings: league.getStandings, getTopScorers: league.getTopScorers,
      getStatistics: league.getStatistics, getRules: league.getRules,
      getNationalPlaces: league.getNationalPlaces, getCoverage: league.getCoverage
    });
  }
  if (competitionId === "maranhense-2027") {
    const league = createMaranhenseSeasonEngine({ seasonYear, savedResults });
    return Object.freeze({
      getFixtures: league.getFixtures, getAvailableMatches: league.getAvailableMatches,
      recordMatchResult: league.recordMatchResult, getResults: league.getResults,
      getProgress: league.getProgress, getGroups: league.getGroups,
      getStandings: league.getStandings, getTopScorers: league.getTopScorers,
      getStatistics: league.getStatistics, getRules: league.getRules,
      getNationalPlaces: league.getNationalPlaces, getCoverage: league.getCoverage
    });
  }
  if (competitionId === "goiano-2027") {
    const league = createGoianoSeasonEngine({ seasonYear, savedResults });
    return Object.freeze({
      getFixtures: league.getFixtures, getAvailableMatches: league.getAvailableMatches,
      recordMatchResult: league.recordMatchResult, getResults: league.getResults,
      getProgress: league.getProgress, getGroups: league.getGroups,
      getStandings: league.getStandings, getTopScorers: league.getTopScorers,
      getStatistics: league.getStatistics, getRules: league.getRules,
      getNationalPlaces: league.getNationalPlaces, getCoverage: league.getCoverage
    });
  }
  if (competitionId === "gaucho-2027") {
    const league = createGauchoSeasonEngine({ seasonYear, savedResults });
    return Object.freeze({
      getFixtures: league.getFixtures, getAvailableMatches: league.getAvailableMatches,
      recordMatchResult: league.recordMatchResult, getResults: league.getResults,
      getProgress: league.getProgress, getGroups: league.getGroups,
      getStandings: league.getStandings, getTopScorers: league.getTopScorers,
      getStatistics: league.getStatistics, getRules: league.getRules,
      getNationalPlaces: league.getNationalPlaces, getCoverage: league.getCoverage
    });
  }
  if (competitionId === "cearense-2027") {
    const league = createCearenseSeasonEngine({ seasonYear, savedResults });
    return Object.freeze({
      getFixtures: league.getFixtures, getAvailableMatches: league.getAvailableMatches,
      recordMatchResult: league.recordMatchResult, getResults: league.getResults,
      getProgress: league.getProgress, getGroups: league.getGroups,
      getStandings: league.getStandings, getTopScorers: league.getTopScorers,
      getStatistics: league.getStatistics, getRules: league.getRules,
      getNationalPlaces: league.getNationalPlaces, getCoverage: league.getCoverage
    });
  }
  if (competitionId === "catarinense-2027") {
    const league = createCatarinenseSeasonEngine({ seasonYear, savedResults });
    return Object.freeze({
      getFixtures: league.getFixtures, getAvailableMatches: league.getAvailableMatches,
      recordMatchResult: league.recordMatchResult, getResults: league.getResults,
      getProgress: league.getProgress, getGroups: league.getGroups,
      getStandings: league.getStandings, getTopScorers: league.getTopScorers,
      getStatistics: league.getStatistics, getRules: league.getRules,
      getNationalPlaces: league.getNationalPlaces, getCoverage: league.getCoverage
    });
  }
  if (competitionId === "capixaba-2027") {
    const league = createCapixabaSeasonEngine({ seasonYear, savedResults });
    return Object.freeze({
      getFixtures: league.getFixtures, getAvailableMatches: league.getAvailableMatches,
      recordMatchResult: league.recordMatchResult, getResults: league.getResults,
      getProgress: league.getProgress, getGroups: league.getGroups,
      getStandings: league.getStandings, getTopScorers: league.getTopScorers,
      getStatistics: league.getStatistics, getRules: league.getRules,
      getNationalPlaces: league.getNationalPlaces, getCoverage: league.getCoverage
    });
  }
  if (competitionId === "brasiliense-2027") {
    const league = createBrasilienseSeasonEngine({ seasonYear, savedResults });
    return Object.freeze({
      getFixtures: league.getFixtures, getAvailableMatches: league.getAvailableMatches,
      recordMatchResult: league.recordMatchResult, getResults: league.getResults,
      getProgress: league.getProgress, getGroups: league.getGroups,
      getStandings: league.getStandings, getTopScorers: league.getTopScorers,
      getStatistics: league.getStatistics, getRules: league.getRules,
      getNationalPlaces: league.getNationalPlaces, getCoverage: league.getCoverage
    });
  }
  if (competitionId === "alagoano-2027") {
    const league = createAlagoanoSeasonEngine({ seasonYear, savedResults });
    return Object.freeze({
      getFixtures: league.getFixtures, getAvailableMatches: league.getAvailableMatches,
      recordMatchResult: league.recordMatchResult, getResults: league.getResults,
      getProgress: league.getProgress, getGroups: league.getGroups,
      getStandings: league.getStandings, getTopScorers: league.getTopScorers,
      getStatistics: league.getStatistics, getRules: league.getRules,
      getNationalPlaces: league.getNationalPlaces, getCoverage: league.getCoverage
    });
  }
  if (competitionId === "acreano-2027") {
    const league = createAcreanoSeasonEngine({ seasonYear, savedResults });
    return Object.freeze({
      getFixtures: league.getFixtures, getAvailableMatches: league.getAvailableMatches,
      recordMatchResult: league.recordMatchResult, getResults: league.getResults,
      getProgress: league.getProgress, getGroups: league.getGroups,
      getStandings: league.getStandings, getTopScorers: league.getTopScorers,
      getStatistics: league.getStatistics, getRules: league.getRules,
      getNationalPlaces: league.getNationalPlaces, getCoverage: league.getCoverage
    });
  }
  if (competitionId === "amazonense-2027") {
    const league = createAmazonenseSeasonEngine({ seasonYear, savedResults });
    return Object.freeze({
      getFixtures: league.getFixtures,
      getAvailableMatches: league.getAvailableMatches,
      recordMatchResult: league.recordMatchResult,
      getResults: league.getResults,
      getProgress: league.getProgress,
      getGroups: league.getGroups,
      getStandings: league.getStandings,
      getTopScorers: league.getTopScorers,
      getStatistics: league.getStatistics,
      getRules: league.getRules,
      getNationalPlaces: league.getNationalPlaces,
      getCoverage: league.getCoverage
    });
  }
  if (competitionId === "baiano-2027") {
    const league = createBaianoSeasonEngine({ seasonYear, savedResults });
    return Object.freeze({
      getFixtures: league.getFixtures,
      getAvailableMatches: league.getAvailableMatches,
      recordMatchResult: league.recordMatchResult,
      getResults: league.getResults,
      getProgress: league.getProgress,
      getGroups: league.getGroups,
      getStandings: league.getStandings,
      getTopScorers: league.getTopScorers,
      getStatistics: league.getStatistics,
      getRules: league.getRules,
      getNationalPlaces: league.getNationalPlaces,
      getCoverage: league.getCoverage
    });
  }
  if (competitionId === "brasileirao-serie-d-2027") {
    const national = getBrazilianNationalCompetition(competitionId);
    const teams = participants?.serieD ?? brasileiraoSerieD2027Clubs;
    const league = createSerieDSeasonEngine({ seasonYear, savedResults, clubs: teams });
    const nameById = new Map(teams.map(club => [club.id, club.name]));
    const getFixtures = () => league.getFixtures().map(match => ({ ...match, competitionId, homeName: nameById.get(match.home) ?? match.home, awayName: nameById.get(match.away) ?? match.away }));
    return Object.freeze({
      getFixtures, getAvailableMatches: getFixtures,
      recordMatchResult: league.recordMatchResult,
      getResults: league.getResults, getProgress: league.getProgress,
      getGroups: league.getGroups, getStandings: league.getStandings,
      getTopScorers: league.getTopScorers, getStatistics: league.getStatistics,
      getRules: league.getRules, getNationalPlaces: league.getNationalPlaces,
      getCoverage: league.getCoverage
    });
  }
  if (competitionId === "brasileirao-serie-c-2027") {
    const national = getBrazilianNationalCompetition(competitionId);
    const teams = participants?.serieC ?? brasileiraoSerieC2027Clubs;
    const league = seasonYear >= 2028
      ? createSerieCSeasonEngine2028({ seasonYear, savedResults, clubs: teams })
      : createSerieCSeasonEngine({ seasonYear, savedResults });
    const nameById = new Map(teams.map(club => [club.id, club.name]));
    const getFixtures = () => league.getFixtures().map(match => ({ ...match, competitionId, homeName: nameById.get(match.home) ?? match.home, awayName: nameById.get(match.away) ?? match.away }));
    const getProgress = () => league.getProgress();
    return Object.freeze({
      getFixtures, getAvailableMatches: getFixtures,
      recordMatchResult: league.recordMatchResult,
      getResults: league.getResults, getProgress,
      getGroups: league.getGroups,
      getStandings: league.getStandings,
      getTopScorers: league.getTopScorers,
      getStatistics: league.getStatistics,
      getRules: league.getRules,
      getNationalPlaces: league.getNationalPlaces,
      getCoverage: league.getCoverage
    });
  }
  if (competitionId === "brasileirao-serie-b-2027") {
    const national = getBrazilianNationalCompetition(competitionId);
    const teams = participants?.serieB ?? brasileiraoSerieB2027Clubs;
    const roundIntervals = seasonYear === 2027
      ? Array.from({ length: 37 }, (_, index) => [5, 13, 21, 29].includes(index) ? 3 : 7)
      : [];
    const league = createSerieBSeasonEngine({
      seasonYear, savedResults, teams,
      startDate: String(seasonYear) + "-03-20",
      roundIntervals
    });
    const nameById = new Map(teams.map(club => [club.id, club.name]));
    const getFixtures = () => league.getFixtures().map(match => ({
      ...match, competitionId,
      homeName: nameById.get(match.home) ?? match.home,
      awayName: nameById.get(match.away) ?? match.away
    }));
    return Object.freeze({
      getFixtures, getAvailableMatches: getFixtures,
      recordMatchResult: league.recordMatchResult,
      getResults: league.getResults, getProgress: league.getProgress,
      getGroups: league.getGroups, getStandings: league.getStandings,
      getTopScorers: league.getTopScorers, getStatistics: league.getStatistics,
      getRules: league.getRules, getNationalPlaces: league.getNationalPlaces,
      getCoverage: league.getCoverage
    });
  }
  if (competitionId === "brasileirao-serie-a-2027") {
    const national = getBrazilianNationalCompetition(competitionId);
    const teams = participants?.serieA ?? brasileiraoSerieA2027Clubs;
    const league = createNationalLeagueEngine({ competitionId, seasonYear, teams, startDate: String(seasonYear) + "-01-27", calendar: seasonYear === 2027 ? national?.calendar ?? {} : {}, savedResults, relegationPlaces: national?.relegationPlaces ?? 4 });
    const nameById = new Map(teams.map(club => [club.id, club.name]));
    const getFixtures = () => league.getFixtures().map(match => ({ ...match, competitionId, homeName: nameById.get(match.home) ?? match.home, awayName: nameById.get(match.away) ?? match.away }));
    const getGroups = () => [{ id: "geral", name: "Classificação geral", clubIds: teams.map(club => club.id) }];
    const getProgress = () => {
      const progress = league.getProgress();
      return { ...progress, phases: [{ id: "league", name: "Pontos corridos — turno e returno", state: progress.competitionComplete ? "completed" : progress.matchesPlayed ? "in-progress" : "scheduled", matches: [], champion: progress.champion, note: progress.competitionComplete ? "Temporada concluída. Campeão e quatro rebaixados definidos." : "A tabela é atualizada conforme os resultados são registrados. Consulte o Calendário para ver as 38 rodadas." }] };
    };
    return Object.freeze({ getFixtures, getAvailableMatches: getFixtures, recordMatchResult: (matchId, input) => league.updateMatchResult(matchId, input), getResults: league.getResults, getProgress, getGroups, getStandings: () => league.getStandings(), getTopScorers: league.getTopScorers, getStatistics: league.getStatistics, getRules: () => ({ tiebreakers: national?.tiebreakers ?? ["wins", "goalDifference", "goalsFor", "headToHead"] }), getNationalPlaces: () => {
      const progress = league.getProgress();
      const ranking = progress.competitionComplete ? (progress.finalRanking ?? []) : [];
      return {
        status: progress.competitionComplete ? "provisional-awaiting-copa-do-brasil" : "awaiting-season-completion",
        places: {
          copaLibertadores2028: { clubs: ranking.slice(0, 5), required: 5, status: progress.competitionComplete ? "provisional" : "pending", source: "REC CBF Brasileirão Série A 2027, art. 6º: quatro primeiros na fase de grupos e quinto na fase preliminar." },
          copaSulAmericana2028: { clubs: ranking, required: 6, status: progress.competitionComplete ? "candidate-ranking" : "pending", source: "REC CBF Brasileirão Série A 2027, art. 7º: seis melhores colocados não classificados à Libertadores." },
          brazilianLeagueRanking: ranking
        }
      };
    }, getCoverage: () => "38 rodadas e 380 partidas geradas pelo Manager2027; calendário-base da Série A 2027." });
  }
  if (competitionId === "italy-serie-b-2026-27") {
    const teams = participants?.italySerieB ?? getClubsForCompetition(competitionId);
    const league = createItalianSerieBSeasonEngine({ seasonYear, savedResults, teams });
    return league;
  }
  if (competitionId === "italy-serie-c-2026-27") {
    const teams = participants?.italySerieC ?? getClubsForCompetition(competitionId);
    const league = createItalianSerieCSeasonEngine({ seasonYear, savedResults, teams });
    return league;
  }
  if (competitionId === "italy-coppa-italia-2026-27") return createItalianCoppaItaliaSeasonEngine({ seasonYear, savedResults });
  if (competitionId === "germany-dfb-pokal-2026-27") return createGermanDfbPokalSeasonEngine({ seasonYear, savedResults, participants: participants?.germanyDfbPokal ?? null });
  if (["portugal-taca-de-portugal-2026-27","portugal-liga-1-2026-27","portugal-liga-2-2026-27","portugal-promotion-playoff-2026-27"].includes(competitionId) && seasonYear >= 2028) {
    const hasPortugalSeason = Array.isArray(participants?.portugalPrimeiraLiga) && Array.isArray(participants?.portugalSegundaLiga) && Array.isArray(participants?.portugalCup);
    if (!hasPortugalSeason) throw new Error("Participantes portugueses da nova temporada ainda dependem da conclusão das ligas e do play-off do ano anterior.");
    if (competitionId === "portugal-promotion-playoff-2026-27" && !Array.isArray(participants?.portugalPromotionPlayoff)) throw new Error("Play-off português ainda depende das classificações finais das duas ligas.");
  }
  if (["netherlands-eredivisie-2026-27","netherlands-eerste-divisie-2026-27","netherlands-knvb-beker-2026-27","netherlands-promotion-playoff-2026-27"].includes(competitionId) && seasonYear >= 2028) {
    const ready = Array.isArray(participants?.netherlandsEredivisie) && Array.isArray(participants?.netherlandsEersteDivisie) && Array.isArray(participants?.netherlandsCup);
    if (!ready) throw new Error("Participantes neerlandeses da nova temporada ainda dependem da conclusão das ligas e da nacompetitie.");
  }
  if (competitionId === "netherlands-knvb-beker-2026-27") return createNetherlandsCupSeasonEngine({seasonYear,savedResults,participants:participants?.netherlandsCup??null});
  if (competitionId === "netherlands-promotion-playoff-2026-27") return createNetherlandsPromotionPlayoffEngine({seasonYear,savedResults,participants:participants?.netherlandsPromotionPlayoff??[]});
  if (["netherlands-eredivisie-2026-27","netherlands-eerste-divisie-2026-27"].includes(competitionId)) {
    const competition=getCompetitionById(competitionId);
    const teams=competitionId==="netherlands-eredivisie-2026-27"?participants?.netherlandsEredivisie:participants?.netherlandsEersteDivisie;
    return createNetherlandsLeagueSeasonEngine({competition,competitionId,seasonYear,teams:teams??getClubsForCompetition(competitionId),savedResults,participants:participants??{}});
  }
  if (competitionId === "portugal-taca-de-portugal-2026-27") return createPortugalTacaDePortugalSeasonEngine({ seasonYear, savedResults, participants: participants?.portugalCup ?? null });
  if (competitionId === "portugal-promotion-playoff-2026-27") return createPortugalPromotionPlayoffEngine({ seasonYear, savedResults, participants: participants?.portugalPromotionPlayoff ?? [] });
  if (["portugal-liga-1-2026-27","portugal-liga-2-2026-27"].includes(competitionId)) {
    const competition = getCompetitionById(competitionId);
    const teams = competitionId === "portugal-liga-1-2026-27" ? participants?.portugalPrimeiraLiga : participants?.portugalSegundaLiga;
    return createPortugalLeagueSeasonEngine({ competition, competitionId, seasonYear, teams: teams ?? getClubsForCompetition(competitionId), savedResults, participants: participants ?? {} });
  }
  if (competitionId === "france-coupe-de-france-2026-27") return createFrenchCoupeDeFranceSeasonEngine({ seasonYear, savedResults, participants: participants?.franceCoupeDeFrance ?? null, ligue1Teams: participants?.franceLigue1 ?? null, ligue2Teams: participants?.franceLigue2 ?? null, ligue3Teams: participants?.franceLigue3 ?? null });
  if (competitionId === "germany-bundesliga-playoff-2026-27" || competitionId === "germany-2-bundesliga-playoff-2026-27") {
    const playoff = createGermanPromotionPlayoffEngine({
      competitionId, seasonYear,
      participants: competitionId === "germany-bundesliga-playoff-2026-27"
        ? participants?.germanyBundesligaPlayoff ?? []
        : participants?.germany2BundesligaPlayoff ?? [],
      savedResults
    });
    return Object.freeze({
      getFixtures:playoff.getFixtures,getAvailableMatches:playoff.getAvailableMatches,
      recordMatchResult:playoff.recordMatchResult,getResults:playoff.getResults,
      getProgress:playoff.getProgress,getGroups:playoff.getGroups,
      getStandings:playoff.getStandings,getTopScorers:playoff.getTopScorers,
      getStatistics:playoff.getStatistics,getRules:playoff.getRules,
      getNationalPlaces:playoff.getNationalPlaces
    });
  }
  if (competitionId === "germany-2-bundesliga-2026-27" || competitionId === "germany-3-liga-2026-27") {
    const dynamicKey = competitionId === "germany-2-bundesliga-2026-27" ? "germany2Bundesliga" : "germany3Liga";
    if (seasonYear >= 2028 && !Array.isArray(participants?.[dynamicKey])) {
      throw new Error("A temporada alemã seguinte depende da definição oficial dos promovidos e rebaixados; a 3. Liga também depende dos quatro promovidos das Regionalligen.");
    }
    const teams = competitionId === "germany-2-bundesliga-2026-27"
      ? participants?.germany2Bundesliga ?? getClubsForCompetition(competitionId)
      : participants?.germany3Liga ?? getClubsForCompetition(competitionId);
    const competition = getCompetitionById(competitionId);
    const league = createNationalLeagueEngine({
      competitionId, seasonYear, teams,
      startDate: shiftDateYear(competition.startDate, seasonYear - 1),
      calendar: competition.gameCalendar ?? {},
      savedResults, relegationPlaces: competition.relegationPlaces
    });
    return Object.freeze({
      getFixtures: league.getFixtures, getAvailableMatches: league.getAvailableMatches,
      recordMatchResult: league.recordMatchResult, getResults: league.getResults,
      getProgress: () => {
        const progress = league.getProgress();
        const ranking = progress.finalRanking ?? [];
        return { ...progress,
          promoted: progress.competitionComplete ? ranking.slice(0,2) : [],
          relegated: progress.competitionComplete ? ranking.slice(-competition.relegationPlaces) : [],
          phases: [{id:"league",name:competition.name+" — pontos corridos",state:progress.competitionComplete?"completed":progress.matchesPlayed?"in-progress":"scheduled"}]
        };
      },
      getStandings: league.getStandings, getTopScorers: league.getTopScorers,
      getStatistics: league.getStatistics,
      getGroups: () => [{id:"geral",name:"Classificação geral",clubIds:teams.map(team=>team.id)}],
      getRules: () => competition.format,
      getNationalPlaces: () => ({status:"not-applicable",places:{}})
    });
  }
  if (competitionId === "spain-segunda-2026-27") return createSpanishSegundaSeasonEngine({ seasonYear, savedResults, teams: participants?.spainSegunda ?? getClubsForCompetition(competitionId) });
  if (competitionId === "spain-primera-federacion-2026-27") return createSpanishPrimeraFederacionSeasonEngine({ seasonYear, savedResults, groups: participants?.spainPrimeraFederacion ?? null });
  if (competitionId === "spain-supercopa-2026-27") return createSpanishSupercopaSeasonEngine({ seasonYear, savedResults, participants: participants?.spainSupercopa ?? null });
  if (competitionId === "spain-copa-del-rey-2026-27") return createSpanishCopaDelReySeasonEngine({ seasonYear, savedResults, participants: participants?.spainCopaDelRey ?? null });
  if (competitionId === "italy-supercoppa-2026-27") return createItalianSupercoppaSeasonEngine({ seasonYear, savedResults, participants: participants?.italySupercoppa });
  if (competitionId === "france-ligue-3-ligue-2-barrage-2026-27") return createFrenchPromotionPlayoffEngine({competitionId,seasonYear,kind:"ligue3-ligue2-barrage",participants:participants?.franceLigue3Ligue2Barrage??[],savedResults});
  const frenchLeague = getCompetitionById(competitionId);
  if (["france-ligue-1-2026-27","france-ligue-2-2026-27","france-ligue-3-2026-27"].includes(competitionId) && frenchLeague) {
    const key = competitionId === "france-ligue-1-2026-27" ? "franceLigue1" : competitionId === "france-ligue-2-2026-27" ? "franceLigue2" : "franceLigue3";
    const teams = participants?.[key] ?? getClubsForCompetition(competitionId);
    return createFrenchLeagueSeasonEngine({competition:frenchLeague,competitionId,seasonYear,teams,savedResults,participants:participants??{}});
  }
  const europeanLeague = europeanLeagues2026_27.find(item => item.id === competitionId);
  if (europeanLeague) {
    if (competitionId === "germany-bundesliga-2026-27" && seasonYear >= 2028 && !Array.isArray(participants?.germanyBundesliga)) {
      throw new Error("A Bundesliga da nova temporada depende da transição oficial da carreira alemã.");
    }
    const league = createNationalLeagueEngine({
      competitionId, seasonYear, teams: competitionId === "spain-laliga-2026-27" && participants?.spainLaLiga ? participants.spainLaLiga
        : competitionId === "germany-bundesliga-2026-27" && participants?.germanyBundesliga ? participants.germanyBundesliga
        : getClubsForCompetition(competitionId),
      startDate: shiftDateYear(europeanLeague.startDate, seasonYear - 1),
      calendar: getCompetitionById(competitionId)?.gameCalendar ?? {},
      savedResults, relegationPlaces: europeanLeague.relegationPlaces,
      tiebreakers: getCompetitionRules(competitionId)?.tiebreakers ?? null
    });
    return Object.freeze({
      getFixtures: league.getFixtures, getAvailableMatches: league.getAvailableMatches,
      recordMatchResult: league.recordMatchResult, getResults: league.getResults,
      getProgress: league.getProgress, getStandings: league.getStandings,
      getTopScorers: league.getTopScorers, getStatistics: league.getStatistics,
      getGroups: () => [{ id:"geral", name:"Classificação geral", clubIds:getClubsForCompetition(competitionId).map(club => club.id) }],
      getRules: () => getCompetitionRules(competitionId),
      getNationalPlaces: () => {
        const progress = league.getProgress();
        const ranking = progress.competitionComplete ? (progress.finalRanking ?? []) : [];
        const access = uefaAccessList2027_28[europeanLeague.countryId];
        const place = position => ranking[position - 1] ? [ranking[position - 1]] : [];
        return {
          status: progress.competitionComplete ? "provisional-awaiting-domestic-cup-and-UEFA-rebalancing" : "awaiting-season-completion",
          accessList: "UEFA 2027/28",
          associationRank: access.associationRank,
          places: {
            championsLeagueLeaguePhase: { clubs: ranking.slice(0, access.championsLeagueLeaguePhase), required: access.championsLeagueLeaguePhase, status: progress.competitionComplete ? "provisional" : "pending" },
            championsLeagueQualifying: access.championsLeagueQualifying ? { clubs: place(access.championsLeagueQualifying.leaguePosition), round: access.championsLeagueQualifying.round, status: progress.competitionComplete ? "provisional" : "pending" } : null,
            europaLeagueLeaguePhase: { domesticCupWinner: null, cupWinnerRound: access.europaLeague.cupWinnerRound ?? "league-phase", leagueCandidate: place(access.europaLeague.leaguePosition), leagueCandidateRound: access.europaLeague.round ?? "league-phase", status: "pending-domestic-cup-winner-and-titleholder-rebalancing" },
            conferenceLeagueLeaguePhase: { leagueCandidate: place(access.conferenceLeague.leaguePosition), conditionalLeagueCandidate: access.europaLeague.cupWinner ? place(access.conferenceLeague.leaguePosition + 1) : [], conditionalIf: access.europaLeague.cupWinner ? "cup-winner-already-qualified-through-league" : null, round: access.conferenceLeague.round ?? "league-phase", status: "pending-domestic-cup-and-titleholder-rebalancing" },
            europeanPerformanceSpot: { status: "pending-final-2026-27-association-coefficients" }
          },
          note: access.associationRank === 8 ? "Bélgica (8º lugar no coeficiente-base) recebe: campeão na fase de liga da Champions; vice na Q3 da Champions; campeão da Copa no play-off da Europa League; 3º na Q2 da Europa League; 4º na Q2 da Conference League. Ajustes de redistribuição UEFA por campeões europeus e vagas de desempenho permanecem condicionais." : "A distribuição-base 2027/28 e os ajustes por campeões europeus, vencedor da copa nacional e European Performance Spots seguem a access list da UEFA para cada associação."
        };
      },
      getCoverage: () => europeanLeague.participantCount + " clubes; " + league.getFixtures().length + " partidas geradas para a temporada 2026/27. As datas geradas não substituem a tabela oficial."
    });
  }
  const englandLeagueIds = ["england-championship-2026-27","england-league-one-2026-27","england-league-two-2026-27"];
  if (englandLeagueIds.includes(competitionId)) {
    const competition = getCompetitionById(competitionId);
    const teams = getClubsForCompetition(competitionId);
    const start = new Date("2026-08-14T12:00:00Z");
    const roundDates = Array.from({ length: 46 }, (_, index) => {
      const date = new Date(start);
      date.setUTCDate(date.getUTCDate() + Math.round(index * 267 / 45));
      return date.toISOString().slice(0, 10);
    });
    return createNationalLeagueEngine({
      competitionId, seasonYear, teams, startDate: "2026-08-14",
      calendar: { roundDates, preserveDateYears: true },
      savedResults, relegationPlaces: competition?.relegationPlaces ?? 0,
      tiebreakers: getCompetitionRules(competitionId)?.tiebreakers ?? ["goalDifference","goalsFor","wins"]
    });
  }
  const clubs = getClubsForCompetition(competitionId);
  const competition = getCompetitionById(competitionId);
  const baseFixtures = (fixtures2027[competitionId] ?? []).map(match => ({ ...match, id: String(match.id).replaceAll("2027", String(seasonYear)), date: shiftDateYear(match.date, seasonYear) }));
  const fixtures = scheduleFixtures(baseFixtures, {
    startDate: shiftDateYear(competition?.startDate, seasonYear), intervalDays: 4,
    roundIntervals: competition?.gameCalendar?.roundIntervals ?? [],
    minRestDays: competition?.gameCalendar?.minRestDays ?? 3,
    reservedDates: (competition?.gameCalendar?.reservedDates ?? []).map(date => shiftDateYear(date, seasonYear))
  });
  const rules = getCompetitionRules(competitionId);
  const matchEngine = createMatchEngine(savedResults);
  const resultById = () => new Map(matchEngine.getResults().map(result => [result.matchId, result]));

  function standings(clubIds = clubs.map(club => club.id)) {
    const allowed = new Set(clubIds);
    const rows = new Map(clubs.filter(club => allowed.has(club.id)).map(club => [club.id, emptyRow(club)]));
    for (const match of fixtures) {
      const result = resultById().get(match.id);
      if (!result || !Number.isInteger(result.homeGoals) || !Number.isInteger(result.awayGoals)) continue;
      const home = rows.get(match.home);
      const away = rows.get(match.away);
      if (!home && !away) continue;
      if (home) {
        home.played++;
        home.goalsFor += result.homeGoals;
        home.goalsAgainst += result.awayGoals;
        home.yellowCards += Number(result.homeYellowCards ?? 0);
        home.redCards += Number(result.homeRedCards ?? 0);
        if (result.homeGoals > result.awayGoals) { home.wins++; home.points += 3; }
        else if (result.homeGoals < result.awayGoals) home.losses++;
        else { home.draws++; home.points++; }
      }
      if (away) {
        away.played++;
        away.goalsFor += result.awayGoals;
        away.goalsAgainst += result.homeGoals;
        away.yellowCards += Number(result.awayYellowCards ?? 0);
        away.redCards += Number(result.awayRedCards ?? 0);
        if (result.awayGoals > result.homeGoals) { away.wins++; away.points += 3; }
        else if (result.awayGoals < result.homeGoals) away.losses++;
        else { away.draws++; away.points++; }
      }
    }
    const criteria = rules?.tiebreakers ?? ["wins","goalDifference","goalsFor"];
    return [...rows.values()]
      .map(row => ({ ...row, goalDifference: row.goalsFor - row.goalsAgainst }))
      .sort((a,b) => {
        const primary = b.points-a.points;
        if (primary) return primary;
        if (competitionId === "amapaense-2027") {
          const sporting = compareByCriteria(a,b,criteria.filter(item => item !== "headToHead"),competitionId,false);
          if (sporting) return sporting;
          const directMatches = fixtures.filter(match => [match.home,match.away].includes(a.clubId) && [match.home,match.away].includes(b.clubId));
          let aDirect=0,bDirect=0;
          for (const match of directMatches) {
            const result=resultById().get(match.id);
            if (!result) continue;
            const aGoals=match.home===a.clubId?result.homeGoals:result.awayGoals;
            const bGoals=match.home===b.clubId?result.homeGoals:result.awayGoals;
            if (aGoals>bGoals) aDirect+=3;
            else if (aGoals<bGoals) bDirect+=3;
            else { aDirect++; bDirect++; }
          }
          if (aDirect!==bDirect) return bDirect-aDirect;
        }
        return compareByCriteria(a,b,criteria,competitionId);
      });
  }

  function getFixtures() {
    return fixtures.map(match => ({ ...match, ...(resultById().has(match.id) ? { ...resultById().get(match.id), status: "played" } : {}) }));
  }

  function getGroups() {
    if (competitionId !== "carioca-2027") return [{ id: "geral", name: "Classificação geral", clubIds: clubs.map(club => club.id) }];
    return [
      { id: "A", name: "Grupo A", clubIds: ["flamengo","vasco","bangu","sampaio-correa-rj","volta-redonda","nova-iguacu"] },
      { id: "B", name: "Grupo B", clubIds: ["fluminense","botafogo-rj","madureira","portuguesa-rj","boavista","americano"] }
    ];
  }

  function getProgress() {
    const groupStandings = Object.fromEntries(getGroups().filter(group => group.id !== "geral").map(group => [group.id, standings(group.clubIds)]));
    return buildCompetitionProgress({ competitionId, seasonYear, firstPhaseFixtures: getFixtures(), overallStandings: standings(), groupStandings, results: matchEngine.getResults(), finalFormat: rules?.finalDefault ?? null });
  }

  function getAvailableMatches() {
    const firstPhase = getFixtures();
    const later = getProgress().phases.flatMap(phase => phase.matches ?? []);
    const unique = new Map([...firstPhase, ...later].map(match => [match.id, match]));
    return [...unique.values()].map(match => ({ ...match, ...(resultById().has(match.id) ? { ...resultById().get(match.id), status: "played" } : {}) }));
  }

  function recordMatchResult(matchId, input) {
    const available = getAvailableMatches();
    const match = available.find(item => item.id === matchId);
    if (!match) return { ok: false, reason: "match-not-available" };
    const previous = resultById().get(matchId);
    if (previous) {
      const dependentPhases = {
        "taça-guanabara": ["grupo-x","quartas","semifinal","taca-rio","final","taca-rio-final"],
        first: ["quartas","semifinal","final"],
        quartas: ["semifinal","taca-rio","final","taca-rio-final"],
        semifinal: ["final"],
        "taca-rio": ["taca-rio-final"]
      };
      const dependentPhaseNames = new Set(dependentPhases[match.phase] ?? []);
      const laterMatchIds = getAvailableMatches()
        .filter(item => dependentPhaseNames.has(item.phase))
        .map(item => item.id);
      if (laterMatchIds.some(id => resultById().has(id))) {
        return { ok: false, reason: "dependent-results-exist" };
      }
    }
    return matchEngine.record(match, input);
  }

  return Object.freeze({
    getFixtures,
    getAvailableMatches,
    recordMatchResult,
    getResults: () => matchEngine.getResults(),
    getProgress,
    getNationalPlaces: (options = {}) => {
      const progress = getProgress();
      return allocateNationalPlaces({
        competitionId,
        finalRanking: progress.finalRanking ?? [],
        nationalStatusByClub: options.nationalStatusByClub ?? {},
        tacaRioChampion: progress.tacaRioChampion ?? null,
        paulistaA2Ranking: options.paulistaA2Ranking ?? []
      });
    },
    getGroups,
    getRules: () => rules,
    getStandings: groupId => {
      const group = getGroups().find(item => item.id === groupId);
      return standings(group?.clubIds);
    },
    getCoverage: () => fixtureCoverage[competitionId] ?? "Calendário em preparação."
  });
}
