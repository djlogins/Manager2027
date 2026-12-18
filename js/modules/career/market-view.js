const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[char]);

const positionLabels = {
  GOL: "Goleiro", ZAG: "Zagueiro", LE: "Lateral-esquerdo", LD: "Lateral-direito",
  VOL: "Volante", MC: "Meio-campista", MEI: "Meia ofensivo",
  PE: "Ponta esquerda", PD: "Ponta direita", ATA: "Atacante", UNK: "Posição em avaliação"
};

const movementLabels = {
  permanent: "Transferência", loan: "Empréstimo", "loan-return": "Retorno de empréstimo",
  "free-agent": "Tornou-se agente livre", release: "Dispensa", "exit-unresolved": "Saída em apuração"
};

function playerLine(player, clubName, context = "") {
  const details = [
    positionLabels[player.position] ?? "Posição em avaliação",
    Number.isInteger(player.age) ? `${player.age} anos` : "idade pendente",
    Number.isInteger(player.overall) ? `Geral ${player.overall}` : "geral em avaliação",
    Number.isInteger(player.potential) ? `Potencial ${player.potential}` : null
  ].filter(Boolean).join(" • ");
  return `<li><span>${escapeHtml(player.name)}</span><small> • ${escapeHtml(details)}${context ? " • " + escapeHtml(context) : ""}${clubName ? " • " + escapeHtml(clubName) : ""}</small></li>`;
}

export function renderCareerMarketPanel({ career, engine, transactions = [], getClubName = id => id }) {
  if (!career || !engine) return "";
  const roster = engine.getClubRoster(career.clubId);
  const selectable = engine.getSelectablePlayers(career.clubId);
  const ownerLoans = roster.filter(player => player.rosterRole === "owner");
  const receivedLoans = roster.filter(player => player.rosterRole === "current" && player.movementType === "loan");
  const allPlayers = engine.getAllPlayers();
  const freeAgents = engine.getSemClubePlayers().filter(player => player.marketStatus === "free-agent");
  const awaitingClub = engine.getPlayersAwaitingDestination();
  const activeLoans = allPlayers.filter(player => player.movementType === "loan");
  const history = [...transactions].reverse();
  const dateLabel = value => {
    if (!value) return "Data não informada";
    const date = new Date(`${value}T12:00:00`);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("pt-BR");
  };
  const rosterHtml = roster.length
    ? roster.map(player => playerLine(
        player,
        player.rosterRole === "owner"
          ? `Emprestado a ${getClubName(player.currentClubId)} • indisponível`
          : player.movementType === "loan"
            ? `Empréstimo recebido de ${getClubName(player.ownershipClubId)} • disponível`
            : player.selectionStatus === "available" ? "Disponível para escalação" : "Indisponível"
      )).join("")
    : "<li>O elenco deste clube ainda não foi cadastrado.</li>";
  const freeHtml = freeAgents.length
    ? freeAgents.map(player => playerLine(player, "Agente livre")).join("")
    : "<li>Nenhum agente livre cadastrado nesta carreira.</li>";
  const awaitingHtml = awaitingClub.length
    ? awaitingClub.map(player => playerLine(player, player.destinationClubId ? `Aguardando inclusão de ${getClubName(player.destinationClubId)}` : "Destino ainda não identificado")).join("")
    : "<li>Nenhum jogador aguardando inclusão de clube.</li>";
  const loansHtml = activeLoans.length
    ? activeLoans.map(player => playerLine(
        player,
        `${getClubName(player.ownershipClubId)} → ${player.currentClubId ? getClubName(player.currentClubId) : getClubName(player.destinationClubId)}${player.loanEndDate ? " • até " + dateLabel(player.loanEndDate) : ""}`
      )).join("")
    : "<li>Nenhum empréstimo ativo registrado nesta carreira.</li>";
  const historyHtml = history.length
    ? history.map(item => {
        const movement = movementLabels[item.type] ?? "Movimentação";
        const from = item.fromClubId ? getClubName(item.fromClubId) : "Sem clube";
        const to = item.toClubId ? getClubName(item.toClubId) : "Sem clube";
        return `<li><span>${escapeHtml(item.playerName)}</span><small> • ${escapeHtml(movement)} • ${escapeHtml(from)} → ${escapeHtml(to)} • ${escapeHtml(dateLabel(item.date))}</small></li>`;
      }).join("")
    : "<li>Nenhuma movimentação realizada nesta carreira.</li>";

  return `<section class="system-panel career-market" aria-label="Elenco e mercado da carreira">
    <div class="section-heading"><p class="eyebrow">GESTÃO DO CLUBE</p><h2>Elenco e mercado</h2></div>
    <p class="career-muted">Dados exclusivos desta carreira. As alterações feitas aqui não modificam outras carreiras nem a base geral do jogo.</p>
    <div class="market-summary">
      <div><strong>${roster.length}</strong><small>no elenco</small></div>
      <div><strong>${selectable.length}</strong><small>disponíveis</small></div>
      <div><strong>${freeAgents.length}</strong><small>agentes livres</small></div>
      <div><strong>${activeLoans.length}</strong><small>empréstimos</small></div>
    </div>
    <div class="market-tabs" role="tablist" aria-label="Áreas de gestão">
      <button type="button" class="market-tab active" role="tab" aria-selected="true" data-career-market-tab="squad">Meu elenco</button>
      <button type="button" class="market-tab" role="tab" aria-selected="false" data-career-market-tab="free">Sem clube</button>
      <button type="button" class="market-tab" role="tab" aria-selected="false" data-career-market-tab="loans">Empréstimos</button>
      <button type="button" class="market-tab" role="tab" aria-selected="false" data-career-market-tab="history">Histórico</button>
    </div>
    <div class="market-panel" role="tabpanel" data-career-market-panel="squad">
      <h3>Elenco de ${escapeHtml(getClubName(career.clubId))}</h3>
      <p class="career-muted">Jogadores disponíveis e atletas emprestados que continuam vinculados ao clube.</p>
      <ol class="roster-candidate-list">${rosterHtml}</ol>
      <p class="career-muted">Jogadores disponíveis para escalação: ${selectable.length}. Emprestados para outros clubes: ${ownerLoans.length}. Empréstimos recebidos: ${receivedLoans.length}.</p>
    </div>
    <div class="market-panel" role="tabpanel" data-career-market-panel="free" hidden>
      <h3>Jogadores sem clube</h3>
      <p class="career-muted">Atletas marcados como agentes livres na fotografia inicial ou nas movimentações desta carreira.</p>
      <ol class="roster-candidate-list">${freeHtml}</ol>
      <h3 class="market-subheading">Aguardando inclusão em clube</h3>
      <ol class="roster-candidate-list">${awaitingHtml}</ol>
    </div>
    <div class="market-panel" role="tabpanel" data-career-market-panel="loans" hidden>
      <h3>Empréstimos ativos</h3>
      <ol class="roster-candidate-list">${loansHtml}</ol>
    </div>
    <div class="market-panel" role="tabpanel" data-career-market-panel="history" hidden>
      <h3>Movimentações desta carreira</h3>
      <ol class="roster-candidate-list">${historyHtml}</ol>
    </div>
    <p class="market-note">Nesta primeira versão, a área permite consultar os dados. Negociações e ações de mercado serão liberadas depois da definição das regras de orçamento, contratos e janela de transferências.</p>
  </section>`;
}

export function getCareerMarketPositionLabels() {
  return { ...positionLabels };
}
