import { competitions, getCompetitionById } from "../../data/competitions.js";
import { footballContinents, getCountriesForContinent, getCountryById, getCompetitionsForCountry } from "../../data/football-geography.js";
import { getFifaAssociationsByConfederation, getFifaAssociationFlag, getFifaAssociationById } from "../../data/fifa-associations.js";
import { getContinentalPathwaysForAssociation } from "../../data/world-continental-qualifiers.js";
import { getPlayableCompetitionsForCountry, isValidCareerSelection } from "../../core/career-selection.js";
import { clubs as clubCatalog, getClubsForCompetition, getClubById } from "../../data/clubs.js";
import { createCareerStorage } from "../../core/career-storage.js";
import { createClubWorldState, isValidClubWorldState } from "../../core/club-world-state.js";
import { processClubAdministration } from "../../core/club-administration-ai.js";
import { addCalendarDays, createCareerTime } from "../../core/career-time.js";
import { buildCareerGlobalCalendar } from "../../core/global-calendar.js";
import { getCareerCompetitionFixtures, getCareerCompetitionResults, buildCalendarMonth, getTransferWindowForDate, getCareerStartDate, getCareerMatchSeasonYear } from "../../core/career-global-agenda.js";
import { validateManagerBirthDate, applyManagerRetirement } from "../../core/manager-lifecycle.js";
import { createSeasonEngine } from "../../core/season-engine.js";
import { simulateGlobalFootball } from "../../core/global-football-simulation.js";
import { getBrazilianSeasonParticipants } from "../../core/national-season-transition.js";
import { getFrenchPlayoffParticipants, getFrenchSeasonParticipants } from "../../core/french-season-transition.js";
import { getSupercopaParticipants } from "../../core/supercopa-do-brasil-engine.js";
import { processGlobalPlayerDevelopment } from "../../core/global-player-development.js";
import { processGlobalMarket, respondToGlobalMarketOffer } from "../../core/global-market-ai.js";
import { simulateMatch } from "../../core/match-simulation.js";
import { calculateTeamStrength } from "../../core/team-strength.js";
import { playerMarketEngine } from "../../data/rosters/index.js";
import { createPlayerMarketEngine } from "../../core/player-market-engine.js";
import { createProvisionalPlayerMarketState } from "../../core/provisional-roster.js";
import { createCareerMarket } from "../../core/career-market.js";
import { createClubFinance } from "../../core/club-finance.js";
import { getClubFinanceProfile } from "../../data/club-finance-profiles.js";
import { renderCareerMarketPanel } from "./market-view.js";
import { renderCareerSquadPanel, renderCareerSquadProfile, getRelatedRosterStatus } from "./squad-view.js";
import { renderCareerContractsPanel, getCareerContractRows, renderCareerContractProfile, renderCareerPlayerPortrait } from "./contracts-view.js";
import { createCareerFinance } from "../../core/career-finance.js";
import { createCareerContractNegotiations } from "../../core/career-contract-negotiations.js";
import { createCareerPlayerMorale, applyPlayerMorale } from "../../core/career-player-morale.js";
import { renderCareerFinancePanel } from "./finance-view.js";
import { renderMatchView } from "./match-view.js";
import { createLiveMatch } from "../../core/match-live-engine.js";
import { finalizeLiveMatch } from "../../core/live-match-finalization.js";
import { renderLiveMatchScreen, mountLiveMatchView } from "./match-live-view.js";
import { createMatchPreparation, validateMatchPreparation, swapMatchPreparationPlayers } from "../../core/match-preparation.js";
import { getCareerMatchPreparation, saveCareerMatchPreparation } from "../../core/match-preparation-persistence.js";
import { getCareerPlayerAvailability, getUnavailableStartingPlayers, getAvailableMatchPlayers } from "../../core/match-availability.js";
import { processMatchDiscipline, getPlayerDisciplineRecord, rebuildCareerDiscipline } from "../../core/player-discipline.js";
import { renderPostMatchScreen } from "./post-match-view.js";
import { renderClubCrest } from "../../ui/club-crest.js";
import { createCareerInbox } from "../../core/career-inbox.js";
import { createCareerManagerMorale } from "../../core/career-manager-morale.js";
import { createManagerJourney } from "../../core/manager-journey.js";
import { processCareerDevelopment, setPlayerDevelopmentFocus, setPlayerTrainingIntensity, setCareerCollectiveTrainingPlan, setCareerStaffLevel, applyMatchFatigue } from "../../core/player-development.js";
import { renderCareerInboxPanel } from "./inbox-view.js";
import { renderCareerTrainingPanel } from "./training-view.js";
import { renderCareerRankingsPanel } from "./rankings-view.js";
import { createCareerRankingsState } from "../../core/club-rankings-engine.js";
import { CONMEBOL_RANKING_2027_OFFICIAL, CBF_RANKING_2027_OFFICIAL } from "../../data/conmebol-2027.js";

const OFFICIAL_2027_RANKING_BASE = Object.freeze({
  cbf: CBF_RANKING_2027_OFFICIAL.map(row => ({ clubId: row.clubId, position: row.position, points: row.points })),
  conmebol: CONMEBOL_RANKING_2027_OFFICIAL.map(row => ({ clubId: row.clubId, position: row.position, historic: row.historic, performance: row.performance, total: row.total }))
});

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function formatCareerDate(value, options = { day: "2-digit", month: "long", year: "numeric" }) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value ?? ""))) return "Data não definida";
  return new Date(`${value}T12:00:00`).toLocaleDateString("pt-BR", options);
}
function formatCareerMoney(value) {
  return Number.isFinite(Number(value)) ? new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(Number(value)) : "Não configurado";
}

export function getPendingPostMatch(career, matches = []) {
  const report = career?.lastMatchReport;
  const processed = Array.isArray(career?.postMatchProcessedMatchIds) ? career.postMatchProcessedMatchIds : [];
  if (!report?.matchId || processed.includes(report.matchId) ||
      !Number.isInteger(report.homeGoals) || report.homeGoals < 0 ||
      !Number.isInteger(report.awayGoals) || report.awayGoals < 0) return null;
  const match = matches.find(item => item.id === report.matchId);
  if (!match || match.home !== report.home || match.away !== report.away) return null;
  return { match, result: report, step: 0 };
}

export function getRelatedMatchRoster(players = [], relatedIds = []) {
 const ids = new Set(Array.isArray(relatedIds) ? relatedIds : []);
 return (Array.isArray(players) ? players : []).filter(player => player?.id && ids.has(player.id));
}
export function getManagedMatchdayRoster(players = [], relatedIds = [], career = null, matchDate = null) {
 const relatedPlayers = getRelatedMatchRoster(players, relatedIds);
 return getAvailableMatchPlayers(relatedPlayers, career, matchDate);
}
export function validateRelatedMatchRoster(players = [], relatedIds = []) {
 const relatedPlayers = getRelatedMatchRoster(players, relatedIds), count = relatedPlayers.length;
 const goalkeepers = relatedPlayers.filter(player => String(player.position ?? "").toUpperCase() === "GOL").length;
 if (count < 20) return { ok:false, reason:"minimum-related", count, goalkeepers, players:relatedPlayers, message:`A lista de relacionados precisa ter pelo menos 20 atletas. Atualmente: ${count}.` };
 if (count > 25) return { ok:false, reason:"maximum-related", count, goalkeepers, players:relatedPlayers, message:`A lista de relacionados permite no máximo 25 atletas. Atualmente: ${count}.` };
 if (goalkeepers < 2) return { ok:false, reason:"missing-related-goalkeepers", count, goalkeepers, players:relatedPlayers, message:`A lista precisa ter pelo menos 2 goleiros. Atualmente: ${goalkeepers}.` };
 return { ok:true, reason:null, count, goalkeepers, players:relatedPlayers, message:"Lista de relacionados válida." };
}

