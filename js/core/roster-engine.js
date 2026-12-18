import { calculateOverall, validateAttributes } from "./player-attributes.js";
// Vínculo com o clube e registro federativo são dimensões independentes.
const VALID_POSITIONS = new Set(["GOL","ZAG","LE","LD","VOL","MC","MEI","PE","PD","ATA","UNK"]);
const CONTRACT_STATUSES = new Set(["confirmed","candidate","loaned-out","departed","youth"]);
const REGISTRATION_STATUSES = new Set(["verified","unverified","not-required","unknown"]);
const SELECTION_STATUSES = new Set(["available","pending-arrival","unavailable"]);
const AGE_CONFIDENCE = new Set(["verified","estimated"]);
const SHIRT_NUMBER_SOURCES = new Set(["official","assigned"]);
const SQUAD_CATEGORIES = new Set(["professional","sub20","sub17"]);
const ACADEMY_CATEGORIES = new Set(["sub20","sub17"]);
function isValidDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const timestamp = Date.parse(value + "T00:00:00Z");
  return !Number.isNaN(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === value;
}
function isOfficialBidUrl(value) {
  try { const url = new URL(value); return url.hostname === "bid.cbf.com.br" && url.protocol === "https:"; }
  catch { return false; }
}
function normalizePlayer(player) {
  const squadCategory = player.squadCategory ?? "professional";
  const academyCategories = player.academyCategories ?? [];
  if (player.contractStatus) return { ...player, squadCategory, academyCategories: [...academyCategories], selectionStatus: player.selectionStatus ?? (["departed","loaned-out"].includes(player.contractStatus) ? "unavailable" : "available") };
  const map = { registered:["confirmed","verified"], "pending-bid":["candidate","unverified"], "loaned-out":["loaned-out","unknown"], released:["departed","unknown"], youth:["youth","unknown"] };
  const [contractStatus, registrationStatus] = map[player.status] ?? ["candidate","unknown"];
  return { ...player, squadCategory, academyCategories: [...academyCategories], contractStatus, registrationStatus, selectionStatus: ["departed","loaned-out"].includes(contractStatus) ? "unavailable" : "available" };
}
function validateRoster(roster) {
  if (!roster || typeof roster.clubId !== "string" || !roster.clubId.trim()) return "invalid-club";
  if (!isValidDate(roster.asOf)) return "invalid-snapshot-date";
  if (!Array.isArray(roster.players)) return "invalid-players";
  if (!Array.isArray(roster.sources) || roster.sources.some(source => typeof source !== "string" || !source.trim())) return "invalid-sources";
  const ids = new Set();
  for (const raw of roster.players) {
    const player = normalizePlayer(raw);
    if (!player || typeof player.id !== "string" || !player.id.trim() || ids.has(player.id)) return "invalid-player-id";
    ids.add(player.id);
    if (typeof player.name !== "string" || !player.name.trim()) return "invalid-player-name";
    if (player.age !== null && player.age !== undefined && (!Number.isInteger(player.age) || player.age < 15 || player.age > 50)) return "invalid-player-age";
    if (player.ageConfidence !== undefined && !AGE_CONFIDENCE.has(player.ageConfidence)) return "invalid-age-confidence";
    if (!VALID_POSITIONS.has(player.position)) return "invalid-player-position";
    if (player.overall !== null && player.overall !== undefined && (!Number.isInteger(player.overall) || player.overall < 1 || player.overall > 99)) return "invalid-player-overall";
    if (player.attributes) { const attributeError = validateAttributes(player.position, player.attributes); if (attributeError) return "invalid-player-attributes"; if (player.overall !== calculateOverall(player.position, player.attributes)) return "player-overall-mismatch"; }
    if (player.potential !== null && player.potential !== undefined && (!Number.isInteger(player.potential) || player.potential < 1 || player.potential > 99)) return "invalid-player-potential";
    if (!CONTRACT_STATUSES.has(player.contractStatus)) return "invalid-contract-status";
    if (!REGISTRATION_STATUSES.has(player.registrationStatus)) return "invalid-registration-status";
    if (!SELECTION_STATUSES.has(player.selectionStatus)) return "invalid-selection-status";
    if (!SQUAD_CATEGORIES.has(player.squadCategory)) return "invalid-squad-category";
    if (!Array.isArray(player.academyCategories) || player.academyCategories.some(category => !ACADEMY_CATEGORIES.has(category)) || new Set(player.academyCategories).size !== player.academyCategories.length) return "invalid-academy-categories";
    if (player.shirtNumber !== null && player.shirtNumber !== undefined && (!Number.isInteger(player.shirtNumber) || player.shirtNumber < 1 || player.shirtNumber > 99)) return "invalid-shirt-number";
    if (player.shirtNumberSource !== undefined && !SHIRT_NUMBER_SOURCES.has(player.shirtNumberSource)) return "invalid-shirt-number-source";
    if (player.bid) {
      if (typeof player.bid !== "object" || player.bid.status !== "confirmed" || !isValidDate(player.bid.checkedAt) || !isOfficialBidUrl(player.bid.sourceUrl)) return "invalid-bid-evidence";
      if (!isValidDate(player.bid.publicationDate)) return "invalid-bid-publication-date";
      if (player.bid.checkedAt < player.bid.publicationDate) return "invalid-bid-date-order";
      if (typeof player.bid.clubName !== "string" || !player.bid.clubName.trim()) return "invalid-bid-club";
    }
    if (player.registrationStatus === "verified" && !player.bid) return "missing-bid-proof";
  }
  return null;
}
function copyPlayer(player) { return { ...player, bid: player.bid ? { ...player.bid } : null, attributes: player.attributes ? { ...player.attributes } : null, ratingAssessment: player.ratingAssessment ? { ...player.ratingAssessment } : null, academyCategories: [...player.academyCategories] }; }
export function createRosterEngine(initialRosters = []) {
  const rosters = new Map(), errors = [];
  for (const roster of Array.isArray(initialRosters) ? initialRosters : []) {
    const error = validateRoster(roster);
    if (error) { errors.push({ clubId: roster?.clubId ?? null, reason: error }); continue; }
    if (rosters.has(roster.clubId)) { errors.push({ clubId: roster.clubId, reason: "duplicate-club-roster" }); continue; }
    rosters.set(roster.clubId, { ...roster, players: roster.players.map(p => copyPlayer(normalizePlayer(p))), sources: [...roster.sources] });
  }
  function copyRoster(roster) { return roster ? { ...roster, players: roster.players.map(copyPlayer), sources: [...roster.sources] } : null; }
  function getRoster(clubId) { return copyRoster(rosters.get(clubId)); }
  function getPlayer(clubId, playerId) { const p=rosters.get(clubId)?.players.find(x=>x.id===playerId); return p ? copyPlayer(p) : null; }
  function getSquadSummary(clubId) {
    const roster=rosters.get(clubId); if (!roster) return null;
    const count = status => roster.players.filter(p=>p.contractStatus===status).length;
    const selectable = roster.players.filter(p=>["confirmed","candidate","youth"].includes(p.contractStatus) && p.selectionStatus==="available");
    const bidVerified = roster.players.filter(p=>p.contractStatus==="confirmed" && p.registrationStatus==="verified");
    const rated=selectable.filter(p=>Number.isInteger(p.overall));
    return { clubId, asOf:roster.asOf, playerCount:count("confirmed"), candidateCount:count("candidate"),
      loanedOutCount:count("loaned-out"), departedCount:count("departed"), youthCount:count("youth"),
      selectableCount:selectable.length, bidVerifiedCount:bidVerified.length, ratedPlayerCount:rated.length,
      averageOverall:rated.length?Math.round(rated.reduce((s,p)=>s+p.overall,0)/rated.length):null };
  }
  function getDataQualitySummary(clubId) {
    const roster = rosters.get(clubId);
    if (!roster) return null;
    const selectable = roster.players.filter(p =>
      ["confirmed", "candidate", "youth"].includes(p.contractStatus) &&
      p.selectionStatus === "available"
    );
    const rated = selectable.filter(p => Number.isInteger(p.overall));
    const countMissing = (field) => selectable.filter(p => p[field] === null || p[field] === undefined).length;
    return {
      clubId,
      asOf: roster.asOf,
      totalPlayers: roster.players.length,
      selectableCount: selectable.length,
      unavailableCount: roster.players.filter(p => p.selectionStatus === "unavailable").length,
      pendingArrivalCount: roster.players.filter(p => p.selectionStatus === "pending-arrival").length,
      ratedCount: rated.length,
      unratedCount: selectable.length - rated.length,
      lowConfidenceRatingCount: rated.filter(p => p.ratingAssessment?.confidence === "low").length,
      missingAgeCount: countMissing("age"),
      unknownPositionCount: selectable.filter(p => p.position === "UNK").length,
      missingShirtNumberCount: countMissing("shirtNumber"),
      unverifiedRegistrationCount: selectable.filter(p => p.registrationStatus !== "verified").length,
      estimatedAgeCount: selectable.filter(p => p.ageConfidence === "estimated").length,
      verifiedAgeCount: selectable.filter(p => p.ageConfidence === "verified").length,
      officialShirtNumberCount: selectable.filter(p => p.shirtNumber != null && p.shirtNumberSource === "official").length,
      assignedShirtNumberCount: selectable.filter(p => p.shirtNumber != null && p.shirtNumberSource === "assigned").length
    };
  }
  return Object.freeze({
    getRoster, getPlayer, getSquadSummary, getDataQualitySummary,
    getPlayersBySquadCategory(clubId, category) { return (rosters.get(clubId)?.players ?? []).filter(p => p.squadCategory === category).map(copyPlayer); },
    getPlayersWithAcademyHistory(clubId) { return (rosters.get(clubId)?.players ?? []).filter(p => p.academyCategories.length > 0).map(copyPlayer); },
    getSelectablePlayers(clubId) { return (rosters.get(clubId)?.players??[]).filter(p=>["confirmed","candidate","youth"].includes(p.contractStatus) && p.selectionStatus==="available").map(copyPlayer); },
    // Compatibilidade: elegibilidade esportiva no jogo não depende do BID.
    getEligiblePlayers(clubId) { return (rosters.get(clubId)?.players??[]).filter(p=>["confirmed","candidate","youth"].includes(p.contractStatus) && p.selectionStatus==="available").map(copyPlayer); },
    getBidVerifiedPlayers(clubId) { return (rosters.get(clubId)?.players??[]).filter(p=>p.contractStatus==="confirmed" && p.registrationStatus==="verified").map(copyPlayer); },
    getCandidates(clubId) { return (rosters.get(clubId)?.players??[]).filter(p=>p.contractStatus==="candidate").map(copyPlayer); },
    getPendingRegistration(clubId) { return (rosters.get(clubId)?.players??[]).filter(p=>p.contractStatus==="confirmed" && p.registrationStatus!=="verified").map(copyPlayer); },
    listClubIds() { return [...rosters.keys()]; },
    getValidationErrors() { return errors.map(e=>({...e})); }
  });
}
export const rosterPositions=Object.freeze([...VALID_POSITIONS]);
export const rosterContractStatuses=Object.freeze([...CONTRACT_STATUSES]);
export const rosterRegistrationStatuses=Object.freeze([...REGISTRATION_STATUSES]);
export const rosterSelectionStatuses=Object.freeze([...SELECTION_STATUSES]);
export const rosterSquadCategories=Object.freeze([...SQUAD_CATEGORIES]);
export const rosterAcademyCategories=Object.freeze([...ACADEMY_CATEGORIES]);
