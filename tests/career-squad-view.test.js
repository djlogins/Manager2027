import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { renderCareerSquadPanel, renderCareerSquadProfile, getRelatedRosterStatus } from "../js/modules/career/squad-view.js";
import { getRelatedMatchRoster, getManagedMatchdayRoster, validateRelatedMatchRoster } from "../js/modules/career/module.js";
import { vascoRoster } from "../js/data/rosters/vasco.js";

const view = readFileSync(new URL("../js/modules/career/squad-view.js", import.meta.url), "utf8");
const matchView = readFileSync(new URL("../js/modules/career/match-view.js", import.meta.url), "utf8");
const career = readFileSync(new URL("../js/modules/career/module.js", import.meta.url), "utf8");
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const app = readFileSync(new URL("../js/core/app.js", import.meta.url), "utf8");
const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const sw = readFileSync(new URL("../service-worker.js", import.meta.url), "utf8");

test("Meu Elenco usa o elenco da carreira ativa e separa os setores", () => {
  assert.match(view, /engine\.getClubRoster\(career\.clubId\)/);
  for (const label of ["GOLEIROS","DEFESA","MEIO-CAMPO","ATAQUE"]) assert.match(view, new RegExp(label));
  assert.match(career, /view === "career-area-squad-plantel" \? squadPanel/);
});

test("nomes e categorias são exibidos com a grafia original do cadastro", () => {
  const breno = vascoRoster.players.find(player => player.id === "vasco-breno-sales");
  assert.ok(breno);
  assert.equal(breno.name, "Breno Sales");
  assert.equal(breno.fullName, "Breno Sales do Nascimento");
  assert.match(view, /Categorias de base/);
  assert.doesNotMatch(view, /Categorias básicas/);
});

test("Meu Elenco oferece busca, filtros e ficha individual", () => {
  assert.match(view, /data-squad-filter/);
  assert.match(view, /type="search"/);
  assert.match(view, /renderCareerSquadProfile/);
  assert.match(career, /data-squad-player-id/);
});

test("versão do pacote, interface e cache do aplicativo estão sincronizados", () => {
  assert.match(pkg.version, /^\\d+\\.\\d+\\.\\d+$/);
  assert.ok(html.includes(pkg.version));
  assert.ok(app.includes(pkg.version));
  assert.match(sw, /CACHE_NAME.*v\\d+/);
  assert.match(sw, /squad-view\.js/);
  assert.match(sw, /brazilian-state-competitions\.js/);
});

