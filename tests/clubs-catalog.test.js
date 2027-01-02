import test from "node:test";
import assert from "node:assert/strict";
import { clubs, getClubsForCompetition, getClubById } from "../js/data/clubs.js";
import { spanishCrestSources } from "../js/data/spanish-crest-sources.js";
import { competitions } from "../js/data/competitions.js";
import { getPlayableCompetitionsForCountry } from "../js/core/career-selection.js";
import { brasileiraoSerieD2027Clubs } from "../js/data/brazilian-national-competitions.js";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
const crestRoot = fileURLToPath(new URL("../assets/crests/", import.meta.url));

test("club catalog contains the Carioca, Paulista A1, Cearense and national competitions", async () => {
  assert.equal(getClubsForCompetition("carioca-2027").length, 12);
  assert.equal(getClubsForCompetition("paulista-a1-2027").length, 16);
  assert.equal(clubs.length, 1468);
  assert.equal(getClubsForCompetition("kazakhstan-premier-league-2027").length,16);
  assert.equal(getClubsForCompetition("kazakhstan-cup-2027").length,16);
  assert.ok(getClubsForCompetition("kazakhstan-premier-league-2027").every(c=>c.crestSource?.startsWith("https://escudosfc.com.br/images/")));
  assert.equal(getClubsForCompetition('bulgaria-first-league-2026-27').length,14);
  assert.equal(getClubsForCompetition('bulgaria-cup-2026-27').length,16);
  assert.equal(getClubsForCompetition('bulgaria-cup-2026-27').filter(c=>c.competitionIds.includes('bulgaria-first-league-2026-27')).length,14);
  assert.equal(getClubsForCompetition('bulgaria-cup-2026-27').filter(c=>!c.competitionIds.includes('bulgaria-first-league-2026-27')).length,2);
  for(const club of getClubsForCompetition('bulgaria-cup-2026-27')) { assert.equal(club.crest,'assets/crests/'+club.crest.split('/').pop()); const svg=await readFile(join(crestRoot,club.crest.split('/').pop()),'utf8'); assert.match(svg,/<svg/i); assert.doesNotMatch(svg,/<script|\\sonload\\s*=|javascript:/i); }
  assert.equal(getClubsForCompetition("bosnia-premier-league-2026-27").length, 10);
  assert.equal(getClubsForCompetition("bosnia-cup-2026-27").length, 16);
  assert.equal(new Set(getClubsForCompetition("bosnia-cup-2026-27").map(club => club.id)).size, 16);
  assert.ok(getClubsForCompetition("bosnia-cup-2026-27").every(club => /^https:\/\//.test(club.crestSource ?? "")));
  assert.equal(getClubsForCompetition("belarus-premier-league-2027").length, 16);
  assert.equal(getClubsForCompetition("belarus-cup-2027-28").length, 16);
  assert.ok(getClubsForCompetition("belarus-premier-league-2027").every(club => /^https:\/\//.test(club.crestSource ?? "")));
  assert.equal(getClubsForCompetition("azerbaijan-premier-league-2026-27").length, 12);
  assert.equal(getClubsForCompetition("azerbaijan-cup-2026-27").length, 34);
  assert.equal(getClubsForCompetition('andorra-primera-divisio-2026-27').length, 10);
  assert.equal(getClubsForCompetition('andorra-copa-constitucio-2027').length, 16);
  assert.equal(getClubsForCompetition("turkey-super-lig-2026-27").length, 18);
  assert.equal(getClubsForCompetition("turkey-cup-2026-27").length, 18);
  assert.equal(getClubsForCompetition("albania-superiore-2026-27").length, 10);
  assert.equal(getClubsForCompetition("albania-cup-2026-27").length, 16);
  assert.equal(getClubsForCompetition('venezuela-liga-futve-2027').length, 14);
  assert.equal(getClubsForCompetition('uruguay-primera-2027').length, 16);
  assert.equal(getClubsForCompetition('copa-auf-uruguay-2027').length, 44);
  assert.equal(new Set(getClubsForCompetition('copa-auf-uruguay-2027').map(club => club.id)).size, 44);
  assert.equal(getClubsForCompetition("peru-liga-1-2027").length, 18);
  assert.ok(getClubsForCompetition("peru-liga-1-2027").every(club => /^https:\/\//.test(club.crestSource ?? "")));
  assert.equal(getClubsForCompetition("division-profesional-bolivia-2027").length, 16);
  assert.equal(getClubsForCompetition("chile-primera-2027").length, 16);
  assert.equal(getClubsForCompetition("copa-division-profesional-bolivia-2027").length, 16);
  assert.equal(getClubsForCompetition("copa-argentina-2027").length, 64);
  assert.equal(getClubsForCompetition("copa-chile-2027").length, 32);
  assert.equal(getClubsForCompetition("copa-de-la-liga-chile-2027").length, 16);
  assert.ok(getClubsForCompetition("copa-chile-2027").filter(club => club.countryId === "chile" && club.competitionIds.includes("copa-chile-2027") && !club.competitionIds.includes("chile-primera-2027")).every(club => /^https:\/\//.test(club.crestSource ?? "")));
  assert.equal(getClubsForCompetition("liga-profesional-argentina-2027").length, 30);
  assert.equal(getClubsForCompetition("tocantinense-2027").length, 8);
  assert.equal(getClubsForCompetition("sul-mato-grossense-2027").length, 10);
  assert.equal(getClubsForCompetition("sergipano-2027").length, 10);
  assert.equal(getClubsForCompetition("pernambucano-2027").length, 10);
  assert.equal(getClubsForCompetition("maranhense-2027").length, 8);
  assert.equal(getClubsForCompetition("mato-grossense-2027").length, 10);
  assert.equal(getClubsForCompetition("mineiro-2027").length, 12);
  assert.equal(getClubsForCompetition("gaucho-2027").length, 12);
  assert.equal(getClubsForCompetition("goiano-2027").length, 12);
  assert.equal(getClubsForCompetition("amapaense-2027").length, 8);
  assert.equal(getClubsForCompetition("baiano-2027").length, 10);
  assert.equal(getClubsForCompetition("amazonense-2027").length, 8);
  assert.equal(getClubsForCompetition("acreano-2027").length, 8);
  assert.equal(getClubsForCompetition("alagoano-2027").length, 8);
  assert.equal(getClubsForCompetition("brasiliense-2027").length, 10);
  assert.equal(getClubsForCompetition("capixaba-2027").length, 10);
  assert.equal(getClubsForCompetition("catarinense-2027").length, 10);
  assert.equal(getClubsForCompetition("cearense-2027").length, 10);
  assert.equal(getClubsForCompetition("paraibano-2027").length, 10);
  assert.equal(getClubsForCompetition("paranaense-2027").length, 12);
  assert.equal(getClubsForCompetition("paraense-2027").length, 12);
  assert.equal(getClubsForCompetition("piauiense-2027").length, 8);
  assert.equal(getClubsForCompetition("potiguar-2027").length, 8);
  assert.equal(getClubById("paysandu")?.competitionIds.includes("paraense-2027"), true);
  assert.equal(getClubById("remo")?.competitionIds.includes("paraense-2027"), true);
  assert.equal(getClubById("urumajo")?.competitionIds.includes("paraense-2027"), true);
  for (const id of ["abc","alecrim","america-rn","laguna","palmeira","potiguar","qfc","santa-cruz-rn"]) assert.equal(getClubById(id)?.competitionIds.includes("potiguar-2027"), true, id);
  assert.equal(getClubsForCompetition("brasileirao-serie-a-2027").length, 20);
  assert.equal(getClubsForCompetition("brasileirao-serie-b-2027").length, 20);
  assert.equal(getClubsForCompetition("brasileirao-serie-c-2027").length, 24);
  assert.equal(getClubsForCompetition("brasileirao-serie-d-2027").length, 96);
  assert.equal(getClubById("minas-do-sul")?.name, "Minas do Sul");
  assert.equal(getClubById("minas-do-sul")?.competitionIds.includes("mineiro-2027"), true);
  assert.equal(getClubById("atletico-mg")?.competitionIds.includes("mineiro-2027"), true);
  assert.equal(getClubById("atletico-pb")?.competitionIds.includes("paraibano-2027"), true);
  assert.equal(getClubById("parana-clube")?.competitionIds.includes("paranaense-2027"), true);
  assert.equal(getClubById("paranavai")?.competitionIds.includes("paranaense-2027"), true);
  for (const id of ["altos","atletico-pi","flamengo-pi","fluminense-pi","oeirense","piaui","river-pi","teresina"]) assert.equal(getClubById(id)?.competitionIds.includes("piauiense-2027"), true, id);
  assert.equal(getClubsForCompetition("paranaense-2027").filter(club => club.crest).length, 10);
});

test("Capixabão, Catarinense e Cearense 2027 aparecem como competições jogáveis na seleção de carreira do Brasil", () => {
  const available = getPlayableCompetitionsForCountry("brazil");
  assert.ok(available.some(item => item.id === "capixaba-2027"));
  assert.ok(available.some(item => item.id === "catarinense-2027"));
  assert.ok(available.some(item => item.id === "cearense-2027"));
  assert.ok(available.some(item => item.id === "mineiro-2027"));
  assert.ok(available.some(item => item.id === "paraibano-2027"));
  assert.ok(available.some(item => item.id === "paranaense-2027"));
  assert.ok(available.some(item => item.id === "paraense-2027"));
  assert.ok(available.some(item => item.id === "piauiense-2027"));
});

test("all 28 Carioca and Paulista clubs have valid local SVG assets", async () => {
  const carioca = getClubsForCompetition("carioca-2027");
  const paulista = getClubsForCompetition("paulista-a1-2027");
  assert.equal(carioca.filter(club => club.crest).length, 12);
  assert.ok(carioca.every(club => club.crest === "assets/crests/" + club.id + ".svg"));
  assert.equal(paulista.filter(club => club.crest).length, 16);
  assert.ok(paulista.every(club => club.crest === "assets/crests/" + club.id + ".svg"));
  for (const club of [...carioca, ...paulista]) {
    const svg = await readFile(join(crestRoot, club.id + ".svg"), "utf8");
    assert.match(svg, /<svg/i, "SVG inválido: " + club.id);
    assert.doesNotMatch(svg, /<script|\\sonload\\s*=|javascript:/i, "conteúdo ativo inesperado: " + club.id);
  }
});

test("every club has a unique stable id and a valid competition reference", () => {
  const ids = clubs.map(club => club.id);
  assert.equal(new Set(ids).size, ids.length);
  const competitionIds = new Set(competitions.map(competition => competition.id));
  for (const club of clubs) {
    assert.ok(club.id);
    assert.ok(club.name);
    assert.ok(clubIdsAreValid(club, competitionIds), `Invalid competition reference for ${club.name}`);
  }
});

test("Carioca group lists contain six registered club ids each and match the club catalog", () => {
  const carioca = competitions.find(item => item.id === "carioca-2027");
  const groupA = carioca.groups.A;
  const groupB = carioca.groups.B;
  assert.equal(groupA.length, 6);
  assert.equal(groupB.length, 6);
  assert.equal(new Set([...groupA, ...groupB]).size, 12);
  for (const id of [...groupA, ...groupB]) {
    assert.equal(getClubById(id)?.competitionIds.includes("carioca-2027"), true);
  }
});

test("Amapazão 2027 tem os oito participantes confirmados e IDs distintos dos homônimos", async () => {
  const ap = getClubsForCompetition("amapaense-2027");
  assert.deepEqual(ap.map(club => club.id).sort(), ["independente-ap","oratorio-ap","portuguesa-ap","rio-norte-ap","santos-ap","sao-jose-ap","trem-ap","ypiranga-ap"].sort());
  assert.ok(ap.every(club => club.state === "AP"));
  assert.equal(getClubById("portuguesa-ap")?.crest, "assets/crests/portuguesa-ap.webp");
  assert.equal(getClubById("rio-norte-ap")?.crest, "assets/crests/rio-norte-ap.webp");
  for (const id of ["portuguesa-ap", "rio-norte-ap"]) {
    const bytes = await readFile(join(crestRoot, id + ".webp"));
    assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
    assert.equal(bytes.toString("ascii", 8, 12), "WEBP");
  }
  assert.equal(getClubById("santos-ap")?.name, "Santos-AP");
  assert.equal(getClubById("santos")?.state, "SP");
  const suppliedAmapaCrests = {
    "santos-ap": "santos-ap.webp",
    "sao-jose-ap": "sao-jose-ap.webp",
    "oratorio-ap": "oratorio-ap.webp",
    "independente-ap": "independente-ap.webp",
    "ypiranga-ap": "ypiranga-ap.webp"
  };
  for (const [id, file] of Object.entries(suppliedAmapaCrests)) {
    assert.equal(getClubById(id)?.crest, "assets/crests/" + file);
    const bytes = await readFile(join(crestRoot, file));
    assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
    assert.equal(bytes.toString("ascii", 8, 12), "WEBP");
  }
  assert.ok(ap.every(club => club.crest), "todos os oito clubes do Amapazão devem ter arquivo de escudo local");
  assert.equal(getClubById("trem-ap")?.crest, "assets/crests/trem-ap.svg");
});

test("Série B compartilha clubes já cadastrados sem duplicar IDs", () => {
  assert.equal(getClubById("botafogo-rj")?.competitionIds.includes("brasileirao-serie-b-2027"), true);
  assert.equal(getClubById("botafogo-sp")?.competitionIds.includes("brasileirao-serie-b-2027"), true);
  assert.equal(getClubById("internacional")?.state, "RS");
  assert.equal(getClubById("inter-de-limeira")?.state, "SP");
});

test("Baianão 2027 usa dez clubes distintos e escudos locais somente para arquivos confirmados", async () => {
  const baiano = getClubsForCompetition("baiano-2027");
  assert.equal(baiano.length, 10);
  assert.equal(new Set(baiano.map(club => club.id)).size, 10);
  assert.equal(baiano.filter(club => club.crest).length, 6);
  for (const club of baiano.filter(item => item.crest)) {
    const svg = await readFile(join(crestRoot, club.crest.split("/").pop()), "utf8");
    assert.match(svg, /<svg/i, "SVG inválido: " + club.id);
    assert.doesNotMatch(svg, /<script|\\sonload\\s*=|javascript:/i, "conteúdo ativo inesperado: " + club.id);
  }
  assert.equal(getClubById("feira-forte")?.name, "Feira Forte Club");
  assert.equal(getClubById("jacuipense")?.competitionIds.includes("baiano-2027"), true);
  assert.equal(getClubById("bahia")?.competitionIds.includes("baiano-2027"), true);
});

test("Acreanão 2027 possui os oito clubes confirmados e compartilha clubes da Série D sem duplicar IDs", () => {
  const acre = getClubsForCompetition("acreano-2027");
  assert.deepEqual(acre.map(club => club.id).sort(), ["adesg","atletico-acreano","galvez","humaita","independencia-ac","placido-de-castro","rio-branco-ac","santa-cruz-ac"].sort());
  assert.ok(acre.every(club => club.state === "AC"));
  assert.equal(getClubById("humaita")?.competitionIds.includes("acreano-2027"), true);
  assert.equal(getClubById("rio-branco-ac")?.competitionIds.includes("acreano-2027"), true);
  assert.equal(getClubById("santa-cruz-ac")?.competitionIds.includes("acreano-2027"), true);
});


test("Liga FUTVE 2027 possui escudos vinculados para os 14 clubes e SVGs locais válidos", async () => {
  const venezuela = getClubsForCompetition("venezuela-liga-futve-2027");
  assert.equal(venezuela.length, 14);
  assert.equal(venezuela.filter(club => club.crest).length, 13);
  assert.equal(venezuela.filter(club => club.crestSource).length, 1);
  for (const club of venezuela.filter(item => item.crest)) {
    assert.match(club.crest, /^assets\/crests\/venezuela\/[a-z-]+\.svg$/);
    const svg = await readFile(join(crestRoot, "venezuela", club.crest.split("/").pop()), "utf8");
    assert.match(svg, /<svg/i, "SVG inválido: " + club.id);
    assert.doesNotMatch(svg, /<script|\\sonload\\s*=|javascript:/i, "conteúdo ativo inesperado: " + club.id);
  }
  assert.match(getClubById("barquisimeto-sc")?.crestSource ?? "", /^https:\/\/r2\.thesportsdb\.com\//);
});

test("club lookup returns null for unknown ids and known clubs for valid ids", () => {
  assert.equal(getClubById("not-a-club"), null);
  assert.equal(getClubById("vasco")?.name, "Vasco da Gama");
});

function clubIdsAreValid(club, competitionIds) {
  return Array.isArray(club.competitionIds)
    && club.competitionIds.length > 0
    && club.competitionIds.every(id => competitionIds.has(id));
}

test("todos os 20 participantes da Série B têm escudo SVG local válido", async () => {
  const serieB = getClubsForCompetition("brasileirao-serie-b-2027");
  assert.equal(serieB.length, 20);
  assert.equal(serieB.filter(club => club.crest).length, 20);
  for (const club of serieB) {
    assert.equal(club.crest, "assets/crests/" + club.id + ".svg");
    const svg = await readFile(join(crestRoot, club.id + ".svg"), "utf8");
    assert.match(svg, /<svg/i, "SVG inválido: " + club.id);
    assert.doesNotMatch(svg, /<script|\\sonload\\s*=|javascript:/i, "conteúdo ativo inesperado: " + club.id);
  }
});


test("todos os 24 participantes da Série C têm escudo SVG local válido", async () => {
  const serieC = getClubsForCompetition("brasileirao-serie-c-2027");
  assert.equal(serieC.length, 24);
  assert.equal(serieC.filter(club => club.crest).length, 24);
  for (const club of serieC) {
    assert.equal(club.crest, "assets/crests/" + club.id + ".svg");
    const svg = await readFile(join(crestRoot, club.id + ".svg"), "utf8");
    assert.match(svg, /<svg/i, "SVG inválido: " + club.id);
    assert.doesNotMatch(svg, /<script|\\sonload\\s*=|javascript:/i, "conteúdo ativo inesperado: " + club.id);
  }
});

test("Série D 2027 tem 96 participantes únicos e escudos locais apenas quando a origem foi confirmada", async () => {
  const serieD = getClubsForCompetition("brasileirao-serie-d-2027");
  assert.equal(brasileiraoSerieD2027Clubs.length, 96);
  assert.equal(serieD.length, 96);
  assert.equal(new Set(serieD.map(club => club.id)).size, 96);
  assert.equal(serieD.filter(club => club.crest).length, 78);
  for (const club of serieD.filter(item => item.crest)) {
    assert.equal(club.crest, "assets/crests/" + club.id + "." + club.crest.split(".").pop());
    if (club.crest.endsWith(".webp")) {
      const bytes = await readFile(join(crestRoot, club.id + ".webp"));
      assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
      assert.equal(bytes.toString("ascii", 8, 12), "WEBP");
    } else {
      const svg = await readFile(join(crestRoot, club.id + ".svg"), "utf8");
      assert.match(svg, /<svg/i, "SVG inválido: " + club.id);
      assert.doesNotMatch(svg, /<script|\\sonload\\s*=|javascript:/i, "conteúdo ativo inesperado: " + club.id);
    }
  }
});


test("23 clubes brasileiros adicionais têm escudos locais válidos e disponíveis offline", async () => {
  const ids = ["real-brasilia","passo-fundo","monsoon","monte-roraima","sao-raimundo-rr","galvez","adesg","atletico-acreano","real-noroeste","rio-branco-es","vitoria-es","icasa","villa-nova","atletico-gloriense","lagarto","uniao-sao-joao","cse","independencia-ac","operario-vg","araguaina-to","central-pe","laguna","gazin-porto-velho"];
  for (const id of ids) {
    const club = getClubById(id);
    assert.equal(club?.crest, "assets/crests/" + id + ".svg", "Escudo não vinculado: " + id);
    const svg = await readFile(join(crestRoot, id + ".svg"), "utf8");
    assert.match(svg, /<svg/i, "SVG inválido: " + id);
  }
});


test("107 clubes adicionais usam fontes externas de escudos identificadas", () => {
  const sources = ["feira-forte","ssa","goianesia","rio-branco-ac","rio-branco-vn","murici","horizonte","estrela-do-norte","bare","santa-cruz-rn","izabelense","atletico-pi","flamengo-pi","potiguar","corumbaense","barcelona-ro","sport-genus","rondoniense","ji-parana","rolim-de-moura","vilhena","fluminense-de-feira","lago-verde","luminense","cacerense","chapada-mt","nova-mutum","sinop-mt","sport-sinop","uniao-mt","bataguassu","comercial-ms","dourados-ms","naviraiense","pantanal-ms","oeirense","river-pi","alecrim","palmeira","qfc","atletico-roraima","real-rr","nautico-rr","batalhao-to","bela-vista-to","capital-to","guarai-to","gurupi","paranoa-df","samambaia-df","sobradinho","taguatinga-df","placido-de-castro","santa-cruz-ac","desportiva-ferroviaria","forte-es","linhares-fc","porto-vitoria","serra-es","vilavelhense","castanhal","sao-raimundo-pa","urumajo","amazonia-independente","cameta","capitao-poco","santa-rosa-pa","rio-verde","galicia","fast-clube","itacoatiara","princesa-solimoes","coruripe","cruzeiro-al","penedense","sporting-al","camboriu","concordia-sc","hercilio-luz","maranguape","atletico-pb","cruzeiro-pb","esporte-de-patos","nacional-de-patos","atletico-santa-rita","decisao","ibis","petrolina","vitoria-pe","maruinense","falcon","frei-paulistano","guarany-se","desportiva-aracaju","gramadense","democrata-sl","minas-do-sul","parana-clube","paranavai","america-propria","canaa-df","araioses","cra-ms","misto-ms","teresina","rpe-parintins","itapipoca"];;;;;
  for (const id of sources) {
    const club = getClubById(id);
    assert.match(club?.crestSource ?? "", /^https:\/\//, "Fonte externa ausente: " + id);
  }
});

test("clubes paraguaios da primeira divisão e escudos adicionais usam fontes externas",()=>{
 const paraguayLeague=getClubsForCompetition("paraguay-primera-2027");
 assert.equal(paraguayLeague.length,12);
 assert.ok(paraguayLeague.every(club=>(club.crestSource??"").startsWith("https://")), "todos os 12 clubes da liga precisam de escudo");
 const copaClubs=getClubsForCompetition("copa-paraguay-2027");
 assert.equal(copaClubs.length,74);
 assert.equal(copaClubs.filter(club=>(club.crestSource??"").startsWith("https://")).length,50);
 for(const id of ["rubi-nu","san-lorenzo-paraguay","atletico-tembetary","presidente-hayes","sol-de-america","deportivo-capiata","encarnacion-fc","fernando-de-la-mora","sportivo-carapegua","3-de-noviembre","1-de-marzo-fdm","tacuary","resistencia-paraguay","independiente-cg","sportivo-iteno","12-de-junio","12-de-octubre-itaugua","12-de-octubre-sd","24-de-setiembre","29-de-setiembre","atletico-colegiales","fulgencio-yegros","river-plate-paraguay","guairena","paraguari-ac","martin-ledesma","sport-colombia","general-caballero-cg","general-caballero-zc","general-diaz","pilcomayo-fc","sport-colonial","capitan-figari","atlantida-sc","valois-rivarola","oriental-fc","atletico-juventud","atletico-campo-florido"]){
  const club=getClubById(id);
  assert.ok(club && (club.crestSource??"").startsWith("https://"), id+" precisa de escudo");
 }
});


test("clubes das ligas espanholas têm escudos reais vinculados", () => {
  const leagueClubs = [
    ...getClubsForCompetition("spain-laliga-2026-27"),
    ...getClubsForCompetition("spain-segunda-2026-27"),
    ...getClubsForCompetition("spain-primera-federacion-2026-27")
  ];
  const unique = [...new Map(leagueClubs.map(club => [club.id, club])).values()];
  assert.equal(unique.length, 82);
  for (const club of unique) {
    assert.ok((club.crestSource ?? "").startsWith("https://"), "Escudo ausente: " + club.id);
  }
});

test("participantes da Copa del Rey usam escudos confirmados sempre que há arquivo disponível", () => {
  const copaClubs = getClubsForCompetition("spain-copa-del-rey-2026-27");
  assert.equal(copaClubs.length, 126);
  const withCrest = copaClubs.filter(club => club.crest || club.crestSource);
  assert.ok(withCrest.length >= 120, "escudos vinculados: " + withCrest.length + "/126");
  for (const id of Object.keys(spanishCrestSources)) {
    const club = getClubById(id);
    assert.ok(club && club.crestSource?.startsWith("https://"), "Fonte de escudo não aplicada: " + id);
  }
});
