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
  "free-agent": "Tornou-se agente livre", release: "Dispensa", "exit-unresolved": "Saída em apuração",
  transfer: "Transferência", "sign-free-agent": "Contratação de agente livre"
};
const money = value => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(Number(value) || 0);
function playerLine(player, clubName, context = "") {
  const details = [
    positionLabels[player.position] ?? "Posição em avaliação",
    Number.isInteger(player.age) ? `${player.age} anos` : "idade pendente",
    Number.isInteger(player.overall) ? `Geral ${player.overall}` : "geral em avaliação",
    Number.isInteger(player.potential) ? `Potencial ${player.potential}` : null
  ].filter(Boolean).join(" • ");
  return `<li><span>${escapeHtml(player.name)}</span><small> • ${escapeHtml(details)}${context ? " • " + escapeHtml(context) : ""}${clubName ? " • " + escapeHtml(clubName) : ""}</small></li>`;
}
function playerOptions(players, getClubName) {
  return players.map(player => `<option value="${escapeHtml(player.id)}">${escapeHtml(player.name)} — ${escapeHtml(positionLabels[player.position] ?? player.position ?? "Posição pendente")}${player.currentClubId ? " — " + escapeHtml(getClubName(player.currentClubId)) : " — Agente livre"}</option>`).join("");
}
function dateField(name, label, value = "2027-01-01") {
  return `<label>${label}<input type="date" name="${name}" value="${value}" required></label>`;
}
function feeField() {
  return `<label>Valor da negociação (R$)<input type="number" name="fee" min="0" step="1" value="0" inputmode="numeric" required><small>Use 0 quando não houver taxa definida.</small></label>`;
}
export function renderCareerMarketPanel({ career, engine, market, transactions = [], offers = [], globalTransactions = [], getClubName = id => id }) {
  if (!career || !engine) return "";
  const roster = engine.getClubRoster(career.clubId);
  const selectable = engine.getSelectablePlayers(career.clubId);
  const ownerLoans = roster.filter(player => player.rosterRole === "owner");
  const receivedLoans = roster.filter(player => player.rosterRole === "current" && player.movementType === "loan");
  const allPlayers = engine.getAllPlayers();
  const freeAgents = engine.getSemClubePlayers().filter(player => player.marketStatus === "free-agent");
  const awaitingClub = engine.getPlayersAwaitingDestination();
  const activeLoans = allPlayers.filter(player => player.movementType === "loan");
  const buyTargets = allPlayers.filter(player =>
    player.marketStatus === "free-agent" ||
    (player.currentClubId && player.currentClubId !== career.clubId && player.marketStatus === "at-club" && player.movementType !== "loan")
  );
  const ownPlayers = roster.filter(player =>
    player.currentClubId === career.clubId && player.ownershipClubId === career.clubId && player.movementType !== "loan"
  );
  const destinationClubs = engine.listClubIds().filter(id => id !== career.clubId);
  const history = [...transactions].reverse();
  const dateLabel = value => {
    if (!value) return "Data não informada";
    const date = new Date(`${value}T12:00:00`);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("pt-BR");
  };
  const pendingOffers = offers.filter(item => item.status === "pending");
  const offersHtml = pendingOffers.length
    ? pendingOffers.map(offer => `<article class="market-ai-offer"><div><strong>${escapeHtml(offer.playerName)}</strong><small> • Proposta de ${escapeHtml(getClubName(offer.fromClubId))} • ${money(offer.fee)} • válida até ${escapeHtml(dateLabel(offer.expiresDate))}</small></div><div class="market-ai-offer-actions"><button type="button" class="primary-button" data-global-market-offer="accept" data-offer-id="${escapeHtml(offer.id)}">Aceitar</button><button type="button" class="secondary-button" data-global-market-offer="reject" data-offer-id="${escapeHtml(offer.id)}">Recusar</button></div></article>`).join("")
    : "<p class='career-muted'>Nenhuma proposta de clube controlado pela IA aguardando resposta.</p>";
  const globalActivity = [...globalTransactions].reverse().slice(0, 20);
  const globalActivityHtml = globalActivity.length
    ? globalActivity.map(item => {
        const movement = item.type === "loan" ? "Empréstimo" : item.type === "loan-return" ? "Retorno de empréstimo" : item.type === "sign-free-agent" ? "Contratação de agente livre" : "Transferência";
        const from = item.fromClubId ? getClubName(item.fromClubId) : "Sem clube";
        const to = item.toClubId ? getClubName(item.toClubId) : "Sem clube";
        const fee = Number(item.fee) > 0 ? " • " + money(item.fee) : "";
        return `<li><span>${escapeHtml(item.playerName)}</span><small> • ${escapeHtml(movement)} • ${escapeHtml(from)} → ${escapeHtml(to)} • ${escapeHtml(dateLabel(item.date))}${escapeHtml(fee)}</small></li>`;
      }).join("")
    : "<li>Nenhuma movimentação global registrada nesta carreira.</li>";
  const clubOptions = destinationClubs.map(id => `<option value="${escapeHtml(id)}">${escapeHtml(getClubName(id))}</option>`).join("");
  const buyHtml = buyTargets.length
    ? playerOptions(buyTargets, getClubName)
    : "";
  const ownOptions = playerOptions(ownPlayers, getClubName);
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
    ? activeLoans.map(player => {
        const canReturn = player.ownershipClubId === career.clubId;
        return `<li><span>${escapeHtml(player.name)}<small> • ${escapeHtml(getClubName(player.ownershipClubId))} → ${escapeHtml(player.currentClubId ? getClubName(player.currentClubId) : getClubName(player.destinationClubId))}${player.loanEndDate ? " • até " + escapeHtml(dateLabel(player.loanEndDate)) : ""}</small></span>${canReturn ? `<button type="button" class="secondary-button" data-market-return-loan="${escapeHtml(player.id)}">Registrar retorno</button>` : ""}</li>`;
      }).join("")
    : "<li>Nenhum empréstimo ativo registrado nesta carreira.</li>";
  const historyHtml = history.length
    ? history.map(item => {
        const movement = movementLabels[item.type] ?? "Movimentação";
        const from = item.fromClubId ? getClubName(item.fromClubId) : "Sem clube";
        const to = item.toClubId ? getClubName(item.toClubId) : "Sem clube";
        const fee = Number(item.fee) > 0 ? ` • ${money(item.fee)}` : "";
        return `<li><span>${escapeHtml(item.playerName)}</span><small> • ${escapeHtml(movement)} • ${escapeHtml(from)} → ${escapeHtml(to)} • ${escapeHtml(dateLabel(item.date))}${escapeHtml(fee)}</small></li>`;
      }).join("")
    : "<li>Nenhuma movimentação realizada nesta carreira.</li>";
  const actionForms = `
    <div class="market-actions">
      <h3>Negociar jogadores</h3>
      <p class="career-muted">As taxas informadas entram no caixa e no orçamento de transferências. O salário do atleta contratado deve ser cadastrado separadamente em Finanças do clube.</p>
      <details class="market-action" open>
        <summary>Contratar jogador</summary>
        <form class="market-operation-form" data-market-operation="buy">
          <label>Jogador<select name="playerId" required><option value="">Selecione um jogador</option>${buyHtml}</select></label>
          ${dateField("date", "Data da contratação")}
          ${feeField()}
          <button type="submit" class="primary-button" ${buyTargets.length ? "" : "disabled"}>Confirmar contratação</button>
        </form>
        ${buyTargets.length ? "" : "<p class='career-muted'>Não há jogadores disponíveis para contratação neste momento.</p>"}
      </details>
      <details class="market-action">
        <summary>Vender jogador</summary>
        <form class="market-operation-form" data-market-operation="sell">
          <label>Jogador<select name="playerId" required><option value="">Selecione um jogador</option>${ownOptions}</select></label>
          <label>Clube comprador<select name="destinationClubId" required><option value="">Selecione o clube</option>${clubOptions}</select></label>
          ${dateField("date", "Data da transferência")}
          ${feeField()}
          <button type="submit" class="primary-button" ${ownPlayers.length && destinationClubs.length ? "" : "disabled"}>Confirmar venda</button>
        </form>
        ${ownPlayers.length ? "" : "<p class='career-muted'>Não há jogadores próprios disponíveis para venda.</p>"}
      </details>
      <details class="market-action">
        <summary>Emprestar jogador</summary>
        <form class="market-operation-form" data-market-operation="loan">
          <label>Jogador<select name="playerId" required><option value="">Selecione um jogador</option>${ownOptions}</select></label>
          <label>Clube de destino<select name="destinationClubId" required><option value="">Selecione o clube</option>${clubOptions}</select></label>
          ${dateField("date", "Início do empréstimo")}
          ${dateField("loanEndDate", "Fim previsto do empréstimo", "2027-12-31")}
          ${feeField()}
          <button type="submit" class="primary-button" ${ownPlayers.length && destinationClubs.length ? "" : "disabled"}>Confirmar empréstimo</button>
        </form>
        <p class="career-muted">Divisão salarial não informada permanece em zero. O jogador fica indisponível para seu clube até o retorno ser registrado.</p>
      </details>
    </div>`;
  return `<section class="system-panel career-market" aria-label="Elenco e mercado da carreira">
    <div class="section-heading"><p class="eyebrow">GESTÃO DO CLUBE</p><h2>Elenco e mercado</h2></div>
    <p class="career-muted">Dados exclusivos desta carreira. As alterações feitas aqui não modificam outras carreiras nem a base geral do jogo.</p>
    <div class="market-summary">
      <div><strong>${roster.length}</strong><small>no elenco</small></div>
      <div><strong>${selectable.length}</strong><small>disponíveis</small></div>
      <div><strong>${freeAgents.length}</strong><small>agentes livres</small></div>
      <div><strong>${activeLoans.length}</strong><small>empréstimos</small></div>
    </div>
    ${actionForms}
    <section class="market-ai-offers"><h3>Propostas recebidas dos clubes da IA</h3><p class="career-muted">Nenhum jogador será negociado sem sua autorização.</p>${offersHtml}</section>
    <section class="market-ai-offers"><h3>Movimentações dos clubes da IA</h3><ol class="roster-candidate-list">${globalActivityHtml}</ol></section>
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
    <p class="market-note">As negociações são registradas somente nesta carreira. Taxas e salários só são lançados quando informados; valores desconhecidos não são inventados.</p>
  </section>`;
}
export function getCareerMarketPositionLabels() { return { ...positionLabels }; }