test("renderiza o elenco da carreira com dados reais do motor sem inventar campos", () => {
  const roster = [
    { id:"gk-1", name:"Goleiro Teste", position:"GOL", age:25, shirtNumber:1, overall:70, potential:75, squadCategory:"professional", contractStatus:"confirmed", rosterRole:"current", movementType:"none", attributes:{diving:70,handling:70,kicking:70,reflexes:70,speed:70,positioning:70} },
    { id:"fw-1", name:"Atacante Base", position:"ATA", age:18, shirtNumber:null, overall:64, potential:82, squadCategory:"sub20", contractStatus:"youth", rosterRole:"current", movementType:"none", attributes:null }
  ];
  const html = renderCareerSquadPanel({ career:{clubId:"vasco"}, engine:{getClubRoster:()=>roster,getSelectablePlayers:()=>roster}, getClubName:()=> "Vasco" });
  assert.match(html, /GOLEIROS/);
  assert.match(html, /DEFESA|ATAQUE/);
  assert.match(html, /Goleiro Teste/);
  assert.match(html, /Atacante Base/);
  assert.match(html, /data-squad-category="base"/);
  assert.match(html, /class="club-crest/);
  const profile=renderCareerSquadProfile(roster[0],"Vasco");
  assert.match(profile,/FICHA DO JOGADOR/);
  assert.match(profile,/Mergulho/);
});

test("pré-jogo usa somente relacionados e bloqueia regras incompletas", () => {
  const roster=[{id:"g1",position:"GOL"},{id:"g2",position:"GOL"},...Array.from({length:24},(_,i)=>({id:"p"+i,position:"ATA"}))];
  const ids=roster.slice(0,20).map(p=>p.id);
  assert.equal(validateRelatedMatchRoster(roster,ids).ok,true);
  assert.equal(validateRelatedMatchRoster(roster,ids.slice(0,19)).reason,"minimum-related");
  assert.equal(validateRelatedMatchRoster(roster,roster.map(p=>p.id)).reason,"maximum-related");
  assert.equal(validateRelatedMatchRoster(roster,ids.filter(id=>id!=="g2").concat("p20")).reason,"missing-related-goalkeepers");
  assert.deepEqual(getRelatedMatchRoster(roster,["g1","p0","missing"]).map(p=>p.id),["g1","p0"]);
  assert.match(career,/savedLineupCheck = validateMatchPreparation/);
});

test("banco de reservas contém somente relacionados disponíveis para a partida", () => {
  const roster = [{id:"g1",position:"GOL"},{id:"g2",position:"GOL"},...Array.from({length:20},(_,i)=>({id:"p"+i,position:"ATA"})),{id:"fora-da-lista",position:"ATA"}];
  const relatedIds = roster.slice(0,20).map(player=>player.id);
  const careerData = {playerAvailability:{p3:{status:"injured",reason:"Lesão muscular",fromDate:"2027-01-01",untilDate:"2027-01-20"},p4:{status:"suspended",reason:"Suspensão",fromDate:"2027-01-01",untilDate:"2027-01-20"}}};
  const matchday = getManagedMatchdayRoster(roster,relatedIds,careerData,"2027-01-10");
  assert.equal(matchday.length,18);
  assert.ok(matchday.every(player=>relatedIds.includes(player.id)));
  assert.ok(!matchday.some(player=>["p3","p4","fora-da-lista"].includes(player.id)));
  assert.match(career,/const managedMatchPlayers = getManagedMatchdayRoster/);
  assert.match(career,/players: homePlayers/);
});

test("pré-jogo mantém o botão clicável e não exibe bloqueio de goleiros inline", () => {
  assert.ok(matchView.includes('type="submit">SALVAR E JOGAR PARTIDA'));
  assert.doesNotMatch(matchView, /relatedReady/);
  assert.doesNotMatch(matchView, /relatedStatus\\.message/);
  assert.match(matchView, /o jogo verificará os requisitos da lista e da escalação/);
});

test("pré-jogo explica pendências de relacionados, lesões e suspensões antes de bloquear", () => {
  assert.match(career, /showMatchPreparationIssuesDialog/);
  assert.match(career, /Não é possível iniciar a partida/);
  assert.match(career, /LESÃO/);
  assert.match(career, /SUSPENSÃO/);
  const submit = career.slice(career.indexOf('root.addEventListener("submit"'));
  assert.ok(submit.indexOf("getUnavailableStartingPlayers(settings") < submit.indexOf("validateMatchPreparation(settings, players)"));
  assert.match(career, /data-go-match-preparation/);
});

test("lista permanente respeita mínimo, máximo e goleiros", () => {
  const roster = [{id:"g1",position:"GOL"},{id:"g2",position:"GOL"},...Array.from({length:23},(_,i)=>({id:"p"+i,position:"ATA"}))];
  const ids = roster.slice(0,20).map(p=>p.id);
  assert.equal(getRelatedRosterStatus(roster,ids).ready,true);
  assert.equal(getRelatedRosterStatus(roster,ids.slice(0,19)).ready,false);
  assert.equal(getRelatedRosterStatus(roster,roster.slice(2,22).map(p=>p.id)).ready,false);
  assert.equal(getRelatedRosterStatus(roster,roster.map(p=>p.id)).ready,true);
});

test("ficha gera atributos específicos para goleiro sem alterar o jogador salvo",()=>{const player={id:"nova-iguacu-arthur-vidal",name:"Arthur Vidal",position:"GOL",age:19,overall:60,potential:74,shirtNumber:12,attributes:null};const before=JSON.stringify(player);const profile=renderCareerSquadProfile(player,"Nova Iguaçu");for(const label of ["Mergulho","Manejo","Reposição","Reflexos","Velocidade","Posicionamento"])assert.ok(profile.includes(label),label);assert.match(profile,/Atributos estimados/);assert.match(profile,/não avaliações oficiais/);assert.equal(JSON.stringify(player),before);});
test("ficha gera grupos e subatributos para jogadores de linha",()=>{const profile=renderCareerSquadProfile({id:"wing",name:"Ponta Teste",position:"PE",age:20,overall:66,potential:80},"Clube");for(const label of ["Ritmo","Aceleração","Finalização","Precisão nas finalizações","Passe curto","Drible","Agilidade","Defesa","Físico"])assert.ok(profile.includes(label),label);});

test("ficha do jogador permite escolher foco individual de treinamento",()=>{
 const profile=renderCareerSquadProfile({id:"training-test",name:"Atacante",position:"ATA",age:19,overall:60,potential:80,developmentFocus:"shooting"},"Clube");
 assert.match(profile,/data-player-development-focus="training-test"/);
 assert.match(profile,/Foco de treinamento/);
 assert.match(profile,/value="shooting" selected/);
});


test("simulação rápida aplica o desgaste aos minutos dos titulares", () => {
  assert.match(career, /applyMatchFatigue\(careerSnapshot, simulated\.simulation\.playerRatings/);
});

test("ficha do jogador exibe cartões acumulados, suspensão e histórico da competição",()=>{const profile=renderCareerSquadProfile({id:"discipline-test",name:"Atleta",position:"ATA",overall:70,potential:80,disciplineCompetitionName:"Carioca",discipline:{yellowCards:2,redCards:1,suspendedMatches:1,suspensionReason:"Expulsão por cartão vermelho direto",history:[{matchId:"m1",date:"2027-01-10",yellowCards:1,redCard:false},{matchId:"m2",date:"2027-01-14",yellowCards:0,redCard:true,redCardType:"direct"}]}}, "Clube");assert.match(profile,/Disciplina • Carioca/);assert.match(profile,/Amarelos acumulados/);assert.match(profile,/Vermelhos na temporada/);assert.match(profile,/Suspenso/);assert.match(profile,/2027-01-14/);assert.match(profile,/Vermelho direto/);});

test("todas as entradas de partida exigem lista permanente de relacionados válida", () => {
  assert.match(career, /function requireRelatedRosterForMatch\(career, matchId\)/);
  assert.match(career, /Acesse Meu Elenco > Plantel e relacione de 20 a 25 atletas/);
  assert.match(career, /data-open-match-preparation[\s\S]*?requireRelatedRosterForMatch\(career, matchId\)/);
  assert.match(career, /data-central-simulate[\s\S]*?requireRelatedRosterForMatch\(career, matchId\)/);
  assert.match(career, /if \(!requireRelatedRosterForMatch\(career, matchId\)\) return;/);
  assert.match(career, /const related = requireRelatedRosterForMatch\(career, matchId\)/);
  assert.match(career, /render\("career-area-squad-plantel"\)/);
});

test("simulações usam somente relacionados disponíveis e montam titulares a partir deles", () => {
  assert.match(career, /const managedPlayers = applyCareerMorale\(related\.availablePlayers\)/);
  assert.match(career, /createMatchPreparation\(\{ players: managedPlayers \}\)/);
  assert.match(career, /homePlayers = match\.home === career\.clubId \? managedPlayers/);
  assert.match(career, /awayPlayers = match\.away === career\.clubId \? managedPlayers/);
});

test("simulação rápida também valida a escalação salva contra os relacionados disponíveis", () => {
  assert.match(career, /savedPreparation && !validateMatchPreparation\(savedPreparation, related\.availablePlayers\)\.ok/);
  assert.match(career, /if \(managedPlayers && !validateMatchPreparation\(savedPreparation, managedPlayers\)\.ok\)/);
  assert.match(career, /A escalação salva não corresponde mais aos relacionados disponíveis/);
});
