import test from "node:test";
import assert from "node:assert/strict";
import { fifaAssociations } from "../js/data/fifa-associations.js";
import { worldContinentalPathways, getContinentalPathwaysForAssociation, getContinentalPathwaysByConfederation } from "../js/data/world-continental-qualifiers.js";
import { getPlayableCompetitionsForCountry } from "../js/core/career-selection.js";
import { getCompetitionsForCountry } from "../js/data/football-geography.js";
import { uefaAccessList2027_28 } from "../js/data/european-leagues-2026-27.js";

test("primeiro bloco da Etapa 26 contém as 54 associações FIFA da CAF", () => {
  const cafIds = new Set(fifaAssociations.filter(item => item.confederation === "CAF").map(item => item.id));
  const pathways = getContinentalPathwaysByConfederation("CAF");
  assert.equal(cafIds.size, 54);
  assert.equal(pathways.length, 54);
  assert.ok(pathways.every(item => cafIds.has(item.associationId)));
  assert.equal(new Set(pathways.map(item => item.associationId)).size, 54);
});

test("caminhos CAF são referências planejadas e não liberam carreira jogável", () => {
  for (const item of getContinentalPathwaysByConfederation("CAF")) {
    assert.equal(item.status, "planned");
    assert.equal(item.type, "league");
    assert.equal(item.continentalCompetition, "CAF Champions League");
    assert.equal(item.qualificationPath, "national-champion");
    assert.deepEqual(getContinentalPathwaysForAssociation(item.associationId).map(row => row.id), [item.id]);
    assert.deepEqual(getPlayableCompetitionsForCountry(item.associationId), []);
  }
});

test("Brasil inclui o Piauiense e preserva as competições já jogáveis", () => {
  assert.deepEqual(getPlayableCompetitionsForCountry("brazil").map(item => item.id), [
    "amapaense-2027", "amazonense-2027", "brasileirao-serie-a-2027", "brasileirao-serie-b-2027", "brasileirao-serie-c-2027", "brasileirao-serie-d-2027", "acreano-2027", "alagoano-2027", "baiano-2027", "catarinense-2027", "gaucho-2027", "potiguar-2027", "brasiliense-2027", "capixaba-2027", "carioca-2027", "cearense-2027", "copa-centro-oeste-2027", "copa-do-brasil-2027", "copa-do-nordeste-2027", "copa-norte-2027", "goiano-2027", "maranhense-2027", "mato-grossense-2027", "mineiro-2027", "paraibano-2027", "paranaense-2027", "paraense-2027", "paulista-a1-2027", "pernambucano-2027", "piauiense-2027", "rondoniense-2027", "roraimense-2027", "sergipano-2027", "sul-mato-grossense-2027", "tocantinense-2027"
  ]);
});

test("catálogo não contém associações repetidas ou registros sem fonte", () => {
  assert.equal(new Set(worldContinentalPathways.map(item => item.id)).size, worldContinentalPathways.length);
  assert.ok(worldContinentalPathways.every(item => item.source && item.reference));
});


test("bloco AFC inclui as primeiras divisões ativas com vagas continentais em 2027/28", async () => {
  const afc = getContinentalPathwaysByConfederation("AFC");
  const leagues = afc.filter(item => item.type === "league");
  const cups = afc.filter(item => item.type === "cup");
  const afcIds = new Set(fifaAssociations.filter(item => item.confederation === "AFC").map(item => item.id));
  assert.equal(afcIds.size, 46);
  assert.equal(leagues.length, 43);
  assert.equal(new Set(leagues.map(item => item.associationId)).size, 43);
  assert.ok(leagues.every(item => afcIds.has(item.associationId)));
  const { afcExcludedAssociations } = await import("../js/data/world-continental-qualifiers.js");
  const accounted = new Set([...leagues.map(item => item.associationId), ...afcExcludedAssociations.map(item => item.associationId)]);
  assert.deepEqual([...accounted].sort(), [...afcIds].sort());
  assert.ok(leagues.every(item => item.status === "planned" && item.qualificationPath === "national-champion"));
  assert.deepEqual(cups.map(item => [item.associationId, item.name, item.qualificationPath]), [
    ["australia", "Australia Cup", "cup-winner"],
    ["japan", "Emperor's Cup", "cup-winner"]
  ]);
  assert.ok(afc.every(item => item.source && item.reference));
});