function getCareerSeasonYear(career) {
  const fromDate = Number(String(career?.currentDate ?? "").slice(0, 4));
  const storedSeason = Number(career?.season);
  return Number.isInteger(fromDate) && fromDate >= 2027 ? fromDate :
    Number.isInteger(storedSeason) && storedSeason >= 2027 ? storedSeason : 2027;
}
function getCareerSeasonParticipants(career, seasonYear, competitionId) {
  const state = career.globalFootballState;
  const participants = getBrazilianSeasonParticipants(state, seasonYear);
  const french = getFrenchSeasonParticipants(state, seasonYear);
  const frenchPlayoffs = getFrenchPlayoffParticipants(state, seasonYear, competitionId);
  const combined = { ...(participants ?? {}), ...(french ?? {}), ...(frenchPlayoffs ?? {}) };
  if (competitionId !== "supercopa-do-brasil-2027") return Object.keys(combined).length ? combined : null;
  const qualified = getSupercopaParticipants(state, seasonYear);
  return { ...combined, ...(qualified ? { supercopa: qualified } : {}) };
}
function createCareerSeasonEngine(career) {
  const seasonYear = getCareerSeasonYear(career);
  const participants = getCareerSeasonParticipants(career, seasonYear, career.competitionId);
  return createSeasonEngine(career.competitionId, career.matchResults ?? [], { seasonYear, participants });
}
function getCareerSchedule(career) {
  return getCareerCompetitionFixtures(career);
}
function createCareerMatchSeasonEngine(career, match) {
  const competitionId = match?.competitionId ?? career?.competitionId;
  const seasonYear = getCareerMatchSeasonYear(career, match);
  const participants = getCareerSeasonParticipants(career, seasonYear, competitionId);
  return createSeasonEngine(competitionId, getCareerCompetitionResults(career, competitionId), { seasonYear, participants });
}
function saveCareerMatchResults(career, match, results) {
  const competitionId = match?.competitionId ?? career?.competitionId;
  const previousState = career.globalFootballState ?? {};
  const previousCompetitions = previousState.competitions ?? {};
  const previousCompetition = previousCompetitions[competitionId] ?? {};
  const updated = {
    ...career,
    globalFootballState: {
      ...previousState,
      updatedAt: new Date().toISOString(),
      competitions: {
        ...previousCompetitions,
        [competitionId]: { ...previousCompetition, results: results ?? [] }
      }
    }
  };
  if (competitionId === career.competitionId) updated.matchResults = results ?? [];
  return updated;
}
function getCareerMatchResult(career, matchId, match = null) {
  const competitionId = match?.competitionId ?? career?.competitionId;
  return getCareerCompetitionResults(career, competitionId).find(result => result.matchId === matchId) ?? null;
}
export const careerModule = {
  id: "career",
  name: "Modo carreira",
  version: "0.12.0",
  init({ gameState }) {
    const root = document.querySelector("#app");
    if (!root) throw new Error("Área principal não encontrada.");
    const storage = createCareerStorage();
    let selectedCareerId = null;
    let activeMarketCareerId = null;
    let activeMarketEngine = null;
    let activeCareerMarket = null;
    let activeCareerFinance = null;
    let activeContractNegotiations = null;
    let activeContractNegotiationsCareerId = null;
    let activePlayerMorale = null;
    let activePlayerMoraleCareerId = null;
    let activeCareerInbox = null;
    let activeCareerInboxId = null;
    let activeManagerMorale = null;
    let activeManagerMoraleCareerId = null;
    let activeCareerTime = null;
    let navigationHandler = null;
    let selectedContinentId = "";
    let selectedContinentGroupId = "";
    let selectedCountryId = "";
    let selectedCompetitionId = "";
    let selectedClubId = "";
    let careerSelectionStep = "continent";
    let currentView = "active";
    let calendarMonthOffset = 0;
    let matchPreparationDraft = null;
    let matchPreparationSelectedPlayerId = null;
    let activeLiveMatchEngine = null;
    let activeLiveMatchData = null;
    let liveMatchController = null;
    let postMatchFlow = null;
    let postMatchProcessing = false;

    function refreshCareerMarket(career) {
      if (!career) return;
      activeCareerMarket = createCareerMarket({ career, storage, baseMarketEngine:playerMarketEngine });
      activeMarketEngine = activeCareerMarket.getEngine();
      activeMarketCareerId = career.id;
    }

    function processCareerWorldAdvancement(careerToProcess, dates) {
      const retirement = applyManagerRetirement(careerToProcess, dates.toDate);
      if (retirement.retired) return { ok: true, career: retirement.career, managerRetired: true, retirementAge: retirement.age };
      const managerIsDismissed = careerToProcess.managerJourney?.dismissed === true || careerToProcess.managerMorale?.dismissed === true;
      const development = managerIsDismissed ? { ok: true, career: careerToProcess } : processCareerDevelopment(careerToProcess, dates);
      if (!development.ok) return development;

      // As políticas administrativas do mês orientam o treinamento dos clubes da IA.
      const administration = processClubAdministration(development.career, {
        ...dates,
        clubs: clubCatalog,
        getFinanceProfile: clubId => {
          const profile = getClubFinanceProfile(clubId);
          const liveFinance = development.career.globalMarketState?.clubFinances?.[clubId];
          return profile && liveFinance
            ? { ...profile, balance: liveFinance.balance, transferBudget: liveFinance.transferBudget }
            : profile;
        }
      });
      if (!administration.ok) return administration;

      const globalMarket = processGlobalMarket(administration.career, {
        ...dates,
        clubs: clubCatalog,
        getFinanceProfile: getClubFinanceProfile
      });
      if (!globalMarket.ok) return globalMarket;

      const simulationMarket = createPlayerMarketEngine([], globalMarket.career.playerMarketState ?? playerMarketEngine.exportState());
      const globalSimulation = simulateGlobalFootball(globalMarket.career, {
        ...dates,
        competitionIds: competitions.map(competition => competition.id),
        getPlayers: clubId => simulationMarket.getSelectablePlayers(clubId),
        getTeamStrength: clubId => calculateTeamStrength(clubId, simulationMarket)
      });
      if (!globalSimulation.ok) return globalSimulation;

      const simulatedMatchResults = globalSimulation.summary.results
        .map(item => globalSimulation.career.globalFootballState?.competitions?.[item.competitionId]?.results
          ?.find(result => result.matchId === item.matchId))
        .filter(Boolean);
      const globalDevelopment = processGlobalPlayerDevelopment(globalSimulation.career, {
        ...dates,
        matchResults: simulatedMatchResults
      });
      if (!globalDevelopment.ok) return globalDevelopment;

      return {
        ...globalDevelopment,
        worldDevelopmentSummary: globalDevelopment.summary,
        administrationSummary: administration.summary,
        globalMarketSummary: globalMarket.summary,
        globalSimulationSummary: globalSimulation.summary
      };
    }

    function activateCareerWorld(career) {
      if (!career) return null;
      let savedCareer = career;
      if (!savedCareer.playerMarketState || savedCareer.worldVersion !== 1 || !savedCareer.clubFinanceState || !savedCareer.currentDate || !Array.isArray(savedCareer.dayHistory) || !isValidClubWorldState(savedCareer.clubWorldState)) {
        // Migração segura: carreiras antigas recebem uma fotografia única ao serem abertas.
        savedCareer = {
          ...savedCareer,
          worldVersion: 1,
          rosterSnapshotAt: savedCareer.createdAt ?? new Date().toISOString(),
          playerMarketState: savedCareer.playerMarketState ?? playerMarketEngine.exportState(),
          clubWorldState: createClubWorldState({ clubs: clubCatalog, managerClubId: savedCareer.clubId, savedState: savedCareer.clubWorldState, hasRoster: clubId => playerMarketEngine.hasRoster(clubId), getFinanceProfile: getClubFinanceProfile }),
          clubFinanceState: savedCareer.clubFinanceState ?? createClubFinance(getClubFinanceProfile(savedCareer.clubId) ?? { clubId: savedCareer.clubId }).exportState(),
          currentDate: savedCareer.currentDate ?? getCompetitionById(savedCareer.competitionId)?.startDate ?? `${savedCareer.season ?? 2027}-01-01`,
          dayHistory: Array.isArray(savedCareer.dayHistory) ? savedCareer.dayHistory : [],
          playerAvailability: savedCareer.playerAvailability && typeof savedCareer.playerAvailability === "object" ? savedCareer.playerAvailability : {}
        };
        const migrated = storage.save(savedCareer);
        if (migrated.ok) savedCareer = migrated.career;
      }
      if (!savedCareer.rankingsState || savedCareer.rankingsState.baselineYear !== 2027 ||
          !Array.isArray(savedCareer.rankingsState.conmebol) || savedCareer.rankingsState.conmebol.length === 0 ||
          !Array.isArray(savedCareer.rankingsState.cbf) || savedCareer.rankingsState.cbf.length === 0) {
        const previousRankings = savedCareer.rankingsState ?? {};
        const migratedRankings = storage.save({
          ...savedCareer,
          rankingsState: {
            ...createCareerRankingsState(OFFICIAL_2027_RANKING_BASE),
            ...previousRankings,
            baselineYear: 2027,
            cbf: Array.isArray(previousRankings.cbf) && previousRankings.cbf.length
              ? previousRankings.cbf : OFFICIAL_2027_RANKING_BASE.cbf,
            conmebol: Array.isArray(previousRankings.conmebol) && previousRankings.conmebol.length
              ? previousRankings.conmebol : OFFICIAL_2027_RANKING_BASE.conmebol,
            cbfSeasonRecords: Array.isArray(previousRankings.cbfSeasonRecords) ? previousRankings.cbfSeasonRecords : [],
            conmebolSeasonRecords: Array.isArray(previousRankings.conmebolSeasonRecords) ? previousRankings.conmebolSeasonRecords : []
          }
        });
        if (migratedRankings.ok) savedCareer = migratedRankings.career;
      }
      if (savedCareer.disciplineVersion !== 1) {
        const disciplineSeason = createCareerSeasonEngine(savedCareer);
        const rebuiltCareer = rebuildCareerDiscipline(savedCareer, disciplineSeason.getAvailableMatches());
        const migratedDiscipline = storage.save(rebuiltCareer);
        if (migratedDiscipline.ok) savedCareer = migratedDiscipline.career;
      }
      if (activeMarketCareerId !== savedCareer.id || !activeCareerMarket) {
        activeCareerMarket = createCareerMarket({
          career: savedCareer,
          storage,
          baseMarketEngine: playerMarketEngine
        });
        activeMarketEngine = activeCareerMarket.getEngine();
        activeMarketCareerId = savedCareer.id;
      }
      if (!activeCareerFinance || activeCareerFinance.getCareer().id !== savedCareer.id) {
        activeCareerFinance = createCareerFinance({ career: savedCareer, storage });
      } else {
        activeCareerFinance.refreshCareer(savedCareer);
      }
      // Registra contratos estimados para atletas do elenco inicial quando ainda não há vínculo financeiro.
      const registeredIds = new Set(activeCareerFinance.getContracts().filter(item => item.active !== false).map(item => item.playerId));
      const rosterPlayers = activeMarketEngine.getClubRoster(savedCareer.clubId).filter(player => player.currentClubId === savedCareer.clubId && player.rosterRole !== "owner" && !registeredIds.has(player.id));
      if (rosterPlayers.length) {
        const summary = activeCareerFinance.getSummary();
        const budget = summary.wageBudgetMonthly;
        const targetPayroll = Number.isFinite(budget) ? Math.floor(budget * 0.55) : 0;
        const pool = Number.isFinite(summary.wageBudgetAvailable) ? Math.max(0, Math.min(summary.wageBudgetAvailable, targetPayroll - (summary.monthlyWageBill ?? 0))) : 0;
        const weights = rosterPlayers.map(player => Math.max(1, 0.75 + (Number(player.overall) - 50) * 0.025));
        const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
        const contractStart = /^\d{4}-\d{2}-\d{2}$/.test(savedCareer.currentDate ?? "") ? savedCareer.currentDate : `${savedCareer.season ?? 2027}-01-01`;
        rosterPlayers.forEach((player, index) => {
          const monthlyWage = Math.max(1, Math.floor(pool * weights[index] / totalWeight));
          const hash = [...String(savedCareer.id) + ":" + String(player.id)].reduce((value, char) => (value * 31 + char.charCodeAt(0)) >>> 0, 0);
          const end = new Date(contractStart + "T12:00:00Z");
          end.setUTCFullYear(end.getUTCFullYear() + 1 + hash % 5);
          activeCareerFinance.registerContract({ playerId: player.id, playerName: player.name, monthlyWage, startDate: contractStart, endDate: end.toISOString().slice(0, 10), wageEstimated: true });
        });
        savedCareer = activeCareerFinance.getCareer();
      }
      if (!activePlayerMorale || activePlayerMoraleCareerId !== savedCareer.id) {
        activePlayerMorale = createCareerPlayerMorale({ career: savedCareer, storage });
        activePlayerMoraleCareerId = savedCareer.id;
      }
      if (!activeContractNegotiations || activeContractNegotiationsCareerId !== savedCareer.id) {
        activeContractNegotiations = createCareerContractNegotiations({ career: savedCareer, storage, finance: activeCareerFinance, getPlayer: playerId => activeMarketEngine?.getPlayer(playerId) ?? null, morale: activePlayerMorale });
        activeContractNegotiationsCareerId = savedCareer.id;
      }
      if (!activeCareerInbox || activeCareerInboxId !== savedCareer.id) {
        activeCareerInbox = createCareerInbox({ career: savedCareer, storage });
        activeCareerInboxId = savedCareer.id;
      }
      if (!activeManagerMorale || activeManagerMoraleCareerId !== savedCareer.id) {
        activeManagerMorale = createCareerManagerMorale({ career: savedCareer, storage });
        activeManagerMoraleCareerId = savedCareer.id;
      }
      if (!activeCareerTime || activeCareerTime.getCareer().id !== savedCareer.id) {
        let cachedGlobalCalendar = null;
        let cachedGlobalCalendarKey = "";
        activeCareerTime = createCareerTime({
          career: savedCareer,
          storage,
          getMatches: () => {
            const latest = storage.get(savedCareer.id) ?? savedCareer;
            return getCareerSchedule(latest);
          },
          getCalendarEvents: (date, careerOverride) => {
            const latest = careerOverride ?? storage.get(savedCareer.id) ?? savedCareer;
            const key = [
              latest.currentDate,
              latest.updatedAt,
              latest.globalFootballState?.updatedAt,
              latest.matchResults?.length ?? 0
            ].join("|");
            if (!cachedGlobalCalendar || key !== cachedGlobalCalendarKey) {
              cachedGlobalCalendar = buildCareerGlobalCalendar(latest);
              cachedGlobalCalendarKey = key;
            }
            return cachedGlobalCalendar.getEventsOnDate(date);
          },
          processAdvancement: processCareerWorldAdvancement
        });
      }
      return savedCareer;
    }


    function getCareerAvailability(career, matchDate) {
      const players = activeMarketEngine?.getSelectablePlayers(career.clubId) ?? [];
      return Object.fromEntries(players.map(player => [player.id, getCareerPlayerAvailability(career, player.id, matchDate)]).filter(([, status]) => status));
    }

    function getMatchUnavailableStarters(career, matchId) {
      if (!career) return [];
      const match = createCareerMatchSeasonEngine(career, getCareerSchedule(career).find(item => item.id === matchId) ?? { id: matchId }).getAvailableMatches().find(item => item.id === matchId);
      if (!match) return [];
      const players = activeMarketEngine?.getSelectablePlayers(career.clubId) ?? [];
      const preparation = career.matchPreparations?.[matchId] ?? createMatchPreparation({ players: getAvailableMatchPlayers(players, career, match.date) });
      return getUnavailableStartingPlayers(preparation, players, career, match.date);
    }

    function requireRelatedRosterForMatch(career, matchId) {
      if (!career || !activeMarketEngine) return null;
      const match = getCareerSchedule(career).find(item => item.id === matchId);
      if (!match) return null;
      const allPlayers = activeMarketEngine.getSelectablePlayers(career.clubId);
      const relatedCheck = validateRelatedMatchRoster(allPlayers, career.squadRelatedPlayerIds);
      if (!relatedCheck.ok) {
        window.alert(relatedCheck.message + " Acesse Meu Elenco > Plantel e relacione de 20 a 25 atletas, incluindo pelo menos 2 goleiros.");
        render("career-area-squad-plantel");
        return null;
      }
      const availablePlayers = getAvailableMatchPlayers(relatedCheck.players, career, match.date);
      if (availablePlayers.length < 11) {
        window.alert("Há menos de 11 jogadores relacionados disponíveis para esta partida. Confira lesões e suspensões em Meu Elenco > Plantel.");
        render("career-area-squad-plantel");
        return null;
      }
      return { match, allPlayers, relatedPlayers: relatedCheck.players, availablePlayers };
    }

    function showUnavailableStartersDialog(matchId, unavailable) {
      const dialog = document.createElement("div");
      dialog.className = "career-time-backdrop";
      dialog.dataset.unavailableStartersDialog = "true";
      const rows = unavailable.map(item => '<li class="match-unavailable-item"><strong>' + escapeHtml(item.name) + '</strong><span>' + escapeHtml(item.position) + ' • GER ' + escapeHtml(item.overall ?? "—") + '</span><small>' + (item.status === "injured" ? "LESÃO" : "SUSPENSÃO") + ' — ' + escapeHtml(item.reason) + '</small></li>').join("");
      dialog.innerHTML = '<section class="career-time-dialog match-unavailable-dialog" role="dialog" aria-modal="true" aria-labelledby="match-unavailable-title"><p class="eyebrow">ATENÇÃO • ESCALAÇÃO</p><h3 id="match-unavailable-title">Titular(es) indisponível(is)</h3><p>Não é possível iniciar ou simular a partida enquanto houver jogador lesionado ou suspenso entre os 11 titulares.</p><ul class="match-unavailable-list">' + rows + '</ul><p>Faça a substituição manualmente no pré-jogo. Nenhum jogador será trocado automaticamente.</p><div class="career-time-actions"><button type="button" class="primary-button" data-go-match-preparation="' + escapeHtml(matchId) + '">Ir para a preparação</button></div></section>';
      root.append(dialog);
    }

    function showMatchPreparationIssuesDialog(matchId, relatedCheck, unavailable, lineupCheck) {
      const sections = [];
      if (!relatedCheck.ok) sections.push('<div class="match-preparation-issue"><strong>Lista de relacionados incompleta</strong><p>' + escapeHtml(relatedCheck.message) + '</p><small>' + relatedCheck.count + ' atletas relacionados • ' + relatedCheck.goalkeepers + ' goleiros</small></div>');
      if (unavailable.length) {
        const rows = unavailable.map(item => '<li class="match-unavailable-item"><strong>' + escapeHtml(item.name) + '</strong><span>' + escapeHtml(item.position) + ' • GER ' + escapeHtml(item.overall ?? "—") + '</span><small>' + (item.status === "injured" ? "LESÃO" : "SUSPENSÃO") + ' — ' + escapeHtml(item.reason) + '</small></li>').join("");
        sections.push('<div class="match-preparation-issue"><strong>Titular(es) indisponível(is)</strong><p>Retire da escalação os atletas abaixo antes de iniciar a partida.</p><ul class="match-unavailable-list">' + rows + '</ul></div>');
      }
      if (relatedCheck.ok && !unavailable.length && lineupCheck && !lineupCheck.ok) sections.push('<div class="match-preparation-issue"><strong>Escalação incompleta</strong><p>' + escapeHtml(lineupCheck.message) + '</p></div>');
      const dialog = document.createElement("div");
      dialog.className = "career-time-backdrop";
      dialog.dataset.matchPreparationIssuesDialog = "true";
      dialog.innerHTML = '<section class="career-time-dialog match-unavailable-dialog match-preparation-issues-dialog" role="dialog" aria-modal="true" aria-labelledby="match-preparation-issues-title"><p class="eyebrow">ATENÇÃO • PREPARAÇÃO</p><h3 id="match-preparation-issues-title">Não é possível iniciar a partida</h3><p>Confira e corrija as pendências abaixo. Nenhum atleta será substituído automaticamente.</p>' + sections.join("") + '<div class="career-time-actions"><button type="button" class="primary-button" data-go-match-preparation="' + escapeHtml(matchId) + '">Voltar à preparação</button></div></section>';
      root.append(dialog);
    }

    function showContractMessages(items = []) {
      if (!items.length) return;
      const message = items[items.length - 1];
      const player = activeMarketEngine?.getPlayer(message.playerId);
      const photoUrl = message.playerPhotoUrl ?? player?.photoUrl;
      const portrait = renderCareerPlayerPortrait(player ?? { id: message.playerId, name: message.playerName }, photoUrl);
      const dialog = document.createElement("div");
      dialog.className = "career-time-backdrop";
      dialog.dataset.contractMessageDialog = "true";
      dialog.innerHTML = '<section class="career-time-dialog contract-message-dialog" role="dialog" aria-modal="true" aria-labelledby="contract-message-title">' +
        '<p class="eyebrow">CENTRAL DE MENSAGENS • CONTRATOS</p><div class="contract-message-card contract-message-' + escapeHtml(message.tone ?? "neutral") + '">' + portrait +
        '<div class="contract-message-copy"><div class="contract-message-meta"><strong>' + escapeHtml(message.playerName) + '</strong><span>' + escapeHtml(formatCareerDate(message.date, { day: "2-digit", month: "short" })) + '</span></div>' +
        '<h5 id="contract-message-title">' + escapeHtml(message.title) + '</h5><p>' + escapeHtml(message.body) + '</p></div></div>' +
        '<div class="career-time-actions"><button type="button" class="secondary-button" data-close-contract-message>Fechar</button><button type="button" class="primary-button" data-contract-message-open="' + escapeHtml(message.playerId) + '" data-contract-message-id="' + escapeHtml(message.id) + '">Ver negociação</button></div></section>';
      root.append(dialog);
    }

    function applyCareerMorale(players = []) {
      return players.map(player => applyPlayerMorale(player, activePlayerMorale?.get(player.id, player) ?? 70));
    }

    function careerWorldSnapshot() {
      return activeMarketEngine?.exportState() ?? playerMarketEngine.exportState();
    }

    function optionList(items, placeholder) {
      return `<option value="">${escapeHtml(placeholder)}</option>` + items.map(item =>
        `<option value="${escapeHtml(item.id)}">${escapeHtml(item.name)}</option>`
      ).join("");
    }

    function countryOptions(continentId) {
      return getCountriesForContinent(continentId);
    }

    function playableCompetitionOptions(countryId) {
      return getPlayableCompetitionsForCountry(countryId);
    }

    function clubOptions(competitionId) {
      const clubs = getClubsForCompetition(competitionId);
      return clubs;
    }
    const careerContinentGroups = [
      {id:"africa",name:"África",icon:"🌍",confederation:"CAF"},
      {id:"north-america",name:"América Central e Norte",icon:"🌎",confederation:"CONCACAF"},
      {id:"south-america",name:"América do Sul",icon:"🌎",confederation:"CONMEBOL"},
      {id:"asia",name:"Ásia",icon:"🌏",confederation:"AFC"},
      {id:"europe",name:"Europa",icon:"🌍",confederation:"UEFA"},
      {id:"oceania",name:"Oceania",icon:"🌏",confederation:"OFC"}
    ];
    const countryFlags={algeria:"🇩🇿",egypt:"🇪🇬",morocco:"🇲🇦","south-africa":"🇿🇦",tunisia:"🇹🇳","costa-rica":"🇨🇷","el-salvador":"🇸🇻",guatemala:"🇬🇹",honduras:"🇭🇳",panama:"🇵🇦",canada:"🇨🇦","united-states":"🇺🇸",mexico:"🇲🇽",argentina:"🇦🇷",bolivia:"🇧🇴",brazil:"🇧🇷",chile:"🇨🇱",colombia:"🇨🇴",ecuador:"🇪🇨",paraguay:"🇵🇾",peru:"🇵🇪",uruguay:"🇺🇾",venezuela:"🇻🇪","saudi-arabia":"🇸🇦",china:"🇨🇳","south-korea":"🇰🇷",uae:"🇦🇪",japan:"🇯🇵",germany:"🇩🇪",belgium:"🇧🇪",scotland:"🏴",spain:"🇪🇸",france:"🇫🇷",netherlands:"🇳🇱",england:"🏴",italy:"🇮🇹",portugal:"🇵🇹",turkey:"🇹🇷",australia:"🇦🇺","new-zealand":"🇳🇿"};
    const careerContinentIdByConfederation={CAF:"africa",CONCACAF:"north-america",CONMEBOL:"south-america",AFC:"asia",UEFA:"europe",OFC:"oceania"};
    function countriesForGroup(id){const g=careerContinentGroups.find(x=>x.id===id);return g?getFifaAssociationsByConfederation(g.confederation).map(item=>{const legacy=getCountryById(item.id);return legacy??{id:item.id,name:item.displayName,competitions:[]};}):[];}
    function normalizeCompetitionName(value){return String(value??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");}
    function renderCareerSelectionHierarchy(){
      const g=careerContinentGroups.find(x=>x.id===selectedContinentGroupId);
      const countries=g?countriesForGroup(g.id):[];
      const playable=selectedCountryId?playableCompetitionOptions(selectedCountryId):[];
      const pathways=selectedCountryId?getContinentalPathwaysForAssociation(selectedCountryId):[];
      const nationalCatalog=selectedCountryId?getCompetitionsForCountry(selectedCountryId):[];
      const clubs=selectedCompetitionId?clubOptions(selectedCompetitionId):[];
      const countryName=getCountryById(selectedCountryId)?.name??getFifaAssociationById(selectedCountryId)?.displayName??"";
      const continentSummary=g?`<div class="career-choice-summary"><span>${g.icon}</span><strong>${escapeHtml(g.name)}</strong><button type="button" class="career-choice-edit" data-career-edit="continent">Alterar</button></div>`:"";
      const countrySummary=selectedCountryId?`<div class="career-choice-summary"><span>${countryFlags[selectedCountryId]??getFifaAssociationFlag(selectedCountryId)}</span><strong>${escapeHtml(countryName)}</strong><button type="button" class="career-choice-edit" data-career-edit="country">Alterar</button></div>`:"";
      const competitionSummary=selectedCompetitionId?`<div class="career-choice-summary"><span>🏆</span><strong>${escapeHtml(getCompetitionById(selectedCompetitionId)?.shortName??selectedCompetitionId)}</strong><button type="button" class="career-choice-edit" data-career-edit="competition">Alterar</button></div>`:"";
      const clubSummary=selectedClubId?`<div class="career-choice-summary"><span>🛡️</span><strong>${escapeHtml(getClubById(selectedClubId)?.name??selectedClubId)}</strong><button type="button" class="career-choice-edit" data-career-edit="club">Alterar</button></div>`:"";
      const competitionCards=[
        ...playable.map(x=>{const comp=getCompetitionById(x.id),mark=(comp?.shortName??x.name).split(/\s+/).slice(0,2).map(w=>w[0]??"").join("").toUpperCase();return `<button type="button" class="career-choice-card career-competition-card ${selectedCompetitionId===x.id?"is-selected":""}" data-career-competition="${x.id}" aria-pressed="${selectedCompetitionId===x.id}"><span class="career-competition-mark">${escapeHtml(mark||"🏆")}</span><strong>${escapeHtml(comp?.shortName??x.name)}</strong><small>${comp?.season??"Temporada"} • ${comp?.participantCount??"—"} clubes</small><span class="career-competition-status is-playable">Jogável</span></button>`;}),
        ...pathways.filter(item=>!playable.some(x=>x.name===item.name||x.id===item.id||normalizeCompetitionName(x.name)===normalizeCompetitionName(item.name)||normalizeCompetitionName(getCompetitionById(x.id)?.shortName)===normalizeCompetitionName(item.name))).map(item=>`<article class="career-choice-card career-competition-card is-planned" aria-disabled="true"><span class="career-competition-mark">🏆</span><strong>${escapeHtml(item.name)}</strong><small>${escapeHtml(item.continentalCompetition)} • ${item.qualificationPath==="national-champion"?"Campeão nacional":item.qualificationPath==="cup-winner"?"Campeão da copa nacional":item.qualificationPath==="league-positions"?"Classificação pela liga":item.qualificationPath==="regional-qualifier"?"Classificação intermediária":"Classificação nacional"}</small><span class="career-competition-status is-planned-label">Planejada • indisponível</span></article>`),
        ...nationalCatalog.filter(item=>item.status==="planned"&&!playable.some(x=>x.id===item.id||x.name===item.name)&&!pathways.some(path=>path.id===item.id||path.name===item.name||normalizeCompetitionName(path.name)===normalizeCompetitionName(item.name))).map(item=>`<article class="career-choice-card career-competition-card is-planned" aria-disabled="true"><span class="career-competition-mark">🏆</span><strong>${escapeHtml(item.name)}</strong><small>Competição nacional • ${selectedCountryId==="russia"?"sem classificação UEFA":"planejada para implementação"}</small><span class="career-competition-status is-planned-label">Planejada • indisponível</span></article>`)
      ];
      return `
      <section class="career-choice-section"><div class="career-choice-heading"><span class="career-selection-number">01</span><div><strong>Continente</strong><small>Escolha onde deseja começar.</small></div></div>${careerSelectionStep==="continent"?`<div class="career-choice-grid career-continent-grid">${careerContinentGroups.map(x=>`<button type="button" class="career-choice-card career-continent-card ${selectedContinentGroupId===x.id?"is-selected":""}" data-career-continent="${x.id}" aria-pressed="${selectedContinentGroupId===x.id}"><span class="career-continent-icon">${x.icon}</span><strong>${x.name}</strong><small>${getFifaAssociationsByConfederation(x.confederation).length} associações</small></button>`).join("")}</div>`:continentSummary}</section>
      ${g&&careerSelectionStep!=="continent"?`<section class="career-choice-section"><div class="career-choice-heading"><span class="career-selection-number">02</span><div><strong>País</strong><small>${g.name}</small></div></div>${careerSelectionStep==="country"?`<div class="career-choice-grid career-country-grid">${countries.map(x=>`<button type="button" class="career-choice-card career-country-card ${selectedCountryId===x.id?"is-selected":""}" data-career-country="${x.id}" aria-pressed="${selectedCountryId===x.id}"><span class="career-country-flag">${countryFlags[x.id]??getFifaAssociationFlag(x.id)}</span><strong>${escapeHtml(x.name)}</strong></button>`).join("")}</div>`:countrySummary}</section>`:""}
      ${selectedCountryId&&careerSelectionStep!=="continent"&&careerSelectionStep!=="country"?`<section class="career-choice-section"><div class="career-choice-heading"><span class="career-selection-number">03</span><div><strong>Escolha a competição</strong><small>${escapeHtml(countryName)} • ligas e copas nacionais</small></div></div>${careerSelectionStep==="competition"?competitionCards.length?`<div class="career-choice-grid career-competition-grid">${competitionCards.join("")}</div><p class="career-choice-empty">As competições planejadas aparecem desabilitadas. Somente as identificadas como jogáveis podem ser escolhidas.</p>`:`<p class="career-choice-empty">Ainda não há competições cadastradas para este país.</p>`:competitionSummary}</section>`:""}
      ${selectedCompetitionId&&(careerSelectionStep==="club"||careerSelectionStep==="complete")?`<section class="career-choice-section"><div class="career-choice-heading"><span class="career-selection-number">04</span><div><strong>Escolha seu clube</strong><small>${clubs.length} clubes disponíveis</small></div></div>${careerSelectionStep==="complete"?clubSummary:clubs.length?`<div class="career-choice-grid career-club-grid">${clubs.map(x=>`<button type="button" class="career-choice-card career-club-card ${selectedClubId===x.id?"is-selected":""}" data-career-club="${x.id}" aria-pressed="${selectedClubId===x.id}">${renderClubCrest(x.id,{className:"career-choice-crest"})}<strong>${escapeHtml(x.name)}</strong></button>`).join("")}</div>`:`<p class="career-choice-empty">Nenhum clube disponível nesta competição.</p>`}</section>`:selectedCompetitionId?clubSummary:""}
      `;
    }
    function renderSavedCareers() {
      const careers = storage.list();
      const storageStatus = storage.getStatus();
      if (storageStatus.corrupted) return `<section class="system-panel" id="saved-careers-panel"><div class="section-heading"><h2>Proteção dos salvamentos</h2></div><p class="career-choice-empty">O arquivo local de carreiras não pôde ser lido. Para proteger seu progresso, a criação e a gravação de novas carreiras foram bloqueadas. Não limpe os dados do navegador.</p></section>`;
      const recoveryNotice = storageStatus.recoveredFromBackup ? `<p class="career-choice-empty" role="status">Uma cópia de segurança foi restaurada. Confira suas carreiras antes de continuar.</p>` : "";
      return `<section class="system-panel" id="saved-careers-panel">${recoveryNotice}<div class="section-heading"><h2>Minhas carreiras • 5 espaços</h2></div><div class="saved-career-list">${[1,2,3,4,5].map(slot => {
        const career = careers.find(item => item.slot === slot);
        if (!career) return `<article class="saved-career"><div><strong>Espaço ${slot} • Disponível</strong><p>Crie uma nova carreira neste espaço.</p></div><span class="career-muted">Vazio</span></article>`;
        const competition = getCompetitionById(career.competitionId);
        const club = getClubById(career.clubId);
        return `<article class="saved-career"><div><strong>Espaço ${slot} • ${escapeHtml(career.managerName)}</strong><p>${escapeHtml(club?.name ?? "Clube não encontrado")} • ${escapeHtml(competition?.shortName ?? "Competição")} 2027</p></div><button type="button" class="secondary-button" data-continue-career="${escapeHtml(career.id)}">Abrir</button><button type="button" class="secondary-button" data-delete-career="${escapeHtml(career.id)}">Apagar</button></article>`;
      }).join("")}</div><p class="career-muted">Cada espaço guarda uma carreira independente neste aparelho.</p></section>`;
    }

    function render(view = currentView) {
      if (view === "career-area-calendar" && currentView !== view) calendarMonthOffset = 0;
      if (view !== "career-live-match" && liveMatchController) { liveMatchController.dispose(); liveMatchController = null; }
      currentView = view;
      const currentCareer = selectedCareerId ? storage.get(selectedCareerId) : null;
      const selectedCompetition = currentCareer ? getCompetitionById(currentCareer.competitionId) : null;
      const selectedClub = currentCareer ? getClubById(currentCareer.clubId) : null;
      const needsSeasonData = Boolean(currentCareer && ["dashboard", "active", "career-area-overview", "career-area-calendar", "career-area-competitions"].includes(view));
      const season = needsSeasonData ? createCareerSeasonEngine(currentCareer) : null;
      const groups = season?.getGroups() ?? [];
      const standingsHtml = view === "career-area-competitions" && season ? groups.map(group => `
        <div class="standings-group">
          <h3>${escapeHtml(group.name)}</h3>
          <div class="standings-scroll"><table class="standings-table"><thead><tr><th>#</th><th>Clube</th><th>J</th><th>V</th><th>E</th><th>D</th><th>SG</th><th>Pts</th></tr></thead><tbody>
            ${season.getStandings(group.id).map((row, index) => `<tr class="${row.clubId === currentCareer.clubId ? "user-club" : ""}"><td>${index + 1}</td><td>${escapeHtml(row.clubName)}</td><td>${row.played}</td><td>${row.wins}</td><td>${row.draws}</td><td>${row.losses}</td><td>${row.goalDifference}</td><td><strong>${row.points}</strong></td></tr>`).join("")}
          </tbody></table></div>
        </div>`).join("") : "";
      const competitionStatsHtml = view === "career-area-competitions" && typeof season?.getStatistics === "function" ? (() => {
        const stats = season.getStatistics();
        const scorers = season.getTopScorers(10);
        return `<section class="season-panel"><p class="eyebrow">ESTATÍSTICAS DA SÉRIE A</p>
          <div class="overview-quick-grid">
            <article><small>PARTIDAS</small><strong>${stats.matchesPlayed}/${stats.totalMatches}</strong></article>
            <article><small>GOLS</small><strong>${stats.goals}</strong></article>
            <article><small>MÉDIA DE GOLS</small><strong>${stats.averageGoalsPerMatch.toFixed(2)}</strong></article>
            <article><small>FINALIZAÇÕES</small><strong>${stats.shots}</strong></article>
            <article><small>NO ALVO</small><strong>${stats.shotsOnTarget}</strong></article>
            <article><small>CARTÕES</small><strong>${stats.yellowCards} amarelos • ${stats.redCards} vermelhos</strong></article>
          </div>
          <h3>Artilharia</h3>
          ${scorers.length ? `<div class="standings-scroll"><table class="standings-table"><thead><tr><th>#</th><th>Jogador</th><th>Clube</th><th>Gols</th></tr></thead><tbody>${scorers.map((row, index) => `<tr><td>${index + 1}</td><td>${escapeHtml(row.playerName)}</td><td>${escapeHtml(getClubById(row.clubId)?.name ?? row.clubName)}</td><td><strong>${row.goals}</strong></td></tr>`).join("")}</tbody></table></div>` : `<p class="career-muted">A artilharia será preenchida conforme as partidas forem simuladas e os gols tiverem autoria registrada.</p>`}
          <p class="career-muted">A artilharia usa os lances individuais das partidas simuladas. Resultados inseridos manualmente atualizam a tabela e os gols do campeonato, mas não atribuem gols a jogadores. Vagas continentais aguardam a confirmação do regulamento oficial de 2027.</p>
        </section>`;
      })() : "";
      const fixtureGroups = view === "career-area-calendar" && season ? [...new Set(season.getFixtures().map(match => match.round))].map(round => ({
        round,
        matches: season.getFixtures().filter(match => match.round === round)
      })) : [];
      const globalSavedResults = Object.values(currentCareer?.globalFootballState?.competitions ?? {}).flatMap(item => Array.isArray(item?.results) ? item.results : []);
      const savedResultById = new Map([...globalSavedResults, ...(currentCareer?.matchResults ?? [])].map(result => [result.matchId, result]));
      const resultForm = (match, result = null) => `<details class="match-entry"><summary>${result ? "Editar placar" : "Registrar placar"}</summary><form class="match-result-form" data-match-result="${escapeHtml(match.id)}"><label>Placar da partida</label><div class="score-inputs"><input name="homeGoals" type="number" min="0" max="99" inputmode="numeric" placeholder="Casa" aria-label="Gols do mandante" value="${result?.homeGoals ?? match.homeGoals ?? ""}" required><span>x</span><input name="awayGoals" type="number" min="0" max="99" inputmode="numeric" placeholder="Fora" aria-label="Gols do visitante" value="${result?.awayGoals ?? match.awayGoals ?? ""}" required></div><details><summary>Pênaltis (somente em caso de empate)</summary><div class="score-inputs"><input name="homePenalties" type="number" min="0" max="99" inputmode="numeric" placeholder="Casa" aria-label="Pênaltis do mandante" value="${result?.homePenalties ?? ""}"><span>x</span><input name="awayPenalties" type="number" min="0" max="99" inputmode="numeric" placeholder="Fora" aria-label="Pênaltis do visitante" value="${result?.awayPenalties ?? ""}"></div></details><details><summary>Cartões da partida (opcional)</summary><div class="score-inputs"><label>Amarelos casa<input name="homeYellowCards" type="number" min="0" max="30" value="${result?.homeYellowCards ?? 0}"></label><label>Amarelos fora<input name="awayYellowCards" type="number" min="0" max="30" value="${result?.awayYellowCards ?? 0}"></label><label>Vermelhos casa<input name="homeRedCards" type="number" min="0" max="10" value="${result?.homeRedCards ?? 0}"></label><label>Vermelhos fora<input name="awayRedCards" type="number" min="0" max="10" value="${result?.awayRedCards ?? 0}"></label></div></details><button class="secondary-button" type="submit">${result ? "Atualizar resultado" : "Salvar resultado"}</button></form></details>`;
      const fixtureHtml = view === "career-area-calendar" ? fixtureGroups.map(group => {
        const firstMatch = group.matches[0];
        const dateLabel = firstMatch?.date
          ? new Date(`${firstMatch.date}T12:00:00`).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })
          : "";
        return `<div class="fixture-round"><h3>Rodada ${group.round} ${dateLabel ? `• ${dateLabel}` : ""}</h3>${group.matches.map(match => {
          const home = getClubById(match.home)?.name ?? match.home;
          const away = getClubById(match.away)?.name ?? match.away;
          const result = savedResultById.get(match.id) ?? null;
          const eventsHtml = result?.simulation?.events?.length
            ? `<details class="match-events"><summary>Ver lances da partida</summary><ol>${result.simulation.events.map(item => `<li><strong>${item.minute}'</strong> ${escapeHtml(item.description)}</li>`).join("")}</ol><p class="career-muted">Finalizações: ${result.simulation.stats.homeShots} x ${result.simulation.stats.awayShots} • No alvo: ${result.simulation.stats.homeShotsOnTarget} x ${result.simulation.stats.awayShotsOnTarget}</p><p class="career-muted">Força dos elencos: ${result.simulation.teamStrengths?.home?.strength ?? "—"} x ${result.simulation.teamStrengths?.away?.strength ?? "—"} • Base: melhores 11 disponíveis; jogadores sem nota usam referência provisória 70.</p></details>`
            : "";
          const simulateLabel = result?.simulation ? "Simular novamente" : result ? "Gerar simulação (substitui placar)" : "Simular partida";
          return `<div class="fixture-row"><span>${escapeHtml(home)}</span><strong>${match.status === "played" ? `${match.homeGoals} x ${match.awayGoals}` : "x"}</strong><span>${escapeHtml(away)}</span></div>${eventsHtml}<button type="button" class="secondary-button simulate-match-button" data-simulate-match="${escapeHtml(match.id)}">${simulateLabel}</button>${resultForm(match, result)}`;
        }).join("")}</div>`;
      }).join("") : "";
      const calendarAnchor = currentCareer?.currentDate ?? "2027-01-01";
      const calendarCursor = new Date(calendarAnchor + "T12:00:00Z");
      calendarCursor.setUTCDate(1);
      calendarCursor.setUTCMonth(calendarCursor.getUTCMonth() + calendarMonthOffset);
      const calendarYear = calendarCursor.getUTCFullYear();
      const calendarMonth = calendarCursor.getUTCMonth() + 1;
      const calendarFixtures = view === "career-area-calendar" && currentCareer
        ? getCareerSchedule(currentCareer).filter(match => String(match.date ?? "").startsWith(
            String(calendarYear).padStart(4, "0") + "-" + String(calendarMonth).padStart(2, "0")
          ))
        : [];
      const monthlyGrid = buildCalendarMonth(calendarYear, calendarMonth, calendarFixtures);
      const monthLabel = calendarCursor.toLocaleDateString("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" });
      const monthlyCalendarHtml = monthlyGrid.weeks.map(week => '<div class="career-month-week">' + week.map(cell => {
        if (!cell) return '<div class="career-month-day is-empty" aria-hidden="true"></div>';
        const dayEvents = cell.events.map(match => {
          const opponentId = match.home === currentCareer.clubId ? match.away : match.home;
          const homeAway = match.home === currentCareer.clubId ? "C" : "F";
          const opponentName = getClubById(opponentId)?.name ?? opponentId;
          const competitionName = match.competitionShortName ?? match.competitionName ?? getCompetitionById(match.competitionId)?.shortName ?? "Jogo";
          const result = getCareerMatchResult(currentCareer, match.id, match);
          const score = result ? (match.home === currentCareer.clubId ? result.homeGoals + " x " + result.awayGoals : result.awayGoals + " x " + result.homeGoals) : "";
          return '<div class="career-month-event career-month-match" title="' + escapeHtml(competitionName + " • " + opponentName + " • " + (homeAway === "C" ? "Casa" : "Fora")) + '"><span class="career-month-home-away">' + homeAway + '</span>' + renderClubCrest(opponentId, { className: "career-month-opponent-crest" }) + '<span class="career-month-event-copy"><strong>' + escapeHtml(opponentName) + '</strong><small>' + escapeHtml(competitionName) + (score ? " • " + escapeHtml(score) : "") + '</small></span></div>';
        }).join("");
        const market = cell.transferWindow ? '<div class="career-month-market" title="' + escapeHtml(cell.transferWindow.label) + '">🤝🏼</div>' : "";
        return '<button type="button" class="career-month-day' + (cell.date === currentCareer?.currentDate ? ' is-today' : '') + '" data-calendar-day="' + cell.date + '" aria-label="Ver compromissos de ' + cell.day + '"><span class="career-month-day-number">' + cell.day + '</span>' + market + '<div class="career-month-events">' + dayEvents + '</div></button>';
      }).join("") + '</div>').join("");
      const monthlyCalendarPanel = '<section class="season-panel career-month-calendar"><div class="career-month-heading"><div><p class="eyebrow">CALENDÁRIO GLOBAL</p><h3>' + escapeHtml(monthLabel) + '</h3></div><div class="career-month-navigation"><button type="button" class="secondary-button" data-calendar-month-shift="-1" aria-label="Mês anterior">‹</button><button type="button" class="secondary-button" data-calendar-month-shift="1" aria-label="Próximo mês">›</button></div></div><div class="career-month-weekdays">' + monthlyGrid.weekdays.map(day => '<span>' + day + '</span>').join("") + '</div><div class="career-month-grid">' + monthlyCalendarHtml + '</div><p class="career-month-legend"><span>🤝🏼 Mercado aberto</span><span>C = Casa</span><span>F = Fora</span></p><p class="career-muted">Os jogos exibidos pertencem às competições em que seu clube está inscrito. A agenda mantém os compromissos de cada torneio na mesma linha do tempo.</p></section>';
      const progress = view === "career-area-competitions" ? season?.getProgress() ?? null : null;
      const progressHtml = progress ? progress.phases.map(phase => {
        const stateLabel = phase.state === "completed" ? "Concluída" : phase.state === "in-progress" ? "Em andamento" : phase.state === "awaiting-tiebreak" ? "Aguardando desempate" : phase.matches.length ? "Programada" : "Aguardando fase anterior";
        const matches = phase.matches.map(match => {
          const home = getClubById(match.home)?.name ?? match.home;
          const away = getClubById(match.away)?.name ?? match.away;
          const result = savedResultById.get(match.id);
          const score = result && Number.isInteger(result.homeGoals) && Number.isInteger(result.awayGoals)
            ? `${result.homeGoals} x ${result.awayGoals}${Number.isInteger(result.homePenalties) ? ` (pênaltis ${result.homePenalties} x ${result.awayPenalties})` : ""}`
            : "x";
          const date = match.date ? new Date(`${match.date}T12:00:00`).toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit"}) : "";
          return `<div class="fixture-row"><span>${escapeHtml(home)}</span><strong>${score}</strong><span>${escapeHtml(away)}</span></div>${resultForm(match, result)}<small class="career-muted">${date ? `Data simulada: ${date}` : ""}${match.round ? ` • Rodada ${match.round}` : ""}${match.leg ? ` • Jogo ${match.leg}` : ""}</small>`;
        }).join("");
        const groupXTable = phase.standings ? `<div class="standings-scroll"><table class="standings-table"><thead><tr><th>#</th><th>Clube</th><th>J</th><th>Pts</th></tr></thead><tbody>${phase.standings.map((row,index)=>`<tr><td>${index+1}</td><td>${escapeHtml(getClubById(row.clubId)?.name??row.clubName)}</td><td>${row.played}</td><td><strong>${row.points}</strong></td></tr>`).join("")}</tbody></table></div>` : "";
        const champion = phase.champion ? `<p class="career-muted">Campeão: <strong>${escapeHtml(getClubById(phase.champion)?.name??phase.champion)}</strong></p>` : "";
        return `<div class="fixture-round"><h3>${escapeHtml(phase.name)} <small>• ${stateLabel}</small></h3>${matches || `<p class="career-muted">${escapeHtml(phase.note ?? "Os participantes serão definidos automaticamente quando a fase anterior terminar.")}</p>`}${groupXTable}${champion}</div>`;
      }).join("") : "";
      if (currentCareer && (!activeCareerFinance || activeCareerFinance.getCareer().id !== currentCareer.id)) activateCareerWorld(currentCareer);
      const marketPanel = view === "career-area-market" && currentCareer && activeMarketEngine
        ? renderCareerMarketPanel({
            career: currentCareer,
            engine: activeMarketEngine,
            market: activeCareerMarket,
            transactions: activeCareerMarket?.getTransactions() ?? [],
            offers: currentCareer.globalMarketState?.offers ?? [],
            globalTransactions: currentCareer.globalMarketState?.transactions ?? [],
            getClubName: clubId => getClubById(clubId)?.name ?? clubId
          })
        : "";
      const squadPanel = view === "career-area-squad-plantel" && currentCareer && activeMarketEngine ? renderCareerSquadPanel({ career: currentCareer, engine: activeMarketEngine, getClubName: clubId => getClubById(clubId)?.name ?? clubId }) : "";
      const financePanel = view === "career-area-finance" && currentCareer && activeCareerFinance
        ? renderCareerFinancePanel({ career: currentCareer, finance: activeCareerFinance, engine: activeMarketEngine })
        : "";
      const rankingsPanel = view === "career-area-rankings" && currentCareer
        ? renderCareerRankingsPanel({ career: currentCareer, getClubName: clubId => getClubById(clubId)?.name ?? clubId })
        : "";
      const trainingEngine = view === "career-area-squad-training" && currentCareer?.playerMarketState ? createPlayerMarketEngine([], currentCareer.playerMarketState) : activeMarketEngine;
      const trainingPanel = view === "career-area-squad-training" && currentCareer && trainingEngine ? renderCareerTrainingPanel({ career: currentCareer, engine: trainingEngine, getClubName: id => getClubById(id)?.name ?? id }) : "";
       const contractsPanel = view === "career-area-squad-contracts" && currentCareer && activeCareerFinance && activeMarketEngine
        ? renderCareerContractsPanel({ career: currentCareer, finance: activeCareerFinance, engine: activeMarketEngine, currentDate: activeCareerTime?.getCurrentDate() ?? currentCareer.currentDate, morale: activePlayerMorale, messages: [] })
        : "";
      const inboxPanel = currentCareer && activeCareerInbox ? renderCareerInboxPanel({ inbox: activeCareerInbox, archived: view === "career-area-inbox-archived" }) : "";
      const managerMorale = currentCareer && activeManagerMorale ? activeManagerMorale.getProfile() : null;
      const managerJourney = currentCareer ? createManagerJourney({ career: currentCareer, storage, clubs: clubCatalog, hasRoster: id => playerMarketEngine.hasRoster(id) }) : null;
      const managerJourneyProfile = managerJourney?.getProfile() ?? null;
      const managerJourneyPanel = view === "career-area-board" && currentCareer && managerJourneyProfile ? `
        <section class="season-panel manager-career-profile">
          <p class="eyebrow">CARREIRA DO TREINADOR</p>
          <div class="manager-career-rating"><div><small>REPUTAÇÃO</small><strong>${managerJourneyProfile.reputation}/100</strong></div><span>${managerJourneyProfile.dismissed ? "SEM CLUBE" : escapeHtml(managerJourneyProfile.currentClubName)}</span></div>
          <div class="overview-quick-grid"><article><small>JOGOS</small><strong>${managerJourneyProfile.matches}</strong></article><article><small>VITÓRIAS</small><strong>${managerJourneyProfile.wins}</strong></article><article><small>EMPATES</small><strong>${managerJourneyProfile.draws}</strong></article><article><small>DERROTAS</small><strong>${managerJourneyProfile.losses}</strong></article></div>
          <p class="career-muted">Confiança da diretoria: ${managerJourneyProfile.boardConfidence}/100 • Torcida: ${managerJourneyProfile.supportersConfidence}/100 • Elenco: ${managerJourneyProfile.squadConfidence}/100</p>
          ${managerJourneyProfile.dismissed ? `<p class="manager-career-alert">Seu vínculo foi encerrado. Consulte as oportunidades disponíveis para continuar sua trajetória.</p>` : `<p class="career-muted">Sua reputação cresce com bons resultados e influencia o interesse de outros clubes.</p>`}
          <button type="button" class="primary-button" data-manager-consult-offers>${managerJourneyProfile.dismissed ? "Consultar clubes interessados" : "Consultar oportunidades"}</button>
        </section>
        <section class="season-panel"><p class="eyebrow">OBJETIVO DA TEMPORADA</p><strong>${escapeHtml(managerJourneyProfile.objectives?.[0]?.title ?? "Construir uma campanha competitiva")}</strong><p class="career-muted">${escapeHtml(managerJourneyProfile.objectives?.[0]?.description ?? "Conquistar resultados consistentes e manter a confiança da diretoria.")}</p><small class="career-muted">Status: ${escapeHtml(managerJourneyProfile.objectives?.[0]?.status ?? "active")}</small></section>
        <section class="season-panel"><p class="eyebrow">HISTÓRICO PROFISSIONAL</p><div class="manager-career-history">${managerJourneyProfile.history.slice().reverse().map(item => `<article><strong>${escapeHtml(item.clubName)}</strong><span>${escapeHtml(item.startedAt)}${item.endedAt ? ` — ${escapeHtml(item.endedAt)}` : " — Atual"}</span><small>${escapeHtml(item.reason ?? "Passagem pelo clube")}</small></article>`).join("")}</div></section>
        <section class="season-panel"><p class="eyebrow">PROPOSTAS DE TRABALHO</p>${managerJourneyProfile.offers.filter(item => item.status === "pending").length ? managerJourneyProfile.offers.filter(item => item.status === "pending").map(item => `<article class="manager-career-offer"><div><strong>${escapeHtml(item.clubName)}</strong><small>Proposta para assumir o comando • ${escapeHtml(getCompetitionById(item.competitionId)?.shortName ?? "Competição")}</small></div><div><button type="button" class="primary-button" data-manager-offer="accepted" data-manager-offer-id="${escapeHtml(item.id)}">Aceitar</button><button type="button" class="secondary-button" data-manager-offer="rejected" data-manager-offer-id="${escapeHtml(item.id)}">Recusar</button></div></article>`).join("") : `<p class="career-muted">Nenhuma proposta pendente.</p>`}</section>` : "";
      const financeSummary = currentCareer && activeCareerFinance ? activeCareerFinance.getSummary() : null;
      const squadAreaMenu = `
        <section class="career-menu-grid squad-subarea-grid" aria-label="Áreas do Meu Elenco">
          <button class="career-menu-card" type="button" data-route="career-area-squad-plantel"><span>♟</span><strong>PLANTEL</strong><small>Jogadores, posições, fichas e categorias</small></button>
          <button class="career-menu-card" type="button" data-route="career-area-squad-contracts"><span>▤</span><strong>CONTRATOS</strong><small>Vínculos, salários, prazos e renovações</small></button>
          <button class="career-menu-card" type="button" data-route="career-area-squad-development"><span>↗</span><strong>DESENVOLVIMENTO</strong><small>Evolução, potencial e progresso dos atletas</small></button>
          <button class="career-menu-card" type="button" data-route="career-area-squad-training"><span>⚽</span><strong>TREINAMENTO</strong><small>Planos individuais e evolução técnica</small></button>
          <button class="career-menu-card" type="button" data-route="career-area-squad-medical"><span>✚</span><strong>DEPARTAMENTO MÉDICO</strong><small>Lesões, recuperação e disponibilidade</small></button>
          <button class="career-menu-card" type="button" data-route="career-area-squad-stats"><span>▥</span><strong>ESTATÍSTICAS</strong><small>Desempenho individual e números do elenco</small></button>
        </section>`;
      const squadAreaPlaceholders = {
        "career-area-squad-development": ["DESENVOLVIMENTO DO ATLETA", "Esta área será dedicada à evolução individual, potencial, progresso e evolução dos atributos. Será conectada ao sistema de desenvolvimento, sem criar dados paralelos."],
        "career-area-squad-training": ["TREINAMENTO INDIVIDUAL", "Aqui ficarão os planos de treino por atleta, foco de desenvolvimento e acompanhamento da evolução. A tela será conectada ao motor de treinamento quando essa etapa for implementada."],
        "career-area-squad-medical": ["DEPARTAMENTO MÉDICO", "Esta área reunirá lesões, prazos de recuperação, avaliações e disponibilidade dos jogadores, aproveitando os registros médicos já existentes na carreira."],
        "career-area-squad-stats": ["ESTATÍSTICAS DO ELENCO", "Aqui serão reunidos números e desempenho individual dos atletas, com dados vindos das partidas e da temporada."]
      };

      const careerDate = currentCareer && activeCareerTime ? activeCareerTime.getCurrentDate() : null;
      const careerDateLabel = careerDate ? formatCareerDate(careerDate) : "Data não definida";
      const needsDashboardData = ["dashboard", "active", "career-area-overview"].includes(view);
      const nextMatch = currentCareer && activeCareerTime ? activeCareerTime.getNextMatch() : null;
      const nextMatchDateLabel = nextMatch?.date ? formatCareerDate(nextMatch.date, { day: "2-digit", month: "long" }) : "";
      const nextMatchHome = nextMatch ? (getClubById(nextMatch.home)?.name ?? nextMatch.home) : "";
      const nextMatchAway = nextMatch ? (getClubById(nextMatch.away)?.name ?? nextMatch.away) : "";
      const latestDaySummary = currentCareer && activeCareerTime ? activeCareerTime.getDayHistory().slice(-1)[0] : null;
      const latestSummaryHtml = latestDaySummary && latestDaySummary.date === careerDate
        ? `<section class="overview-news-card overview-day-summary"><p class="eyebrow">RESUMO DO DIA • ${escapeHtml(formatCareerDate(latestDaySummary.date))}</p><strong>Dia avançado com sucesso</strong><p>${latestDaySummary.eventCount ? `${latestDaySummary.eventCount} acontecimento(s) registrado(s).` : "Nenhum compromisso registrado neste dia."}</p>${(latestDaySummary.events ?? []).map(item => `<p class="career-muted">${escapeHtml(item.title)}${item.home && item.away ? `: ${escapeHtml(getClubById(item.home)?.name ?? item.home)} x ${escapeHtml(getClubById(item.away)?.name ?? item.away)}` : ""}${item.status === "awaiting-result" ? " • aguardando resultado" : ""}</p>`).join("")}</section>`
        : "";
      const clubRosterCount = view === "career-area-overview" && currentCareer && activeMarketEngine ? activeMarketEngine.getClubRoster(currentCareer.clubId).filter(player => player.currentClubId === currentCareer.clubId && player.rosterRole !== "owner").length : null;
      const financeOverview = view === "career-area-overview" && currentCareer && activeCareerFinance ? activeCareerFinance.getSummary() : null;
      const standingsRows = view === "career-area-overview" && season ? groups.flatMap(group => season.getStandings(group.id)) : [];
      const clubStandingIndex = standingsRows.findIndex(row => row.clubId === currentCareer?.clubId);
      const clubStanding = clubStandingIndex >= 0 ? standingsRows[clubStandingIndex] : null;
      const allCareerMatches = needsDashboardData && currentCareer ? getCareerSchedule(currentCareer) : [];
      const pendingTodayMatches = careerDate ? allCareerMatches.filter(match => match.date === careerDate && match.status !== "played") : [];
      const upcomingAgenda = season && careerDate ? allCareerMatches.filter(match => (match.home === currentCareer.clubId || match.away === currentCareer.clubId) && match.status !== "played" && match.date > careerDate && match.date <= addCalendarDays(careerDate, 7)).slice(0, 5) : [];
      const clubForm = clubId => allCareerMatches
        .filter(match => (match.home === clubId || match.away === clubId) && savedResultById.has(match.id))
        .map(match => {
          const result = savedResultById.get(match.id);
          const isHome = match.home === clubId;
          const goalsFor = isHome ? result.homeGoals : result.awayGoals;
          const goalsAgainst = isHome ? result.awayGoals : result.homeGoals;
          return { date: match.date ?? "", goalsFor, goalsAgainst, outcome: goalsFor > goalsAgainst ? "V" : goalsFor < goalsAgainst ? "D" : "E" };
        })
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(-5);
      const formHtml = clubId => {
        const form = clubForm(clubId);
        return form.length
          ? form.map(item => `<span class="coach-form-result is-${item.outcome.toLowerCase()}" aria-label="${item.outcome === "V" ? "Vitória" : item.outcome === "E" ? "Empate" : "Derrota"}: ${item.goalsFor} a ${item.goalsAgainst}">${item.outcome}</span>`).join("")
          : '<span class="coach-form-empty">Sem resultados</span>';
      };
      const clubPosition = clubId => {
        const group = groups.find(item => item.clubIds.includes(clubId));
        if (!group) return "";
        const rows = season.getStandings(group.id);
        const index = rows.findIndex(row => row.clubId === clubId);
        return index < 0 ? "" : `${index + 1}º${group.id === "geral" ? "" : ` • ${group.name}`}`;
      };
      const nextOpponentId = nextMatch ? (nextMatch.home === currentCareer.clubId ? nextMatch.away : nextMatch.home) : null;
      const nextMatchIsToday = Boolean(nextMatch && nextMatch.date === careerDate);
      const nextMatchPhase = nextMatch
        ? ({ "taça-guanabara": "Taça Guanabara", first: "Primeira fase", quartas: "Quartas de final", semifinal: "Semifinal", final: "Final", "taca-rio": "Taça Rio", "taca-rio-final": "Final da Taça Rio", "grupo-x": "Grupo X" }[nextMatch.phase] ?? nextMatch.phase ?? "")
        : "";
      const nextMatchHasTable = Boolean(nextMatch && ["first", "taça-guanabara"].includes(nextMatch.phase));
      const positionDetails = nextMatchHasTable && groups.length
        ? `<div class="coach-match-positions"><span>${escapeHtml(nextMatchHome)}: <strong>${escapeHtml(clubPosition(nextMatch.home) || "—")}</strong></span><span>${escapeHtml(nextMatchAway)}: <strong>${escapeHtml(clubPosition(nextMatch.away) || "—")}</strong></span></div>`
        : nextMatch ? `<div class="coach-match-positions"><span>FASE: <strong>${escapeHtml(nextMatchPhase || "Fase eliminatória")}</strong></span></div>` : "";
      const teamInitials = clubId => (getClubById(clubId)?.name ?? clubId).split(/\s+/).map(word => word[0]).join("").slice(0, 3).toUpperCase();
      const clubStartingGer = (clubId, match) => {
        const squad = activeMarketEngine?.getSelectablePlayers(clubId) ?? [];
        if (!squad.length) return "—";
        const isManagedClub = clubId === currentCareer.clubId;
        const availablePlayers = isManagedClub
          ? getAvailableMatchPlayers(squad, currentCareer, match.date)
          : squad;
        const savedPreparation = isManagedClub ? currentCareer.matchPreparations?.[match.id] : null;
        const preparation = savedPreparation ?? createMatchPreparation({ players: availablePlayers });
        const validation = validateMatchPreparation(preparation, availablePlayers);
        if (!validation.ok || validation.players.length !== 11) return "—";
        const total = validation.players.reduce((sum, player) => sum + Number(player.overall || 0), 0);
        return Math.round(total / 11);
      };
      const homeStartingGer = needsDashboardData && nextMatch ? clubStartingGer(nextMatch.home, nextMatch) : "—";
      const awayStartingGer = needsDashboardData && nextMatch ? clubStartingGer(nextMatch.away, nextMatch) : "—";
      const centralCommandHtml = nextMatch
        ? `<section class="coach-command-center" aria-label="Central do treinador">
            <div class="coach-command-heading"><div><p class="eyebrow">CENTRAL DO TREINADOR</p><h2>${nextMatchIsToday ? "É DIA DE JOGO!" : "Próximo compromisso"}</h2></div><span class="coach-command-status ${nextMatchIsToday ? "is-matchday" : "is-upcoming"}">${nextMatchIsToday ? "DIA DE JOGO" : "PRÓXIMO JOGO"}</span></div>
            <div class="coach-command-date"><span>DATA DE HOJE</span><strong>${escapeHtml(careerDateLabel)}</strong></div>
            <div class="coach-command-match">
              <p class="coach-command-competition">${escapeHtml(getCompetitionById(nextMatch.competitionId ?? currentCareer.competitionId)?.name ?? selectedCompetition?.name ?? "Competição")}${nextMatch.round ? ` • Rodada ${escapeHtml(nextMatch.round)}` : nextMatchPhase ? ` • ${escapeHtml(nextMatchPhase)}` : ""}${nextMatch.leg ? ` • Jogo ${escapeHtml(nextMatch.leg)}` : ""}</p>
              <div class="coach-command-teams">
                <div class="coach-command-team">${renderClubCrest(nextMatch.home, { className: "coach-team-crest" })}<strong>${escapeHtml(nextMatchHome)}</strong><small>${nextMatch.home === currentCareer.clubId ? "Seu clube • Mandante" : "Mandante"}</small><span class="coach-team-form">${formHtml(nextMatch.home)}</span><span class="coach-team-ger"><small>GER DOS 11 TITULARES</small><strong>${escapeHtml(homeStartingGer)}</strong></span></div>
                <div class="coach-command-vs">VS</div>
                <div class="coach-command-team">${renderClubCrest(nextMatch.away, { className: "coach-team-crest" })}<strong>${escapeHtml(nextMatchAway)}</strong><small>${nextMatch.away === currentCareer.clubId ? "Seu clube • Visitante" : "Visitante"}</small><span class="coach-team-form">${formHtml(nextMatch.away)}</span><span class="coach-team-ger"><small>GER DOS 11 TITULARES</small><strong>${escapeHtml(awayStartingGer)}</strong></span></div>
              </div>
              <div class="coach-command-match-meta"><span><small>DATA DA PARTIDA</small><strong>${escapeHtml(formatCareerDate(nextMatch.date))}</strong></span><span><small>COMPETIÇÃO / FASE</small><strong>${escapeHtml(nextMatchPhase || (nextMatch.round ? `Rodada ${nextMatch.round}` : "Fase a definir"))}</strong></span></div>
              ${positionDetails}
              
            </div>
            <div class="coach-command-actions">
              ${nextMatchIsToday
                ? `<p class="coach-matchday-notice">Sua equipe tem uma partida hoje. Prepare a escalação e entre em campo.</p><button type="button" class="primary-button" data-open-match-preparation="${escapeHtml(nextMatch.id)}">JOGAR PARTIDA</button><button type="button" class="secondary-button" data-central-simulate="${escapeHtml(nextMatch.id)}">SIMULAR PARTIDA</button><small class="coach-command-footnote">Abra a preparação da partida para conferir o campo e as escalações.</small>`
                : `<button type="button" class="primary-button" data-advance-day>Avançar dia</button><button type="button" class="secondary-button" data-advance-until-match>Avançar até o dia do jogo</button>` }
            </div>
          </section>`
        : `<section class="coach-command-center" aria-label="Central do treinador"><div class="coach-command-heading"><div><p class="eyebrow">CENTRAL DO TREINADOR</p><h2>Temporada em andamento</h2></div><span class="coach-command-status is-upcoming">SEM PARTIDA PENDENTE</span></div><div class="coach-command-date"><span>DATA DE HOJE</span><strong>${escapeHtml(careerDateLabel)}</strong></div><p class="coach-command-empty">Não há partidas futuras cadastradas para o seu clube nesta competição.</p><button type="button" class="primary-button" data-advance-day>Avançar dia</button></section>`;
      const recentResults = [...(currentCareer?.matchResults ?? [])].filter(result => { const match = allCareerMatches.find(item => item.id === result.matchId); return match && (match.home === currentCareer.clubId || match.away === currentCareer.clubId); }).slice(-4).reverse();
      const overviewNews = recentResults.length
        ? recentResults.map(result => { const match = allCareerMatches.find(item => item.id === result.matchId); const home = match ? (getClubById(match.home)?.name ?? match.home) : "Mandante"; const away = match ? (getClubById(match.away)?.name ?? match.away) : "Visitante"; return `<li><strong>${escapeHtml(home)} ${result.homeGoals} x ${result.awayGoals} ${escapeHtml(away)}</strong><small>Resultado registrado na carreira</small></li>`; }).join("")
        : latestDaySummary?.events?.length ? latestDaySummary.events.map(item => `<li><strong>${escapeHtml(item.title)}</strong><small>${item.home && item.away ? `${escapeHtml(getClubById(item.home)?.name ?? item.home)} x ${escapeHtml(getClubById(item.away)?.name ?? item.away)}` : "Evento registrado"}${item.status === "awaiting-result" ? " • aguardando resultado" : ""}</small></li>`).join("") : "<li><span>Não há notícias ou resultados registrados nesta carreira.</span></li>";
      const overviewAgenda = upcomingAgenda.length ? upcomingAgenda.map(match => `<li><span><strong>${escapeHtml(getClubById(match.home)?.name ?? match.home)} x ${escapeHtml(getClubById(match.away)?.name ?? match.away)}</strong><small>${escapeHtml(formatCareerDate(match.date, { day: "2-digit", month: "short" }))}</small></span></li>`).join("") : "<li><span>Não há outros compromissos confirmados nos próximos sete dias.</span></li>";

      const progressSummary = progress?.firstPhaseComplete ? `<p class="career-muted">Classificados: ${(progress.qualified??[]).map(id=>escapeHtml(getClubById(id)?.name??id)).join(", ")}.</p>${progress.tacaGuanabaraChampion ? `<p class="career-muted">Taça Guanabara: <strong>${escapeHtml(getClubById(progress.tacaGuanabaraChampion)?.name??progress.tacaGuanabaraChampion)}</strong>.</p>` : ""}${progress.tacaRioChampion ? `<p class="career-muted">Taça Rio: <strong>${escapeHtml(getClubById(progress.tacaRioChampion)?.name??progress.tacaRioChampion)}</strong>.</p>` : ""}${progress.champion ? `<p class="career-muted">Campeão estadual: <strong>${escapeHtml(getClubById(progress.champion)?.name??progress.champion)}</strong>.</p>` : ""}${progress.relegated ? `<p class="career-muted">Rebaixado: <strong>${escapeHtml(getClubById(progress.relegated)?.name??progress.relegated)}</strong>.</p>` : ""}` : "";

      const managedSquad = view === "career-match" && currentCareer && activeMarketEngine ? activeMarketEngine.getSelectablePlayers(currentCareer.clubId) : [];
      const relatedRoster = view === "career-match" ? validateRelatedMatchRoster(managedSquad, currentCareer?.squadRelatedPlayerIds) : { players: [], count: 0, goalkeepers: 0, ready: false };
      const draftPreparation = matchPreparationDraft?.matchId === nextMatch?.id ? matchPreparationDraft?.settings ?? null : null;
      const savedPreparationForView = view === "career-match" ? draftPreparation ?? (nextMatch && currentCareer ? getCareerMatchPreparation(currentCareer, nextMatch.id) : null) : null;
      const normalizedPreparation = view === "career-match" && savedPreparationForView ? createMatchPreparation({ players: relatedRoster.players, formation: savedPreparationForView.formation, playerIds: savedPreparationForView.playerIds, tactics: savedPreparationForView.tactics }) : createMatchPreparation({ players: relatedRoster.players });
      const matchViewHtml = view === "career-match" && nextMatchIsToday && nextMatch ? renderMatchView({ match: nextMatch, competitionName: getCompetitionById(nextMatch.competitionId ?? currentCareer.competitionId)?.name ?? selectedCompetition?.name, homeClub: getClubById(nextMatch.home), awayClub: getClubById(nextMatch.away), homePlayers: nextMatch.home === currentCareer.clubId ? relatedRoster.players : activeMarketEngine?.getSelectablePlayers(nextMatch.home) ?? [], awayPlayers: nextMatch.away === currentCareer.clubId ? relatedRoster.players : activeMarketEngine?.getSelectablePlayers(nextMatch.away) ?? [], managedClubId: currentCareer.clubId, preparation: normalizedPreparation, relatedStatus: relatedRoster, availability: getCareerAvailability(currentCareer, nextMatch.date), selectedPlayerId: matchPreparationDraft?.matchId === nextMatch.id ? matchPreparationSelectedPlayerId : null }) : `<section class="season-panel"><p class="career-muted">Não há partida pendente para hoje. Volte à Central do Treinador para consultar o próximo compromisso.</p><button type="button" class="primary-button" data-route="career-dashboard">Voltar à central</button></section>`;

      root.innerHTML = `
        ${currentCareer ? "" : `
        <section class="welcome-card">
          <p class="eyebrow">MODO CARREIRA • TEMPORADA 2027</p>
          <h1>${currentCareer ? "Sua jornada está criada." : "Comece sua trajetória."}</h1>
          <p class="intro">${currentCareer
            ? "Sua carreira foi salva neste aparelho. A temporada usa os regulamentos oficiais e um calendário próprio do Manager2027; elenco e partidas jogáveis serão desenvolvidos nas próximas etapas."
            : "Escolha a competição, defina seu nome como treinador e assuma um dos clubes participantes."}</p>
          <div class="status-row"><span class="status-dot"></span><span>Salvamento local neste aparelho</span></div>
        </section>`}
        ${currentCareer ? `
          <section class="career-identity">
            <div class="career-identity-mark">${renderClubCrest(currentCareer.clubId, { className: "career-identity-crest" })}</div>
            <div class="career-identity-copy">
              <p class="eyebrow">SUA CARREIRA • TEMPORADA 2027</p>
              <h1>${escapeHtml(selectedClub?.name ?? "Clube não encontrado")}</h1>
              <p>${escapeHtml(selectedCompetition?.name ?? "Competição não encontrada")} • Treinador: ${escapeHtml(currentCareer.managerName)}</p>
              <div class="career-identity-metrics">
                <span>Diretoria <strong>${managerMorale?.board ?? 70}/100</strong></span>
                <span>Torcida <strong>${managerMorale?.supporters ?? 70}/100</strong></span>
                <span>Elenco <strong>${managerMorale?.squad ?? 70}/100</strong></span>
                <span>Caixa <strong>${formatCareerMoney(financeSummary?.balance)}</strong></span>
                <button type="button" class="career-inbox-shortcut" data-route="career-area-inbox" aria-label="Abrir central de mensagens">✉ <span>Mensagens</span><b>${activeCareerInbox?.getUnreadCount?.() ?? 0}</b></button>
              </div>
            </div>
          </section>
          ${managerMorale?.dismissed ? `<section class="season-panel manager-dismissed-panel"><p class="eyebrow">DECISÃO DA DIRETORIA</p><h2>Você foi demitido</h2><p>A diretoria encerrou seu vínculo após a perda persistente de confiança. Os resultados e o histórico desta carreira foram preservados.</p><button type="button" class="primary-button" data-dismissed-open-inbox>Abrir mensagem da diretoria</button></section>` : (view === "career-live-match" ? (activeLiveMatchEngine && activeLiveMatchData ? renderLiveMatchScreen({ ...activeLiveMatchData, engine: activeLiveMatchEngine }) : `<section class="season-panel"><p class="career-muted">Não há partida ao vivo ativa.</p><button type="button" class="secondary-button" data-route="career-match">Voltar</button></section>`) : view === "career-match" ? matchViewHtml : view === "dashboard" || view === "active" ? `
            <section class="career-dashboard-intro">
              <p class="eyebrow">PAINEL DO CLUBE</p>
              <h2>O que vamos fazer hoje?</h2>
              <p>Gerencie seu time e acompanhe a temporada em áreas separadas.</p>
            </section>
            ${centralCommandHtml}
            <section class="career-menu-grid" aria-label="15 áreas de gerenciamento da carreira">
              <button class="career-menu-card" type="button" data-route="career-area-overview"><span>⌂</span><strong>VISÃO GERAL</strong><small>Resumo do clube e da temporada</small></button>
              <button class="career-menu-card" type="button" data-route="career-area-squad"><span>♟</span><strong>MEU ELENCO</strong><small>Jogadores, posições e contratos</small></button>
              <button class="career-menu-card" type="button" data-route="career-area-tactics"><span>▤</span><strong>TÁTICAS E ESCALAÇÃO</strong><small>Formações, titulares e estratégias</small></button>
              <button class="career-menu-card" type="button" data-route="career-area-training"><span>⚽</span><strong>TREINAMENTOS</strong><small>Preparação e evolução da equipe</small></button>
              <button class="career-menu-card" type="button" data-route="career-area-calendar"><span>▦</span><strong>CALENDÁRIO</strong><small>Jogos e compromissos</small></button>
              <button class="career-menu-card" type="button" data-route="career-area-competitions"><span>🏆</span><strong>COMPETIÇÕES</strong><small>Tabelas, fases e resultados</small></button>
              <button class="career-menu-card" type="button" data-route="career-area-rankings"><span>📊</span><strong>RANKINGS</strong><small>Classificações oficiais CBF e CONMEBOL</small></button>
              <button class="career-menu-card" type="button" data-route="career-area-market"><span>⇄</span><strong>MERCADO</strong><small>Contratações, vendas e empréstimos</small></button>
              <button class="career-menu-card" type="button" data-route="career-area-finance"><span>R$</span><strong>FINANÇAS</strong><small>Caixa, salários e orçamento</small></button>
              <button class="career-menu-card" type="button" data-route="career-area-staff"><span>♜</span><strong>COMISSÃO TÉCNICA</strong><small>Profissionais e equipe de apoio</small></button>
              <button class="career-menu-card" type="button" data-route="career-area-scouting"><span>⌕</span><strong>OBSERVAÇÃO E OLHEIROS</strong><small>Busca e avaliação de jogadores</small></button>
              <button class="career-menu-card" type="button" data-route="career-area-youth"><span>★</span><strong>CATEGORIAS DE BASE</strong><small>Sub-20, Sub-17 e jovens talentos</small></button>
              <button class="career-menu-card" type="button" data-route="career-area-club"><span>🏟</span><strong>CLUBE</strong><small>Estádio, torcida e estrutura</small></button>
              <button class="career-menu-card" type="button" data-route="career-area-board"><span>♛</span><strong>CARREIRA DO TREINADOR</strong><small>Reputação, confiança, propostas e histórico profissional</small></button>
              <button class="career-menu-card" type="button" data-route="career-area-inbox"><span>✉</span><strong>CENTRAL DE MENSAGENS</strong><small>Notícias, propostas e comunicados</small></button>
            </section>
            <section class="career-settings-entry" aria-label="Configurações da carreira">
              <p class="eyebrow">AJUSTES DA CARREIRA</p>
              <button class="career-menu-card career-menu-card-settings" type="button" data-route="career-area-settings"><span>⚙</span><strong>CONFIGURAÇÕES</strong><small>Preferências e opções desta carreira</small></button>
            </section>
          ` : `
            <section class="career-area-panel">
              <div class="career-area-heading">
                <button type="button" class="secondary-button" data-route="${view.startsWith("career-area-squad-") ? "career-area-squad" : "career-dashboard"}">← ${view.startsWith("career-area-squad-") ? "Meu Elenco" : "Painel da carreira"}</button>
                <p class="eyebrow">ÁREA DO CLUBE</p>
                <h2>${({ "career-area-overview":"Visão geral", "career-area-squad":"Meu elenco", "career-area-squad-contracts":"Contratos do elenco", "career-area-squad-training":"Centro de treinamento", "career-area-tactics":"Táticas e escalação", "career-area-training":"Treinamentos", "career-area-market":"Mercado", "career-area-finance":"Finanças", "career-area-calendar":"Calendário", "career-area-competitions":"Competições", "career-area-rankings":"Rankings oficiais", "career-area-staff":"Comissão técnica", "career-area-scouting":"Observação e olheiros", "career-area-youth":"Categorias de base", "career-area-club":"Clube", "career-area-board":"Diretoria", "career-area-inbox":"Central de mensagens", "career-area-inbox-archived":"Mensagens arquivadas", "career-area-settings":"Configurações" })[view] ?? "Área da carreira"}</h2>
              </div>
              ${view === "career-area-market" ? marketPanel : ""}
              ${view === "career-area-finance" ? financePanel : ""}
              ${view === "career-area-board" ? managerJourneyPanel : ""}
              ${view === "career-area-calendar" ? monthlyCalendarPanel : ""}
              ${view === "career-area-competitions" ? `<section class="season-panel"><p class="eyebrow">CLASSIFICAÇÃO</p>${standingsHtml}</section>${competitionStatsHtml}<section class="season-panel"><p class="eyebrow">FASES COMPLEMENTARES</p><div class="fixture-list">${progressSummary}${progressHtml}</div></section>` : ""}
              ${view === "career-area-rankings" ? rankingsPanel : ""}
              ${view === "career-area-overview" ? `<section class="overview-quick-grid"><article><small>JOGADORES NO ELENCO</small><strong>${clubRosterCount ?? "—"}</strong></article><article><small>POSIÇÃO NA COMPETIÇÃO</small><strong>${clubStanding ? `${clubStandingIndex + 1}º • ${clubStanding.points} pts` : "Aguardando tabela"}</strong></article><article><small>SALDO EM CAIXA</small><strong>${financeOverview ? formatCareerMoney(financeOverview.balance) : "Não disponível"}</strong></article><article><small>ORÇAMENTO DE TRANSFERÊNCIAS</small><strong>${financeOverview ? formatCareerMoney(financeOverview.transferBudget) : "Não disponível"}</strong></article></section>${latestSummaryHtml}<section class="overview-news-card"><p class="eyebrow">NOTÍCIAS E ACONTECIMENTOS</p><ul class="overview-list">${overviewNews}</ul></section><section class="overview-news-card"><p class="eyebrow">AGENDA DOS PRÓXIMOS SETE DIAS</p><ul class="overview-list">${overviewAgenda}</ul></section><p class="career-muted">A Visão Geral mostra somente dados já registrados nesta carreira. Lesões, suspensões, treinamentos e mensagens serão exibidos quando esses sistemas estiverem implementados.</p>` : ""}
              ${view === "career-area-squad" ? squadAreaMenu : ""}
              ${view === "career-area-squad-plantel" ? squadPanel : ""}
              ${view === "career-area-squad-contracts" ? contractsPanel : ""}
               ${view === "career-area-squad-training" ? trainingPanel : ""}\n              ${view === "career-area-inbox" || view === "career-area-inbox-archived" ? inboxPanel : ""}
              ${squadAreaPlaceholders[view] && view !== "career-area-squad-training" ? `<section class="season-panel squad-subarea-panel"><p class="eyebrow">MEU ELENCO</p><h3>${squadAreaPlaceholders[view][0]}</h3><p class="career-muted">${squadAreaPlaceholders[view][1]}</p><p class="career-muted">Esta opção já possui uma tela própria na navegação; seus recursos serão implementados em uma próxima etapa.</p></section>` : ""}
              ${["career-area-tactics", "career-area-training", "career-area-staff", "career-area-scouting", "career-area-youth", "career-area-club", "career-area-settings"].includes(view) ? `<section class="season-panel"><p class="career-muted">Esta área terá seus recursos próprios nas próximas etapas. Sua carreira e seus dados continuam preservados.</p></section>` : ""}
            </section>
          `)}
        ` : `
          <section class="system-panel" id="career-creation-panel">
            <div class="section-heading"><p class="eyebrow">NOVA JORNADA</p><h2>Configurar carreira</h2></div>
            <form id="career-form" class="career-form">
              ${renderCareerSelectionHierarchy()}
              <input type="hidden" id="continent-choice" name="continentId" value="${escapeHtml(selectedContinentId)}">
              <input type="hidden" id="country-choice" name="countryId" value="${escapeHtml(selectedCountryId)}">
              <input type="hidden" id="competition-choice" name="competitionId" value="${escapeHtml(selectedCompetitionId)}">
              <input type="hidden" id="club-choice" name="clubId" value="${escapeHtml(selectedClubId)}">
              <div class="competition-hint" id="competition-hint">${selectedCompetitionId?escapeHtml(getCompetitionById(selectedCompetitionId)?.shortName??"")+" • "+(getCompetitionById(selectedCompetitionId)?.participantCount??"—")+" clubes":"Escolha um clube para continuar."}</div>
              <div class="career-manager-fields">
                <div><label for="manager-name">Nome do treinador</label><input id="manager-name" name="managerName" type="text" maxlength="30" placeholder="Digite o nome do treinador" autocomplete="name" required></div>
                <div><label for="manager-birth-date">Data de nascimento</label><input id="manager-birth-date" name="managerBirthDate" type="date" required><small>Mínimo 18 anos. A aposentadoria é obrigatória aos 85.</small></div>
              </div>
              <p class="career-muted">As opções seguem o catálogo mundial de futebol do Manager2027. Novas ligas e clubes serão liberados conforme forem implementados.</p>
              <p class="career-error" id="career-error" role="alert"></p>
              <button type="submit" class="primary-button">Criar minha carreira</button>
            </form>
          </section>`}
        ${renderSavedCareers()}
        ${currentCareer ? "" : ""}
      `;

      const creationPanel = root.querySelector("#career-creation-panel");
      const activePanel = root.querySelector("#career-active-panel");
      const savedPanel = root.querySelector("#saved-careers-panel");
      if (creationPanel) creationPanel.hidden = view !== "create";
      if (activePanel) activePanel.hidden = view !== "active";
      if (savedPanel) savedPanel.hidden = view !== "load";

      document.querySelectorAll("[data-route]").forEach(button => {
        const active = button.dataset.route === "career-dashboard";
        button.classList.toggle("active", active);
        button.setAttribute("aria-current", active ? "page" : "false");
      });

      const competitionSelect = root.querySelector("#competition-choice");
      if (competitionSelect) updateCompetitionHint(competitionSelect.value);
      if (view === "career-live-match" && activeLiveMatchEngine) liveMatchController = mountLiveMatchView(root, activeLiveMatchEngine, activeLiveMatchData?.managedTeamId, finishActiveLiveMatch);
    }

    function updateCompetitionHint(competitionId) {
      const competition = getCompetitionById(competitionId);
      const hint = root.querySelector("#competition-hint");
      if (!hint) return;
      if (!competition) {
        hint.textContent = "Somente competições já implementadas e jogáveis podem iniciar uma carreira.";
        return;
      }
      const startDate = competition.startDate
        ? new Date(`${competition.startDate}T12:00:00`).toLocaleDateString("pt-BR", { day: "2-digit", month: "long" })
        : "data a definir";
      hint.textContent = `${competition.participantCount} clubes • Início previsto: ${startDate} de ${competition.season}.`;
    }

    root.addEventListener("change", event => {
      const target = event.target;
      const developmentSelect = target.closest?.("[data-player-development-focus]");
      if (developmentSelect) {
        const career = selectedCareerId ? storage.get(selectedCareerId) : null;
        if (!career) return;
        const playerId = developmentSelect.dataset.playerDevelopmentFocus;
        const changed = setPlayerDevelopmentFocus(career, playerId, developmentSelect.value);
        if (!changed.ok) { window.alert("Não foi possível alterar o foco de treinamento deste atleta."); return; }
        const saved = storage.save(changed.career);
        if (!saved.ok) { window.alert("Não foi possível salvar o treinamento nesta carreira."); return; }
        refreshCareerMarket(saved.career);
        activeCareerFinance?.refreshCareer(saved.career);
        gameState.setCareer(saved.career);
        const player = activeMarketEngine.getClubRoster(saved.career.clubId).find(item => item.id === playerId);
        const container = root.querySelector("[data-squad-profile-container]");
        if (currentView === "career-area-squad-training") render(currentView);
         else if (player && container) container.innerHTML = renderCareerSquadProfile({ ...player, discipline: getPlayerDisciplineRecord(saved.career, saved.career.competitionId, playerId), disciplineCompetitionName: getCompetitionById(saved.career.competitionId)?.shortName ?? "Competição atual" }, getClubById(saved.career.clubId)?.name ?? saved.career.clubId);
        return;
      }
      const intensitySelect = target.closest?.("[data-player-training-intensity]");
      if (intensitySelect) {
        const career = selectedCareerId ? storage.get(selectedCareerId) : null;
        if (!career) return;
        const playerId = intensitySelect.dataset.playerTrainingIntensity;
        const changed = setPlayerTrainingIntensity(career, playerId, intensitySelect.value);
        if (!changed.ok) { window.alert("Não foi possível alterar a intensidade do treino deste atleta."); return; }
        const saved = storage.save(changed.career);
        if (!saved.ok) { window.alert("Não foi possível salvar a intensidade nesta carreira."); return; }
        const persistedCareer = storage.get(selectedCareerId);
        if (!persistedCareer?.playerMarketState?.players?.some(item => item?.player?.id === playerId && item.player.trainingIntensity === intensitySelect.value)) {
          window.alert("A intensidade não foi confirmada no salvamento. Tente novamente.");
          return;
        }
        refreshCareerMarket(persistedCareer);
        activeCareerFinance?.refreshCareer(persistedCareer);
        gameState.setCareer(persistedCareer);
        render(currentView);
        return;
      }
      const collectivePlanSelect = target.closest?.("[data-collective-training-plan]");
      if (collectivePlanSelect) {
        const career = selectedCareerId ? storage.get(selectedCareerId) : null;
        if (!career) return;
        const changed = setCareerCollectiveTrainingPlan(career, collectivePlanSelect.value);
        if (!changed.ok) { window.alert("Não foi possível alterar o treinamento coletivo."); return; }
        const saved = storage.save(changed.career);
        if (!saved.ok) { window.alert("Não foi possível salvar o plano coletivo nesta carreira."); return; }
        gameState.setCareer(saved.career);
        render(currentView);
        return;
      }
      const staffLevelSelect = target.closest?.("[data-coaching-staff-level]");
      if (staffLevelSelect) {
        const career = selectedCareerId ? storage.get(selectedCareerId) : null;
        if (!career) return;
        const changed = setCareerStaffLevel(career, staffLevelSelect.value);
        if (!changed.ok) { window.alert("Não foi possível alterar a qualidade da comissão técnica."); return; }
        const saved = storage.save(changed.career);
        if (!saved.ok) { window.alert("Não foi possível salvar a comissão técnica nesta carreira."); return; }
        gameState.setCareer(saved.career);
        render(currentView);
        return;
      }
      const preparationForm = target.closest?.("[data-match-preparation]");
      if (preparationForm && target.name === "formation") {
        const career = selectedCareerId ? storage.get(selectedCareerId) : null;
        const matchId = preparationForm.dataset.matchPreparation;
        const data = new FormData(preparationForm);
        const settings = {
          formation: String(data.get("formation") ?? "4-3-3"),
          playerIds: Array.from({ length: 11 }, (_, i) => String(data.get("player-" + i) ?? "")),
          tactics: {
            mentality: String(data.get("mentality") ?? "balanced"),
            pressing: String(data.get("pressing") ?? "medium"),
            style: String(data.get("style") ?? "balanced"),
            tempo: String(data.get("tempo") ?? "normal"),
            defensiveLine: String(data.get("defensiveLine") ?? "normal")
          }
        };
        if (career) {
          matchPreparationDraft = { matchId, settings };
          matchPreparationSelectedPlayerId = null;
          render("career-match");
        }
        return;
      }
      if (target.id === "continent-choice") {
        selectedContinentId = target.value;
        selectedCountryId = "";
        selectedCompetitionId = "";
        selectedClubId = "";
        const countrySelect = root.querySelector("#country-choice");
        const competitionSelect = root.querySelector("#competition-choice");
        const clubSelect = root.querySelector("#club-choice");
        countrySelect.innerHTML = optionList(countryOptions(selectedContinentId), "Selecione o país");
        countrySelect.disabled = !selectedContinentId;
        competitionSelect.innerHTML = optionList([], "Primeiro escolha o país");
        competitionSelect.disabled = true;
        clubSelect.innerHTML = optionList([], "Primeiro escolha a competição");
        clubSelect.disabled = true;
        updateCompetitionHint("");
      } else if (target.id === "country-choice") {
        selectedCountryId = target.value;
        selectedCompetitionId = "";
        selectedClubId = "";
        const competitionSelect = root.querySelector("#competition-choice");
        const clubSelect = root.querySelector("#club-choice");
        const options = playableCompetitionOptions(selectedCountryId);
        competitionSelect.innerHTML = optionList(options, options.length ? "Selecione a competição" : "Nenhuma competição jogável neste país");
        competitionSelect.disabled = !options.length;
        clubSelect.innerHTML = optionList([], "Primeiro escolha a competição");
        clubSelect.disabled = true;
        updateCompetitionHint("");
      } else if (target.id === "competition-choice") {
        selectedCompetitionId = target.value;
        selectedClubId = "";
        const clubSelect = root.querySelector("#club-choice");
        const options = clubOptions(selectedCompetitionId);
        clubSelect.innerHTML = optionList(options, "Selecione seu clube");
        clubSelect.disabled = !options.length;
        updateCompetitionHint(selectedCompetitionId);
      } else if (target.id === "club-choice") {
        selectedClubId = target.value;
      }
    });

    root.addEventListener("submit", event => {
      const form = event.target.closest("[data-match-preparation]");
      if (!form) return;
      event.preventDefault();

      const career = selectedCareerId ? storage.get(selectedCareerId) : null;
      if (!career) return;

      const matchId = form.dataset.matchPreparation;
      const match = getCareerSchedule(career).find(item => item.id === matchId);
      if (!match || match.date !== career.currentDate || match.status === "played") {
        window.alert("Esta partida não está disponível para início ao vivo hoje.");
        return;
      }

      const data = new FormData(form);
      const allPlayers = activeMarketEngine?.getSelectablePlayers(career.clubId) ?? [];
      const relatedCheck = validateRelatedMatchRoster(allPlayers, career.squadRelatedPlayerIds);
      if (!relatedCheck.ok) {
        window.alert(relatedCheck.message + " Acesse Meu Elenco > Plantel para montar a lista antes de iniciar a partida.");
        render("career-area-squad-plantel");
        return;
      }
      const settings = {
        formation: String(data.get("formation") ?? "4-3-3"),
        playerIds: Array.from({ length: 11 }, (_, i) => String(data.get("player-" + i) ?? "")),
        tactics: {
          mentality: String(data.get("mentality") ?? "balanced"),
          pressing: String(data.get("pressing") ?? "medium"),
          style: String(data.get("style") ?? "balanced"),
          tempo: String(data.get("tempo") ?? "normal"),
          defensiveLine: String(data.get("defensiveLine") ?? "normal")
        }
      };
      // Detecta indisponibilidades antes da validação genérica da escalação.
      const unavailable = getUnavailableStartingPlayers(settings, relatedCheck.players, career, match.date);
      const players = getAvailableMatchPlayers(relatedCheck.players, career, match.date);
      const check = validateMatchPreparation(settings, players);
      if (!relatedCheck.ok || unavailable.length || !check.ok) {
        showMatchPreparationIssuesDialog(matchId, relatedCheck, unavailable, check);
        return;
      }

      const confirmedPreparation = { ...settings, confirmedAt: new Date().toISOString() };
      // O elenco levado ao jogo contém apenas relacionados disponíveis: isso define também o banco de reservas.
      const managedMatchPlayers = getManagedMatchdayRoster(allPlayers, career.squadRelatedPlayerIds, career, match.date);
      const homePlayers = match.home === career.clubId ? managedMatchPlayers : activeMarketEngine?.getSelectablePlayers(match.home) ?? [];
      const awayPlayers = match.away === career.clubId ? managedMatchPlayers : activeMarketEngine?.getSelectablePlayers(match.away) ?? [];
      let liveEngine;
      try {
        liveEngine = createLiveMatch({
          match,
          homeTeam: { id: match.home, name: getClubById(match.home)?.name ?? match.home, players: homePlayers },
          awayTeam: { id: match.away, name: getClubById(match.away)?.name ?? match.away, players: awayPlayers },
          homePreparation: match.home === career.clubId ? confirmedPreparation : null,
          awayPreparation: match.away === career.clubId ? confirmedPreparation : null
        });
      } catch (error) {
        window.alert(error instanceof Error ? error.message : "Não foi possível montar as equipes para a partida.");
        return;
      }

      const appliedTeam = liveEngine.getState().teams.find(team => team.id === career.clubId);
      const appliedPlayerIds = appliedTeam?.players.map(player => player.id) ?? [];
      if (JSON.stringify(appliedPlayerIds) !== JSON.stringify(confirmedPreparation.playerIds)) {
        window.alert("A escalação escolhida não foi aplicada corretamente. A partida não será iniciada; confira os titulares e tente novamente.");
        return;
      }

      const saved = storage.save(saveCareerMatchPreparation(career, matchId, confirmedPreparation));
      if (!saved.ok) {
        window.alert("Não foi possível salvar sua preparação nesta carreira.");
        return;
      }

      matchPreparationDraft = null;
      matchPreparationSelectedPlayerId = null;
      activeLiveMatchEngine = liveEngine;
      activeLiveMatchData = {
        match,
        managedTeamId: career.clubId,
        competitionName: getCompetitionById(match.competitionId ?? career.competitionId)?.name,
        homeClub: getClubById(match.home),
        awayClub: getClubById(match.away)
      };
      gameState.setCareer(saved.career);
      render("career-live-match");
    });
root.addEventListener("click", event => {
      const edit=event.target.closest?.("[data-career-edit]");
      if(edit){careerSelectionStep=edit.dataset.careerEdit;render("create");return;}
      const c=event.target.closest?.("[data-career-continent]");
      if(c){selectedContinentGroupId=c.dataset.careerContinent;selectedContinentId="";selectedCountryId="";selectedCompetitionId="";selectedClubId="";careerSelectionStep="country";render("create");return;}
      const p=event.target.closest?.("[data-career-country]");
      if(p){const id=p.dataset.careerCountry,association=getFifaAssociationById(id);selectedContinentId=careerContinentIdByConfederation[association?.confederation]??"";selectedCountryId=id;selectedCompetitionId="";selectedClubId="";careerSelectionStep="competition";render("create");return;}
      const l=event.target.closest?.("[data-career-competition]");
      if(l){selectedCompetitionId=l.dataset.careerCompetition;selectedClubId="";careerSelectionStep="club";render("create");return;}
      const b=event.target.closest?.("[data-career-club]");
      if(b){selectedClubId=b.dataset.careerClub;careerSelectionStep="complete";render("create");}
    });
root.addEventListener("submit", event => {
      if (event.target.id !== "career-form") return;
      event.preventDefault();
      const form = event.target;
      const formData = new FormData(form);
      const managerName = String(formData.get("managerName") ?? "").trim();
      const managerBirthDate = String(formData.get("managerBirthDate") ?? "");
      const continentId = String(formData.get("continentId") ?? "");
      const countryId = String(formData.get("countryId") ?? "");
      const competitionId = String(formData.get("competitionId") ?? "");
      const clubId = String(formData.get("clubId") ?? "");
      const competition = getCompetitionById(competitionId);
      const club = getClubById(clubId);
      const error = root.querySelector("#career-error");

      if (managerName.length < 2) {
        error.textContent = "Digite um nome de treinador com pelo menos 2 caracteres.";
        return;
      }
      const birthValidation = validateManagerBirthDate(managerBirthDate, competition?.startDate ?? `${competition?.season ?? 2027}-01-01`);
      if (!birthValidation.ok) { error.textContent = birthValidation.reason === "underage" ? "O treinador precisa ter pelo menos 18 anos." : birthValidation.reason === "age-limit" ? "O limite para iniciar é 84 anos; aos 85, o treinador se aposenta." : "Informe uma data de nascimento válida."; return; }
      if (!isValidCareerSelection({ continentId, countryId, competitionId, clubId })) {
        error.textContent = "Siga a sequência continente, país, competição e clube. Escolha apenas uma competição jogável e um participante cadastrado.";
        return;
      }

      const career = {
        id: globalThis.crypto?.randomUUID?.() ?? `career-${Date.now()}`,
        managerName,
        managerBirthDate,
        competitionId,
        clubId,
        season: 2027,
        createdAt: new Date().toISOString(),
        status: "created",
        worldVersion: 1,
        rosterSnapshotAt: new Date().toISOString(),
        playerMarketState: createProvisionalPlayerMarketState(playerMarketEngine.exportState(), clubId),
        clubWorldState: createClubWorldState({ clubs: clubCatalog, managerClubId: clubId, hasRoster: id => id === clubId || playerMarketEngine.hasRoster(id), getFinanceProfile: getClubFinanceProfile }),
        clubFinanceState: createClubFinance(getClubFinanceProfile(clubId) ?? { clubId }).exportState(),
        currentDate: getCareerStartDate(competition, getClubById(clubId)),
        dayHistory: [],
        playerAvailability: {},
        rankingsState: createCareerRankingsState(OFFICIAL_2027_RANKING_BASE)
      };
      const result = storage.save(career);
      if (!result.ok) {
        error.textContent = result.reason === "no-free-slot" ? "Os cinco espaços já estão ocupados. Apague uma carreira para liberar um espaço." : "Não foi possível salvar. Verifique o armazenamento do navegador e tente novamente.";
        return;
      }
      selectedCareerId = result.career.id;
      activeMarketCareerId = result.career.id;
      activeCareerMarket = createCareerMarket({
        career: result.career,
        storage,
        baseMarketEngine: playerMarketEngine
      });
      activeMarketEngine = activeCareerMarket.getEngine();
      activeCareerFinance = createCareerFinance({ career: result.career, storage });
      activeCareerTime = createCareerTime({
        career: result.career,
        storage,
        getMatches: () => {
          const latest = storage.get(result.career.id) ?? result.career;
          return getCareerSchedule(latest);
        },
        processAdvancement: processCareerWorldAdvancement
      });
      activateCareerWorld(result.career);
      gameState.setCareer(result.career);
      if (navigationHandler) navigationHandler("career-dashboard");
      else render();
    });


    root.addEventListener("submit", event => {
      const marketForm = event.target.closest("[data-market-operation]");
      if (marketForm) {
        event.preventDefault();
        const career = selectedCareerId ? storage.get(selectedCareerId) : null;
        if (!career || !activeCareerMarket) return;
        const data = new FormData(marketForm);
        const operation = marketForm.dataset.marketOperation;
        const playerId = String(data.get("playerId") ?? "");
        const destinationClubId = String(data.get("destinationClubId") ?? career.clubId);
        const date = String(data.get("date") ?? "");
        const fee = Number(data.get("fee"));
        const loanEndDate = String(data.get("loanEndDate") ?? "");
        const player = activeMarketEngine?.getPlayer(playerId);
        if (!player) { window.alert("Selecione um jogador válido."); return; }
        const actionLabel = operation === "sell" ? "venda" : operation === "loan" ? "empréstimo" : "contratação";
        const feeLabel = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(fee || 0);
        if (!window.confirm(`Confirmar ${actionLabel} de ${player.name} por ${feeLabel}?`)) return;
        let result;
        if (operation === "buy") {
          result = player.marketStatus === "free-agent"
            ? activeCareerMarket.signFreeAgent(playerId, career.clubId, date, fee)
            : activeCareerMarket.transfer(playerId, career.clubId, date, fee);
        } else if (operation === "sell") {
          result = activeCareerMarket.transfer(playerId, destinationClubId, date, fee);
        } else if (operation === "loan") {
          result = activeCareerMarket.loan(playerId, destinationClubId, date, loanEndDate, fee);
        } else {
          return;
        }
        if (!result.ok) {
          const messages = {
            "insufficient-balance": "O caixa do clube não é suficiente para esta negociação.",
            "insufficient-transfer-budget": "O orçamento de transferências não comporta este valor.",
            "invalid-fee": "Informe um valor válido para a negociação.",
            "player-not-at-owning-club": "Este jogador não está disponível para empréstimo pelo seu clube.",
            "not-free-agent": "Este jogador não está mais sem clube.",
            "player-not-available": "Este jogador não está disponível para transferência.",
            "storage-unavailable": "Não foi possível salvar a negociação neste aparelho."
          };
          window.alert(messages[result.reason] ?? "Não foi possível concluir a negociação. Confira os dados e tente novamente.");
          return;
        }
        activeCareerFinance?.refreshCareer(result.career);
        gameState.setCareer(result.career);
        render();
        window.alert("Negociação registrada e salva nesta carreira.");
        return;
      }
      const monthForm = event.target.closest("[data-finance-process-month]");
      if (monthForm) {
        event.preventDefault();
        const month = String(new FormData(monthForm).get("month") ?? "");
        const result = activeCareerFinance?.processMonth(month);
        if (!result?.ok) {
          const message = result?.reason === "month-already-processed" ? "Este mês já foi processado nesta carreira." :
            result?.reason === "insufficient-balance" ? "O caixa não comporta todas as despesas deste mês. Ajuste as finanças antes de tentar novamente." :
            "Não foi possível processar o mês. Confira o período selecionado.";
          window.alert(message);
          return;
        }
        gameState.setCareer(result.career);
        render();
        return;
      }
      const financeForm = event.target.closest("[data-finance-contract]");
      if (financeForm) {
        event.preventDefault();
        const data = new FormData(financeForm);
        const playerId = String(data.get("playerId") ?? "");
        const player = activeMarketEngine?.getPlayer(playerId);
        if (!player || !activeCareerFinance) return;
        const result = activeCareerFinance.registerContract({
          playerId,
          playerName: player.name,
          monthlyWage: Number(data.get("monthlyWage")),
          startDate: String(data.get("startDate") ?? ""),
          endDate: String(data.get("endDate") ?? "") || null
        });
        if (!result.ok) {
          const message = result.reason === "wage-budget-exceeded" ? "Esse salário ultrapassa o limite mensal da folha." : result.reason === "active-contract-exists" ? "Este jogador já possui contrato cadastrado." : "Não foi possível registrar o contrato. Confira os dados e tente novamente.";
          window.alert(message);
          return;
        }
        gameState.setCareer(result.career);
        render();
        return;
      }
      const form = event.target.closest("[data-match-result]");
      if (!form) return;
      event.preventDefault();
      const career = selectedCareerId ? storage.get(selectedCareerId) : null;
      if (!career) return;
      const data = new FormData(form);
      const match = getCareerSchedule(career).find(item => item.id === form.dataset.matchResult);
      if (!match) { window.alert("Partida não encontrada na agenda global."); return; }
      const season = createCareerMatchSeasonEngine(career, match);
      const payload = {
        homeGoals: Number(data.get("homeGoals")),
        awayGoals: Number(data.get("awayGoals")),
        ...(data.get("homePenalties") !== "" ? { homePenalties: Number(data.get("homePenalties")) } : {}),
        ...(data.get("awayPenalties") !== "" ? { awayPenalties: Number(data.get("awayPenalties")) } : {}),
        homeYellowCards: Number(data.get("homeYellowCards") ?? 0),
        awayYellowCards: Number(data.get("awayYellowCards") ?? 0),
        homeRedCards: Number(data.get("homeRedCards") ?? 0),
        awayRedCards: Number(data.get("awayRedCards") ?? 0)
      };
      const saved = season.recordMatchResult(form.dataset.matchResult, payload);
      if (!saved.ok) {
        window.alert(saved.reason === "invalid-penalty-decision" ? "Os pênaltis só podem ser registrados em caso de empate e precisam ter um vencedor." : saved.reason === "penalties-not-allowed" ? "Pênaltis só podem ser registrados nas fases eliminatórias." : saved.reason === "dependent-results-exist" ? "Este placar não pode ser alterado porque já existem resultados registrados em fases posteriores. Para preservar a chave, conclua a competição sem alterar esta partida." : "Confira o placar e os dados informados.");
        return;
      }
      const updatedCareer = { ...saveCareerMatchResults({ ...career, playerMarketState: careerWorldSnapshot() }, match, saved.results), updatedAt: new Date().toISOString() };
      const persisted = storage.save(updatedCareer);
      if (!persisted.ok) {
        window.alert("Não foi possível salvar o resultado neste aparelho.");
        return;
      }
      activeCareerFinance?.refreshCareer(persisted.career);
      gameState.setCareer(persisted.career);
      render();
    });

    function simulateCareerMatch(matchId) {
      const career = selectedCareerId ? storage.get(selectedCareerId) : null;
      if (!career) return { ok: false, reason: "career-not-found" };
      const match = getCareerSchedule(career).find(item => item.id === matchId);
      const activeSeason = match ? createCareerMatchSeasonEngine(career, match) : null;
      if (!match || match.date !== career.currentDate || match.status === "played") return { ok: false, reason: "match-not-ready" };
      const related = requireRelatedRosterForMatch(career, matchId);
      if (!related) return { ok: false, reason: "related-roster-incomplete" };
      const unavailable = getMatchUnavailableStarters(career, matchId);
      if (unavailable.length) return { ok: false, reason: "unavailable-starters", unavailable };
      activateCareerWorld(career);
      const home = getClubById(match.home)?.name ?? match.home;
      const away = getClubById(match.away)?.name ?? match.away;
      const managedPlayers = applyCareerMorale(related.availablePlayers);
      const moraleSource = {
        getSelectablePlayers: clubId => clubId === career.clubId ? managedPlayers : activeMarketEngine?.getSelectablePlayers(clubId) ?? [],
        hasRoster: clubId => activeMarketEngine?.hasRoster?.(clubId) ?? true
      };
      const homeStrength = calculateTeamStrength(match.home, moraleSource);
      const awayStrength = calculateTeamStrength(match.away, moraleSource);
      const savedPreparation = career.matchPreparations?.[matchId] ?? createMatchPreparation({ players: managedPlayers });
      const lineupCheck = validateMatchPreparation(savedPreparation, managedPlayers);
      if (!lineupCheck.ok) return { ok: false, reason: "invalid-match-preparation" };
      const homePreparation = match.home === career.clubId ? savedPreparation : null;
      const awayPreparation = match.away === career.clubId ? savedPreparation : null;
      const homePlayers = match.home === career.clubId ? managedPlayers : moraleSource.getSelectablePlayers(match.home);
      const awayPlayers = match.away === career.clubId ? managedPlayers : moraleSource.getSelectablePlayers(match.away);
      const simulated = simulateMatch({ match, homeName: home, awayName: away, homeStrength: homeStrength.strength, awayStrength: awayStrength.strength, teamStrengths: { home: homeStrength, away: awayStrength }, homePreparation, awayPreparation, homePlayers, awayPlayers });
      if (!simulated.ok) return { ok: false, reason: "simulation-failed" };
      const saved = activeSeason.recordMatchResult(matchId, simulated);
      if (!saved.ok) return { ok: false, reason: saved.reason };
      const careerSnapshot = { ...career, playerMarketState: careerWorldSnapshot() };
      const fatiguedCareer = applyMatchFatigue(careerSnapshot, simulated.simulation.playerRatings ?? [], matchId);
      const disciplinedCareer = processMatchDiscipline(fatiguedCareer, match, saved.result);
      const updated = { ...saveCareerMatchResults(disciplinedCareer, match, saved.results), lastMatchReport: { matchId, date: match.date, home: match.home, away: match.away, homeGoals: simulated.homeGoals, awayGoals: simulated.awayGoals, simulation: simulated.simulation }, updatedAt: new Date().toISOString() };
      const persisted = storage.save(updated);
      if (!persisted.ok) return { ok: false, reason: "storage-unavailable" };
      activeCareerFinance?.refreshCareer(persisted.career);
      refreshCareerMarket(persisted.career);
      gameState.setCareer(persisted.career);
      return { ok: true, career: persisted.career, match, result: saved.result };
    }

    function finishActiveLiveMatch(button) {
      if (button.disabled) return;
      button.disabled = true;
      const feedback = root.querySelector("[data-live-finish-feedback]");
      const showFailure = message => {
        button.disabled = false;
        if (feedback) { feedback.textContent = message; feedback.hidden = false; }
      };
      try {
        const career = selectedCareerId ? storage.get(selectedCareerId) : null;
        const match = activeLiveMatchData?.match ?? null;
        const state = activeLiveMatchEngine?.getState() ?? null;
        const outcome = finalizeLiveMatch({ career, match, state, storage, playerMarketState: careerWorldSnapshot() });
        if (!outcome.ok) {
          const messages = {
            "career-not-found": "Não foi possível localizar a carreira ativa.",
            "match-not-found": "Não foi possível localizar a partida que terminou.",
            "match-not-finished": "A partida ainda não chegou ao apito final.",
            "storage-unavailable": "Não foi possível salvar o resultado neste aparelho. Tente novamente.",
            "invalid-live-result": "O motor não forneceu os dados necessários para registrar o resultado.",
            "match-not-available": "Esta partida não está disponível no calendário da competição."
          };
          showFailure(messages[outcome.reason] ?? ("Não foi possível salvar o resultado: " + outcome.reason));
          return;
        }
        activeCareerFinance?.refreshCareer(outcome.career);
        gameState.setCareer(outcome.career);
        liveMatchController?.dispose();
        liveMatchController = null;
        activeLiveMatchEngine = null;
        activeLiveMatchData = null;
        render("active");
        showSimulationReport(match, outcome.result);
      } catch (error) {
        console.error("Falha ao encerrar partida ao vivo:", error);
        showFailure("Ocorreu uma falha ao salvar a partida: " + (error instanceof Error ? error.message : String(error)));
      }
    }

    function showSimulationReport(match, result) {
      postMatchFlow = { match, result, step: 0 };
      postMatchProcessing = false;
      renderPostMatchFlow();
    }

    function renderPostMatchFlow() {
      if (!postMatchFlow) return;
      const career = selectedCareerId ? storage.get(selectedCareerId) : null;
      if (!career) return;
      const season = createCareerMatchSeasonEngine(career, postMatchFlow.match);
      const players = activeMarketEngine?.getSelectablePlayers(career.clubId) ?? [];
      const competition = getCompetitionById(postMatchFlow.match.competitionId ?? career.competitionId);
      const html = renderPostMatchScreen({
        step: postMatchFlow.step,
        match: postMatchFlow.match,
        result: postMatchFlow.result,
        career,
        competition,
        season,
        players,
        clubName: getClubById(career.clubId)?.name ?? career.clubId,
        getClubName: id => getClubById(id)?.name ?? id,
        getClubCrest: id => renderClubCrest(id, { className: "post-match-club-crest" })
      });
      root.querySelector("[data-post-match-flow]")?.remove();
      const dialog = document.createElement("div");
      dialog.className = "career-time-backdrop post-match-backdrop";
      dialog.dataset.postMatchFlow = "true";
      dialog.innerHTML = '<section class="career-time-dialog post-match-dialog" role="dialog" aria-modal="true" aria-labelledby="post-match-title">' + html + '</section>';
      root.append(dialog);
    }

    function updatePostMatchProgress(percent, message) {
      const fill = root.querySelector("[data-post-match-progress-fill]");
      const value = root.querySelector("[data-post-match-progress-value]");
      const status = root.querySelector("[data-post-match-progress-status]");
      if (fill) fill.style.width = percent + "%";
      if (value) value.textContent = percent + "%";
      if (status) status.textContent = message;
      root.querySelectorAll("[data-post-match-task]").forEach(item => {
        const task = Number(item.dataset.postMatchTask);
        item.dataset.state = task <= percent / 25 ? "complete" : "pending";
      });
    }

    async function processPostMatchFlow(button) {
      if (postMatchProcessing || !postMatchFlow) return;
      postMatchProcessing = true;
      button.disabled = true;
      const waitForPaint = () => new Promise(resolve => window.setTimeout(resolve, 110));
      try {
        let career = selectedCareerId ? storage.get(selectedCareerId) : null;
        const matchId = postMatchFlow.match?.id;
        if (!career || !matchId) throw new Error("Carreira ou partida não encontrada.");
        let savedResult = getCareerMatchResult(career, matchId, postMatchFlow.match);
        if (!savedResult && career.lastMatchReport?.matchId === matchId &&
            career.lastMatchReport.home === postMatchFlow.match.home &&
            career.lastMatchReport.away === postMatchFlow.match.away &&
            Number.isInteger(career.lastMatchReport.homeGoals) && career.lastMatchReport.homeGoals >= 0 &&
            Number.isInteger(career.lastMatchReport.awayGoals) && career.lastMatchReport.awayGoals >= 0) {
          // Recupera resultados de saves afetados pelo retorno antigo do motor nacional,
          // que gravava lastMatchReport, mas não entregava a lista matchResults.
          const recoveryEngine = createCareerMatchSeasonEngine(career, postMatchFlow.match);
          const recovered = recoveryEngine.recordMatchResult(matchId, {
            homeGoals: career.lastMatchReport.homeGoals,
            awayGoals: career.lastMatchReport.awayGoals,
            simulation: career.lastMatchReport.simulation
          });
          if (!recovered.ok || !Array.isArray(recovered.results)) {
            throw new Error("O resultado anterior foi localizado, mas não pôde ser recuperado com segurança.");
          }
          const persistedRecovery = storage.save({
            ...career,
            ...saveCareerMatchResults(career, postMatchFlow.match, recovered.results),
            updatedAt: new Date().toISOString()
          });
          if (!persistedRecovery?.ok) throw new Error("O resultado foi localizado, mas não foi possível recuperá-lo no armazenamento.");
          career = persistedRecovery.career;
          savedResult = getCareerMatchResult(career, matchId, postMatchFlow.match);
        }
        if (!savedResult) throw new Error("O resultado salvo não foi encontrado. Nenhum processamento foi confirmado.");
        updatePostMatchProgress(25, "Resultado oficial da partida conferido e salvo.");
        await waitForPaint();

        const season = createCareerMatchSeasonEngine(career, postMatchFlow.match);
        season.getAvailableMatches();
        season.getGroups().forEach(group => season.getStandings(group.id));
        updatePostMatchProgress(50, "Calendário e classificação recalculados a partir dos resultados salvos.");
        await waitForPaint();

        const squadSnapshot = activeMarketEngine?.getSelectablePlayers(career.clubId) ?? [];
        if (!Array.isArray(squadSnapshot)) throw new Error("Não foi possível consultar o elenco.");
        const playerRatings = Array.isArray(savedResult.simulation?.playerRatings) ? savedResult.simulation.playerRatings : [];
        const isHome = postMatchFlow.match.home === career.clubId;
        const teamOutcome = savedResult.homeGoals === savedResult.awayGoals ? "draw" : ((isHome && savedResult.homeGoals > savedResult.awayGoals) || (!isHome && savedResult.awayGoals > savedResult.homeGoals) ? "win" : "loss");
        const participation = squadSnapshot.map(player => { const performance = playerRatings.find(item => item.id === player.id && item.teamId === career.clubId); return { playerId: player.id, minutes: Number(performance?.minutesPlayed ?? 0), rating: performance ? Number(performance.rating) : null, teamOutcome }; });
        const moraleResult = activePlayerMorale?.recordMatch({ matchId, date: savedResult.date ?? postMatchFlow.match.date, players: participation });
        if (moraleResult && !moraleResult.ok) throw new Error("Não foi possível atualizar a moral dos atletas.");
        if (moraleResult?.career) career = moraleResult.career;
        const managerOutcome = teamOutcome;
        const managerMoraleResult = activeManagerMorale?.recordMatch({
          matchId,
          date: savedResult.date ?? postMatchFlow.match.date,
          outcome: managerOutcome,
          competition: getCompetitionById(career.competitionId)?.shortName ?? getCompetitionById(career.competitionId)?.name ?? "Competição"
        });
        if (managerMoraleResult && !managerMoraleResult.ok) throw new Error("Não foi possível atualizar a confiança da diretoria e da torcida.");
        if (managerMoraleResult?.career) career = managerMoraleResult.career;
        const managerJourneyResult = createManagerJourney({ career, storage, clubs: clubCatalog, hasRoster: id => playerMarketEngine.hasRoster(id) }).recordMatch({ matchId, date: savedResult.date ?? postMatchFlow.match.date, outcome: managerOutcome });
        if (managerJourneyResult?.career) career = managerJourneyResult.career;
        if (managerMoraleResult?.dismissed) {
          const journeyDismissal = createManagerJourney({ career, storage, clubs: clubCatalog, hasRoster: id => playerMarketEngine.hasRoster(id) }).setDismissed({ date: savedResult.date ?? postMatchFlow.match.date });
          if (journeyDismissal?.career) career = journeyDismissal.career;
          const dismissalMessage = activeCareerInbox?.addMessage({
            id: "manager-dismissal-" + matchId,
            date: savedResult.date ?? postMatchFlow.match.date,
            source: "board",
            sender: "Diretoria",
            title: "Você foi demitido",
            body: "A diretoria decidiu encerrar seu vínculo após uma sequência de resultados e perda de confiança. A carreira será encerrada para este treinador."
          });
          if (dismissalMessage?.career) career = dismissalMessage.career;
        } else if (managerMoraleResult?.warning) {
          const warningMessage = activeCareerInbox?.addMessage({
            id: "manager-warning-" + matchId,
            date: savedResult.date ?? postMatchFlow.match.date,
            source: "board",
            sender: "Diretoria",
            title: "A diretoria está insatisfeita",
            body: "A confiança da diretoria está baixa. Os próximos resultados serão decisivos para a continuidade do trabalho."
          });
          if (warningMessage?.career) career = warningMessage.career;
        }
        updatePostMatchProgress(75, "Participação e desempenho individual refletidos na moral dos atletas e na confiança do manager.");
        await waitForPaint();

        const processedIds = Array.isArray(career.postMatchProcessedMatchIds) ? career.postMatchProcessedMatchIds : [];
        if (!processedIds.includes(matchId)) {
          const updated = { ...career, postMatchProcessedMatchIds: [...processedIds, matchId], updatedAt: new Date().toISOString() };
          const persisted = storage.save(updated);
          if (!persisted?.ok) throw new Error("Não foi possível confirmar o processamento no armazenamento deste aparelho.");
          career = persisted.career;
        }
        activeCareerFinance?.refreshCareer(career);
        gameState.setCareer(career);
        updatePostMatchProgress(100, "Processamento e salvamento concluídos.");
        await waitForPaint();
        postMatchFlow = null;
        postMatchProcessing = false;
        root.querySelector("[data-post-match-flow]")?.remove();
        render("active");
      } catch (error) {
        postMatchProcessing = false;
        button.disabled = false;
        const status = root.querySelector("[data-post-match-progress-status]");
        if (status) status.textContent = error instanceof Error ? error.message : String(error);
        const errorBox = root.querySelector("[data-post-match-processing-error]");
        if (errorBox) errorBox.hidden = false;
      }
    }

    function showSimulationLoading(match) {
      const dialog = document.createElement("div");
      dialog.className = "career-time-backdrop";
      dialog.dataset.matchLoadingDialog = "true";
      dialog.innerHTML = `<section class="career-time-dialog coach-simulation-loading" role="status" aria-live="polite"><span class="coach-loading-ball">⚽</span><p class="eyebrow">MOTOR DE PARTIDAS</p><h3>Simulando partida...</h3><p>${escapeHtml(getClubById(match.home)?.name ?? match.home)} x ${escapeHtml(getClubById(match.away)?.name ?? match.away)}</p><div class="coach-loading-track"><span></span></div></section>`;
      root.append(dialog);
    }


    root.addEventListener("input", event => {
      if (event.target.id !== "squad-search") return;
      const query = event.target.value.trim().toLocaleLowerCase("pt-BR");
      root.querySelectorAll(".squad-player-entry").forEach(card => { const categoryVisible = root.querySelector("[data-squad-filter].is-active")?.dataset.squadFilter || "all"; card.hidden = (categoryVisible!=="all" && card.dataset.squadCategory!==categoryVisible) || !card.dataset.squadSearch.includes(query); });
      root.querySelectorAll(".squad-position-group").forEach(group => { group.hidden = ![...group.querySelectorAll(".squad-player-entry")].some(card=>!card.hidden); });
    });
    root.addEventListener("submit", event => {
      const counterForm = event.target.closest("[data-contract-counter-form]");
      if (counterForm && activeContractNegotiations && activeCareerTime) {
        event.preventDefault(); const playerId=counterForm.dataset.contractCounterForm;
        const result=activeContractNegotiations.respondToCounteroffer({playerId,decision:"new-offer",durationYears:Number(counterForm.elements.durationYears.value),monthlyWage:Number(counterForm.elements.monthlyWage.value),currentDate:activeCareerTime.getCurrentDate()});
        if(!result.ok){window.alert(result.reason==="wage-budget-exceeded"?"A nova oferta ultrapassa o teto salarial disponível.":"Não foi possível enviar a nova oferta.");return;}
        const career=storage.get(selectedCareerId),player=activeMarketEngine?.getPlayer(playerId);root.querySelector("[data-contract-profile-backdrop]")?.remove();gameState.setCareer(result.career);render(currentView);
        const rows=getCareerContractRows({career:result.career,finance:activeCareerFinance,engine:activeMarketEngine,currentDate:activeCareerTime.getCurrentDate(),morale:activePlayerMorale}),row=rows.find(item=>item.player.id===playerId);
        if(row&&player)root.insertAdjacentHTML("beforeend",renderCareerContractProfile(row,getClubById(career.clubId)?.name??"Clube",{negotiation:activeContractNegotiations.getForPlayer(playerId),wageBudgetAvailable:activeCareerFinance.getSummary().wageBudgetAvailable}));return;
      }
      const form = event.target.closest("[data-contract-renew-form]");
      if (!form || !activeContractNegotiations || !activeCareerTime) return;
      event.preventDefault();
      const career = storage.get(selectedCareerId);
      const player = activeMarketEngine?.getPlayer(form.dataset.contractRenewForm);
      if (!career || !player) return;
      const result = activeContractNegotiations.submitRenewalOffer({
        playerId: player.id, playerName: player.name, playerPhotoUrl: player.photoUrl ?? null,
        durationYears: Number(form.elements.durationYears.value),
        monthlyWage: Number(form.elements.monthlyWage.value),
        currentDate: activeCareerTime.getCurrentDate()
      });
      if (!result.ok) {
        const messages = {
          "wage-budget-exceeded": "A proposta ultrapassa o teto salarial disponível.",
          "offer-already-pending": "Já existe uma proposta aguardando resposta.",
          "cooldown-active": "Este jogador pediu um tempo antes de voltar a negociar. Ele poderá procurar o clube espontaneamente ou receber nova proposta após " + formatCareerDate(result.untilDate) + ".",
          "active-contract-not-found": "Não foi encontrado um contrato ativo para este atleta."
        };
        window.alert(messages[result.reason] ?? "Não foi possível enviar a proposta.");
        return;
      }
      root.querySelector("[data-contract-profile-backdrop]")?.remove();
      gameState.setCareer(result.career);
      render(currentView);
      const rows = getCareerContractRows({ career: result.career, finance: activeCareerFinance, engine: activeMarketEngine, currentDate: activeCareerTime.getCurrentDate(), morale: activePlayerMorale });
      const row = rows.find(item => item.player.id === player.id);
      if (row) root.insertAdjacentHTML("beforeend", renderCareerContractProfile(row, getClubById(career.clubId)?.name ?? "Clube", {
        negotiation: activeContractNegotiations.getForPlayer(player.id),
        wageBudgetAvailable: activeCareerFinance.getSummary().wageBudgetAvailable
      }));
    });

    root.addEventListener("click", event => {
      const calendarDay = event.target.closest("[data-calendar-day]");
      if (calendarDay) {
        const career = selectedCareerId ? storage.get(selectedCareerId) : null;
        if (!career) return;
        const date = calendarDay.dataset.calendarDay;
        const dayMatches = getCareerSchedule(career).filter(match => match.date === date);
        const transferWindow = getTransferWindowForDate(date);
        const dateLabel = new Date(date + "T12:00:00Z").toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long", year: "numeric", timeZone: "UTC" });
        const matchDetails = dayMatches.length ? dayMatches.map(match => {
          const isHome = match.home === career.clubId;
          const opponentId = isHome ? match.away : match.home;
          const opponentName = getClubById(opponentId)?.name ?? opponentId;
          const competitionName = match.competitionName ?? getCompetitionById(match.competitionId)?.name ?? "Competição";
          const result = getCareerMatchResult(career, match.id, match);
          const score = result ? (isHome ? result.homeGoals + " x " + result.awayGoals : result.awayGoals + " x " + result.homeGoals) : "A realizar";
          const round = match.round ? '<small>Rodada ' + escapeHtml(match.round) + '</small>' : "";
          const leg = match.leg ? '<small> • Jogo ' + escapeHtml(match.leg) + '</small>' : "";
          const time = match.time ?? match.kickoffTime ?? match.startTime ?? "";
          const timeLabel = typeof time === "string" && time ? '<small> • ' + escapeHtml(time) + '</small>' : "";
          return '<article class="career-day-detail-match"><div class="career-day-detail-opponent">' + renderClubCrest(opponentId, { className: "career-day-detail-crest" }) + '<div><strong>' + escapeHtml(opponentName) + '</strong><small>' + escapeHtml(competitionName) + '</small></div><span class="career-day-detail-venue">' + (isHome ? "CASA (C)" : "FORA (F)") + '</span></div><p class="career-day-detail-score">' + escapeHtml(score) + '</p><div class="career-day-detail-meta">' + round + leg + timeLabel + '</div></article>';
        }).join("") : "";
        const marketDetails = transferWindow ? '<article class="career-day-detail-market"><strong>🤝🏼 ' + escapeHtml(transferWindow.label) + '</strong><p>Janela de transferências aberta neste dia.</p></article>' : "";
        const emptyDetails = !dayMatches.length && !transferWindow ? '<p class="career-muted career-day-detail-empty">Nenhum compromisso registrado para este dia.</p>' : "";
        const dialog = document.createElement("div");
        dialog.className = "career-day-detail-backdrop";
        dialog.dataset.calendarDayDialog = "true";
        dialog.innerHTML = '<section class="career-day-detail-dialog" role="dialog" aria-modal="true" aria-label="Compromissos do dia"><header><div><p class="eyebrow">AGENDA DO DIA</p><h3>' + escapeHtml(dateLabel) + '</h3></div><button type="button" class="secondary-button" data-close-calendar-day aria-label="Fechar">×</button></header><div class="career-day-detail-content">' + matchDetails + marketDetails + emptyDetails + '</div><button type="button" class="primary-button career-day-detail-close" data-close-calendar-day>Fechar</button></section>';
        root.querySelector("[data-calendar-day-dialog]")?.remove();
        root.append(dialog);
        return;
      }
      if (event.target.closest("[data-close-calendar-day]") || event.target.matches("[data-calendar-day-dialog]")) {
        root.querySelector("[data-calendar-day-dialog]")?.remove();
        return;
      }
      const monthShift = event.target.closest("[data-calendar-month-shift]");
      if (monthShift) {
        calendarMonthOffset += Number(monthShift.dataset.calendarMonthShift) || 0;
        render("career-area-calendar");
        return;
      }
      const consultManagerOffers = event.target.closest("[data-manager-consult-offers]");
      if (consultManagerOffers) {
        const career = selectedCareerId ? storage.get(selectedCareerId) : null;
        if (!career) return;
        const journey = createManagerJourney({ career, storage, clubs: clubCatalog, hasRoster: id => playerMarketEngine.hasRoster(id) });
        const result = journey.consultOffers({ date: activeCareerTime?.getCurrentDate() ?? career.currentDate });
        if (!result.ok) { window.alert(result.reason === "reputation-too-low" ? "Sua reputação ainda não atraiu propostas. Continue trabalhando e conquistando resultados." : "Não foi possível consultar oportunidades neste momento."); return; }
        gameState.setCareer(result.career);
        render(currentView);
        window.alert(result.offers.length ? `${result.offers.length} clube(s) demonstraram interesse. Confira as propostas na tela.` : "Nenhum clube apresentou proposta neste momento.");
        return;
      }
      const managerOfferAction = event.target.closest("[data-manager-offer]");
      if (managerOfferAction) {
        const career = selectedCareerId ? storage.get(selectedCareerId) : null;
        if (!career) return;
        const journey = createManagerJourney({ career, storage, clubs: clubCatalog, hasRoster: id => playerMarketEngine.hasRoster(id) });
        const result = journey.respondToOffer({ offerId: managerOfferAction.dataset.managerOfferId, decision: managerOfferAction.dataset.managerOffer, date: activeCareerTime?.getCurrentDate() ?? career.currentDate });
        if (!result.ok) { window.alert("Esta proposta não está mais disponível. Atualize a tela e tente novamente."); return; }
        if (managerOfferAction.dataset.managerOffer === "accepted") {
          const movedCareer = { ...result.career, clubFinanceState: createClubFinance(getClubFinanceProfile(result.career.clubId) ?? { clubId: result.career.clubId }).exportState() };
          const saved = storage.save(movedCareer);
          if (!saved.ok) { window.alert("Não foi possível salvar a mudança de clube."); return; }
          activeCareerMarket = null; activeMarketEngine = null; activeMarketCareerId = null; activeCareerFinance = null; activeContractNegotiations = null; activeContractNegotiationsCareerId = null;
          const activated = activateCareerWorld(saved.career);
          if (!activated) { window.alert("A mudança foi registrada, mas não foi possível atualizar todos os departamentos. Reabra a carreira para sincronizar."); return; }
          refreshCareerMarket(activated);
          gameState.setCareer(activated);
          window.alert(`Você agora é o treinador do ${getClubById(activated.clubId)?.name ?? "novo clube"}. Seu antigo clube continuará sob gestão da IA.`);
        } else { gameState.setCareer(result.career); window.alert("Proposta recusada."); }
        render(currentView);
        return;
      }
      const globalOfferAction = event.target.closest("[data-global-market-offer]");
      if (globalOfferAction) {
        const career = selectedCareerId ? storage.get(selectedCareerId) : null;
        if (!career) return;
        const result = respondToGlobalMarketOffer(career, {
          offerId: globalOfferAction.dataset.offerId,
          decision: globalOfferAction.dataset.globalMarketOffer,
          date: activeCareerTime?.getCurrentDate() ?? career.currentDate ?? new Date().toISOString().slice(0, 10)
        });
        if (!result.ok) {
          const messages = {
            "offer-not-pending": "Esta proposta já foi respondida ou não está mais disponível.",
            "offer-expired": "O prazo desta proposta terminou.",
            "offer-no-longer-valid": "O jogador não está mais disponível para esta negociação.",
            "buyer-budget-changed": "O clube comprador não possui mais orçamento suficiente.",
            "buyer-wage-budget-exceeded": "O clube comprador não consegue assumir a folha salarial deste atleta.",
            "insufficient-transfer-budget": "O orçamento do seu clube não comporta o registro da negociação."
          };
          window.alert(messages[result.reason] ?? "Não foi possível responder à proposta.");
          return;
        }
        const saved = storage.save(result.career);
        if (!saved.ok) { window.alert("Não foi possível salvar sua decisão nesta carreira."); return; }
        refreshCareerMarket(saved.career);
        activeCareerFinance?.refreshCareer(saved.career);
        gameState.setCareer(saved.career);
        render(currentView);
        window.alert(result.offer.status === "accepted" ? "Proposta aceita. A transferência foi registrada." : "Proposta recusada. O jogador permanece no seu clube.");
        return;
      }
      if (event.target.closest("[data-dismissed-open-inbox]")) { render("career-area-inbox"); return; }
      const inboxOpen = event.target.closest("[data-inbox-open]");
      if (inboxOpen && activeCareerInbox) {
        const id = inboxOpen.dataset.inboxOpen;
        const card = inboxOpen.closest("[data-inbox-message]");
        const body = card?.querySelector(".career-inbox-body");
        const expanded = inboxOpen.getAttribute("aria-expanded") === "true";
        if (body) body.hidden = expanded;
        inboxOpen.setAttribute("aria-expanded", String(!expanded));
        if (!expanded) {
          activeCareerInbox.markRead(id);
          card?.classList.remove("is-unread");
          card?.querySelector("[data-inbox-read]")?.remove();
          const count = activeCareerInbox.getUnreadCount();
          const badge = root.querySelector(".career-inbox-shortcut b");
          if (badge) badge.textContent = String(count);
          const summary = root.querySelector(".career-inbox-summary strong");
          if (summary) summary.textContent = String(count);
        }
        return;
      }
      const inboxRead = event.target.closest("[data-inbox-read]");
      if (inboxRead && activeCareerInbox) {
        activeCareerInbox.markRead(inboxRead.dataset.inboxRead);
        render(currentView);
        return;
      }
      const inboxArchive = event.target.closest("[data-inbox-archive]");
      if (inboxArchive && activeCareerInbox) {
        activeCareerInbox.archive(inboxArchive.dataset.inboxArchive);
        render(currentView);
        return;
      }
      const inboxRestore = event.target.closest("[data-inbox-restore]");
      if (inboxRestore && activeCareerInbox) {
        activeCareerInbox.restore(inboxRestore.dataset.inboxRestore);
        render(currentView);
        return;
      }
      const inboxFolder = event.target.closest("[data-inbox-folder]");
      if (inboxFolder) {
        render(inboxFolder.dataset.inboxFolder === "archive" ? "career-area-inbox-archived" : "career-area-inbox");
        return;
      }
      if (event.target.closest("[data-squad-profile-close]") || event.target.matches("[data-squad-profile-backdrop]")) { root.querySelector("[data-squad-profile-container]")?.replaceChildren(); return; }
      const relatedToggle = event.target.closest("[data-squad-related-toggle]");
      if (relatedToggle) {
        const career = selectedCareerId ? storage.get(selectedCareerId) : null;
        if (!career || !activeMarketEngine) return;
        const playerId = relatedToggle.dataset.squadRelatedToggle;
        const relatedIds = Array.isArray(career.squadRelatedPlayerIds) ? [...career.squadRelatedPlayerIds] : [];
        const index = relatedIds.indexOf(playerId);
        if (index >= 0) relatedIds.splice(index, 1);
        else { if (relatedIds.length >= 25) { window.alert("A lista permanente permite no máximo 25 atletas."); return; } relatedIds.push(playerId); }
        const saved = storage.save({ ...career, squadRelatedPlayerIds: relatedIds, updatedAt: new Date().toISOString() });
        if (!saved.ok) { window.alert("Não foi possível salvar a lista de relacionados nesta carreira."); return; }
        gameState.setCareer(saved.career);
        const status = getRelatedRosterStatus(activeMarketEngine.getSelectablePlayers(career.clubId), relatedIds);
        relatedToggle.classList.toggle("is-selected", index < 0);
        relatedToggle.setAttribute("aria-pressed", String(index < 0));
        relatedToggle.textContent = index < 0 ? "REMOVER" : "RELACIONAR";
        const count = root.querySelector("[data-squad-related-count]");
        const feedback = root.querySelector("[data-squad-related-status]");
        if (count) count.textContent = `${status.count}/25`;
        if (feedback) feedback.textContent = status.ready ? "Lista pronta para o pré-jogo." : `${Math.max(0,20-status.count)} atleta(s) para atingir o mínimo de 20 • ${Math.max(0,2-status.goalkeepers)} goleiro(s) para cumprir o mínimo de 2.`;
        return;
      }
      const squadPlayerButton = event.target.closest("[data-squad-player-id]");
      if (squadPlayerButton) {
        const career = selectedCareerId ? storage.get(selectedCareerId) : null;
        const player = career ? activeMarketEngine?.getClubRoster(career.clubId).find(item => item.id === squadPlayerButton.dataset.squadPlayerId) : null;
        const container = root.querySelector("[data-squad-profile-container]");
        if (player && container) { container.innerHTML = renderCareerSquadProfile({ ...player, discipline: getPlayerDisciplineRecord(career, career.competitionId, player.id), disciplineCompetitionName: getCompetitionById(career.competitionId)?.shortName ?? "Competição atual" }, getClubById(career.clubId)?.name ?? career.clubId); container.querySelector(".player-profile-modal")?.focus(); }
        return;
      }
      const squadFilter = event.target.closest("[data-squad-filter]");
      if (squadFilter) {
        const filter = squadFilter.dataset.squadFilter;
        root.querySelectorAll("[data-squad-filter]").forEach(button => { const active=button===squadFilter; button.classList.toggle("is-active",active); button.setAttribute("aria-pressed",String(active)); });
        const query = root.querySelector("#squad-search")?.value.trim().toLocaleLowerCase("pt-BR") || "";
        root.querySelectorAll(".squad-player-entry").forEach(card => { card.hidden = (filter!=="all" && card.dataset.squadCategory!==filter) || !card.dataset.squadSearch.includes(query); });
        root.querySelectorAll(".squad-position-group").forEach(group => { group.hidden = ![...group.querySelectorAll(".squad-player-entry")].some(card=>!card.hidden); });
        return;
      }
      if (event.target.closest("[data-live-match-pause]")) { liveMatchController?.togglePause(); return; }
      if (event.target.closest("[data-live-match-exit]")) { render("career-match"); return; }
      const startLiveMatchButton = event.target.closest("[data-start-live-match]");
      if (startLiveMatchButton) {
        const career = selectedCareerId ? storage.get(selectedCareerId) : null;
        const matchId = startLiveMatchButton.dataset.startLiveMatch;
        const match = career ? getCareerSchedule(career).find(item => item.id === matchId) : null;
        if (!career || !match || match.date !== career.currentDate || match.status === "played") { window.alert("Esta partida não está disponível para início ao vivo hoje."); return; }
        const related = requireRelatedRosterForMatch(career, matchId);
        if (!related) return;
        const unavailable = getMatchUnavailableStarters(career, matchId);
        if (unavailable.length) { showUnavailableStartersDialog(matchId, unavailable); return; }
        const savedPreparation = career.matchPreparations?.[matchId];
        if (!savedPreparation?.confirmedAt) { window.alert("Salve a preparação antes de iniciar a partida."); return; }
        const clubPlayers = activeMarketEngine?.getSelectablePlayers(career.clubId) ?? [];
        const relatedCheck = validateRelatedMatchRoster(clubPlayers, career.squadRelatedPlayerIds);
        if (!relatedCheck.ok) { window.alert(relatedCheck.message); return; }
        const availableRelated = getAvailableMatchPlayers(relatedCheck.players, career, match.date);
        const savedLineupCheck = validateMatchPreparation(savedPreparation, availableRelated);
        if (!savedLineupCheck.ok) { window.alert("A escalação salva não corresponde mais à lista de relacionados ou possui jogador indisponível. Volte à preparação e ajuste os titulares."); return; }
        const homeRoster = activeMarketEngine?.getSelectablePlayers(match.home) ?? [];
        const awayRoster = activeMarketEngine?.getSelectablePlayers(match.away) ?? [];
        const homePlayers = match.home === career.clubId ? applyCareerMorale(homeRoster) : homeRoster;
        const awayPlayers = match.away === career.clubId ? applyCareerMorale(awayRoster) : awayRoster;
        try {
          activeLiveMatchEngine = createLiveMatch({
            match,
            homeTeam: { id: match.home, name: getClubById(match.home)?.name ?? match.home, players: homePlayers },
            awayTeam: { id: match.away, name: getClubById(match.away)?.name ?? match.away, players: awayPlayers },
            homePreparation: match.home === career.clubId ? savedPreparation : null,
            awayPreparation: match.away === career.clubId ? savedPreparation : null
          });
          activeLiveMatchData = { match, competitionName: getCompetitionById(career.competitionId)?.name, homeClub: getClubById(match.home), awayClub: getClubById(match.away), managedTeamId: career.clubId };
          render("career-live-match");
        } catch (error) {
          window.alert(error instanceof Error ? error.message : "Não foi possível montar as equipes para a partida.");
        }
        return;
      }
      const openPreparationButton = event.target.closest("[data-open-match-preparation]");
      if (openPreparationButton) {
        const career = selectedCareerId ? storage.get(selectedCareerId) : null;
        const matchId = openPreparationButton.dataset.openMatchPreparation;
        if (!requireRelatedRosterForMatch(career, matchId)) return;
        const unavailable = getMatchUnavailableStarters(career, matchId);
        if (unavailable.length) { showUnavailableStartersDialog(matchId, unavailable); return; }
        render("career-match");
        return;
      }
      const goPreparationButton = event.target.closest("[data-go-match-preparation]");
      if (goPreparationButton) {
        root.querySelector("[data-unavailable-starters-dialog]")?.remove();
        root.querySelector("[data-match-preparation-issues-dialog]")?.remove();
        render("career-match");
        return;
      }
      const matchPlayerButton = event.target.closest("[data-match-player]");
      if (matchPlayerButton) {
        const form = matchPlayerButton.closest("[data-match-preparation]");
        const career = selectedCareerId ? storage.get(selectedCareerId) : null;
        if (!form || !career) return;
        const matchId = form.dataset.matchPreparation;
        const allPlayers = activeMarketEngine?.getSelectablePlayers(career.clubId) ?? [];
        const relatedPlayers = getRelatedMatchRoster(allPlayers, career.squadRelatedPlayerIds);
        const players = getAvailableMatchPlayers(relatedPlayers, career, career.currentDate);
        const data = new FormData(form);
        const settings = {
          formation: String(data.get("formation") ?? "4-3-3"),
          playerIds: Array.from({ length: 11 }, (_, i) => String(data.get("player-" + i) ?? "")),
          tactics: {
            mentality: String(data.get("mentality") ?? "balanced"),
            pressing: String(data.get("pressing") ?? "medium"),
            style: String(data.get("style") ?? "balanced"),
            tempo: String(data.get("tempo") ?? "normal"),
            defensiveLine: String(data.get("defensiveLine") ?? "normal")
          }
        };
        const tappedId = matchPlayerButton.dataset.matchPlayer;
        if (!matchPreparationSelectedPlayerId || matchPreparationSelectedPlayerId === tappedId) {
          matchPreparationSelectedPlayerId = matchPreparationSelectedPlayerId === tappedId ? null : tappedId;
          matchPreparationDraft = { matchId, settings };
          render("career-match");
          return;
        }
        const firstId = matchPreparationSelectedPlayerId;
        const firstKnown = relatedPlayers.some(player => player.id === firstId);
        const secondKnown = relatedPlayers.some(player => player.id === tappedId);
        const firstUnavailableStarter = settings.playerIds.includes(firstId) && !players.some(player => player.id === firstId);
        const secondUnavailableStarter = settings.playerIds.includes(tappedId) && !players.some(player => player.id === tappedId);
        const firstIsAvailable = players.some(player => player.id === firstId) || firstUnavailableStarter;
        const secondIsAvailable = players.some(player => player.id === tappedId) || secondUnavailableStarter;
        if (!firstKnown || !secondKnown || !firstIsAvailable || !secondIsAvailable) {
          matchPreparationSelectedPlayerId = tappedId;
          matchPreparationDraft = { matchId, settings };
          render("career-match");
          return;
        }
        const firstStarter = settings.playerIds.includes(firstId);
        const secondStarter = settings.playerIds.includes(tappedId);
        if (!firstStarter && !secondStarter) {
          matchPreparationSelectedPlayerId = tappedId;
          matchPreparationDraft = { matchId, settings };
          render("career-match");
          return;
        }
        const updated = swapMatchPreparationPlayers(settings, firstId, tappedId);
        const check = validateMatchPreparation(updated, players);
        if (!check.ok) {
          window.alert(check.message);
          matchPreparationSelectedPlayerId = null;
          return;
        }
        matchPreparationDraft = { matchId, settings: updated };
        matchPreparationSelectedPlayerId = null;
        render("career-match");
        return;
      }
      const centralSimulateButton = event.target.closest("[data-central-simulate]");
      if (centralSimulateButton) {
        const matchId = centralSimulateButton.dataset.centralSimulate;
        const career = selectedCareerId ? storage.get(selectedCareerId) : null;
        const match = career ? getCareerSchedule(career).find(item => item.id === matchId) : null;
        if (!match || match.date !== career.currentDate || match.status === "played") { window.alert("Esta partida não está disponível para simulação hoje."); return; }
        const related = requireRelatedRosterForMatch(career, matchId);
        if (!related) return;
        const savedPreparation = career.matchPreparations?.[matchId];
        if (savedPreparation && !validateMatchPreparation(savedPreparation, related.availablePlayers).ok) {
          window.alert("A escalação salva não corresponde mais aos relacionados disponíveis. Revise os titulares antes de simular.");
          render("career-match");
          return;
        }
        const unavailable = getMatchUnavailableStarters(career, matchId);
        if (unavailable.length) { showUnavailableStartersDialog(matchId, unavailable); return; }
        const dialog = document.createElement("div");
        dialog.className = "career-time-backdrop";
        dialog.dataset.centralSimulationConfirm = "true";
        dialog.innerHTML = `<section class="career-time-dialog" role="dialog" aria-modal="true" aria-labelledby="central-sim-title"><p class="eyebrow">CONFIRMAÇÃO</p><h3 id="central-sim-title">Simular esta partida?</h3><p>${escapeHtml(getClubById(match.home)?.name ?? match.home)} x ${escapeHtml(getClubById(match.away)?.name ?? match.away)}</p><p>A máquina calculará o placar, os acontecimentos e as estatísticas. O resultado será salvo nesta carreira.</p><div class="career-time-actions"><button type="button" class="secondary-button" data-cancel-central-sim>Cancelar</button><button type="button" class="primary-button" data-confirm-central-sim="${escapeHtml(matchId)}">Confirmar simulação</button></div></section>`;
        root.append(dialog);
        return;
      }
      if (event.target.closest("[data-cancel-central-sim]")) { root.querySelector("[data-central-simulation-confirm]")?.remove(); return; }
      const confirmCentralSimulation = event.target.closest("[data-confirm-central-sim]");
      if (confirmCentralSimulation) {
        const matchId = confirmCentralSimulation.dataset.confirmCentralSim;
        root.querySelector("[data-central-simulation-confirm]")?.remove();
        const career = selectedCareerId ? storage.get(selectedCareerId) : null;
        const match = career ? getCareerSchedule(career).find(item => item.id === matchId) : null;
        if (!match || match.date !== career.currentDate) { window.alert("A data da partida mudou. Confira o calendário."); return; }
        if (!requireRelatedRosterForMatch(career, matchId)) return;
        const unavailable = getMatchUnavailableStarters(career, matchId);
        if (unavailable.length) { showUnavailableStartersDialog(matchId, unavailable); return; }
        showSimulationLoading(match);
        window.setTimeout(() => {
          const outcome = simulateCareerMatch(matchId);
          root.querySelector("[data-match-loading-dialog]")?.remove();
          if (!outcome.ok) { if (outcome.reason === "unavailable-starters") { showUnavailableStartersDialog(matchId, outcome.unavailable); return; } window.alert(outcome.reason === "storage-unavailable" ? "A simulação terminou, mas não foi possível salvar o resultado." : "Não foi possível concluir a simulação."); return; }
          render(currentView);
          showSimulationReport(outcome.match, outcome.result);
        }, 420);
        return;
      }
      const postMatchNext = event.target.closest("[data-post-match-next]");
      if (postMatchNext && postMatchFlow && !postMatchProcessing) {
        postMatchFlow.step = Math.min(3, postMatchFlow.step + 1);
        renderPostMatchFlow();
        return;
      }
      const processPostMatchButton = event.target.closest("[data-process-post-match]");
      if (processPostMatchButton) { processPostMatchFlow(processPostMatchButton); return; }
      if (event.target.closest("[data-close-match-report]")) { root.querySelector("[data-match-report-dialog]")?.remove(); render(currentView); return; }
      const advanceUntilButton = event.target.closest("[data-advance-until-match]");
      if (advanceUntilButton && activeCareerTime) {
        const preview = activeCareerTime.advanceUntilNextMatch();
        if (preview.reason !== "confirmation-required") { window.alert(preview.reason === "no-upcoming-match" ? "Não há próximo jogo cadastrado." : "Não é possível avançar até o próximo jogo. Resolva primeiro qualquer partida pendente."); return; }
        const match = preview.preview.match;
        const dialog = document.createElement("div");
        dialog.className = "career-time-backdrop";
        dialog.dataset.advanceUntilDialog = "true";
        dialog.innerHTML = `<section class="career-time-dialog" role="dialog" aria-modal="true" aria-labelledby="advance-until-title"><p class="eyebrow">CONFIRMAÇÃO DE AVANÇO</p><h3 id="advance-until-title">Avançar até o dia do jogo?</h3><p>Data atual: <strong>${escapeHtml(formatCareerDate(preview.preview.fromDate))}</strong>.</p><p>O calendário chegará a <strong>${escapeHtml(formatCareerDate(preview.preview.toDate))}</strong>.</p><p>Próxima partida: <strong>${escapeHtml(getClubById(match.home)?.name ?? match.home)} x ${escapeHtml(getClubById(match.away)?.name ?? match.away)}</strong>.</p><p>Todos os dias serão registrados individualmente. Nenhum resultado será simulado durante o avanço.</p><div class="career-time-actions"><button type="button" class="secondary-button" data-cancel-advance-until>Cancelar</button><button type="button" class="primary-button" data-confirm-advance-until>Confirmar avanço</button></div></section>`;
        root.append(dialog);
        return;
      }
      if (event.target.closest("[data-cancel-advance-until]")) { root.querySelector("[data-advance-until-dialog]")?.remove(); return; }
      if (event.target.closest("[data-confirm-advance-until]") && activeCareerTime) {
        const result = activeCareerTime.advanceUntilNextMatch({ confirmed: true });
        root.querySelector("[data-advance-until-dialog]")?.remove();
        if (!result.ok) { window.alert(result.reason === "storage-unavailable" ? "Não foi possível salvar o avanço. A data não foi alterada." : "O calendário encontrou uma partida pendente. Nenhum dia foi avançado."); return; }
        const processed = activeContractNegotiations?.processDueOffers(result.career.currentDate);
        const updatedCareer = processed?.ok ? processed.career : result.career;
        refreshCareerMarket(updatedCareer);
        activeCareerFinance?.refreshCareer(updatedCareer);
        gameState.setCareer(updatedCareer);
        render(currentView);
        if (processed?.messages?.length) showContractMessages(processed.messages);
        return;
      }

      const advanceDayButton = event.target.closest("[data-advance-day]");
      if (advanceDayButton && activeCareerTime) {
        const preview = activeCareerTime.getDayPreview();
        const eventsHtml = preview.events.length ? preview.events.map(item => `<li><strong>${escapeHtml(item.title)}</strong><span>${escapeHtml(getClubById(item.home)?.name ?? item.home)} x ${escapeHtml(getClubById(item.away)?.name ?? item.away)}</span><small>${item.round ? `Rodada ${escapeHtml(item.round)} • ` : ""}Resultado ainda não registrado</small></li>`).join("") : "<li><strong>Dia sem compromissos programados</strong><span>Nenhuma partida consta no calendário para esta data.</span></li>";
        const dialog = document.createElement("div");
        dialog.className = "career-time-backdrop";
        dialog.dataset.careerTimeDialog = "true";
        dialog.innerHTML = `<section class="career-time-dialog" role="dialog" aria-modal="true" aria-labelledby="career-time-title"><button type="button" class="career-time-close" data-time-cancel aria-label="Fechar">×</button><p class="eyebrow">CONFIRMAÇÃO DE AVANÇO</p><h3 id="career-time-title">Avançar um dia?</h3><p>Você está em <strong>${escapeHtml(formatCareerDate(preview.fromDate))}</strong>. A próxima data será <strong>${escapeHtml(formatCareerDate(preview.toDate))}</strong>.</p><h4>Acontecimentos previstos</h4><ul class="overview-list">${eventsHtml}</ul><p class="career-muted">Nenhum resultado será simulado automaticamente. Você poderá registrar ou simular partidas depois.</p><div class="career-time-actions"><button type="button" class="secondary-button" data-time-cancel>Cancelar</button><button type="button" class="primary-button" data-time-confirm>Confirmar avanço</button></div></section>`;
        root.append(dialog);
        dialog.querySelector("[data-time-cancel]")?.focus();
        return;
      }
      if (event.target.closest("[data-time-cancel]")) { root.querySelector("[data-career-time-dialog]")?.remove(); return; }
      if (event.target.closest("[data-time-confirm]") && activeCareerTime) {
        const result = activeCareerTime.advanceDay({ confirmed: true });
        root.querySelector("[data-career-time-dialog]")?.remove();
        if (!result.ok) { window.alert(result.reason === "storage-unavailable" ? "Não foi possível salvar o avanço do dia neste aparelho. A data não foi alterada." : "Não foi possível avançar a data."); return; }
        const processed = activeContractNegotiations?.processDueOffers(result.career.currentDate);
        const updatedCareer = processed?.ok ? processed.career : result.career;
        refreshCareerMarket(updatedCareer);
        activeCareerFinance?.refreshCareer(updatedCareer);
        gameState.setCareer(updatedCareer);
        render(currentView);
        if (processed?.messages?.length) showContractMessages(processed.messages);
        return;
      }
      const counterDecision=event.target.closest("[data-contract-counter-decision]");
      if(counterDecision&&activeContractNegotiations&&activeCareerTime){const playerId=counterDecision.dataset.contractCounterPlayer,decision=counterDecision.dataset.contractCounterDecision;const result=activeContractNegotiations.respondToCounteroffer({playerId,decision,currentDate:activeCareerTime.getCurrentDate()});if(!result.ok){window.alert(result.reason==="wage-budget-exceeded"?"A contraproposta ultrapassa o teto salarial disponível.":"Não foi possível registrar sua decisão.");return;}const career=storage.get(selectedCareerId),player=activeMarketEngine?.getPlayer(playerId);root.querySelector("[data-contract-profile-backdrop]")?.remove();activeCareerFinance?.refreshCareer(result.career);gameState.setCareer(result.career);render(currentView);const rows=getCareerContractRows({career:result.career,finance:activeCareerFinance,engine:activeMarketEngine,currentDate:activeCareerTime.getCurrentDate(),morale:activePlayerMorale}),row=rows.find(item=>item.player.id===playerId);if(row&&player)root.insertAdjacentHTML("beforeend",renderCareerContractProfile(row,getClubById(career.clubId)?.name??"Clube",{negotiation:activeContractNegotiations.getForPlayer(playerId),wageBudgetAvailable:activeCareerFinance.getSummary().wageBudgetAvailable}));return;}
      if(event.target.closest("[data-close-contract-message]")){root.querySelector("[data-contract-message-dialog]")?.remove();return;}
      const messageButton=event.target.closest("[data-contract-message-open]");
      if(messageButton&&activeCareerFinance&&activeMarketEngine){const playerId=messageButton.dataset.contractMessageOpen,career=selectedCareerId?storage.get(selectedCareerId):null;if(!career)return;const messageId=messageButton.dataset.contractMessageId;if(messageId)activeContractNegotiations?.markMessageRead(messageId);root.querySelector("[data-contract-message-dialog]")?.remove();root.querySelector("[data-contract-profile-backdrop]")?.remove();const rows=getCareerContractRows({career,finance:activeCareerFinance,engine:activeMarketEngine,currentDate:activeCareerTime?.getCurrentDate()??career.currentDate,morale:activePlayerMorale});const row=rows.find(item=>item.player.id===playerId);const player=activeMarketEngine.getPlayer(playerId);const message=activeContractNegotiations?.getMessages().filter(item=>item.playerId===playerId).slice(-1)[0]??null;if(row)root.insertAdjacentHTML("beforeend",renderCareerContractProfile(row,getClubById(career.clubId)?.name??"Clube",{negotiation:activeContractNegotiations?.getForPlayer(playerId),wageBudgetAvailable:activeCareerFinance.getSummary().wageBudgetAvailable,morale:activePlayerMorale?.getProfile(playerId,player),message,cooldown:activeContractNegotiations?.getCooldownForPlayer(playerId,activeCareerTime?.getCurrentDate())}));return;}
      const contractPlayer=event.target.closest("[data-contract-player]");
      if(contractPlayer&&activeCareerFinance&&activeMarketEngine){const career=selectedCareerId?storage.get(selectedCareerId):null;if(!career)return;const rows=getCareerContractRows({career,finance:activeCareerFinance,engine:activeMarketEngine,currentDate:activeCareerTime?.getCurrentDate()??career.currentDate,morale:activePlayerMorale});const row=rows.find(item=>item.player.id===contractPlayer.dataset.contractPlayer);if(row)root.insertAdjacentHTML("beforeend",renderCareerContractProfile(row,getClubById(career.clubId)?.name??"Clube",{negotiation:activeContractNegotiations?.getForPlayer(row.player.id),wageBudgetAvailable:activeCareerFinance.getSummary().wageBudgetAvailable,morale:activePlayerMorale?.getProfile(row.player.id,row.player),message:activeContractNegotiations?.getMessages().filter(item=>item.playerId===row.player.id).slice(-1)[0]??null,cooldown:activeContractNegotiations?.getCooldownForPlayer(row.player.id,activeCareerTime?.getCurrentDate())}));return;}
      if(event.target.closest("[data-contract-profile-close]")||event.target.matches("[data-contract-profile-backdrop]")){root.querySelector("[data-contract-profile-backdrop]")?.remove();return;}
      const releaseContractPlayer=event.target.closest("[data-contract-release]");
      if(releaseContractPlayer&&activeCareerMarket&&activeCareerTime){const playerId=releaseContractPlayer.dataset.contractRelease,player=activeMarketEngine?.getPlayer(playerId),career=selectedCareerId?storage.get(selectedCareerId):null;if(!player||!career)return;const fee=Number(releaseContractPlayer.dataset.contractReleaseFee)||0;if(!window.confirm("Dispensar "+player.name+"? O clube pagará "+formatCareerMoney(fee)+" de multa rescisória. O contrato será encerrado e o atleta ficará sem clube. Esta ação não poderá ser desfeita nesta carreira."))return;const date=activeCareerTime.getCurrentDate();const released=activeCareerMarket.release(playerId,date,fee);if(!released.ok){window.alert(released.reason==="insufficient-balance"?"O clube não tem saldo suficiente para pagar a multa rescisória.":"Não foi possível dispensar o jogador. Confira o contrato e o orçamento do clube.");return;}const cancelled=activeContractNegotiations?.cancelForPlayer(playerId,date);const updatedCareer=cancelled?.ok?cancelled.career:released.career;activeCareerFinance?.refreshCareer(updatedCareer);root.querySelector("[data-contract-profile-backdrop]")?.remove();gameState.setCareer(updatedCareer);render(currentView);window.alert(player.name+" foi dispensado. O clube pagou "+formatCareerMoney(fee)+" de multa, o contrato foi encerrado e o salário liberado.");return;}
      const terminationDecision=event.target.closest("[data-contract-termination-decision]");
      if(terminationDecision&&activeCareerMarket&&activeCareerTime&&activeContractNegotiations){const playerId=terminationDecision.dataset.contractTerminationPlayer,decision=terminationDecision.dataset.contractTerminationDecision,contract=activeCareerFinance?.getContracts().find(item=>item.playerId===playerId&&item.active!==false),player=activeMarketEngine?.getPlayer(playerId);if(!contract||!player)return;const date=activeCareerTime.getCurrentDate();if(decision==="accept"){const fee=Number(contract.releaseClause)||Math.max(1,contract.monthlyWage*3);if(!window.confirm("Aceitar o pedido de rescisão de "+player.name+"? O clube receberá "+formatCareerMoney(fee)+" de compensação e o atleta ficará livre."))return;const ended=activeCareerMarket.playerTermination(playerId,date,fee);if(!ended.ok){window.alert("Não foi possível concluir a rescisão. Confira o contrato e tente novamente.");return;}activeContractNegotiations.respondToTerminationRequest({playerId,decision,currentDate:date});const cancelled=activeContractNegotiations.cancelForPlayer(playerId,date);const updated=cancelled?.ok?cancelled.career:ended.career;activeCareerFinance?.refreshCareer(updated);gameState.setCareer(updated);render(currentView);window.alert("Rescisão aceita. "+formatCareerMoney(fee)+" foram registrados como compensação ao clube.");return;}const refused=activeContractNegotiations.respondToTerminationRequest({playerId,decision,currentDate:date});if(!refused.ok){window.alert("Não foi possível registrar a decisão.");return;}activeCareerFinance?.refreshCareer(refused.career);gameState.setCareer(refused.career);render(currentView);window.alert("Pedido de rescisão recusado. O contrato continua válido.");return;}
      const terminateContract = event.target.closest("[data-finance-terminate]");
      if (terminateContract && activeCareerFinance) {
        const result = activeCareerFinance.terminateContract(terminateContract.dataset.financeTerminate, new Date().toISOString().slice(0, 10));
        if (!result.ok) window.alert("Não foi possível encerrar este contrato.");
        else { gameState.setCareer(result.career); render(); }
        return;
      }
      const returnLoanButton = event.target.closest("[data-market-return-loan]");
      if (returnLoanButton && activeCareerMarket) {
        const player = activeMarketEngine?.getPlayer(returnLoanButton.dataset.marketReturnLoan);
        if (!player || !window.confirm(`Registrar o retorno de ${player.name} ao seu clube?`)) return;
        const result = activeCareerMarket.returnFromLoan(player.id, player.loanEndDate ?? "2027-12-31");
        if (!result.ok) { window.alert("Não foi possível registrar o retorno do empréstimo."); return; }
        activeCareerFinance?.refreshCareer(result.career);
        gameState.setCareer(result.career);
        render();
        return;
      }
      const marketTab = event.target.closest("[data-career-market-tab]");
      if (marketTab) {
        const selectedTab = marketTab.dataset.careerMarketTab;
        root.querySelectorAll("[data-career-market-tab]").forEach(button => {
          const active = button.dataset.careerMarketTab === selectedTab;
          button.classList.toggle("active", active);
          button.setAttribute("aria-selected", String(active));
        });
        root.querySelectorAll("[data-career-market-panel]").forEach(panel => {
          panel.hidden = panel.dataset.careerMarketPanel !== selectedTab;
        });
        return;
      }
      const simulateButton = event.target.closest("[data-simulate-match]");
      if (simulateButton) {
        const career = selectedCareerId ? storage.get(selectedCareerId) : null;
        if (!career) return;
        const matchId = simulateButton.dataset.simulateMatch;
        const match = getCareerSchedule(career).find(item => item.id === matchId);
        const activeSeason = match ? createCareerMatchSeasonEngine(career, match) : null;
        if (!match) return;
        if (match.home === career.clubId || match.away === career.clubId) {
          if (!requireRelatedRosterForMatch(career, matchId)) return;
          const unavailable = getMatchUnavailableStarters(career, matchId);
          if (unavailable.length) { showUnavailableStartersDialog(matchId, unavailable); return; }
        }
        const previous = getCareerMatchResult(career, matchId, match);
        if (previous && !window.confirm("Esta ação vai substituir o resultado atual por uma nova simulação. Deseja continuar?")) return;
        const home = getClubById(match.home)?.name ?? match.home;
        const away = getClubById(match.away)?.name ?? match.away;
        const careerWorld = activateCareerWorld(career);
        const related = (match.home === career.clubId || match.away === career.clubId) ? requireRelatedRosterForMatch(career, matchId) : null;
        if ((match.home === career.clubId || match.away === career.clubId) && !related) return;
        const managedPlayers = related ? applyCareerMorale(related.availablePlayers) : null;
        const matchMarket = {
          getSelectablePlayers: clubId => clubId === career.clubId && managedPlayers ? managedPlayers : activeMarketEngine.getSelectablePlayers(clubId),
          hasRoster: clubId => activeMarketEngine.hasRoster(clubId)
        };
        const homeTeamStrength = calculateTeamStrength(match.home, matchMarket);
        const awayTeamStrength = calculateTeamStrength(match.away, matchMarket);
        const savedPreparation = career.matchPreparations?.[matchId] ?? (managedPlayers ? createMatchPreparation({ players: managedPlayers }) : null);
        if (managedPlayers && !validateMatchPreparation(savedPreparation, managedPlayers).ok) {
          window.alert("A escalação salva não corresponde mais aos relacionados disponíveis. Revise os titulares antes de simular.");
          render("career-match");
          return;
        }
        const homePreparation = match.home === career.clubId ? savedPreparation : null;
        const awayPreparation = match.away === career.clubId ? savedPreparation : null;
        const homePlayers = match.home === career.clubId && managedPlayers ? managedPlayers : activeMarketEngine.getSelectablePlayers(match.home);
        const awayPlayers = match.away === career.clubId && managedPlayers ? managedPlayers : activeMarketEngine.getSelectablePlayers(match.away);
        const simulated = simulateMatch({ match, homeName: home, awayName: away, homeStrength: homeTeamStrength.strength, awayStrength: awayTeamStrength.strength, teamStrengths: { home: homeTeamStrength, away: awayTeamStrength }, homePreparation, awayPreparation, homePlayers, awayPlayers });
        if (!simulated.ok) {
          window.alert("Não foi possível simular esta partida.");
          return;
        }
        const saved = activeSeason.recordMatchResult(matchId, simulated);
        if (!saved.ok) {
          window.alert(saved.reason === "dependent-results-exist" ? "Esta partida não pode ser alterada porque já existem resultados registrados em fases posteriores." : "Não foi possível registrar o resultado da simulação.");
          return;
        }
        const updatedCareer = { ...saveCareerMatchResults({ ...career, playerMarketState: careerWorldSnapshot() }, match, saved.results), updatedAt: new Date().toISOString() };
        const persisted = storage.save(updatedCareer);
        if (!persisted.ok) {
          window.alert("A simulação foi concluída, mas não foi possível salvar o resultado neste aparelho.");
          return;
        }
        activeCareerFinance?.refreshCareer(persisted.career);
        gameState.setCareer(persisted.career);
        render();
        return;
      }
      const deleteButton = event.target.closest("[data-delete-career]");
      if (deleteButton) {
        const careerId = deleteButton.dataset.deleteCareer;
        const career = storage.get(careerId);
        if (career && window.confirm(`Apagar definitivamente a carreira de ${career.managerName}? Esta ação não pode ser desfeita.`)) {
          if (!storage.remove(careerId)) {
            window.alert("Não foi possível apagar esta carreira.");
            return;
          }
          if (selectedCareerId === careerId) {
            selectedCareerId = null;
            activeMarketCareerId = null;
            activeMarketEngine = null;
            activeCareerMarket = null;
            activeCareerFinance = null;
            activeCareerTime = null;
            gameState.setCareer(null);
          }
          render();
        }
        return;
      }
      const continueButton = event.target.closest("[data-continue-career]");
      if (continueButton) {
        const career = storage.get(continueButton.dataset.continueCareer);
        if (career) {
          const activatedCareer = activateCareerWorld(career);
          selectedCareerId = activatedCareer.id;
          gameState.setCareer(activatedCareer);
          if (navigationHandler) navigationHandler("career-active");
          else render();
          const pending = getPendingPostMatch(
            activatedCareer,
            getCareerSchedule(activatedCareer)
          );
          if (pending) {
            postMatchFlow = pending;
            postMatchProcessing = false;
            renderPostMatchFlow();
          }
        }
      }
      if (event.target.closest("#new-career-button")) {
        selectedCareerId = null;
        activeMarketCareerId = null;
        activeMarketEngine = null;
        activeCareerMarket = null;
        activeCareerFinance = null;
        activeCareerTime = null;
        if (navigationHandler) navigationHandler("career-new");
        else renderCreate();
      }
    });

    function renderCreate() { selectedCareerId = null; activeMarketCareerId = null; activeMarketEngine = null; activeCareerMarket = null; activeCareerFinance = null; activeContractNegotiations = null; activeContractNegotiationsCareerId = null; activeCareerTime = null; selectedContinentId = ""; selectedContinentGroupId = ""; selectedCountryId = ""; selectedCompetitionId = ""; selectedClubId = ""; careerSelectionStep = "continent"; render("create"); }
    function renderSaved() { selectedCareerId = null; activeCareerTime = null; render("load"); }

    return {
      render,
      renderCreate,
      renderSaved,
      setNavigationHandler(handler) { navigationHandler = handler; },
      getCareerMarket() { return activeCareerMarket; },
      getCareerTime() { return activeCareerTime; }
    };
  }
};
