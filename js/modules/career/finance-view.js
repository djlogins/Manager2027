const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[char]);

const money = value => Number.isSafeInteger(value)
  ? new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(value)
  : "Não configurado";

export function renderCareerFinancePanel({ career, finance, engine, getClubName = id => id }) {
  if (!career || !finance || !engine) return "";
  const summary = finance.getSummary();
  const contracts = finance.getContracts();
  const activeContracts = contracts.filter(item => item.active !== false);
  const roster = engine.getClubRoster(career.clubId).filter(player =>
    player.currentClubId === career.clubId && player.rosterRole !== "owner"
  );
  const contracted = new Set(activeContracts.map(item => item.playerId));
  const options = roster.map(player =>
    `<option value="${escapeHtml(player.id)}" ${contracted.has(player.id) ? "disabled" : ""}>${escapeHtml(player.name)}${contracted.has(player.id) ? " • contrato ativo" : ""}</option>`
  ).join("");
  const contractsHtml = activeContracts.length
    ? activeContracts.map(item => `<li><span><strong>${escapeHtml(item.playerName)}</strong><small> • ${money(item.monthlyWage)}/mês</small></span><button type="button" class="secondary-button finance-end-contract" data-finance-terminate="${escapeHtml(item.playerId)}">Encerrar</button></li>`).join("")
    : "<li>Nenhum contrato salarial cadastrado nesta carreira.</li>";
  const ledger = finance.getLedger().slice(-6).reverse();
  const ledgerHtml = ledger.length
    ? ledger.map(item => `<li><span>${escapeHtml(item.description || item.category)}</span><strong class="${item.type === "income" ? "finance-income" : "finance-expense"}">${item.type === "income" ? "+" : "−"}${money(item.amount)}</strong><small>${escapeHtml(item.date)}</small></li>`).join("")
    : "<li>Nenhum lançamento financeiro registrado.</li>";
  const debtLabel = ({ "muito-alto": "Muito alto", "alto": "Alto", "medio-alto": "Médio-alto", "medio": "Médio", "baixo": "Baixo" })[summary.debtLevel] ?? "Não informado";
  const qualityLabel = summary.dataQuality === "publicado-referencial" ? "Referência em dados publicados + estimativas" : "Perfil estimado para o jogo";

  return `<section class="system-panel career-finance" aria-label="Finanças da carreira">
    <div class="section-heading"><p class="eyebrow">GESTÃO FINANCEIRA</p><h2>Finanças do clube</h2></div>
    <p class="career-muted">Valores exclusivos desta carreira. São parâmetros de simulação, não extratos bancários reais.</p>
    <div class="finance-summary">
      <div class="finance-main"><small>Saldo em caixa</small><strong>${money(summary.balance)}</strong></div>
      <div><small>Orçamento de transferências</small><strong>${money(summary.transferBudget)}</strong></div>
      <div><small>Limite mensal da folha</small><strong>${money(summary.wageBudgetMonthly)}</strong></div>
      <div><small>Folha contratada</small><strong>${money(summary.monthlyWageBill)}</strong></div>
      <div><small>Disponível na folha</small><strong>${money(summary.wageBudgetAvailable)}</strong></div>
      <div><small>Receita mensal estimada</small><strong>${money(summary.monthlyRevenueEstimate)}</strong></div>
      <div><small>Despesas operacionais estimadas</small><strong>${money(summary.monthlyExpenseEstimate)}</strong></div>
      <div><small>Endividamento</small><strong>${debtLabel}</strong></div>
    </div>
    <p class="career-muted">${escapeHtml(qualityLabel)}. ${escapeHtml(summary.notes)}</p>
    <div class="finance-subsection">
      <h3>Contratos e salários</h3>
      <p class="career-muted">Cadastre o salário mensal combinado com cada jogador. O sistema respeita o limite de folha do clube.</p>
      <form class="finance-contract-form" data-finance-contract>
        <label>Jogador<select name="playerId" required><option value="">Selecione um jogador</option>${options}</select></label>
        <label>Salário mensal (R$)<input name="monthlyWage" type="number" min="1" step="1" inputmode="numeric" placeholder="Ex.: 15000" required></label>
        <label>Início do contrato<input name="startDate" type="date" value="2027-01-01" required></label>
        <button type="submit" class="primary-button" ${roster.length === 0 ? "disabled" : ""}>Registrar contrato</button>
      </form>
      <ul class="finance-list">${contractsHtml}</ul>
    </div>
    <div class="finance-subsection">
      <h3>Fechamento mensal</h3>
      <p class="career-muted">Lança as receitas e despesas operacionais estimadas e a folha dos contratos válidos no mês escolhido. Cada mês só pode ser processado uma vez.</p>
      <form class="finance-month-form" data-finance-process-month>
        <label>Mês da temporada<input name="month" type="month" value="2027-01" min="2027-01" required></label>
        <button type="submit" class="secondary-button">Processar mês</button>
      </form>
    </div>
    <div class="finance-subsection">
      <h3>Movimentações recentes</h3>
      <ul class="finance-list finance-ledger">${ledgerHtml}</ul>
    </div>
    <p class="market-note">Receitas e despesas mensais, bilheteria, premiações, patrocínios e custos de transferências serão conectados ao calendário e ao mercado nas próximas etapas.</p>
  </section>`;
}