test("associações sem primeira divisão ativa confirmada não recebem competição fictícia", async () => {
  const { afcExcludedAssociations } = await import("../js/data/world-continental-qualifiers.js");
  assert.deepEqual(afcExcludedAssociations.map(item => item.associationId).sort(), ["pakistan", "palestine", "yemen"]);
  for (const item of afcExcludedAssociations) {
    assert.deepEqual(getContinentalPathwaysForAssociation(item.associationId), []);
    assert.ok(item.reason && item.source);
  }
});

test("caminhos AFC não liberam competições jogáveis nem alteram as carreiras existentes", () => {
  for (const item of getContinentalPathwaysByConfederation("AFC")) {
    assert.equal(item.status, "planned");
    assert.deepEqual(getPlayableCompetitionsForCountry(item.associationId), []);
  }
});


test("bloco UEFA cobre as associações elegíveis sem inventar liga para Liechtenstein ou Rússia", async () => {
  const { uefaExcludedAssociations, uefaLeagueExcludedAssociations } = await import("../js/data/world-continental-qualifiers.js");
  const uefaIds = new Set(fifaAssociations.filter(item => item.confederation === "UEFA").map(item => item.id));
  const uefa = getContinentalPathwaysByConfederation("UEFA");
  const leagues = uefa.filter(item => item.type === "league");
  const cups = uefa.filter(item => item.type === "cup");
  assert.equal(uefaIds.size, 55);
  assert.equal(leagues.length, 53);
  assert.equal(cups.length, 54);
  assert.equal(new Set(uefa.map(item => item.id)).size, uefa.length);
  assert.deepEqual([...new Set(leagues.map(item => item.associationId))].sort(),
    [...uefaIds].filter(id => !["russia", "liechtenstein"].includes(id)).sort());
  assert.deepEqual([...new Set(cups.map(item => item.associationId))].sort(),
    [...uefaIds].filter(id => id !== "russia").sort());
  assert.deepEqual(uefaLeagueExcludedAssociations, ["russia", "liechtenstein"]);
  assert.deepEqual(uefaExcludedAssociations.map(item => item.associationId).sort(), ["liechtenstein", "russia"]);
  assert.ok(uefa.every(item => item.status === "planned" && item.source && item.reference));
  assert.ok(leagues.every(item => item.qualificationPath === "league-positions"));
  assert.ok(cups.every(item => item.qualificationPath === "cup-winner"));
});

test("competições europeias liberadas aparecem na carreira", () => {
  const playable = {
    belgium:["belgium-jupiler-pro-league-2026-27"],
    england:["england-efl-cup-2026-27","england-championship-2026-27","england-league-one-2026-27","england-league-two-2026-27","england-fa-cup-2026-27","england-premier-league-2026-27"],
    spain:["spain-copa-del-rey-2026-27","spain-laliga-2026-27","spain-primera-federacion-2026-27","spain-segunda-2026-27","spain-supercopa-2026-27"],
    germany:["germany-2-bundesliga-2026-27","germany-3-liga-2026-27","germany-bundesliga-2026-27","germany-dfb-pokal-2026-27"],
    italy:["italy-coppa-italia-2026-27","italy-serie-a-2026-27","italy-serie-b-2026-27","italy-serie-c-2026-27"],
    france:["france-coupe-de-france-2026-27","france-ligue-1-2026-27","france-ligue-2-2026-27","france-ligue-3-2026-27"],
    portugal:["portugal-liga-2-2026-27","portugal-liga-1-2026-27","portugal-taca-de-portugal-2026-27"],
    albania:["albania-superiore-2026-27","albania-cup-2026-27"],
    netherlands:["netherlands-eerste-divisie-2026-27","netherlands-eredivisie-2026-27","netherlands-knvb-beker-2026-27"],
    greece:["greece-cup-2026-27","greece-super-league-2026-27"],
    turkey:["turkey-cup-2026-27","turkey-super-lig-2026-27"],
    andorra:["andorra-copa-constitucio-2027","andorra-primera-divisio-2026-27"],
    armenia:["armenia-cup-2026-27","armenia-premier-league-2026-27"],
    austria:["austria-bundesliga-2026-27","austria-oefb-cup-2026-27"],
    azerbaijan:["azerbaijan-cup-2026-27","azerbaijan-premier-league-2026-27"],
    belarus:["belarus-cup-2027-28","belarus-premier-league-2027"],
    "bosnia-and-herzegovina":["bosnia-cup-2026-27","bosnia-premier-league-2026-27"],
    bulgaria:["bulgaria-cup-2026-27","bulgaria-first-league-2026-27"],
    kazakhstan:["kazakhstan-cup-2027","kazakhstan-premier-league-2027"],
    AZE:["azerbaijan-cup-2026-27","azerbaijan-premier-league-2026-27"],
    turkey:["turkey-cup-2026-27","turkey-super-lig-2026-27"]
  };
  for (const item of getContinentalPathwaysByConfederation("UEFA")) {
    assert.deepEqual(getPlayableCompetitionsForCountry(item.associationId).map(row => row.id), playable[item.associationId] ?? []);
  }
});


