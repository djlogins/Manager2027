import { clubs } from "../../data/clubs.js";
import { vascoRoster } from "../../data/rosters/vasco.js";
import { flamengoRoster } from "../../data/rosters/flamengo.js";
import { botafogoRoster } from "../../data/rosters/botafogo.js";
import { fluminenseRoster } from "../../data/rosters/fluminense.js";
import { americanoRoster } from "../../data/rosters/americano.js";
import { banguRoster } from "../../data/rosters/bangu.js";
import { voltaRedondaRoster } from "../../data/rosters/volta-redonda.js";
import { novaIguacuRoster } from "../../data/rosters/nova-iguacu.js";
import { madureiraRoster } from "../../data/rosters/madureira.js";
import { boavistaRoster } from "../../data/rosters/boavista.js";
import { portuguesaRjRoster } from "../../data/rosters/portuguesa-rj.js";
import { sampaioCorreaRjRoster } from "../../data/rosters/sampaio-correa-rj.js";
import { createRosterEngine } from "../../core/roster-engine.js";
import { playerMarketEngine } from "../../data/rosters/index.js";

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

const rosterEngine = createRosterEngine([vascoRoster, flamengoRoster, botafogoRoster, fluminenseRoster, americanoRoster, banguRoster, voltaRedondaRoster, novaIguacuRoster, madureiraRoster, boavistaRoster, portuguesaRjRoster, sampaioCorreaRjRoster]);

