// Perfis financeiros iniciais do Carioca 2027.
// Valores em BRL; orçamento/caixa são parâmetros de simulação, não saldos oficiais.
// "publicado-referencial" indica que há demonstrações públicas usadas como referência;
// os valores jogáveis continuam estimativas quando não há dado público de caixa/orçamento.
const profiles = {
  flamengo: {
    clubId: "flamengo", category: "grande", balance: 45000000, transferBudget: 25000000,
    wageBudgetMonthly: 18000000, monthlyRevenueEstimate: 22000000, monthlyExpenseEstimate: 21000000,
    debtLevel: "alto", dataQuality: "publicado-referencial",
    notes: "Demonstrações financeiras públicas consultadas; caixa operacional e limites de jogo estimados."
  },
  vasco: {
    clubId: "vasco", category: "grande", balance: 6000000, transferBudget: 2000000,
    wageBudgetMonthly: 7000000, monthlyRevenueEstimate: 10000000, monthlyExpenseEstimate: 11500000,
    debtLevel: "muito-alto", dataQuality: "publicado-referencial",
    notes: "Receitas, passivo elevado e recuperação judicial considerados; caixa e orçamento de jogo estimados."
  },
  fluminense: {
    clubId: "fluminense", category: "grande", balance: 8000000, transferBudget: 3000000,
    wageBudgetMonthly: 8000000, monthlyRevenueEstimate: 11000000, monthlyExpenseEstimate: 11500000,
    debtLevel: "muito-alto", dataQuality: "publicado-referencial",
    notes: "Receita elevada e endividamento relevante considerados; caixa e limites de jogo estimados."
  },
  "botafogo-rj": {
    clubId: "botafogo-rj", category: "grande", balance: 10000000, transferBudget: 4000000,
    wageBudgetMonthly: 9000000, monthlyRevenueEstimate: 12000000, monthlyExpenseEstimate: 13000000,
    debtLevel: "alto", dataQuality: "publicado-referencial",
    notes: "Demonstrações públicas e despesas financeiras consideradas; caixa e limites de jogo estimados."
  },
  "volta-redonda": {
    clubId: "volta-redonda", category: "medio", balance: 1500000, transferBudget: 300000,
    wageBudgetMonthly: 500000, monthlyRevenueEstimate: 850000, monthlyExpenseEstimate: 900000,
    debtLevel: "medio", dataQuality: "estimado",
    notes: "Estimativa proporcional ao porte esportivo e às informações contábeis públicas disponíveis."
  },
  "nova-iguacu": {
    clubId: "nova-iguacu", category: "medio", balance: 900000, transferBudget: 250000,
    wageBudgetMonthly: 400000, monthlyRevenueEstimate: 650000, monthlyExpenseEstimate: 700000,
    debtLevel: "medio-alto", dataQuality: "publicado-referencial",
    notes: "Balanço público consultado; caixa e parâmetros de temporada estimados e ajustados para o jogo."
  },
  "portuguesa-rj": {
    clubId: "portuguesa-rj", category: "medio", balance: 1000000, transferBudget: 250000,
    wageBudgetMonthly: 450000, monthlyRevenueEstimate: 700000, monthlyExpenseEstimate: 750000,
    debtLevel: "medio", dataQuality: "estimado",
    notes: "Estimativa baseada no porte, estrutura e participação esportiva; sem balanço recente suficiente."
  },
  boavista: {
    clubId: "boavista", category: "medio", balance: 800000, transferBudget: 200000,
    wageBudgetMonthly: 400000, monthlyRevenueEstimate: 650000, monthlyExpenseEstimate: 650000,
    debtLevel: "alto", dataQuality: "publicado-referencial",
    notes: "Balanço 2024 consultado; lucro contábil não foi tratado como caixa livre. Parâmetros jogáveis estimados."
  },
  americano: {
    clubId: "americano", category: "menor", balance: 400000, transferBudget: 100000,
    wageBudgetMonthly: 250000, monthlyRevenueEstimate: 350000, monthlyExpenseEstimate: 400000,
    debtLevel: "medio-alto", dataQuality: "estimado",
    notes: "Registro contábil de 2024 identificado, mas sem dados suficientes para apurar caixa e orçamento."
  },
  bangu: {
    clubId: "bangu", category: "menor", balance: 450000, transferBudget: 100000,
    wageBudgetMonthly: 300000, monthlyRevenueEstimate: 400000, monthlyExpenseEstimate: 450000,
    debtLevel: "alto", dataQuality: "estimado",
    notes: "Demonstração pública localizada é antiga; perfil atual estimado com cautela pelo porte do clube."
  },
  madureira: {
    clubId: "madureira", category: "menor", balance: 500000, transferBudget: 100000,
    wageBudgetMonthly: 350000, monthlyRevenueEstimate: 450000, monthlyExpenseEstimate: 500000,
    debtLevel: "medio", dataQuality: "estimado",
    notes: "Estimativa pelo porte esportivo e estrutura social; sem demonstração recente suficiente."
  },
  "sampaio-correa-rj": {
    clubId: "sampaio-correa-rj", category: "menor", balance: 1200000, transferBudget: 250000,
    wageBudgetMonthly: 550000, monthlyRevenueEstimate: 900000, monthlyExpenseEstimate: 850000,
    debtLevel: "medio", dataQuality: "estimado",
    notes: "Perfil próprio do clube de Saquarema, com estrutura empresarial e apoio dos controladores; sem balanço público suficiente."
  }
};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function getClubFinanceProfile(clubId) {
  const profile = profiles[clubId];
  return profile ? clone(profile) : null;
}

export function getClubFinanceProfiles() {
  return clone(profiles);
}