test("Cazaquistão tem quatro vagas UEFA 2027/28 e a Copa classifica à Conference League Q2",()=>{const a=uefaAccessList2027_28.kazakhstan;assert.equal(a.championsLeagueQualifying.leaguePosition,1);assert.equal(a.europaLeague.cupWinner,false);assert.equal(a.conferenceLeague.cupWinner,true);assert.equal(a.conferenceLeague.cupWinnerRound,"second-qualifying-round");assert.deepEqual(a.conferenceLeague.leaguePositions,[2,3]);assert.equal(a.totalPlaces,4);});

test("divisões europeias não implementadas aparecem planejadas e as divisões alemãs liberadas aparecem disponíveis", () => {
  const expected = {
    germany: ["germany-2-bundesliga-2026-27", "germany-3-liga-2026-27"],
    england: ["england-championship-2026-27", "england-league-one-2026-27", "england-league-two-2026-27"],
    france: ["france-ligue-1-2026-27","france-ligue-2-2026-27","france-ligue-3-2026-27","france-coupe-de-france-2026-27"],
    portugal: ["portugal-liga-2-2026-27","portugal-liga-1-2026-27","portugal-taca-de-portugal-2026-27"],
    netherlands: ["netherlands-eerste-divisie-2026-27","netherlands-eredivisie-2026-27","netherlands-knvb-beker-2026-27"],
    russia: ["russia-premier-league"]
  };
  for (const [countryId, expectedIds] of Object.entries(expected)) {
    const competitions = getCompetitionsForCountry(countryId);
    for (const id of expectedIds) {
      const item = competitions.find(row => row.id === id);
      assert.ok(item, countryId + " deve conter " + id);
      assert.equal(item.status, ["germany","france","portugal","netherlands","england"].includes(countryId) ? "available" : "planned");
      const playable = { germany:["germany-2-bundesliga-2026-27","germany-3-liga-2026-27","germany-bundesliga-2026-27","germany-dfb-pokal-2026-27"], italy:["italy-serie-a-2026-27"], england:["england-efl-cup-2026-27","england-championship-2026-27","england-league-one-2026-27","england-league-two-2026-27","england-fa-cup-2026-27","england-premier-league-2026-27"], spain:["spain-laliga-2026-27"], france:["france-coupe-de-france-2026-27","france-ligue-1-2026-27","france-ligue-2-2026-27","france-ligue-3-2026-27"], portugal:["portugal-liga-2-2026-27","portugal-liga-1-2026-27","portugal-taca-de-portugal-2026-27"], netherlands:["netherlands-eerste-divisie-2026-27","netherlands-eredivisie-2026-27","netherlands-knvb-beker-2026-27"] };
      assert.deepEqual(getPlayableCompetitionsForCountry(countryId).map(item => item.id), playable[countryId] ?? []);
    }
  }
  assert.equal(getCompetitionsForCountry("russia").find(item => item.id === "russia-premier-league").name, "Russian Premier League");
});


test("bloco CONCACAF cobre as associações com caminho documentado ou exclusão explícita", async () => {
  const concacafIds = new Set(fifaAssociations.filter(item => item.confederation === "CONCACAF").map(item => item.id));
  const pathways = getContinentalPathwaysByConfederation("CONCACAF");
  const covered = new Set(pathways.map(item => item.associationId));
  const { concacafExcludedAssociations } = await import("../js/data/world-continental-qualifiers.js");
  assert.equal(concacafIds.size, 35);
  assert.equal(covered.size, 31);
  assert.deepEqual([...new Set([...covered, ...concacafExcludedAssociations.map(item => item.associationId)])].sort(), [...concacafIds].sort());
  assert.deepEqual(concacafExcludedAssociations.map(item => item.associationId).sort(), ["bahamas", "bermuda", "cuba", "montserrat"]);
  assert.ok(pathways.every(item => item.status === "planned" && item.source && item.reference));
});