export const clubsModule = {
  id: "clubs",
  name: "Clubes e elencos",
  version: "0.1.0",
  init() {
    function render(root) {
      if (!root) return;
      const carioca = clubs.filter(club => club.competitionIds.includes("carioca-2027"));
      const paulista = clubs.filter(club => club.competitionIds.includes("paulista-a1-2027"));
      const currentRoster = (clubId) => playerMarketEngine.getClubRoster(clubId);
      const summary = rosterEngine.getSquadSummary("vasco");
      const botafogoSummary = rosterEngine.getSquadSummary("botafogo-rj");
      const botafogoRosterData = rosterEngine.getRoster("botafogo-rj");
      const botafogoCurrentRoster = currentRoster("botafogo-rj");
      const botafogoSelectable = playerMarketEngine.getSelectablePlayers("botafogo-rj");
      const botafogoRated = botafogoSelectable.filter(player => Number.isInteger(player.overall));
      const botafogoYouth = botafogoCurrentRoster.filter(player => player.contractStatus === "youth");
      const botafogoDepartures = botafogoRosterData.players.filter(player => player.contractStatus === "departed");
      const botafogoLoaned = botafogoCurrentRoster.filter(player => player.rosterRole === "owner");
      const flamengoSummary = rosterEngine.getSquadSummary("flamengo");
      const flamengoRosterData = rosterEngine.getRoster("flamengo");
      const flamengoCurrentRoster = currentRoster("flamengo");
      const flamengoSelectable = playerMarketEngine.getSelectablePlayers("flamengo");
      const flamengoYouth = flamengoCurrentRoster.filter(player => player.contractStatus === "youth");
      const flamengoDepartures = flamengoRosterData.players.filter(player => player.contractStatus === "departed");
      const flamengoLoaned = flamengoCurrentRoster.filter(player => player.rosterRole === "owner");
      const flamengoRatedPlayers = flamengoCurrentRoster.filter(player => Number.isInteger(player.overall));
      const fluminenseSummary = rosterEngine.getSquadSummary("fluminense");
      const fluminenseRosterData = rosterEngine.getRoster("fluminense");
      const fluminenseCurrentRoster = currentRoster("fluminense");
      const fluminenseSelectable = playerMarketEngine.getSelectablePlayers("fluminense");
      const fluminenseRated = fluminenseSelectable.filter(player => Number.isInteger(player.overall));
      const fluminenseYouth = fluminenseCurrentRoster.filter(player => player.contractStatus === "youth");
      const fluminenseDepartures = fluminenseRosterData.players.filter(player => player.contractStatus === "departed");
      const fluminenseLoaned = fluminenseCurrentRoster.filter(player => player.rosterRole === "owner");
      const americanoSummary = rosterEngine.getSquadSummary("americano");
      const americanoRosterData = rosterEngine.getRoster("americano");
      const americanoCurrentRoster = currentRoster("americano");
      const americanoSelectable = playerMarketEngine.getSelectablePlayers("americano");
      const americanoRated = americanoSelectable.filter(player => Number.isInteger(player.overall));
      const americanoYouth = americanoCurrentRoster.filter(player => player.squadCategory === "sub20" || player.squadCategory === "sub17");
      const americanoDepartures = americanoRosterData.players.filter(player => player.contractStatus === "departed");
      const americanoLoaned = americanoCurrentRoster.filter(player => player.rosterRole === "owner");
      const roster = rosterEngine.getRoster("vasco");
      const vascoCurrentRoster = currentRoster("vasco");
      const candidates = vascoCurrentRoster.filter(player => player.contractStatus === "candidate" && player.selectable);
      const youth = vascoCurrentRoster.filter(player => player.contractStatus === "youth");
      const selectablePlayers = playerMarketEngine.getSelectablePlayers("vasco");
      const ratedPlayers = selectablePlayers.filter(player => Number.isInteger(player.overall));
      const positionLabels = { GOL:"Goleiro", ZAG:"Zagueiro", LE:"Lateral-esquerdo", LD:"Lateral-direito", VOL:"Volante", MC:"Meio-campista", MEI:"Meia ofensivo", PE:"Ponta esquerda", PD:"Ponta direita", ATA:"Atacante", UNK:"Posição em conferência" };
      const statusLabels = { confirmed:"Permanência confirmada", candidate:"Situação em apuração", youth:"Jogador da base" };
      const departures = roster.players.filter(player => player.contractStatus === "departed");
      const confirmed = vascoCurrentRoster.filter(player => player.contractStatus === "confirmed" && player.selectionStatus === "available");
      const pendingArrivals = playerMarketEngine.getPendingArrivals("vasco");
      const loaned = vascoCurrentRoster.filter(player => player.rosterRole === "owner");
      const qualityClubNames = {
        vasco:"Vasco", flamengo:"Flamengo", "botafogo-rj":"Botafogo", fluminense:"Fluminense",
        americano:"Americano", bangu:"Bangu", "volta-redonda":"Volta Redonda",
        "nova-iguacu":"Nova Iguaçu", madureira:"Madureira", boavista:"Boavista",
        "portuguesa-rj":"Portuguesa-RJ", "sampaio-correa-rj":"Sampaio Corrêa-RJ"
      };
      const qualityRows = rosterEngine.listClubIds().map(clubId => {
        const q = rosterEngine.getDataQualitySummary(clubId);
        const current = currentRoster(clubId);
        const selectable = playerMarketEngine.getSelectablePlayers(clubId);
        return {
          name: qualityClubNames[clubId] || clubId, ...q,
          totalPlayers: current.length, selectableCount: selectable.length,
          ratedCount: current.filter(player => Number.isInteger(player.overall)).length,
          missingAgeCount: current.filter(player => player.age == null).length,
          unknownPositionCount: current.filter(player => player.position === "UNK").length,
          missingShirtNumberCount: current.filter(player => !Number.isInteger(player.shirtNumber)).length,
          unverifiedRegistrationCount: current.filter(player => player.registrationStatus !== "verified").length
        };
      });
      const qualityPanel = `<section class="system-panel">
        <div class="section-heading"><h2>Conferência da base de jogadores</h2></div>
        <p class="career-muted">Resumo automático da qualidade cadastral. Campos pendentes permanecem identificados; não são completados por estimativa.</p>
        <div class="saved-career-list">${qualityRows.map(q => `<article class="saved-career"><div><strong>${escapeHtml(q.name)}</strong><p>${q.selectableCount} disponíveis • ${q.ratedCount} avaliados</p></div><span class="career-muted">${q.missingAgeCount} idades • ${q.unknownPositionCount} posições • ${q.missingShirtNumberCount} camisas pendentes</span></article>`).join("")}</div>
        <p class="career-muted">BID não verificado: ${qualityRows.reduce((sum,q)=>sum+q.unverifiedRegistrationCount,0)} jogador(es) disponível(is). Isso não impede a escalação no jogo.</p>
      </section>`;
      const marketPlayers = playerMarketEngine.getAllPlayers();
      const semClubePlayers = playerMarketEngine.getSemClubePlayers();
      const activeLoans = marketPlayers.filter(player => player.movementType === "loan");
      const marketClubName = (id) => ({
        vasco:"Vasco", flamengo:"Flamengo", "botafogo-rj":"Botafogo", fluminense:"Fluminense",
        americano:"Americano", bangu:"Bangu", "volta-redonda":"Volta Redonda",
        "nova-iguacu":"Nova Iguaçu", madureira:"Madureira", boavista:"Boavista",
        "portuguesa-rj":"Portuguesa-RJ", "sampaio-correa-rj":"Sampaio Corrêa-RJ",
        "sao-paulo":"São Paulo", primavera:"Primavera", noroeste:"Noroeste",
        monterrey:"Monterrey", galatasaray:"Galatasaray", estoril:"Estoril Praia",
        "real-oviedo":"Real Oviedo", "america-rn":"América-RN", "kawasaki-frontale":"Kawasaki Frontale",
        "estrela-amadora":"Estrela Amadora", ludogorets:"Ludogorets", "fc-dallas":"FC Dallas",
        fortaleza:"Fortaleza", crb:"CRB", "real-betis":"Real Betis", humaita:"Humaitá",
        marica:"Maricá", "serrano-rj":"Serrano-RJ", avai:"Avaí", amazonas:"Amazonas",
        figueirense:"Figueirense", campinense:"Campinense", sktfc:"SKTFC",
        "sao-cristovao":"São Cristóvão", "agua-santa":"Água Santa", "sao-jose-rs":"São José",
        "al-ittifaq":"Al-Ittifaq", confianca:"Confiança", "elettra-marconia":"Elettra Marconia",
        "virtus-akragas":"Virtus Akragas", "monte-azul":"Monte Azul", acp:"ACP",
        "petropolis-goncalense":"Petrópolis Gonçalense", "sahel-sc":"Sahel SC",
        "univassouras-artsul":"Univassouras Artsul", "fonte-nova":"Fonte Nova", "deportivo-moquegua":"Deportivo Moquegua"
      }[id] || id || "Destino não confirmado");
      const semClubeLabel = (player) => player.marketStatus === "free-agent"
        ? "Agente livre"
        : player.movementType === "loan"
          ? (player.destinationClubId ? "Emprestado; destino fora do jogo" : "Empréstimo confirmado; destino ainda não informado")
          : player.movementType === "loan-return"
            ? "Retorno ao clube proprietário; aguardando inclusão"
            : player.destinationClubId
              ? "Transferência confirmada; aguardando inclusão do clube"
              : "Saída confirmada; destino ainda não informado";
      const marketPanel = `<section class="system-panel">
        <div class="section-heading"><h2>Mercado de jogadores • cadastro global</h2></div>
        <p class="career-muted">${marketPlayers.length} perfis únicos • ${activeLoans.length} empréstimo(s) ativo(s) • ${semClubePlayers.length} jogador(es) aguardando clube no jogo ou sem contrato. Um atleta emprestado mantém seu vínculo com o proprietário, mas só fica disponível no clube que o recebeu.</p>
        <details class="match-entry"><summary>Ver área Sem Clube (${semClubePlayers.length})</summary>
          <ol class="roster-candidate-list">${semClubePlayers.map(player => `<li><span>${escapeHtml(player.name)}</span><small> • ${escapeHtml(semClubeLabel(player))}${player.destinationClubId ? " • Destino: " + escapeHtml(marketClubName(player.destinationClubId)) : ""}</small></li>`).join("") || "<li>Nenhum jogador nesta área.</li>"}</ol>
        </details>
        <details class="match-entry"><summary>Ver empréstimos ativos (${activeLoans.length})</summary>
          <ol class="roster-candidate-list">${activeLoans.map(player => `<li><span>${escapeHtml(player.name)}</span><small> • Pertence a ${escapeHtml(marketClubName(player.ownershipClubId))} • ${player.currentClubId ? "Atua em " + escapeHtml(marketClubName(player.currentClubId)) : "Aguardando inclusão de " + escapeHtml(marketClubName(player.destinationClubId))}${player.loanEndDate ? " • Até " + escapeHtml(player.loanEndDate) : ""}</small></li>`).join("") || "<li>Nenhum empréstimo ativo.</li>"}</ol>
        </details>
      </section>`;
      const clubList = (items) => items.map(club => {
        const rosterCount = currentRoster(club.id).length;
        return `<article class="saved-career"><div><strong>${escapeHtml(club.name)}</strong><p>${rosterCount ? "Levantamento inicial do elenco" : "Levantamento do elenco pendente"}</p></div><span class="career-muted">${rosterCount ? rosterCount + " nomes mapeados" : "Em breve"}</span></article>`;
      }).join("");
      const candidateList = candidates.map(player =>
        `<li><span>${escapeHtml(player.name)}</span><small> • ${player.selectionStatus === "pending-arrival" ? "Chegada pendente; ainda não disponível para escalação" : "Disponível para escalação; permanência em apuração"}</small></li>`
      ).join("");
      root.innerHTML = `
        <section class="welcome-card">
          <p class="eyebrow">CLUBES • TEMPORADA 2027</p>
          <h1>Clubes e elencos</h1>
          <p class="intro">Estamos montando os elencos clube por clube. A escalação considera a disponibilidade no elenco; a situação no BID é apenas informativa e não bloqueia o jogador.</p>
          <div class="status-row"><span class="status-dot"></span><span>Base de dados em construção • Atualização de referência: 17/12/2026</span></div>
        </section>
        <section class="system-panel">
          <div class="section-heading"><h2>Vasco da Gama • base preliminar</h2></div>
          <p><strong>${summary.selectableCount} jogadores disponíveis para escalação</strong>; <strong>${confirmed.length} permanências identificadas</strong> no levantamento de mercado; <strong>${summary.candidateCount} nomes em apuração</strong>; <strong>${youth.length} jovens da base</strong>; <strong>${departures.length} saídas noticiadas</strong> e <strong>${loaned.length} empréstimo(s)</strong>.</p>
          <p class="career-muted">A base inicial da CBF continha 46 nomes. Foram acrescentados três nomes ligados ao planejamento de 2027 e um empréstimo. Chegadas pendentes (ainda não disponíveis para escalação): ${pendingArrivals.map(player => escapeHtml(player.name)).join(", ") || "Nenhuma"}. A conferência do BID é exibida separadamente e não bloqueia atletas que já integram o elenco ou têm permanência provável.</p>
          <details class="match-entry"><summary>Ver avaliações iniciais (${ratedPlayers.length} jogadores)</summary><p class="career-muted">Notas provisórias do Manager2027, calculadas por posição. O potencial é separado da capacidade atual.</p><ol class="roster-candidate-list">${ratedPlayers.map(player => `<li><span>${escapeHtml(player.name)}</span><small> • ${positionLabels[player.position] || "Posição em conferência"} • Geral ${player.overall} • Potencial ${player.potential ?? "em avaliação"} • Confiança ${player.ratingAssessment?.confidence === "medium" ? "média" : player.ratingAssessment?.confidence === "low" ? "baixa" : "em avaliação"}</small></li>`).join("")}</ol></details>
          <details class="match-entry"><summary>Ver elenco disponível para escalação (${selectablePlayers.length})</summary>
            <ol class="roster-candidate-list">${selectablePlayers.map(player => `<li><span>${escapeHtml(player.name)}</span><small> • ${positionLabels[player.position] || "Posição em conferência"} • ${player.age ?? "idade pendente"} anos • ${statusLabels[player.contractStatus] || "Em conferência"}</small></li>`).join("")}</ol>
          </details>
          <details class="match-entry"><summary>Ver permanências e jovens do clube</summary>
            <p><strong>Jovens da base:</strong> ${youth.map(player => escapeHtml(player.name)).join(", ") || "Nenhum"}</p>
            <p><strong>Permanências:</strong> ${confirmed.map(player => escapeHtml(player.name)).join(", ") || "Nenhuma"}</p>
          </details>
          <p class="career-muted">Os jogadores classificados como disponíveis podem ser escalados mesmo quando a situação no BID ainda não foi conferida. O BID permanece como informação complementar, sem bloquear a escalação.</p>
          <p class="career-muted">Referência do mercado: ge e Lance, atualizada em 17/12/2026. Os candidatos disponíveis representam atletas mantidos na base de trabalho do clube ou cuja permanência segue em apuração; contratações ainda não concluídas ficam separadas como chegada pendente.</p>
          <details class="match-entry"><summary>Ver os ${candidates.length} nomes em conferência</summary><ol class="roster-candidate-list">${candidateList}</ol></details>
        </section>
                <section class="system-panel">
          <div class="section-heading"><h2>Botafogo • base preliminar</h2></div>
          <p><strong>${botafogoSummary.selectableCount} jogadores disponíveis para escalação</strong>; <strong>${botafogoSummary.candidateCount} situações contratuais em apuração</strong>; <strong>${botafogoYouth.length} jovens</strong>; <strong>${botafogoDepartures.length} saída(s) noticiada(s)</strong>.</p>
          <p class="career-muted">O levantamento parte de um grupo de atletas listados pela CBF na Série A de 2026 e cruza posições e minutos do FotMob com notícias de mercado até 17/12/2026. É uma base preliminar, não uma lista exaustiva de todos os contratos ou empréstimos. O clube foi rebaixado à Série B e está em reformulação. Candidatos não significam permanência confirmada; o BID ainda não foi conferido individualmente.</p>
          <details class="match-entry"><summary>Ver avaliações iniciais do Botafogo (${botafogoRated.length} jogadores)</summary>
            <p class="career-muted">Notas estimadas pelo modelo próprio do Manager2027, considerando posição, participação em 2026 e confiança da amostra. Potencial é separado da nota atual.</p>
            <ol class="roster-candidate-list">${botafogoRated.map(player => `<li><span>${escapeHtml(player.name)}</span><small> • ${positionLabels[player.position] || "Posição em conferência"} • Geral ${player.overall} • Potencial ${player.potential ?? "em avaliação"} • Confiança ${player.ratingAssessment?.confidence === "high" ? "alta" : player.ratingAssessment?.confidence === "medium" ? "média" : "baixa"}</small></li>`).join("")}</ol>
          </details>
          <details class="match-entry"><summary>Ver elenco e situação individual (${botafogoCurrentRoster.length} jogadores)</summary>
            <ol class="roster-candidate-list">${botafogoCurrentRoster.map(player => `<li><span>${escapeHtml(player.name)}</span><small> • ${positionLabels[player.position] || "Posição em conferência"} • ${player.age ?? "idade pendente"} anos • ${player.selectionStatus === "unavailable" ? "Fora da escalação 2027" : player.contractStatus === "youth" ? "Base em avaliação" : "Permanência em apuração"}</small></li>`).join("")}</ol>
          </details>
          <p class="career-muted">A lista inclui atletas do profissional e jovens. Jogadores com minutagem insuficiente permanecem sem nota, em vez de receberem uma avaliação artificial. O mercado de 2027 ainda pode alterar bastante este elenco.</p>
        </section>
<section class="system-panel">
          <div class="section-heading"><h2>Flamengo • base preliminar</h2></div>
          <p><strong>${flamengoSummary.selectableCount} jogadores disponíveis para escalação</strong>; <strong>${flamengoSummary.candidateCount} situações em apuração</strong>; <strong>${flamengoYouth.length} jovens em avaliação</strong>; <strong>${flamengoDepartures.length} saída(s) sinalizada(s)</strong>; <strong>${flamengoLoaned.length} empréstimo(s)</strong>.</p>
          <p class="career-muted">A base combina o grupo profissional de 2026 com retornos de empréstimo e jovens anunciados para avaliação em 2027. Os candidatos continuam selecionáveis quando sua chegada ou permanência não está pendente; situações incertas ficam identificadas.</p>
          <details class="match-entry"><summary>Ver avaliações iniciais do Flamengo (${flamengoRatedPlayers.length} jogadores)</summary>
            <p class="career-muted">Notas provisórias do Manager2027, calculadas pelo modelo próprio de atributos. Potencial separado da capacidade atual; avaliações ainda serão ampliadas ao restante do elenco.</p>
            <ol class="roster-candidate-list">${flamengoRatedPlayers.map(player => `<li><span>${escapeHtml(player.name)}</span><small> • ${positionLabels[player.position] || "Posição em conferência"} • Geral ${player.overall} • Potencial ${player.potential ?? "em avaliação"} • Confiança ${player.ratingAssessment?.confidence === "high" ? "alta" : player.ratingAssessment?.confidence === "medium" ? "média" : "baixa"}</small></li>`).join("")}</ol>
          </details>
          <details class="match-entry"><summary>Ver elenco e situação individual (${flamengoCurrentRoster.length} jogadores)</summary>
            <ol class="roster-candidate-list">${flamengoCurrentRoster.map(player => `<li><span>${escapeHtml(player.name)}</span><small> • ${positionLabels[player.position] || "Posição em conferência"} • ${player.age ?? "idade pendente"} anos • ${player.selectionStatus === "unavailable" ? "Fora da escalação 2027" : player.contractStatus === "youth" ? "Base em avaliação" : "Situação em apuração"}</small></li>`).join("")}</ol>
          </details>
          <p class="career-muted">Dyogo Alves foi separado da escalação de 2027 após notícia de não renovação. Gusttavo está emprestado ao Estoril até junho de 2027. Allan e Matías Viña aparecem como retornos em avaliação. Pedro Henrique, Josmar, Léo Nannetti, Daniel Sales, Caio Joshua e Johnny Góes entram como jovens da base com níveis diferentes de experiência, sem receber avaliação geral antecipada.</p>
          <p class="career-muted">Referências: elenco principal de outubro de 2026 e notícias publicadas até 17/12/2026. Ainda não é uma confirmação definitiva de todos os vínculos para 2027.</p>
        </section>
        <section class="system-panel">
          <div class="section-heading"><h2>Fluminense • base preliminar</h2></div>
          <p><strong>${fluminenseSummary.selectableCount} jogadores disponíveis para escalação</strong>; <strong>${fluminenseSummary.candidateCount} situações em apuração</strong>; <strong>${fluminenseYouth.length} jovens</strong>; <strong>${fluminenseDepartures.length} saídas classificadas</strong>; <strong>${fluminenseLoaned.length} empréstimos ativos</strong>.</p>
          <p class="career-muted">Levantamento de 17/12/2026, cruzando elenco do FotMob, lista de inscritos publicada pelo ge, estatísticas da Série A e notícias de mercado. Ganso, Alisson e Facundo Bernal foram separados como saídas; Fuentes e Santi Moreno seguem emprestados. Retornos de Lavega, Lima e Loiola entram como candidatos disponíveis, sem afirmar permanência definitiva.</p>
          <details class="match-entry"><summary>Ver avaliações iniciais do Fluminense (${fluminenseRated.length} jogadores)</summary>
            <p class="career-muted">Notas estimadas pelo modelo próprio do Manager2027 com base em participação na Série A de 2026. Potencial separado da nota atual; avaliações de baixa amostra têm confiança reduzida.</p>
            <ol class="roster-candidate-list">${fluminenseRated.map(player => `<li><span>${escapeHtml(player.name)}</span><small> • ${positionLabels[player.position] || "Posição em conferência"} • Geral ${player.overall} • Potencial ${player.potential ?? "em avaliação"} • Confiança ${player.ratingAssessment?.confidence === "high" ? "alta" : player.ratingAssessment?.confidence === "medium" ? "média" : "baixa"}</small></li>`).join("")}</ol>
          </details>
          <details class="match-entry"><summary>Ver elenco e situação individual (${fluminenseCurrentRoster.length} jogadores)</summary>
            <ol class="roster-candidate-list">${fluminenseCurrentRoster.map(player => `<li><span>${escapeHtml(player.name)}</span><small> • ${positionLabels[player.position] || "Posição em conferência"} • ${player.age ?? "idade pendente"} anos • ${player.selectionStatus === "unavailable" ? (player.contractStatus === "loaned-out" ? "Emprestado; indisponível" : "Saída; indisponível") : player.contractStatus === "youth" ? "Base em avaliação" : player.contractStatus === "confirmed" ? "Vínculo confirmado" : "Situação em apuração"}</small></li>`).join("")}</ol>
          </details>
          <p class="career-muted">A lista é preliminar, não uma confirmação de todos os contratos nem de registros no BID. Os jogadores retornando de empréstimo permanecem selecionáveis, mas identificados como candidatos. O BID segue informativo e não bloqueia a escalação.</p>
        </section>

        <section class="system-panel">
          <div class="section-heading"><h2>Americano • base preliminar 2027</h2></div>
          <p><strong>${americanoSummary.selectableCount} jogadores disponíveis na base</strong>; <strong>${americanoSummary.playerCount} permanências/contratações confirmadas</strong>; <strong>${americanoSummary.candidateCount} situações em apuração</strong>; <strong>${americanoYouth.length} atleta(s) Sub-20/Sub-17</strong>; <strong>${americanoDepartures.length} saídas</strong> e <strong>${americanoLoaned.length} empréstimo(s)</strong>.</p>
          <p class="career-muted">Levantamento atualizado em 18/12/2026: elenco profissional de 2026, renovações e 15 reforços anunciados para 2027. Atuação em 2026 ou anúncio de contratação não substituem confirmação individual do vínculo nem registro no BID. A avaliação geral é uma estimativa inicial do Manager2027; potencial separado da capacidade atual.</p>
          <details class="match-entry"><summary>Ver avaliações iniciais do Americano (${americanoRated.length} jogadores)</summary>
            <ol class="roster-candidate-list">${americanoRated.map(player => `<li><span>${escapeHtml(player.name)}</span><small> • ${positionLabels[player.position] || "Posição em conferência"} • Geral ${player.overall} • Potencial ${player.potential ?? "em avaliação"} • Confiança ${player.ratingConfidence === "medium" ? "média" : player.ratingConfidence === "high" ? "alta" : "baixa"}</small></li>`).join("")}</ol>
          </details>
          <details class="match-entry"><summary>Ver elenco e situação individual (${americanoRosterData.players.length} jogadores)</summary>
            <ol class="roster-candidate-list">${americanoRosterData.players.map(player => `<li><span>${escapeHtml(player.name)}</span><small> • ${positionLabels[player.position] || "Posição em conferência"} • ${player.age ?? "idade pendente"} anos • ${player.squadCategory === "sub20" ? "Sub-20" : player.contractStatus === "confirmed" ? "Permanência/contratação confirmada" : player.contractStatus === "loaned-out" ? "Emprestado; indisponível" : player.contractStatus === "departed" ? "Saída; indisponível" : "Situação em apuração"}</small></li>`).join("")}</ol>
          </details>
          <p class="career-muted">Rhayan permanece na categoria Sub-20, com histórico preservado. Cláudio de Souza Raul Militão mantém histórico de formação Sub-20 e categoria profissional. BID não verificado não impede a escalação dos jogadores disponíveis.</p>
        </section>
        <section class="system-panel">
          <div class="section-heading"><h2>Bangu • avaliações iniciais 2027</h2></div>
          <p><strong>${rosterEngine.getSquadSummary("bangu").selectableCount} jogadores disponíveis para escalação</strong>; ${rosterEngine.getSquadSummary("bangu").candidateCount} situações em apuração; ${rosterEngine.getSquadSummary("bangu").loanedOutCount} empréstimo ativo.</p>
          <p class="career-muted">Elenco anunciado para 2027, com avaliação inicial própria do Manager2027. Geral representa a capacidade atual; potencial é uma projeção separada. As notas são estimativas conservadoras, com confiança baixa quando faltam dados individuais completos. O empréstimo e a situação de vínculo continuam independentes da avaliação.</p>
          <details class="match-entry"><summary>Ver avaliações iniciais do Bangu (${currentRoster("bangu").filter(player => Number.isInteger(player.overall)).length} jogadores)</summary>
            <ol class="roster-candidate-list">${currentRoster("bangu").map(player => `<li><span>${escapeHtml(player.name)}</span><small> • ${positionLabels[player.position] || "Posição em conferência"} • Geral ${player.overall ?? "em avaliação"} • Potencial ${player.potential ?? "em avaliação"} • ${player.selectionStatus === "unavailable" ? "Emprestado; indisponível" : player.ratingConfidence === "medium" ? "Confiança média" : "Confiança baixa"}</small></li>`).join("")}</ol>
          </details>
          <details class="match-entry"><summary>Ver elenco e situação individual (${currentRoster("bangu").length} jogadores)</summary>
            <ol class="roster-candidate-list">${currentRoster("bangu").map(player => `<li><span>${escapeHtml(player.name)}</span><small> • ${positionLabels[player.position] || "Posição em conferência"} • ${player.age ?? "idade pendente"} anos • ${player.selectionStatus === "unavailable" ? "Emprestado; indisponível" : player.contractStatus === "confirmed" ? "Vínculo/contratação anunciado" : "Situação em apuração"} • BID não conferido</small></li>`).join("")}</ol>
          </details>
        </section>
<section class="system-panel">
          <div class="section-heading"><h2>Volta Redonda • avaliações iniciais 2027</h2></div>
          <p><strong>${rosterEngine.getSquadSummary("volta-redonda").selectableCount} jogadores disponíveis para escalação</strong>; ${rosterEngine.getSquadSummary("volta-redonda").playerCount} atletas no cadastro, entre vínculos confirmados e candidatos.</p>
          <p class="career-muted">Elenco atualizado com as movimentações divulgadas até dezembro de 2026. Geral representa a capacidade atual; potencial é uma projeção separada. As notas são avaliações próprias e conservadoras do Manager2027, com confiança baixa quando faltam dados individuais completos. BID permanece como verificação independente.</p>
          <details class="match-entry"><summary>Ver avaliações iniciais do Volta Redonda (${currentRoster("volta-redonda").filter(player => Number.isInteger(player.overall)).length} jogadores)</summary>
            <ol class="roster-candidate-list">${currentRoster("volta-redonda").map(player => `<li><span>${escapeHtml(player.name)}</span><small> • ${positionLabels[player.position] || "Posição em conferência"} • Geral ${player.overall ?? "em avaliação"} • Potencial ${player.potential ?? "em avaliação"} • ${player.ratingConfidence === "medium" ? "Confiança média" : "Confiança baixa"}</small></li>`).join("")}</ol>
          </details>
          <details class="match-entry"><summary>Ver elenco e situação individual (${currentRoster("volta-redonda").length} jogadores)</summary>
            <ol class="roster-candidate-list">${currentRoster("volta-redonda").map(player => `<li><span>${escapeHtml(player.name)}</span><small> • ${positionLabels[player.position] || "Posição em conferência"} • ${player.age ?? "idade pendente"} anos • ${player.contractStatus === "confirmed" ? "Contratação/permanência noticiada" : "Situação em apuração"} • BID não conferido</small></li>`).join("")}</ol>
          </details>
        </section>
<section class="system-panel">
          <div class="section-heading"><h2>Nova Iguaçu • avaliações iniciais 2027</h2></div>
          <p><strong>${playerMarketEngine.getSelectablePlayers("nova-iguacu").length} jogadores disponíveis</strong>; ${currentRoster("nova-iguacu").filter(player => Number.isInteger(player.overall)).length} avaliados no total. Revisado em 18/12/2026. As notas são estimativas próprias e conservadoras; potencial não representa a força atual.</p>
          <details class="match-entry"><summary>Ver avaliações e elenco completo (${currentRoster("nova-iguacu").length} jogadores)</summary>
            <ol class="roster-candidate-list">${currentRoster("nova-iguacu").map(player => `<li><span>${escapeHtml(player.name)}</span><small> • ${positionLabels[player.position] || "Posição em conferência"} • Geral ${player.overall ?? "em avaliação"} • Potencial ${player.potential ?? "em avaliação"} • ${player.selectionStatus === "unavailable" ? "Saída/indisponível" : player.contractStatus === "confirmed" ? "Vínculo/contratação anunciado" : "Disponível; vínculo em apuração"} • ${player.squadCategory === "sub20" ? "Sub-20" : player.academyCategories?.includes("sub20") ? "Profissional • histórico Sub-20" : "Profissional"} • ${player.ratingConfidence === "medium" ? "confiança média" : player.ratingConfidence === "high" ? "confiança alta" : Number.isInteger(player.overall) ? "confiança baixa" : "sem avaliação"}</small></li>`).join("")}</ol>
          </details>
        </section>
<section class="system-panel">
          <div class="section-heading"><h2>Madureira • avaliações iniciais 2027</h2></div>
          <p><strong>${playerMarketEngine.getSelectablePlayers("madureira").length} jogadores disponíveis</strong>; ${currentRoster("madureira").filter(player => Number.isInteger(player.overall)).length} avaliados no total. Revisado em 18/12/2026. As notas são estimativas próprias; potencial não representa a força atual.</p>
          <details class="match-entry"><summary>Ver avaliações e elenco completo (${currentRoster("madureira").length} jogadores)</summary>
            <ol class="roster-candidate-list">${currentRoster("madureira").map(player => `<li><span>${escapeHtml(player.name)}</span><small> • ${positionLabels[player.position] || "Posição em conferência"} • Geral ${player.overall ?? "em avaliação"} • Potencial ${player.potential ?? "em avaliação"} • ${player.selectionStatus === "unavailable" ? "Saída/indisponível" : player.contractStatus === "confirmed" ? "Contratação/permanência anunciada" : "Disponível; vínculo em apuração"} • ${player.ratingConfidence === "medium" ? "confiança média" : player.ratingConfidence === "high" ? "confiança alta" : Number.isInteger(player.overall) ? "confiança baixa" : "sem avaliação"}</small></li>`).join("")}</ol>
          </details>
        </section>
<section class="system-panel">
          <div class="section-heading"><h2>Boavista • avaliações iniciais 2027</h2></div>
          <p><strong>${playerMarketEngine.getSelectablePlayers("boavista").length} jogadores disponíveis para escalação</strong>; ${currentRoster("boavista").filter(player => Number.isInteger(player.overall)).length} avaliados no total. Revisado em 18/12/2026. Geral representa a capacidade atual; potencial é uma projeção separada.</p>
          <p class="career-muted">Elenco atualizado com as contratações e renovações anunciadas para 2027. As notas são avaliações próprias e conservadoras do Manager2027; atletas Sub-20 recebem notas compatíveis com a categoria, sem equiparar desempenho de base ao profissional. Empréstimos e BID permanecem independentes da avaliação.</p>
          <details class="match-entry"><summary>Ver avaliações e elenco completo (${currentRoster("boavista").length} jogadores)</summary>
            <ol class="roster-candidate-list">${currentRoster("boavista").map(player => `<li><span>${escapeHtml(player.name)}</span><small> • ${positionLabels[player.position] || "Posição em conferência"} • Geral ${player.overall ?? "em avaliação"} • Potencial ${player.potential ?? "em avaliação"} • ${player.selectionStatus === "unavailable" ? (player.contractStatus === "loaned-out" ? "Emprestado; indisponível" : "Saída; indisponível") : player.contractStatus === "confirmed" ? "Vínculo/contratação anunciado" : "Disponível; vínculo em apuração"} • ${player.squadCategory === "sub20" ? "Sub-20" : player.academyCategories?.includes("sub20") ? "Profissional • histórico Sub-20" : "Profissional"} • ${player.ratingConfidence === "medium" ? "confiança média" : player.ratingConfidence === "high" ? "confiança alta" : Number.isInteger(player.overall) ? "confiança baixa" : "sem avaliação"}</small></li>`).join("")}</ol>
          </details>
        </section>
<section class="system-panel">
          <div class="section-heading"><h2>Portuguesa-RJ • avaliações iniciais 2027</h2></div>
          <p><strong>${playerMarketEngine.getSelectablePlayers("portuguesa-rj").length} jogadores disponíveis para escalação</strong>; ${currentRoster("portuguesa-rj").filter(player => Number.isInteger(player.overall)).length} avaliados no total. Revisado em 18/12/2026. Geral representa a capacidade atual; potencial é uma projeção separada.</p>
          <p class="career-muted">Portuguesa da Ilha do Governador. Elenco de 2026 revisado com as movimentações confirmadas para 2027, incluindo a chegada de Rodolfo e a saída de Patrick. As notas são avaliações próprias e conservadoras; BID e situação contratual permanecem independentes da avaliação.</p>
          <details class="match-entry"><summary>Ver avaliações e elenco completo (${currentRoster("portuguesa-rj").length} jogadores)</summary>
            <ol class="roster-candidate-list">${currentRoster("portuguesa-rj").map(player => `<li><span>${escapeHtml(player.name)}</span><small> • ${positionLabels[player.position] || "Posição em conferência"} • Geral ${player.overall ?? "em avaliação"} • Potencial ${player.potential ?? "em avaliação"} • ${player.selectionStatus === "unavailable" ? (player.contractStatus === "loaned-out" ? "Emprestado; indisponível" : "Saída; indisponível") : player.contractStatus === "confirmed" ? "Vínculo/contratação anunciado" : "Disponível; vínculo em apuração"} • ${player.ratingConfidence === "medium" ? "confiança média" : player.ratingConfidence === "high" ? "confiança alta" : Number.isInteger(player.overall) ? "confiança baixa" : "sem avaliação"}</small></li>`).join("")}</ol>
          </details>
<section class="system-panel">
          <div class="section-heading"><h2>Sampaio Corrêa-RJ • avaliações iniciais 2027</h2></div>
          <p><strong>${playerMarketEngine.getSelectablePlayers("sampaio-correa-rj").length} jogadores disponíveis • ${playerMarketEngine.getSelectablePlayers("sampaio-correa-rj").filter(player => Number.isInteger(player.overall)).length} avaliados</strong> de ${currentRoster("sampaio-correa-rj").length} cadastrados; ${rosterEngine.getSquadSummary("sampaio-correa-rj").playerCount} vínculo(s) confirmado(s), ${rosterEngine.getSquadSummary("sampaio-correa-rj").candidateCount} candidato(s), ${rosterEngine.getSquadSummary("sampaio-correa-rj").loanedOutCount} empréstimo(s) e ${rosterEngine.getSquadSummary("sampaio-correa-rj").departedCount} saídas.</p>
          <p class="career-muted">Elenco do Sampaio Corrêa de Saquarema (RJ), o Galinho da Serra. Avaliações iniciais próprias para 2027; overall representa o nível atual e potencial é uma projeção separada. Não se trata do Sampaio Corrêa do Maranhão.</p>
          <details class="match-entry"><summary>Ver avaliações e situação individual (${currentRoster("sampaio-correa-rj").length} jogadores)</summary>
            <ol class="roster-candidate-list">${currentRoster("sampaio-correa-rj").map(player => `<li><span>${escapeHtml(player.name)}</span><small> • ${positionLabels[player.position] || "Posição em conferência"} • ${player.age ?? "idade pendente"} anos • Overall ${Number.isInteger(player.overall) ? player.overall : "—"} • Potencial ${Number.isInteger(player.potential) ? player.potential : "—"} • ${player.selectionStatus === "available" ? "Disponível" : player.selectionStatus === "pending-arrival" ? "Chegada pendente" : player.contractStatus === "loaned-out" ? "Emprestado; indisponível" : "Saída; indisponível"} • ${player.ratingConfidence === "medium" ? "confiança média" : player.ratingConfidence === "high" ? "confiança alta" : Number.isInteger(player.overall) ? "confiança baixa" : "sem avaliação"} • BID não conferido</small></li>`).join("")}</ol>
          </details>
        </section>
        <section class="system-panel">
        ${qualityPanel}
          ${marketPanel}
          <div class="section-heading"><h2>Campeonato Carioca 2027</h2></div>
          <div class="saved-career-list">${clubList(carioca)}</div>
        </section>
        <section class="system-panel">
          <div class="section-heading"><h2>Paulistão A1 2027</h2></div>
          <div class="saved-career-list">${clubList(paulista)}</div>
        </section>
        <p class="career-muted">Fonte da lista inicial: página oficial da CBF de atletas da Série A 2026. Ela serve como ponto de partida, não como confirmação de vínculo atual. Os demais clubes serão pesquisados e cadastrados por etapas.</p>
      `;
    }
    return Object.freeze({ render });
  }
};