test("rotas intermediárias CONCACAF identificam as competições regionais sem inventar vaga direta", () => {
  const pathways = getContinentalPathwaysByConfederation("CONCACAF");
  const central = pathways.filter(item => item.continentalCompetition.includes("Central American Cup"));
  const shield = pathways.filter(item => item.continentalCompetition.includes("CFU Club Shield"));
  assert.equal(central.length, 7);
  assert.equal(shield.length, 16);
  assert.ok([...central, ...shield].every(item => item.qualificationPath === "regional-qualifier"));
});

test("vagas domésticas norte-americanas e caribenhas seguem as competições qualificatórias documentadas", () => {
  const pathways = getContinentalPathwaysByConfederation("CONCACAF");
  for (const id of ["concacaf-canada-cpl","concacaf-canada-championship","concacaf-usa-mls","concacaf-usa-open-cup","concacaf-mexico-liga-mx","concacaf-jamaica-premier-league","concacaf-haiti-champion-des-champions","concacaf-dominican-republic-liga","concacaf-dominican-republic-copa-liga","concacaf-suriname-major-league","concacaf-trinidad-tpffl"]) {
    assert.ok(pathways.some(item => item.id === id), "caminho ausente: " + id);
  }
  assert.ok(pathways.every(item => getPlayableCompetitionsForCountry(item.associationId).length === 0));
});

test("catálogo geográfico CONCACAF inclui as competições nacionais cadastradas e mantém tudo planejado", () => {
  const expected = {
    belize: ["belize-premier-league"],
    nicaragua: ["nicaragua-liga-primera"],
    canada: ["canada-premier-league","canada-championship","canada-mls"],
    "united-states": ["united-states-mls","united-states-open-cup","united-states-leagues-cup"],
    mexico: ["mexico-liga-mx","mexico-leagues-cup"],
    "anguilla": ["anguilla-football-league"],
    "antigua-and-barbuda": ["antigua-premier-division"],
    "aruba": ["aruba-division-di-honor"],
    "barbados": ["barbados-premier-league"],
    "british-virgin-islands": ["bvi-national-league"],
    "cayman-islands": ["cayman-premier-league"],
    "curacao": ["curacao-prome-divishon"],
    "dominica": ["dominica-premier-league"],
    "grenada": ["grenada-premier-league"],
    "guyana": ["guyana-elite-league"],
    "puerto-rico": ["puerto-rico-liga"],
    "saint-kitts-and-nevis": ["sknfa-premier-league"],
    "saint-lucia": ["saint-lucia-first-division"],
    "saint-vincent-and-the-grenadines": ["st-vincent-nla-premier"],
    "turks-and-caicos-islands": ["turks-caicos-provo-premier"],
    "us-virgin-islands": ["usvi-premier-league"],
    "haiti": ["haiti-champion-des-champions"],
    "jamaica": ["jamaica-premier-league"],
    "dominican-republic": ["dominican-republic-liga","dominican-republic-copa-liga"],
    "suriname": ["suriname-major-league"],
    "trinidad-and-tobago": ["trinidad-ttpfl"]
  };
  for (const [countryId, ids] of Object.entries(expected)) {
    const competitions = getCompetitionsForCountry(countryId);
    for (const id of ids) {
      assert.ok(competitions.some(item => item.id === id && item.status === "planned"), countryId + " deve conter " + id);
    }
  }
});

test("bloco CONMEBOL cobre as dez associações-membro com caminhos nacionais documentados para 2027", () => {
  const conmebolIds = new Set(fifaAssociations.filter(item => item.confederation === "CONMEBOL").map(item => item.id));
  const pathways = getContinentalPathwaysByConfederation("CONMEBOL");
  assert.equal(conmebolIds.size, 10);
  assert.equal(pathways.length, 10);
  assert.deepEqual([...pathways.map(item => item.associationId)].sort(), [...conmebolIds].sort());
  assert.equal(new Set(pathways.map(item => item.id)).size, 10);
  assert.ok(pathways.every(item => item.status === "planned" && item.type === "league" && item.qualificationPath === "league-positions" && item.continentalCompetition === "CONMEBOL Libertadores e CONMEBOL Sudamericana" && item.source && item.reference));
});

test("rotas CONMEBOL usam somente a primeira divisão e preservam as competições brasileiras jogáveis", () => {
  const expected = {
    argentina: ["liga-profesional-argentina-2027"],
    bolivia: ["division-profesional-bolivia-2027"],
    brazil: ["brasileirao-serie-a-2027"],
    chile: ["copa-chile-2027","copa-de-la-liga-chile-2027","chile-primera-2027"],
    colombia: ["liga-betplay-colombia-2027"],
    ecuador: ["liga-pro-ecuador-2027"],
    paraguay: ["paraguay-primera-2027"],
    peru: ["peru-liga-1-2027"],
    uruguay: ["uruguay-primera-2027"],
    venezuela: ["venezuela-liga-futve-2027"]
  };
  for (const [countryId, ids] of Object.entries(expected)) {
    const pathways = getContinentalPathwaysForAssociation(countryId);
    assert.equal(pathways.length, 1);
    const competitions = getCompetitionsForCountry(countryId);
    for (const id of ids) assert.ok(competitions.some(item => item.id === id), countryId + " deve conter " + id);
    if (countryId === "argentina" || countryId === "bolivia" || countryId === "chile") assert.deepEqual(getPlayableCompetitionsForCountry(countryId).map(item => item.id), ids);
    else if (countryId === "colombia") assert.deepEqual(getPlayableCompetitionsForCountry(countryId).map(item => item.id), ["copa-betplay-colombia-2027", "liga-betplay-colombia-2027"]);
    else if (countryId === "ecuador") assert.deepEqual(getPlayableCompetitionsForCountry(countryId).map(item => item.id), ["copa-ecuador-2027", "copa-intermedia-ecuador-2027", "liga-pro-ecuador-2027"]);
    else if (countryId === "paraguay") assert.deepEqual(getPlayableCompetitionsForCountry(countryId).map(item => item.id), ["paraguay-primera-2027", "copa-paraguay-2027"]);
    else if (countryId === "peru") assert.deepEqual(getPlayableCompetitionsForCountry(countryId).map(item => item.id), ids);
    else if (countryId === "uruguay") assert.deepEqual(getPlayableCompetitionsForCountry(countryId).map(item => item.id), ["copa-auf-uruguay-2027", "uruguay-primera-2027"]);
    else if (countryId === "venezuela") assert.deepEqual(getPlayableCompetitionsForCountry(countryId).map(item => item.id), ids);
    else if (countryId !== "brazil") assert.deepEqual(getPlayableCompetitionsForCountry(countryId), []);
  }
  assert.deepEqual(getPlayableCompetitionsForCountry("brazil").map(item => item.id), ["amapaense-2027", "amazonense-2027", "brasileirao-serie-a-2027", "brasileirao-serie-b-2027", "brasileirao-serie-c-2027", "brasileirao-serie-d-2027", "acreano-2027", "alagoano-2027", "baiano-2027", "catarinense-2027", "gaucho-2027", "potiguar-2027", "brasiliense-2027", "capixaba-2027", "carioca-2027", "cearense-2027", "copa-centro-oeste-2027", "copa-do-brasil-2027", "copa-do-nordeste-2027", "copa-norte-2027", "goiano-2027", "maranhense-2027", "mato-grossense-2027", "mineiro-2027", "paraibano-2027", "paranaense-2027", "paraense-2027", "paulista-a1-2027", "pernambucano-2027", "piauiense-2027", "rondoniense-2027", "roraimense-2027", "sergipano-2027", "sul-mato-grossense-2027", "tocantinense-2027"]);
});

test("Belarus tem quatro vagas UEFA 2027/28 e a Copa classifica à Conference League Q1",()=>{
  const access=uefaAccessList2027_28.belarus;
  assert.equal(access.associationRank,50);
  assert.equal(access.championsLeagueQualifying.leaguePosition,1);
  assert.equal(access.championsLeagueQualifying.round,"first-qualifying-round");
  assert.equal(access.europaLeague.cupWinner,false);
  assert.equal(access.conferenceLeague.cupWinner,true);
  assert.equal(access.conferenceLeague.cupWinnerRound,"first-qualifying-round");
  assert.deepEqual(access.conferenceLeague.leaguePositions,[2,3]);
  assert.equal(access.totalPlaces,4);
});

test("Azerbaijão tem quatro vagas UEFA 2027/28 e a Copa classifica à Europa League Q1",()=>{
  const access=uefaAccessList2027_28.azerbaijan;
  assert.equal(access.associationRank,27);
  assert.equal(access.championsLeagueQualifying.leaguePosition,1);
  assert.equal(access.championsLeagueQualifying.round,"first-qualifying-round");
  assert.equal(access.europaLeague.cupWinner,true);
  assert.equal(access.europaLeague.cupWinnerRound,"first-qualifying-round");
  assert.deepEqual(access.conferenceLeague.leaguePositions,[2,3]);
  assert.equal(access.conferenceLeague.round,"second-qualifying-round");
  assert.equal(access.totalPlaces,4);
});
