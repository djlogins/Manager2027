// Estrutura das competições baseada nos regulamentos oficiais publicados.
// O Paulistão usa datas-base oficiais da FPF; o Carioca mantém datas simuladas até conferência integral da tabela.
export const competitions = Object.freeze([
  {
    id: "libertadores-2027", name: "CONMEBOL Libertadores", shortName: "Libertadores",
    season: 2027, country: "América do Sul", federation: "CONMEBOL", tier: "Competição continental",
    status: "available", participantCount: 47, startDate: "2027-02-02", endDate: "2027-11-27",
    format: {
      preliminary: "47 clubes: Fase 1 com seis equipes em três confrontos; Fase 2 com 16 confrontos; Fase 3 com oito confrontos. Os quatro vencedores da Fase 3 entram nos grupos e os quatro perdedores passam à fase de grupos da Sul-Americana.",
      groupStage: "32 clubes em oito grupos de quatro, seis rodadas; os dois primeiros avançam às oitavas e o terceiro vai aos playoffs da Sul-Americana.",
      knockout: "Oitavas, quartas e semifinais em ida e volta; final em partida única."
    },
    rulesStatus: "official-2027-format-and-participants-confirmed; full-phase-engine-integrated; group-draw-simulated-from-official-pots",
    calendarPolicy: "Fases preliminares seguem os confrontos e datas publicados pela CONMEBOL. Fase de grupos e mata-mata usam as datas-base oficiais e sorteio simulado conforme o Manual 2027.",
    officialSource: "CONMEBOL — Manual de Clubes Libertadores 2027 e sorteios oficiais das Fases 1 e 2"
  },
  {
    id: "sul-americana-2027", name: "CONMEBOL Sul-Americana", shortName: "Sul-Americana",
    season: 2027, country: "América do Sul", federation: "CONMEBOL", tier: "Competição continental",
    status: "available", participantCount: 56, startDate: "2027-02-23", endDate: "2027-11-20",
    format: {
      preliminary: "44 clubes nacionais: 32 disputam 16 confrontos de ida e volta entre clubes da mesma associação; 12 clubes da Argentina e do Brasil entram diretamente nos grupos.",
      groupStage: "32 clubes em oito grupos de quatro: 16 vencedores da preliminar, 12 diretos e quatro perdedores da Fase 3 da Libertadores.",
      knockout: "Os oito líderes avançam às oitavas. Os oito segundos disputam playoffs contra os oito terceiros da Libertadores; vencedores enfrentam os líderes. Oitavas, quartas e semifinais em ida e volta; final única."
    },
    rulesStatus: "official-2027-format-and-participants-confirmed; full-phase-engine-integrated; group-draw-simulated-from-official-rules",
    calendarPolicy: "Primeira fase segue os 16 confrontos nacionais e as datas-base publicadas. Grupos e mata-mata seguem as janelas oficiais, com sorteio simulado conforme o regulamento.",
    officialSource: "CONMEBOL — Manual de Clubes Sudamericana 2027 e sorteio oficial da primeira fase"
  },
  {
    id: "supercopa-do-brasil-2027", name: "Supercopa do Brasil", shortName: "Supercopa",
    season: 2027, country: "Brasil", federation: "CBF", tier: "Supercopa nacional",
    status: "available", participantCount: 2, startDate: "2027-01-24", endDate: "2027-01-24",
    format: { final: "Partida única entre os campeões do Brasileirão Série A e da Copa do Brasil da temporada anterior; se o mesmo clube vencer ambos, entra o vice-campeão brasileiro. Campo neutro e pênaltis em caso de empate." },
    rulesStatus: "official-2027-participants-date-and-venue; future-participants-derived-from-career-results",
    calendarPolicy: "Edição 2027 com Flamengo x Palmeiras em 24/01, na Arena Elo Mané Garrincha. Edições futuras dependem dos campeões registrados na carreira.",
    officialSource: "CBF — Supercopa Rei 2027 e calendário do futebol brasileiro"
  },
  {
    id: "recopa-sul-americana-2027", name: "CONMEBOL Recopa Sul-Americana", shortName: "Recopa Sul-Americana",
    season: 2027, country: "América do Sul", federation: "CONMEBOL", tier: "Competição continental",
    status: "available", participantCount: 2, startDate: "2027-02-18", endDate: "2027-02-25",
    format: {
      final: "Dois jogos entre os campeões da Libertadores e da Sul-Americana de 2026. Boca Juniors recebe a ida em 18/02; Palmeiras recebe a volta em 25/02. Sem gol qualificado; empate no agregado leva à prorrogação de 30 minutos e, se necessário, pênaltis."
    },
    rulesStatus: "official-2027-participants-dates-and-venues-confirmed; two-legged-final; aggregate-goal-difference-extra-time-and-penalties",
    calendarPolicy: "Edição 2027 com datas oficiais da CONMEBOL. Edições futuras usam os campeões da Libertadores e da Sul-Americana da temporada anterior e aguardam a conclusão das duas competições.",
    officialSource: "CONMEBOL — Agenda da Recopa 2027; Manual de Clubes Libertadores 2027; Regulamento Recopa 2026, Art. 17"
  },
  {
    id: "copa-do-brasil-2027", name: "Copa do Brasil", shortName: "Copa do Brasil",
    season: 2027, country: "Brasil", federation: "CBF", tier: "Copa nacional",
    status: "available", participantCount: 128, startDate: "2027-01-05", endDate: "2027-12-05",
    format: {
      firstPhase: "128 clubes distribuídos em nove fases; 40 começam na primeira fase, 60 na segunda, oito na terceira e 20 na quinta.",
      singleMatches: "1ª, 2ª, 3ª, 4ª fases e final em jogo único.",
      twoLegs: "5ª fase, oitavas, quartas e semifinal em ida e volta."
    },
    rulesStatus: "official-2027-participants-and-first-round-fixtures; later-round-draws-and-detailed-dates-generated-pending-import",
    calendarPolicy: "Primeira fase com confrontos, mandos e datas da tabela detalhada da CBF. Demais confrontos e datas são gerados pelo Manager2027 até importação dos sorteios e tabela oficiais.",
    officialSource: "CBF — REC, relação de participantes e tabela detalhada da Copa do Brasil 2027"
  },
  { id: "brasileirao-serie-d-2027", name: "Campeonato Brasileiro Série D", season: 2027, country: "Brasil", federation: "CBF", status: "available", participantCount: 96, promotionPlaces: 6, relegationPlaces: 0, startDate: "2027-04-04", endDate: "2027-09-12", phases: ["1ª fase: 16 grupos de 6", "2ª fase: 64 clubes", "3ª fase: 32 clubes", "4ª fase: oitavas de final", "5ª fase: quartas de final", "playoffs de acesso", "6ª fase: semifinais", "7ª fase: final"], rulesStatus: "playable-2026-format-reference; 2027-rec-pending" },
  {
    id: "brasileirao-serie-c-2027", name: "Campeonato Brasileiro Série C", shortName: "Brasileirão Série C",
    season: 2027, federation: "CBF", tier: "Série C", participantCount: 24, startDate: "2027-04-04", endDate: "2027-10-31",
    format: { firstPhase: "24 clubes em turno único; 23 rodadas e 276 partidas.", qualifiers: 8, secondPhase: "Dois quadrangulares com jogos de ida e volta; os dois primeiros de cada grupo garantem acesso à Série B.", promotionPlaces: 4, final: "Os líderes dos quadrangulares disputam o título em dois jogos de ida e volta; critérios projetados a partir do REC 2026 e sujeitos à confirmação do REC 2027.", relegated: 2 },
    gameCalendar: { roundIntervals: Array(22).fill(7), minRestDays: 3, reservedDates: ["2027-06-19", "2027-07-10"] },
    rulesStatus: "playable-with-2027-transition-format; detailed-2027-rec-and-fixtures-pending",
    calendarPolicy: "Janela oficial da CBF (4 de abril a 31 de outubro); datas de rodadas e confrontos serão geradas pelo Manager2027 até a publicação da tabela detalhada.",
    officialSource: "CBF — calendário nacional 2027 e comunicado de expansão da Série C"
  },
  {
    id: "brasileirao-serie-b-2027", name: "Campeonato Brasileiro Série B", shortName: "Brasileirão Série B",
    season: 2027, federation: "CBF", tier: "Série B", participantCount: 20, startDate: "2027-03-20", endDate: "2027-11-27",
    format: { firstPhase: "Pontos corridos em turno e returno; 20 clubes, 38 rodadas e 380 partidas.", directPromotion: 2, accessPlayoffs: "3º x 6º e 4º x 5º, em ida e volta; vencedores completam as quatro vagas de acesso.", relegated: 4 },
    gameCalendar: { roundIntervals: Array(37).fill(7), minRestDays: 3, reservedDates: ["2027-06-24", "2027-07-25"] },
    rulesStatus: "participants-confirmed-league-engine-integrated-playoffs-pending",
    calendarPolicy: "Janela oficial da temporada; confrontos e datas individuais gerados pelo Manager2027 até publicação da tabela detalhada.",
    officialSource: "CBF — calendário nacional 2027; participantes confirmados em 02/12/2026"
  },
  {
    id: "brasileirao-serie-a-2027", name: "Campeonato Brasileiro Série A", shortName: "Brasileirão Série A",
    season: 2027, federation: "CBF", tier: "Série A", participantCount: 20, startDate: "2027-01-27",
    format: { firstPhase: "Pontos corridos em turno e returno; 20 clubes, 38 rodadas e 380 partidas.", relegated: 4 },
    gameCalendar: { roundIntervals: Array(37).fill(7), minRestDays: 3, reservedDates: ["2027-06-24", "2027-07-25"] },
    rulesStatus: "national-league-engine-integrated",
    calendarPolicy: "Calendário gerado pelo Manager2027, com pausa nacional e marcos da temporada 2027; confrontos completos identificados como gerados.",
    officialSource: "CBF — calendário nacional 2027 e estrutura-base da Série A"
  },
  {
    id: "carioca-2027",
    name: "Campeonato Carioca",
    shortName: "Carioca",
    season: 2027,
    federation: "FERJ",
    tier: "Estadual",
    participantCount: 12,
    startDate: "2027-01-13",
    gameCalendar: { roundIntervals: [3,4,3,8,7], minRestDays: 3, reservedDates: ["2027-01-24"] },
    format: {
      firstPhase: "Dois grupos de seis; cada clube enfrenta os seis clubes do grupo oposto.",
      qualifiedPerGroup: 4,
      relegationPhase: "Grupo X",
      quarterFinals: "Partida única, cruzamentos dentro dos grupos conforme classificação.",
      semiFinals: "Ida e volta.",
      final: "Partida única."
    },
    groups: {
      A: ["flamengo", "vasco", "bangu", "sampaio-correa-rj", "volta-redonda", "nova-iguacu"],
      B: ["fluminense", "botafogo-rj", "madureira", "portuguesa-rj", "boavista", "americano"]
    },
    calendarPolicy: "Datas geradas pelo calendário do Manager2027; confrontos e regulamento seguem a fonte oficial.",
    rulesStatus: "official-format-verified-eligibility-and-discipline-pending",
    officialSource: "FERJ — REC Série A de Profissionais 2027, aprovado em 27/11/2026"
  },
  { id: "copa-norte-2027", name: "Copa Norte", shortName: "Copa Norte", season: 2027, federation: "CBF", tier: "Regional", participantCount: 12, startDate: "2027-03-24", endDate: "2027-06-13", format: { firstPhase: "Dois grupos de seis, turno único e cinco rodadas; os dois primeiros avançam.", quarterFinals: "1º A x 2º B e 1º B x 2º A, jogo único com mando dos líderes.", regionalFinal: "Vencedores das quartas decidem o título da Copa Norte em ida e volta.", copaVerde: "Campeão enfrenta o vencedor da Copa Centro-Oeste na decisão da Copa Verde, em ida e volta.", qualification: "Campeão garante vaga direta na terceira fase da Copa do Brasil 2028, conforme referência do REC 2026." }, rulesStatus: "2027-participants-reported; 2027-regulation-and-draw-pending; 2026-rec-reference", calendarPolicy: "Janela regional CBF de 24/03 a 13/06/2027; grupos, confrontos e datas individuais gerados até publicação oficial.", officialSource: "CBF — REC Copa Verde 2026 como referência; participantes reportados em 07/12/2026, ainda sujeitos à homologação." },
  { id: "copa-centro-oeste-2027", name: "Copa Centro-Oeste", shortName: "Copa Centro-Oeste", season: 2027, federation: "CBF", tier: "Regional", participantCount: 12, startDate: "2027-03-24", endDate: "2027-06-13", format: { firstPhase: "Dois grupos de seis, turno único e cinco rodadas; os dois primeiros avançam.", quarterFinals: "1º A x 2º B e 1º B x 2º A, jogo único com mando dos líderes.", final: "Vencedores das quartas decidem o título regional em ida e volta.", qualification: "Campeão garante vaga direta na terceira fase da Copa do Brasil 2028." }, rulesStatus: "2027-participants-reported; 2027-regulation-and-draw-pending; 2026-rec-reference", calendarPolicy: "Janela regional CBF de 24/03 a 13/06/2027; grupos, confrontos e datas individuais gerados até publicação oficial.", officialSource: "CBF — REC Copa Verde 2026 como referência; relação de participantes 2027 publicada em 07/12/2026." },
  { id: "copa-verde-2027", name: "Copa Verde", shortName: "Copa Verde", season: 2027, federation: "CBF", tier: "Regional", participantCount: 2, startDate: "2027-06-03", endDate: "2027-06-07", format: { final: "Campeões da Copa Norte e da Copa Centro-Oeste decidem o título geral em ida e volta.", tiebreakers: "Pontos ganhos nos dois jogos, saldo de gols e pênaltis." }, rulesStatus: "projected-from-2026-official-rec; 2027-regulation-pending", calendarPolicy: "Datas projetadas a partir da janela de 2027 e do calendário da edição 2026; a final só é criada após a definição dos dois campeões regionais.", officialSource: "CBF — REC e formato da Copa Verde 2026 como referência." },
  {
    id: "paulista-a1-2027",
    name: "Paulistão A1",
    shortName: "Paulistão",
    season: 2027,
    federation: "FPF",
    tier: "Série A1",
    participantCount: 16,
    startDate: "2027-01-10",
    gameCalendar: { roundIntervals: [3,4,3,4,7,6,8], minRestDays: 3, reservedDates: [] },
    format: {
      firstPhase: "Tabela geral; oito partidas por clube, com adversários definidos por sorteio.",
      qualified: 8,
      relegated: 2,
      quarterFinals: "Partida única; 1º x 8º, 2º x 7º, 3º x 6º e 4º x 5º.",
      semiFinals: "Partida única.",
      final: "Formato ainda pendente de definição oficial conjunta entre FPF e CBF."
    },
    rulesStatus: "official-regulation-published-final-format-pending",
    calendarPolicy: "Datas-base oficiais da FPF; datas e horários individuais podem sofrer alterações por decisão da federação.",
    officialSource: "FPF — REC e tabela oficial do Paulistão Série A1 2027"
  },
  {
    id: "amazonense-2027", name: "Campeonato Amazonense Série A", shortName: "Barezão",
    season: 2027, federation: "FAF", tier: "Série A", participantCount: 8,
    startDate: "2027-01-09", endDate: "2027-03-21",
    format: {
      firstPhase: "Oito clubes em turno único, sete rodadas e 28 partidas.",
      directSemiFinalists: 2, playoffs: "3º x 6º e 4º x 5º, em ida e volta; melhor campanha avança em caso de empate no agregado.",
      semiFinals: "Vencedor de 4º x 5º enfrenta o 1º; vencedor de 3º x 6º enfrenta o 2º, em ida e volta, sem vantagem.",
      final: "Jogo único em campo neutro; empate decidido nos pênaltis.",
      relegated: 1, maintained: "7º colocado permanece na Série A; 8º é rebaixado."
    },
    rulesStatus: "official-format-and-detailed-fixtures-published",
    calendarPolicy: "Tabela detalhada da FAF: rodadas 1 a 7, playoffs, semifinais e final com datas-base oficiais; horários da 7ª rodada e mata-mata ainda pendentes em parte.",
    officialSource: "FAF — Conselho Técnico e tabela detalhada do Barezão Sicredi 2027, novembro de 2026"
  },
  {
    id: "baiano-2027", name: "Campeonato Baiano Série A", shortName: "Baianão",
    season: 2027, federation: "FBF", tier: "Série A", participantCount: 10,
    startDate: "2027-01-09", endDate: "2027-03-07",
    format: {
      firstPhase: "Dez clubes em grupo único, turno único, nove rodadas e 45 partidas.",
      qualified: 4, relegated: 2,
      semiFinals: "Jogo único: 1º x 4º e 2º x 3º, mando dos dois melhores da primeira fase.",
      final: "Jogo único, mando do clube com melhor campanha somando primeira fase e semifinal; empate decidido nos pênaltis."
    },
    rulesStatus: "official-rec-and-updated-fixture-table-published",
    calendarPolicy: "Tabela da FBF atualizada em 20/12/2026; datas detalhadas nas rodadas 1 a 4 e janelas oficiais nas rodadas 5 a 9.",
    officialSource: "FBF — Regulamento do Baianão 2027 e tabela atualizada em 20/12/2026"
  },
  {
    id: "amapaense-2027",
    name: "Campeonato Amapaense Série A",
    shortName: "Amapazão",
    season: 2027,
    federation: "FAF",
    tier: "Série A",
    participantCount: 8,
    startDate: "2027-01-23",
    endDate: "2027-03-27",
    gameCalendar: { minRestDays: 2, reservedDates: [] },
    format: {
      firstPhase: "Turno único entre os oito clubes, em sete rodadas; os quatro primeiros avançam às semifinais.",
      qualified: 4,
      semiFinals: "Ida e volta: 4º x 1º e 3º x 2º; os dois primeiros fazem o jogo de volta em casa e têm vantagem de classificação em caso de empate no agregado.",
      final: "Partida única; empate decidido nos pênaltis.",
      relegated: 2
    },
    rulesStatus: "official-regulation-and-fixture-list-verified",
    calendarPolicy: "Datas e horários conforme tabela publicada pela FAF; estádios ainda a definir.",
    officialSource: "FAF — Regulamento Específico e Tabela do Amapazão Série A 2027"
  },
  {
    id: "acreano-2027", name: "Campeonato Acreano Série A", shortName: "Acreanão",
    season: 2027, federation: "FFAC", tier: "Série A", participantCount: 8,
    startDate: "2027-01-09", endDate: "2027-03-22",
    format: {
      firstPhase: "Oito clubes em turno único, sete rodadas e 28 partidas.",
      qualified: 4,
      semiFinals: "Ida e volta: 1º x 4º e 2º x 3º; os dois primeiros têm vantagem de dois resultados iguais.",
      thirdPlace: "Jogo único entre os derrotados das semifinais; vencedor recebe a terceira vaga acreana na Copa do Brasil 2028.",
      final: "Jogo único; empate decidido nos pênaltis.",
      relegated: 2
    },
    rulesStatus: "official-format-and-updated-initial-fixtures-published; remaining-fixture-days-generated",
    calendarPolicy: "Tabela FFAC atualizada em 21/12/2026; partidas divulgadas preservam datas, horários e estádios; jogos sem detalhe textual usam datas-base geradas pelo Manager2027.",
    officialSource: "FFAC — Congresso técnico, tabela detalhada e alterações de 21/12/2026"
  },
  {
    id: "alagoano-2027", name: "Campeonato Alagoano Série A", shortName: "Alagoano",
    season: 2027, federation: "FAF", tier: "Série A", participantCount: 8,
    startDate: "2027-01-09", endDate: "2027-03-06",
    format: {
      firstPhase: "Oito clubes em turno único, sete rodadas e 28 partidas.",
      qualified: 4, relegated: 1,
      semiFinals: "Ida e volta: 1º x 4º e 2º x 3º; melhor campanha decide em casa.",
      final: "Ida e volta; empate no placar agregado decidido nos pênaltis."
    },
    rulesStatus: "official-format-and-detailed-fixtures-published-2026-12-18",
    calendarPolicy: "Tabela detalhada da FAF publicada em 18/12/2026: rodadas 1 a 7 com datas, horários e estádios; semifinais em 13/14 e 20/21 de fevereiro; final em 27 de fevereiro e 6 de março.",
    officialSource: "FAF — Regulamento Específico e tabela detalhada do Campeonato Alagoano Série A 2027"
  },
  {
    id: "brasiliense-2027", name: "Campeonato Candango Série A", shortName: "Candangão",
    season: 2027, federation: "FFDF", tier: "Série A", participantCount: 10,
    startDate: "2027-01-09", endDate: "2027-03-20",
    format: {
      firstPhase: "Dez clubes em grupo único, turno único, nove rodadas e 45 partidas.",
      qualified: 4, relegated: 2,
      semiFinals: "Ida e volta: 1º x 4º e 2º x 3º; os dois primeiros fazem a volta em casa e avançam em caso de empate no agregado.",
      final: "Jogo único em 20 de março de 2027, na Arena Elo Mané Garrincha; empate decidido nos pênaltis."
    },
    rulesStatus: "official-regulation-and-basic-fixture-table-published-2026-11-10",
    calendarPolicy: "Tabela básica oficial da FFDF: rodadas 1 a 9 com datas-base; horários e estádios individuais não publicados na tabela básica ficam em aberto. Semifinais em 6/7 e 13/14 de março; final em 20 de março às 16h conforme o REC.",
    officialSource: "FFDF — Regulamento Específico e tabela básica do Candangão Série A 2027"
  },
  {
    id: "capixaba-2027", name: "Campeonato Capixaba Série A", shortName: "Capixabão",
    season: 2027, federation: "FES", tier: "Série A", participantCount: 10,
    startDate: "2027-01-12", endDate: "2027-03-27",
    format: {
      firstPhase: "Dez clubes em grupo único, turno único, nove rodadas e 45 partidas.",
      qualified: 8, relegated: 2,
      quarterFinals: "Ida e volta: 8º x 1º, 7º x 2º, 6º x 3º e 5º x 4º; quatro melhores da primeira fase fazem a volta em casa e têm vantagem na igualdade do agregado.",
      semiFinals: "Ida e volta: vencedor do confronto 4 x vencedor do confronto 1; vencedor do confronto 3 x vencedor do confronto 2. Melhor campanha decide em casa; empate no agregado vai aos pênaltis.",
      final: "Ida e volta, com mando da volta para o clube de melhor campanha na primeira fase; empate no agregado decidido nos pênaltis."
    },
    rulesStatus: "official-regulation-and-detailed-fixtures-published-2026-12-07",
    calendarPolicy: "Tabela detalhada da FES publicada em 07/12/2026: 45 jogos da primeira fase com datas, horários e estádios; mata-mata em 24/27 de fevereiro, 6/13 de março e 20/27 de março. Horários e estádios das fases finais ainda não publicados.",
    officialSource: "FES — Regulamento Específico do Campeonato Estadual Série A 2027 e Tabela Detalhada publicada em 07/12/2026"
  },
  {
    id: "catarinense-2027", name: "Campeonato Catarinense Série A", shortName: "Catarinense",
    season: 2027, federation: "FCF", tier: "Série A", participantCount: 10,
    startDate: "2027-01-09", endDate: "2027-03-07",
    format: {
      firstPhase: "Dez clubes em turno único, nove rodadas e 45 partidas.",
      qualified: 4, relegated: 2,
      semiFinals: "Jogo único: 1º x 4º e 2º x 3º, com mando dos dois melhores da primeira fase; empate decidido nos pênaltis.",
      thirdPlace: "Os eliminados das semifinais disputam o terceiro lugar em ida e volta; decisão por pontos, saldo de gols e pênaltis.",
      final: "Ida e volta, com mando da volta para o clube de melhor campanha; decisão por pontos, saldo de gols e pênaltis."
    },
    rulesStatus: "official-regulation-and-detailed-first-phase-fixtures-published",
    calendarPolicy: "Tabela detalhada oficial da FCF para os 45 jogos da primeira fase. Datas, horários e estádios das fases finais ainda não publicados; janelas geradas pelo Manager2027 respeitam o encerramento previsto para 07/03/2027.",
    officialSource: "FCF — Regulamento Específico homologado em 10/12/2026 e tabela detalhada publicada em 24/11/2026"
  },
  {
    id: "cearense-2027", name: "Campeonato Cearense Série A", shortName: "Cearense Zenir",
    season: 2027, federation: "FCF", tier: "Série A", participantCount: 10,
    startDate: "2027-01-03", endDate: "2027-03-07",
    format: {
      firstPhase: "Grupo único em turno único; dez clubes, nove rodadas e 45 partidas.",
      qualified: 4, relegated: 2,
      semiFinals: "Jogo único: 1º x 4º e 2º x 3º, com mando dos dois melhores; empate decidido nos pênaltis.",
      thirdPlace: "Partida única entre os derrotados das semifinais, com mando do clube de melhor campanha acumulada; empate decidido nos pênaltis.",
      final: "Ida e volta; o clube de melhor campanha acumulada faz a partida de volta em casa. Empate no agregado decidido nos pênaltis."
    },
    rulesStatus: "official-regulation-and-detailed-first-phase-fixtures-published",
    calendarPolicy: "Tabela detalhada publicada pela FCF em 16/12/2026, com a alteração oficial de Icasa x Maranguape para 03/01. Datas oficiais das semifinais, terceiro lugar e final preservadas; horários e estádios das fases finais não informados na tabela consultada.",
    officialSource: "FCF — Regulamento Específico do Cearense Série A 2027, Tabela Detalhada e IMT 01CSA/27"
  },
  { id: "copa-do-nordeste-2027", name: "Copa do Nordeste", shortName: "Nordestão", season: 2027, federation: "CBF", tier: "Regional", participantCount: 20, startDate: "2027-03-24", endDate: "2027-06-13", format: { firstPhase: "20 clubes em quatro grupos de cinco; cada grupo enfrenta o grupo cruzado (A x B e C x D), turno único: cinco jogos por clube e 50 partidas.", qualified: 8, quarterFinals: "Oito classificados; quatro confrontos em jogo único, com mando dos líderes de grupo; empate decidido nos pênaltis.", semiFinals: "Ida e volta; empate no agregado decidido nos pênaltis.", final: "Ida e volta; empate no agregado decidido nos pênaltis.", totalMatches: 60, qualification: "Campeão com vaga na terceira fase da Copa do Brasil 2028, conforme referência do regulamento de 2026." }, rulesStatus: "2027-participants-reported; 2027-regulation-and-draw-pending; 2026-format-reference", calendarPolicy: "Janela oficial CBF de 24/03 a 13/06/2027; grupos, confrontos e datas individuais gerados pelo Manager2027 até publicação do REC e do sorteio oficiais.", officialSource: "CBF — calendário nacional 2027; REC da Copa do Nordeste 2026 como referência; participantes reportados em 03/12/2026." },
  {
    id: "goiano-2027", name: "Campeonato Goiano Série A", shortName: "Goianão Novo Mundo",
    season: 2027, federation: "FGF", tier: "Série A", participantCount: 12,
    startDate: "2027-01-03", endDate: "2027-03-07",
    format: {
      firstPhase: "Três grupos de quatro; cada clube enfrenta os oito adversários dos outros grupos em turno único: oito rodadas e 48 partidas.",
      quarterFinals: "Oito melhores da classificação geral, 1º x 8º, 2º x 7º, 3º x 6º e 4º x 5º, em jogo único com mando do melhor classificado; empate nos pênaltis.",
      semiFinals: "Quatro vencedores em dois confrontos de ida e volta, ordenados pela campanha acumulada.",
      final: "Ida e volta; segundo jogo com mando do clube de melhor campanha acumulada.",
      copaGoias: "Os quatro eliminados nas quartas disputam a Copa Goiás — Troféu Maguito Vilela, com semifinais e final em ida e volta para definir do 5º ao 8º; o campeão recebe R$ 100 mil.",
      relegation: "12º colocado rebaixado diretamente. 10º x 11º disputam playoff de permanência se a diferença for de até seis pontos; a volta só ocorre se, após a ida, a diferença acumulada for de até três pontos."
    },
    rulesStatus: "official-2027-rec-and-first-phase-detailed-table-published; knockout-calendar-pending",
    calendarPolicy: "Tabela detalhada da FGF preservada na primeira fase. A 7ª rodada mantém datas-base sem horários; fases eliminatórias usam janelas geradas, respeitando o REC 2027 e as finais previstas para 28/02 e 07/03.",
    officialSource: "FGF — Conselho Técnico de 12/11/2026, tabela e REC publicados em 19/11/2026 e tabela detalhada de 18/12/2026."
  },
  {
    id: "gaucho-2027", name: "Campeonato Gaúcho Série A", shortName: "Gauchão Sicredi",
    season: 2027, federation: "FGF", tier: "Série A", participantCount: 12,
    startDate: "2027-01-09", endDate: "2027-03-07",
    format: {
      firstPhase: "Dois grupos de seis; cada clube enfrenta os seis do grupo oposto em turno único, seis rodadas e 36 partidas.",
      quarterFinals: "Oito classificados; quatro jogos únicos (1º x 4º e 2º x 3º de cada grupo), mando dos dois primeiros; empate nos pênaltis.",
      semiFinals: "Quatro vencedores das quartas em dois confrontos de ida e volta, ordenados pela melhor campanha acumulada.",
      final: "Ida e volta; desempate por pontos ganhos, saldo de gols e pênaltis.",
      farroupilha: "Quatro eliminados das quartas disputam semifinais e final em ida e volta; campeão recebe a quinta vaga estadual na Copa do Brasil 2028.",
      relegation: "Os 5º e 6º colocados de cada grupo disputam quadrangular em turno e returno; dois últimos são rebaixados."
    },
    rulesStatus: "official-rec-and-basic-first-phase-fixture-published",
    calendarPolicy: "Tabela básica da FGF preserva os 36 confrontos, mandos, municípios e estádios. A FGF publicou janelas de datas por rodada, sem horários; o Manager2027 usa datas-base dentro dessas janelas. Fases finais geradas dentro do encerramento previsto para 07/03/2027.",
    officialSource: "FGF — Regulamento Específico do Gauchão 2027 (11/11/2026) e Tabela Básica (09/12/2026)"
  },
  {
    id: "maranhense-2027", name: "Campeonato Maranhense Série A", shortName: "Maranhense",
    season: 2027, federation: "FMF", tier: "Série A", participantCount: 8,
    startDate: "2027-01-09", endDate: "2027-03-13",
    format: { firstPhase: "Oito clubes em grupo único, turno único, sete rodadas e 28 partidas.", semiFinals: "Os quatro primeiros avançam: 1º x 4º e 2º x 3º, em ida e volta; os dois primeiros fazem a volta em casa.", final: "Ida e volta; empate em pontos e saldo de gols leva a decisão aos pênaltis.", relegation: "Somente o 8º colocado é rebaixado para a Série B de 2028." },
    rulesStatus: "official-regulation-and-basic-fixtures-published-2026-11-19",
    calendarPolicy: "Tabela-base oficial da FMF preservada nas sete rodadas, com datas, horários e estádios. Semifinais em 20/21 e 27/28 de fevereiro; final em 6/7 e 13 de março. Horários e estádios do mata-mata ainda não definidos.",
    officialSource: "FMF — Regulamento Específico e Tabela Base do Campeonato Maranhense Série A 2027, publicados em 19/11/2026."
  },
  {
    id: "mato-grossense-2027", name: "Campeonato Mato-grossense Série A", shortName: "Mato-Grossense",
    season: 2027, federation: "FMF", tier: "Série A", participantCount: 10,
    startDate: "2027-01-09", endDate: "2027-03-14",
    format: {
      firstPhase: "Dez clubes em grupo único, turno único, nove rodadas e 45 partidas.",
      quarterFinals: "3º x 6º e 4º x 5º em jogo único, com mando dos clubes de melhor campanha; empate decidido nos pênaltis.",
      semiFinals: "Os dois primeiros avançam diretamente. Semifinais em ida e volta contra os vencedores das quartas.",
      final: "Ida e volta; empate em pontos e saldo de gols decidido nos pênaltis.",
      relegation: "9º e 10º colocados rebaixados para a Segunda Divisão de 2028."
    },
    rulesStatus: "official-format-and-basic-fixtures-published-2026-11-23; detailed-dates-pending",
    calendarPolicy: "Tabela básica oficial da FMF preserva os 45 confrontos e mandos. Datas, horários e estádios detalhados das rodadas 3 a 9 e do mata-mata ainda não publicados; o Manager2027 usa janelas geradas, sem inventar horários ou locais.",
    officialSource: "FMF — Conselho Técnico de 10/11/2026 e Tabela Básica publicada em 23/11/2026."
  },
  {
    id: "mineiro-2027", name: "Campeonato Mineiro SICOOB — Módulo I", shortName: "Mineiro",
    season: 2027, federation: "FMF", tier: "Módulo I", participantCount: 12,
    startDate: "2027-01-03", endDate: "2027-03-07",
    format: {
      firstPhase: "Dois grupos de seis; cada clube enfrenta os seis adversários do outro grupo em turno único, totalizando seis rodadas e 36 partidas.",
      quarterFinals: "Os quatro primeiros de cada grupo avançam; dentro do grupo, 4º x 1º e 3º x 2º, em ida e volta.",
      semiFinals: "Vencedores das quartas se enfrentam dentro de cada grupo, em ida e volta.",
      final: "Decisão em ida e volta; empate em pontos e saldo de gols decidido nos pênaltis.",
      inconfidencia: "Os quatro eliminados nas quartas disputam o Troféu Inconfidência, com semifinais e final em ida e volta.",
      relegation: "Último colocado de cada grupo rebaixado ao Módulo II de 2028."
    },
    rulesStatus: "official-rec-and-updated-detailed-fixtures-published",
    calendarPolicy: "Tabela oficial da FMF com datas, horários, mandos e estádios das seis rodadas. Mata-mata usa as datas-base do REC; horários e estádios ainda não publicados.",
    officialSource: "FMF — REC Campeonato Mineiro SICOOB 2027 e tabela detalhada; Notas Oficiais 297/2026, 298/2026 e 299/2026."
  },
  {
    id: "paraense-2027", name: "Campeonato Paraense Série A1", shortName: "Parazão",
    season: 2027, federation: "FPF", tier: "Série A1", participantCount: 12,
    startDate: "2027-01-09", endDate: "2027-03-14",
    format: { firstPhase: "Dois grupos de seis; cada clube enfrenta os seis adversários da chave oposta em turno único, seis rodadas e 36 partidas.", qualified: 8, relegated: 2, quarterFinals: "Jogo único: 1º x 8º, 2º x 7º, 3º x 6º e 4º x 5º; mando dos quatro melhores.", semiFinals: "Jogo único, com mando para a equipe de melhor campanha acumulada.", final: "Ida e volta; o clube de melhor campanha decide em casa. Empate no agregado decidido nos pênaltis.", supercopa: "Paysandu x Capitão Poço também vale a Supercopa Grão-Pará e pontos da primeira rodada." },
    rulesStatus: "official-rec-and-detailed-first-phase-table-published",
    calendarPolicy: "Tabela detalhada da FPF publicada em 22/11/2026: 36 partidas com datas e estádios. Horários individuais só são exibidos quando publicados; datas das fases finais são janelas geradas pelo Manager2027.",
    officialSource: "FPF — REC e tabela detalhada do Campeonato Paraense Série A1 2027"
  },
  {
    id: "paraibano-2027", name: "Campeonato Paraibano", shortName: "Paraibano",
    season: 2027, federation: "FPF-PB", tier: "Série A", participantCount: 10,
    startDate: "2027-01-16", endDate: "2027-03-28",
    format: {
      firstPhase: "Dez clubes em grupo único, turno único, nove rodadas e 45 partidas.",
      semiFinals: "Os quatro primeiros avançam: 1º x 4º e 2º x 3º, em ida e volta; o clube de melhor campanha decide em casa.",
      final: "Partida única na casa do finalista de melhor campanha; empate decidido nos pênaltis.",
      relegation: "Os dois últimos colocados são rebaixados para a Segunda Divisão de 2028."
    },
    rulesStatus: "official-format-and-basic-fixtures-published-2026-11-23; detailed-dates-pending",
    calendarPolicy: "Tabela básica oficial preserva todos os confrontos e mandos. O início está previsto para 16/01/2027; datas individuais da primeira fase e do mata-mata são janelas geradas até a publicação da tabela detalhada.",
    officialSource: "FPF-PB — Conselho Técnico e tabela básica divulgada em 23/11/2026."
  },
  {
    id: "paranaense-2027", name: "Campeonato Paranaense da 1ª Divisão", shortName: "Paranaense",
    season: 2027, federation: "FPF-PR", tier: "1ª Divisão", participantCount: 12,
    startDate: "2027-01-03", endDate: "2027-03-07",
    format: {
      firstPhase: "Dois grupos de seis; cada clube enfrenta os seis adversários do grupo oposto em turno único: seis rodadas e 36 partidas.",
      quarterFinals: "Os quatro primeiros de cada grupo avançam; 1º x 4º e 2º x 3º dentro de cada grupo, em ida e volta.",
      semiFinals: "Vencedor do Grupo C x vencedor do Grupo D; vencedor do Grupo E x vencedor do Grupo F, em ida e volta.",
      final: "Ida e volta; o clube de melhor campanha acumulada decide em casa.",
      relegation: "Os quatro não classificados às quartas (5º e 6º de cada grupo) são ranqueados: 1º x 4º e 2º x 3º, em ida e volta. Vencedores permanecem; derrotados são rebaixados."
    },
    rulesStatus: "official-2027-regulation-and-detailed-first-phase-fixtures-published",
    calendarPolicy: "Tabela desmembrada oficial da FPF homologada em 17/12/2026, com datas, horários e estádios dos 36 jogos da primeira fase. Datas das fases eliminatórias são janelas geradas pelo Manager2027 dentro da vigência oficial de 06/01 a 07/03/2027; horários e estádios do mata-mata não foram presumidos.",
    officialSource: "FPF — Regulamento Específico do Campeonato Paranaense 2027 (23/11/2026) e Tabela Desmembrada da 1ª à 6ª rodada (17/12/2026)."
  },
  {
    id: "pernambucano-2027", name: "Campeonato Pernambucano 2027 — Turno Frevo", shortName: "Pernambucano",
    season: 2027, federation: "FPF-PE", tier: "fase decisiva estadual", participantCount: 10,
    startDate: "2027-01-02", endDate: "2027-03-13",
    format: {
      firstPhase: "Grupo único com dez clubes, turno único, nove rodadas e 45 partidas. Os dois primeiros avançam diretamente à semifinal; do 3º ao 6º disputam a segunda fase.",
      secondPhase: "3º x 6º e 4º x 5º em ida e volta; o melhor classificado decide em casa.",
      semiFinals: "1º x vencedor do Grupo C; 2º x vencedor do Grupo B, em jogo único e com mando dos dois primeiros.",
      final: "Ida e volta; o clube de melhor campanha decide em casa.",
      relegation: "Os dois últimos disputam o Turno Forró da edição seguinte; os oito primeiros têm vaga assegurada no Turno Frevo seguinte."
    },
    rulesStatus: "official-rec-and-detailed-table-published-2026-12-11",
    calendarPolicy: "Tabela detalhada oficial preservada para os 45 jogos da primeira fase. Datas das fases eliminatórias seguem o REC e a tabela publicada; horários e estádios não divulgados permanecem em aberto.",
    officialSource: "FPF-PE — REC e tabela detalhada do Turno Frevo 2027, publicados em 11/12/2026."
  },
  {
    id: "potiguar-2027", name: "Campeonato Potiguar Série A", shortName: "Potiguar",
    season: 2027, federation: "FNF", tier: "Série A", participantCount: 8,
    startDate: "2027-01-09", endDate: "2027-03-21",
    format: {
      firstPhase: "Oito clubes em grupo único, turno único, sete rodadas e 28 partidas.",
      playoff: "3º x 6º e 4º x 5º em ida e volta; os dois primeiros avançam diretamente às semifinais.",
      semiFinals: "Ida e volta: 1º enfrenta o classificado de pior índice técnico; 2º enfrenta o de melhor índice técnico.",
      final: "Ida e volta, com as duas partidas na Arena das Dunas.",
      relegation: "7º e 8º colocados rebaixados para a Segunda Divisão de 2028.",
      finalRanking: "Os eliminados nas semifinais ocupam 3º e 4º; os eliminados no mata-mata classificatório ocupam 5º e 6º, conforme índice técnico da primeira fase."
    },
    rulesStatus: "official-format-and-detailed-first-phase-fixtures-published; knockout-venues-and-final-dates-pending",
    calendarPolicy: "Tabela detalhada da FNF publicada para as sete rodadas. Datas do mata-mata e semifinais publicadas sem horários e estádios individuais; final prevista na Arena das Dunas em duas partidas, datas e horários individuais ainda pendentes.",
    officialSource: "FNF — Regulamento Específico Campeonato Potiguar Arena das Dunas 13 Anos 2027; tabela detalhada publicada em 21/12/2026."
  },
  {
    id: "tocantinense-2027", name: "Campeonato Tocantinense — Taça Otoniel Andrade", shortName: "Tocantinense",
    season: 2027, federation: "FTF", tier: "1ª Divisão", participantCount: 8,
    startDate: "2027-01-16", endDate: "2027-03-20",
    format: {
      firstPhase: "Grupo único em turno único: oito clubes, sete rodadas e 28 partidas.",
      semiFinals: "Os quatro primeiros avançam: 1º x 4º e 2º x 3º, em ida e volta.",
      final: "Decisão em ida e volta; melhor campanha decide a segunda partida em casa.",
      relegation: "Os dois últimos colocados da primeira fase são rebaixados para a Segunda Divisão.",
      nationalQualification: "Campeão e vice garantem vagas na Copa do Brasil e Série D de 2028; terceiro colocado também garante vaga na Copa do Brasil. Vagas na Copa Verde dependem de confirmação da CBF."
    },
    rulesStatus: "official-regulation-and-first-phase-fixtures-published-2026-11-13",
    calendarPolicy: "Tabela da primeira fase divulgada pela FTF: sete rodadas de 16/01 a 20/02, horários e estádios conforme agenda publicada. Datas do mata-mata são janelas estimadas pelo Manager2027 até detalhamento oficial.",
    officialSource: "FTF — Regulamento e tabela do Campeonato Tocantinense 2027; ge, 13/11/2026 e atualizações de dezembro de 2026."
  },
  {
    id: "sergipano-2027", name: "Campeonato Sergipano Série A1", shortName: "Sergipano",
    season: 2027, federation: "FSF", tier: "Série A1", participantCount: 10,
    startDate: "2027-01-09", endDate: "2027-03-20",
    format: {
      firstPhase: "Dois grupos de cinco; jogos cruzados de ida e volta, dez rodadas e 50 partidas.",
      playoff: "2º x 3º do mesmo grupo, em jogo único; empate decidido nos pênaltis.",
      semiFinals: "Quatro classificados ordenados pela classificação geral; 1º x 4º e 2º x 3º, em ida e volta.",
      final: "Ida e volta; mando da segunda partida para o finalista de melhor campanha.",
      relegation: "9º e 10º colocados da classificação geral da primeira fase rebaixados para a Série A2 de 2028.",
      nationalQualification: "Campeão e vice garantem calendário nacional de 2028: Copa do Brasil, Copa do Nordeste e Série D."
    },
    rulesStatus: "official-regulation-and-first-phase-fixtures-published-2026-12-21",
    calendarPolicy: "Tabela básica oficial da FSF revisada em 21/12/2026; datas-base e confrontos da primeira fase preservados, horários e estádios pendentes nas rodadas finais e fases eliminatórias.",
    officialSource: "FSF — Regulamento Específico e Tabela do Campeonato Sergipano Série A1 2027, revisão de 21/12/2026."
  },
  {
    id: "roraimense-2027", name: "Campeonato Roraimense Série A", shortName: "Roraimense",
    season: 2027, federation: "FRF", tier: "Série A", participantCount: 7,
    startDate: "2027-01-16", endDate: "2027-03-06",
    format: {
      firstPhase: "Grupo único em turno único: sete clubes, seis jogos por equipe, seis rodadas e 21 partidas.",
      semiFinals: "Os quatro primeiros avançam: 1º x 4º e 2º x 3º, em jogo único no dia 27 de fevereiro; os dois melhores têm mando.",
      final: "Jogo único em 6 de março; o clube de melhor campanha na primeira fase terá o mando da decisão. Empate decidido nos pênaltis.",
      nationalQualification: "Campeão e vice garantem vagas para a Copa do Brasil, Copa Norte e Série D de 2028."
    },
    rulesStatus: "official-participants-format-and-detailed-fixtures-published-2026-12-26",
    calendarPolicy: "Tabela divulgada pela FRF em dezembro de 2026: 21 jogos da primeira fase, semifinais em 27/02 e final em 06/03. Todos os jogos previstos para o estádio Canarinho, em Boa Vista; horários publicados preservados.",
    officialSource: "FRF — apresentação do Campeonato Roraimense 2027 e tabela detalhada divulgada em dezembro de 2026; FolhaBV, 04/12/2026."
  },
  {
    id: "rondoniense-2027", name: "Campeonato Rondoniense Série A", shortName: "Rondoniense",
    season: 2027, federation: "FFER", tier: "Série A", participantCount: 8,
    startDate: "2027-01-16", endDate: "2027-03-14",
    format: {
      firstPhase: "Dois grupos regionalizados de quatro clubes, em ida e volta: seis rodadas e 24 partidas.",
      playoff: "2º da Capital x 3º do Interior e 2º do Interior x 3º da Capital, em jogo único; os segundos colocados têm mando e vantagem do empate.",
      semiFinals: "Os líderes dos grupos avançam diretamente; os quatro semifinalistas disputam ida e volta.",
      thirdPlace: "Os eliminados nas semifinais disputam o terceiro lugar em jogo único, valendo vaga na Copa do Brasil de 2028.",
      final: "Decisão prevista para 13 ou 14 de março; detalhes operacionais sujeitos à confirmação oficial."
    },
    rulesStatus: "official-format-and-groups-confirmed; generated-calendar-pending-official-detail",
    calendarPolicy: "O formato e os grupos seguem o congresso técnico da FFER. Datas operacionais geradas pelo Manager2027 ficam identificadas como estimadas quando não confirmadas pela tabela oficial.",
    officialSource: "FFER — Regulamento Específico e tabela do Rondoniense Sicredi 2027; ge, 30/10/2026 e 12/11/2026."
  },
  {
    id: "piauiense-2027", name: "Campeonato Piauiense Série A", shortName: "Piauiense",
    season: 2027, federation: "FFP", tier: "Série A", participantCount: 8,
    startDate: "2027-01-09", endDate: "2027-03-20",
    format: {
      firstPhase: "Oito clubes em grupo único, turno único, sete rodadas e 28 partidas.",
      semiFinals: "Os quatro primeiros avançam: 1º x 4º e 2º x 3º, em ida e volta.",
      final: "Decisão em ida e volta.",
      relegation: "Os dois últimos colocados são rebaixados para a Série B de 2028."
    },
    rulesStatus: "official-format-and-first-phase-fixtures-published; detailed-dates-pending-for-round-7-and-knockout",
    calendarPolicy: "Tabela detalhada da FFP publicada para as seis primeiras rodadas. O confronto Atlético-PI x River-PI da 4ª rodada, a 7ª rodada e o mata-mata não possuem detalhamento individual confiável; datas geradas são estimativas do Manager2027.",
    officialSource: "FFP — tabela e formato do Campeonato Piauiense Série A 2027; divulgação das rodadas 1 a 6 em 17/11/2026."
  }
  ,
  {
    id: "sul-mato-grossense-2027", name: "Campeonato Sul-Mato-Grossense Série A", shortName: "Sul-Mato-Grossense",
    season: 2027, federation: "FFMS", tier: "Série A", participantCount: 10,
    startDate: "2027-01-16", endDate: "2027-03-21",
    format: {
      firstPhase: "Grupo único em turno único, dez clubes, nove rodadas e 45 partidas. Os dois primeiros avançam diretamente às semifinais.",
      playoff: "3º x 6º e 4º x 5º em ida e volta; empate no placar agregado decidido nos pênaltis.",
      semiFinals: "Os dois primeiros da primeira fase enfrentam os classificados da fase anterior, em ida e volta.",
      final: "Ida e volta, com a segunda partida na casa do clube de melhor campanha.",
      relegation: "Os dois últimos colocados da primeira fase são rebaixados para a Série B de 2028.",
      nationalQualification: "Os finalistas garantem vagas na Copa do Brasil e Série D de 2028; o campeão também garante vaga na Copa Centro-Oeste de 2028."
    },
    rulesStatus: "official-format-and-detailed-first-phase-table-published-2026-11-10; knockout-dates-published",
    calendarPolicy: "Tabela detalhada oficial preservada nas nove rodadas, com datas, horários locais de Mato Grosso do Sul, mandos e estádios. Mata-mata segue as datas-base publicadas; horários e estádios não divulgados permanecem em aberto.",
    officialSource: "FFMS — Conselho Técnico e tabela detalhada do Campeonato Sul-Mato-Grossense Série A 2027, divulgada em 09 e 10/11/2026; ge, 10/11/2026."
  }
  ,
  {
    id: "liga-profesional-argentina-2027",
    name: "Liga Profesional Argentina", shortName: "Liga Argentina",
    season: 2027, country: "Argentina", federation: "AFA", tier: "Primera División", participantCount: 30,
    startDate: "2027-01-24", endDate: "2027-11-07",
    format: {
      firstPhase: "30 datas: Apertura e Clausura, cada um com 15 rodadas e 30 clubes em tabela única. Cada clube enfrenta os outros 29 uma vez e repete seu clássico/emparelhamento uma segunda vez, com mando invertido.",
      apertura: "Apertura: 15 rodadas, de 24/01 a 09/05/2027.",
      clausura: "Clausura: 15 rodadas, de 04/07 a 07/11/2027.",
      annualTable: "Tabela anual acumulada com os pontos dos dois torneios; critérios de classificação continental dependem das regras oficiais aplicáveis."
    },
    rulesStatus: "official-2027-fixture-and-30-participants-published; generated-pairings-pending-full-fixture-import",
    calendarPolicy: "Datas-base das 30 rodadas e os 15 clássicos/emparelhamentos seguem o fixture divulgado pela AFA em 22/12/2026. Os confrontos gerais gerados pelo Manager2027 ainda não substituem a tabela oficial completa.",
    officialSource: "AFA — Sorteo de la Liga Profesional 2027, 22/12/2026."
  }
  ,
  {
    id: "copa-argentina-2027", name: "Copa Argentina", shortName: "Copa Argentina",
    season: 2027, country: "Argentina", federation: "AFA", tier: "Copa nacional",
    status: "available", participantCount: 64, startDate: "2027-01-20", endDate: "2027-12-05",
    format: {
      participants: "30 clubes da Primera División 2026, 15 da Primera Nacional, cinco da Primera B Metropolitana, quatro da Primera C e dez do Federal A.",
      knockout: "32 avos, 16 avos, oitavas, quartas, semifinais e final; jogo único, campo neutro e pênaltis em caso de empate."
    },
    rulesStatus: "official-2027-participants-and-round-of-64-draw-confirmed; dates-and-venues-pending-official-schedule",
    calendarPolicy: "Confrontos de 32 avos conforme sorteio de 22/12/2026. Início previsto para 20/01/2027; datas das partidas e fases seguintes geradas pelo Manager2027 até divulgação oficial.",
    officialSource: "AFA — Boletín Especial 6812; sorteio oficial dos 32 avos em 22/12/2026."
  }

  ,
  {
    id: "copa-division-profesional-bolivia-2027", name: "Copa División Profesional", shortName: "Copa División Profesional",
    season: 2027, country: "Bolívia", federation: "FBF", tier: "Copa nacional",
    status: "available", careerSelectable: false, participantCount: 16, startDate: "2027-01-29", endDate: "2027-06-09",
    format: { firstPhase: "16 clubes divididos em dois grupos de oito, com jogos de ida e volta; os quatro primeiros de cada grupo avançam.", quarterFinals: "Oito classificados disputam quartas de final; cruzamentos entre grupos.", semiFinals: "Semifinais eliminatórias.", final: "Final nacional para definir o campeão." },
    rulesStatus: "2027-format-and-groups-reported; detailed-fixture-and-knockout-regulations-pending-fbf",
    calendarPolicy: "Calendário jogável gerado pelo Manager2027 dentro da janela de janeiro a maio; datas e cruzamentos são provisórios até publicação integral da FBF.",
    officialSource: "FBF e imprensa boliviana — formato e grupos da temporada 2027, dezembro de 2026."
  },
  {
    id: "division-profesional-bolivia-2027", name: "División Profesional", shortName: "Liga Boliviana",
    season: 2027, country: "Bolívia", federation: "FBF", tier: "Primeira divisão",
    status: "available", participantCount: 16, startDate: "2027-06-12", endDate: "2027-12-06",
    format: { firstPhase: "Pontos corridos em turno e returno; 16 clubes, 30 rodadas e 240 partidas.", continentalPlaces: "Campeão e vice-campeão: Libertadores 2028; 3º ao 6º: Copa Sul-Americana 2028." },
    rulesStatus: "16-participants-confirmed; 2027-format-reported; detailed-regulations-pending-fbf",
    calendarPolicy: "Calendário gerado pelo Manager2027 de junho a dezembro, com 30 rodadas. Datas individuais são simuladas até publicação da tabela oficial.",
    officialSource: "FBF e imprensa boliviana — composição e estrutura da División Profesional 2027, dezembro de 2026."
  }
  ,{
    id: "chile-primera-2027", name: "Liga de Primera Chile", shortName: "Liga Chilena",
    season: 2027, country: "Chile", countryId: "chile", federation: "ANFP", tier: "Primera División",
    status: "available", participantCount: 16, startDate: "2027-01-30", endDate: "2027-12-05",
    format: {
      firstPhase: "Pontos corridos em turno e returno; 16 clubes, 30 rodadas e 240 partidas.",
      champion: "Campeão definido pela maior pontuação após as 30 rodadas; empate no primeiro lugar leva a partida única de desempate, com pênaltis se necessário.",
      relegation: "Os dois últimos colocados são rebaixados à Liga de Ascenso 2028.",
      continentalPlaces: "1º e 2º: Libertadores 2028; 3º disputa vaga Chile 4 com o campeão da Copa Chile; 4º ao 6º: Sul-Americana 2028, com redistribuição conforme o resultado do confronto Chile 4."
    },
    rulesStatus: "16-participants-confirmed; 30-round-double-round-robin-format-confirmed; detailed-fixture-and-full-2027-rules-pending",
    calendarPolicy: "A temporada deve começar no fim de janeiro e terminar no início de dezembro. Como a tabela detalhada 2027 ainda não foi publicada, o Manager2027 distribui as 30 rodadas entre 30/01 e 05/12; confrontos e datas são gerados e identificados como provisórios.",
    officialSource: "ANFP — acordo de formato da Primera División; T13 e Cooperativa, lista de participantes e calendário projetado para 2027, dezembro de 2026; EscudosFC, catálogo Chile 2027."
  },
  {
    id: "copa-de-la-liga-chile-2027", name: "Copa de la Liga Chile", shortName: "Copa de la Liga",
    season: 2027, country: "Chile", countryId: "chile", federation: "ANFP", tier: "Copa nacional",
    status: "available", participantCount: 16, startDate: "2027-05-24", endDate: "2027-07-18",
    format: {
      participants: "Os 16 clubes da Liga de Primera 2027.",
      groupStage: "Quatro grupos de quatro clubes, turno e returno; seis partidas por equipe. Os dois primeiros de cada grupo avançam.",
      quarterFinals: "Oito clubes em quatro confrontos de ida e volta.",
      semiFinals: "Quatro clubes em dois confrontos de ida e volta.",
      final: "Partida única em campo neutro; empate decidido nos pênaltis.",
      continentalPlaces: "Campeão classifica-se diretamente à Libertadores 2028 como Chile 3; em caso de duplicidade, vaga passa ao vice-campeão e segue a regra de redistribuição da ANFP."
    },
    rulesStatus: "2027-format-reported-2026-12-08; official-detailed-bases-and-groups-pending",
    calendarPolicy: "Janela entre 24/05 e meados de julho, conforme calendário reportado pela imprensa chilena. Grupos, confrontos e datas gerados pelo Manager2027 até publicação das bases e tabela detalhada da ANFP.",
    officialSource: "ANFP — bases Copa de la Liga 2026 como referência; ADN Deportes, 08/12/2026, formato 2027 com quartas de final."
  },
  {
    id: "copa-chile-2027", name: "Copa Chile", shortName: "Copa Chile",
    season: 2027, country: "Chile", countryId: "chile", federation: "FFCh/ANFP", tier: "Copa nacional",
    status: "available", participantCount: 32, startDate: "2027-03-06", endDate: "2027-11-28",
    format: {
      participants: "16 clubes da Liga de Primera e 16 clubes da Liga de Ascenso.",
      groupStage: "Oito grupos regionais de quatro clubes, com dois clubes de cada divisão por grupo; turno e returno, seis partidas por equipe. Os dois primeiros avançam.",
      knockout: "Oitavas, quartas e semifinais em ida e volta; final em partida única e campo neutro. Empates no agregado são decididos nos pênaltis.",
      continentalPlaces: "Campeão disputa partida única contra o 3º colocado da Liga de Primera pelo Chile 4 da Libertadores 2028. O perdedor recebe vaga na Sul-Americana 2028. Se campeão/vice já estiver classificado, aplica-se a redistribuição da ANFP."
    },
    rulesStatus: "2027-participants-confirmed; 2026-official-format-used-as-provisional-reference-pending-2027-bases",
    calendarPolicy: "Participantes da Liga de Primera e Liga de Ascenso 2027 confirmados. Estrutura de 32 clubes e oito grupos segue as bases oficiais de 2026 como referência provisória; grupos e datas gerados pelo Manager2027 até publicação das bases 2027.",
    officialSource: "Federación de Fútbol de Chile/ANFP — Bases Copa Chile 2026; Cooperativa, lista da Primera B 2027 em 28/12/2026; T13, participantes da Primera 2027 em 13/12/2026."
  },
  {
    id: "chile4-playoff-2027", name: "Definição Chile 4", shortName: "Chile 4",
    season: 2027, country: "Chile", countryId: "chile", federation: "ANFP", tier: "Confronto nacional classificatório",
    status: "internal", participantCount: 2, startDate: "2027-12-12", endDate: "2027-12-12",
    format: { participants: "Terceiro colocado da Liga de Primera contra o campeão elegível da Copa Chile; substituições de acordo com as bases ANFP 2026.", final: "Partida única; empate decidido nos pênaltis.", continentalPlaces: "Vencedor: Chile 4 Libertadores 2028. Perdedor: Chile 4 Sul-Americana 2028." },
    rulesStatus: "ANFP-2026-bases-reference; internal-qualification-match",
    officialSource: "ANFP — Bases Primera División 2026, arts. 85 e 86; Bases Copa Chile 2026."
  },
  {
    id:"liga-betplay-colombia-2027",name:"Liga BetPlay",shortName:"Liga BetPlay",season:2027,country:"Colômbia",federation:"DIMAYOR",tier:"Primeira Divisão",status:"available",participantCount:20,startDate:"2027-01-23",endDate:"2027-12-12",
    format:{firstPhase:"Apertura e Finalización; cada torneio tem 20 datas: 19 rodadas de todos contra todos e uma data de clássicos.",quadrangulars:"Os oito melhores avançam a dois quadrangulares semifinais de quatro clubes, com jogos de ida e volta.",final:"Os líderes dos quadrangulares disputam a final em ida e volta.",relegation:"Rebaixamento por média de pontos (promedio), conforme regulamento DIMAYOR."},
    rulesStatus:"2027-format-reported; apertura-fixture-published; finalizacion-calendar-generated; detailed-2027-rec-pending",
    calendarPolicy:"Abertura em janeiro e Finalización no segundo semestre; calendário da segunda metade gerado pelo Manager2027 até publicação oficial.",
    officialSource:"DIMAYOR — fixture Liga BetPlay I-2027; RCN/Claro Sports — formato de 20 datas, clássicos e quadrangulares."
  },
  {
    id:"copa-betplay-colombia-2027",name:"Copa BetPlay",shortName:"Copa BetPlay",season:2027,country:"Colômbia",federation:"DIMAYOR",tier:"Copa nacional",status:"available",participantCount:36,startDate:"2027-03-03",endDate:"2027-11-28",
    format:{participants:"36 clubes afiliados à DIMAYOR: 20 da Liga BetPlay e 16 do Torneo BetPlay; a segunda divisão não é cadastrada como competição jogável.",stages:"Formato de 2027 pendente de publicação. A referência de 2026 prevê Fase 1A em grupos, Fase 1B em mata-mata e fases eliminatórias até a final.",continentalPlaces:"Campeão elegível recebe a vaga Colombia 1 na Copa Sul-Americana 2028. Se não estiver na Liga BetPlay na temporada seguinte ou já tiver vaga continental, a vaga é redistribuída pela reclasificación; o vice não herda automaticamente."},
    rulesStatus:"2027-regulation-pending; 2026-DIMAYOR-regulation-reference; continental-slot-confirmed-as-2027-model",
    calendarPolicy:"Datas e chaveamento provisórios até publicação do regulamento 2027.",
    officialSource:"DIMAYOR — Regulamento Copa BetPlay 2026, arts. 5–18; decisões da Assembleia DIMAYOR 2026."
  },
  {"id":"liga-pro-ecuador-2027","name":"LigaPro Serie A","shortName":"LigaPro","season":2027,"country":"Equador","countryId":"ecuador","federation":"LigaPro","tier":"Primeira Divisão","status":"available","participantCount":16,"startDate":"2027-01-29","endDate":"2027-12-12","format":{"firstPhase":"30 rodadas em turno e returno, divididas em duas etapas de 15.","playoffs":"1º ao 4º avançam diretamente às quartas. 5º ao 12º disputam quatro vagas em jogo único, com mando do melhor colocado; empate classifica o melhor da fase regular.","quarterFinals":"Quatro confrontos de ida e volta.","semiFinals":"Ida e volta.","final":"Ida e volta; empate no agregado decidido nos pênaltis.","relegation":"13º ao 16º disputam quadrangular mantendo os pontos da fase regular; os dois últimos caem.","continentalPlaces":"Campeão dos playoffs, 1º da fase regular e vice-campeão: Libertadores. 2º, 3º e 4º da fase regular: vagas iniciais da Sul-Americana, com redistribuição."},"rulesStatus":"2027-format-approved-2026-09-29; detailed-regulation-and-fixture-pending","calendarPolicy":"Início previsto para 29/01/2027; datas individuais geradas até publicação da tabela detalhada.","officialSource":"LigaPro/Primicias — formato aprovado em 29/09/2026 e detalhado em 22/12/2026."},
  {"id":"copa-ecuador-2027","name":"Copa Ecuador","shortName":"Copa Ecuador","season":2027,"country":"Equador","countryId":"ecuador","federation":"FEF","tier":"Copa nacional","status":"available","participantCount":50,"startDate":"2027-04-01","endDate":"2027-12-05","format":{"participants":"Modelo provisório de 50 clubes: 16 da Serie A, 12 da Serie B, 19 da Segunda Categoría e três amadores. A composição usa a estrutura de 2026 ajustada à movimentação de clubes entre divisões; participantes 2027 aguardam confirmação da FEF.","preliminary":"Os 34 clubes das divisões inferiores disputam fases preliminares eliminatórias até restarem 16 classificados para a chave principal.","roundOf32":"Os 16 clubes da Serie A entram na fase de 32 equipes junto aos 16 classificados.","knockout":"Oitavas, quartas e semifinais eliminatórias; final em partida única. Mando, sorteio e desempates provisórios até publicação do REC 2027.","continentalPlaces":"Campeão recebe Ecuador 4 na Libertadores 2028; duplicidades e redistribuição conforme regulamento FEF."},"rulesStatus":"2027-regulation-and-participants-pending; 2026-FEF-format-provisional-reference","calendarPolicy":"Janela provisória abril-dezembro; chaveamento e datas ajustados após publicação oficial.","officialSource":"FEF — Copa Ecuador 2026 (51 clubes) como referência provisória; regulamento 2027 pendente."},
  {"id":"copa-intermedia-ecuador-2027","name":"Copa de la Liga","shortName":"Copa de la Liga","season":2027,"country":"Equador","countryId":"ecuador","federation":"LigaPro","tier":"Copa de liga","status":"available","participantCount":16,"startDate":"2027-05-24","endDate":"2027-07-18","format":{"participants":"Os 16 clubes da LigaPro Serie A 2027.","groupStage":"Quatro grupos de quatro; os dois primeiros de cada grupo avançam.","quarterFinals":"Oito classificados em quatro confrontos de ida e volta.","semiFinals":"Duas semifinais em ida e volta.","final":"Final em ida e volta entre os vencedores das semifinais.","continentalPlaces":"Campeão recebe a quarta vaga equatoriana na Sul-Americana 2028; se já classificado à Libertadores, a vaga passa ao vice e depois à tabela acumulada."},"rulesStatus":"2027-competition-approved; detailed-regulation-and-fixture-pending","calendarPolicy":"Disputada entre as duas etapas de 15 rodadas da LigaPro; calendário provisório.","officialSource":"LigaPro/Primicias — Copa de la Liga aprovada para 2027; El Universo — formato de grupos."},
  {id:"paraguay-primera-2027",name:"Copa de Primera — Apertura e Clausura",shortName:"Copa de Primera",season:2027,country:"Paraguai",countryId:"paraguay",federation:"APF",tier:"Primeira Divisão",status:"available",participantCount:12,startDate:"2027-01-29",endDate:"2027-12-05",format:{apertura:"12 clubes, turno e returno, 22 rodadas.",clausura:"12 clubes, turno e returno, 22 rodadas.",continentalPlaces:"Campeões Apertura e Clausura e tabela acumulada; vaga adicional da Copa Paraguay."},rulesStatus:"APF-2027-calendar-and-participants-confirmed; detailed-fixtures-pending"},
  {id:"copa-paraguay-2027",name:"Copa Paraguay",shortName:"Copa Paraguay",season:2027,country:"Paraguai",countryId:"paraguay",federation:"APF",tier:"Copa nacional",status:"available",participantCount:74,startDate:"2027-05-12",endDate:"2027-11-28",format:{participants:"74 participantes da edição oficial 2026 usados como base: 17 UFI, 12 Primera C, 17 Primera B, 16 Intermedia e 12 División de Honor.",phases:"Fase 1: classificatória UFI (7 chaves diretas + 1 triangular) e classificatória conjunta Primera B/Primera C (13 chaves diretas + 1 triangular); 24 avançam. Fase 2: entram os 16 da Intermedia; 20 avançam. Fase 3: entram os 12 da División de Honor; 16 avançam. Oitavas, quartas, semifinais, final e disputa do terceiro lugar.",totalMatches:78,continentalPlaces:"Campeão recebe Paraguay 4 na fase 1 da Libertadores 2028; repasse ao vice ou terceiro elegível se já classificado."},rulesStatus:"APF-2026-regulation-and-74-participants-used-as-2027-game-base; fixtures-generated"},
  { id:"peru-liga-1-2027",name:"Liga 1",shortName:"Liga 1",season:2027,country:"Peru",federation:"FPF",tier:"Primeira divisão",status:"available",participantCount:18,startDate:"2027-01-29",endDate:"2027-12-05",format:{apertura:"18 clubes, turno único e 17 rodadas.",clausura:"18 clubes, turno único e 17 rodadas, com mandos invertidos.",accumulated:"Tabela acumulada soma os pontos dos dois torneios.",playoffs:"Quatro classificados disputam o título em Play-Offs."},gameCalendar:{roundIntervals:Array(33).fill(7),minRestDays:3},rulesStatus:"2026-regulations-reference; 2027-format-not-published; manager-adaptation",calendarPolicy:"Início em 29/01/2027; calendário semanal gerado pelo Manager2027.",officialSource:"FPF — Regulamento Liga 1 2026 e comunicados de composição 2027"},
  {id:"uruguay-primera-2027",name:"Primera División Uruguaya",shortName:"Primera División",season:2027,country:"Uruguai",countryId:"uruguay",federation:"AUF",tier:"Primeira Divisão",status:"available",participantCount:16,startDate:"2027-01-01",endDate:"2027-12-01",format:{copaDeLaLiga:"Dois grupos de oito, turno único, final entre os campeões; pontos da fase de grupos somam à Tabla Anual.",apertura:"15 rodadas em turno único.",clausura:"15 rodadas em turno único.",annualTable:"37 jogos por clube: 7 da Copa de la Liga, 15 do Apertura e 15 do Clausura.",championship:"Semifinal entre campeões do Apertura e Clausura; vencedor enfrenta o líder da Tabla Anual.",relegation:"Conforme média trienal; não calculada sem histórico completo."},rulesStatus:"2027-format-reported; individual-fixtures-generated",calendarPolicy:"Carreira uruguaia inicia em 01/01; calendário de partidas gerado dentro das janelas AUF.",officialSource:"AUF — formato e calendário da temporada 2027."},
  {id:"copa-auf-uruguay-2027",name:"Copa AUF Uruguay",shortName:"Copa AUF",season:2027,country:"Uruguai",countryId:"uruguay",federation:"AUF",tier:"Copa nacional",status:"available",participantCount:44,startDate:"2027-07-17",endDate:"2027-11-24",format:{participants:"44 clubes na fase inicial, conforme a edição 2026: 16 da Primera División, 8 da Segunda División, 8 da Divisional C, 2 da Divisional D e 10 da OFI. A lista é adaptada às mudanças de divisão confirmadas para 2027, sem duplicidades.",preliminary:"Os oito clubes da Divisional C disputam quatro eliminatórias; os quatro vencedores avançam.",professionalPhase:"24 clubes profissionais em seis grupos de quatro; avançam os dois primeiros de cada grupo e os quatro melhores terceiros (16 clubes).",secondPhase:"40 participantes: 16 profissionais classificados, quatro vencedores da Divisional C, dois da Divisional D e dez da OFI.",knockout:"Dezesseis-avos entre os 16 profissionais classificados e os 16 amadores; depois oitavas, quartas, semifinais e final.",continentalPlaces:"Campeão recebe Uruguay 4 na Libertadores 2028, conforme critério especial aplicado à edição 2026."},rulesStatus:"2026-format-and-participants-reference; 2027-game-adaptation; champion-gets-Uruguay-4-Libertadores-2028",calendarPolicy:"Base de participantes e formato 2026 adaptados às divisões de 2027; calendário gerado pelo Manager2027 dentro da janela AUF anunciada.",officialSource:"AUF — Copa AUF Uruguay 2026; cobertura jornalística da vaga continental 2027."},
  {id:"venezuela-liga-futve-2027",name:"Liga FUTVE 2027",shortName:"Liga FUTVE",season:2027,country:"Venezuela",countryId:"venezuela",federation:"FVF / Liga FUTVE",tier:"Primeira Divisão",status:"available",participantCount:14,startDate:"2027-01-01",endDate:"2027-12-03",format:{apertura:"14 clubes em turno único, 13 rodadas; os oito primeiros avançam às quartas de final.",clausura:"14 clubes em turno único, 13 rodadas; os oito primeiros avançam às quartas de final.",playoffs:"Quartas, semifinais e final em ida e volta; o clube de melhor classificação na fase regular decide em casa.",absoluteFinal:"Se os campeões do Apertura e Clausura forem diferentes, disputam Final Absoluta em ida e volta; a volta será na casa do melhor colocado na tabela acumulada.",annualTable:"Soma apenas os pontos das 13 rodadas da fase regular de cada torneio.",relegation:"Último colocado da tabela acumulada, conforme referência regulamentar de 2026.",continentalPlaces:"Quatro vagas na Libertadores e quatro na Sul-Americana 2028; campeões/finalistas e tabela acumulada, com repasses conforme regulamento 2026."},rulesStatus:"official-2027-format-confirmed; 2027-clubs-confirmed; 2026-continental-allocation-reference; generated-fixtures",calendarPolicy:"Carreira venezuelana começa em 01/01/2027 para permitir a janela de transferências. A primeira rodada começa no fim de semana de 22/01; rodadas e mata-matas usam datas geradas pelo Manager2027.",officialSource:"Liga FUTVE — Assembleia de 17/11/2026; normas reguladoras 2026 como referência para vagas continentais."},
  {id:"netherlands-knvb-beker-2026-27",name:"Eurojackpot KNVB Beker 2026/27",shortName:"KNVB Beker",season:2027,seasonLabel:"2026/27",calendarType:"split-year",country:"Países Baixos",countryId:"netherlands",federation:"KNVB",tier:"Copa nacional",status:"available",participantCount:34,startDate:"2026-10-27",endDate:"2027-04-18",format:{participants:"34 clubes elegíveis das duas divisões profissionais: 18 da Eredivisie e 16 clubes não-reserva da Eerste Divisie. Os quatro times Jong não participam.",knockout:"Eliminação direta em jogo único; empate após 90 minutos decidido em prorrogação e pênaltis.",adaptation:"Adaptação do Manager2027 restrita aos clubes das duas divisões; sem clubes amadores nem divisões inferiores."},rulesStatus:"manager-adapted-34-professional-clubs; jong-teams-excluded",calendarPolicy:"Datas simuladas para o chaveamento reduzido de 34 clubes; não representam o calendário oficial integral da KNVB.",officialSource:"KNVB/VI — Eurojackpot KNVB Beker 2026/27."},
  {id:"netherlands-eredivisie-2026-27",name:"Eredivisie 2026/27",shortName:"Eredivisie",season:2027,seasonLabel:"2026/27",calendarType:"split-year",country:"Países Baixos",countryId:"netherlands",federation:"KNVB",tier:"Primeira divisão",status:"available",participantCount:18,startDate:"2026-08-07",endDate:"2027-05-23",relegationPlaces:2,gameCalendar:{roundIntervals:Array(33).fill(7),minRestDays:3},format:{firstPhase:"Pontos corridos em turno e returno; 18 clubes, 34 rodadas e 306 partidas.",relegation:"Os dois últimos são rebaixados diretamente à Eerste Divisie; o 16º disputa o playoff de acesso/permanência com seis clubes elegíveis da Eerste Divisie.",europeanQualification:"Para 2027/28: campeão na fase de liga da Champions; vice na terceira pré-eliminatória da Champions; 3º na segunda pré-eliminatória da Europa League; vencedor da KNVB Beker na fase de liga da Europa League (com redistribuição); 4º a 7º disputam playoff por vaga na Conference League."},rulesStatus:"official-2026-27-participants-and-34-round-format; promotion-relegation-playoff",calendarPolicy:"Temporada de agosto a maio; datas individuais geradas pelo Manager2027.",officialSource:"KNVB — competitiemodel; VI — regras de acesso e competições europeias 2027/28."},
  {id:"netherlands-eerste-divisie-2026-27",name:"Keuken Kampioen Divisie 2026/27",shortName:"Eerste Divisie",season:2027,seasonLabel:"2026/27",calendarType:"split-year",country:"Países Baixos",countryId:"netherlands",federation:"KNVB",tier:"Segunda divisão",status:"available",participantCount:20,startDate:"2026-08-07",endDate:"2027-05-14",relegationPlaces:0,gameCalendar:{roundIntervals:Array(37).fill(7),minRestDays:3},format:{firstPhase:"Pontos corridos em turno e returno; 20 clubes, 38 rodadas e 380 partidas.",promotion:"Os dois primeiros clubes elegíveis sobem diretamente. Quatro campeões de período e os melhores clubes elegíveis seguintes disputam o playoff de acesso; equipes Jong não podem subir nem disputar o playoff.",relegation:"Nenhum clube é rebaixado da Eerste Divisie no Manager2027, conforme decisão do usuário."},rulesStatus:"official-2026-27-20-club-format; custom-no-relegation; jong-teams-ineligible-for-promotion",calendarPolicy:"Temporada de agosto a maio; datas individuais geradas pelo Manager2027.",officialSource:"KNVB — competitiemodel Eerste Divisie; VI — Keuken Kampioen Divisie 2026/27."},
  {id:"netherlands-promotion-playoff-2026-27",name:"Nacompetitie — acesso à Eredivisie 2026/27",shortName:"Playoff de acesso",season:2027,seasonLabel:"2026/27",calendarType:"split-year",country:"Países Baixos",countryId:"netherlands",federation:"KNVB",tier:"Playoff de acesso",status:"available",careerSelectable:false,participantCount:7,startDate:"2027-05-19",endDate:"2027-06-06",format:{participants:"16º da Eredivisie e seis clubes elegíveis da Eerste Divisie, selecionados pela classificação e títulos de período.",format:"Eliminatórias em jogo único/ida e volta conforme a fase oficial; vencedor garante vaga na Eredivisie."},rulesStatus:"promotion-playoff-2026-27",calendarPolicy:"Fases desbloqueadas após conclusão das ligas; datas simuladas.",officialSource:"KNVB — competitiemodel 2026/27."},
  {id:"portugal-taca-de-portugal-2026-27",name:"Taça de Portugal 2026/27",shortName:"Taça de Portugal",season:2027,seasonLabel:"2026/27",calendarType:"split-year",country:"Portugal",countryId:"portugal",federation:"FPF",tier:"Copa nacional",status:"available",participantCount:33,startDate:"2026-09-19",endDate:"2027-05-23",format:{participants:"33 clubes elegíveis: os 18 da Primeira Liga e 15 clubes não-B da Segunda Liga. Equipas B não participam.",entry:"1ª fase: os 15 clubes elegíveis da Segunda Liga disputam sete jogos e um clube recebe folga. 2ª fase: entram os 18 clubes da Primeira Liga; 26 clubes disputam dez jogos e seis recebem folga, formando os 16 participantes das oitavas.",knockout:"Oitavas e quartas em jogo único; semifinais em ida e volta; final em jogo único. Empates em jogos únicos: prorrogação e pênaltis. Nas semifinais, empate no agregado após a volta: prorrogação e pênaltis, sem regra de gol fora.",adaptation:"Formato adaptado do Manager2027 limitado às duas divisões implementadas; não inclui clubes amadores, regionais ou de divisões inferiores."},rulesStatus:"manager-adapted-33-professional-clubs; reserve-teams-excluded; knockout-engine-integrated",calendarPolicy:"Janelas de datas geradas para a adaptação do jogo; não representam a tabela oficial completa da FPF.",officialSource:"FPF — Regulamento e formato da Taça de Portugal 2026/27; regra de inelegibilidade de equipas B."},
  {id:"portugal-liga-1-2026-27",name:"Liga Portugal Betclic 2026/27",shortName:"Primeira Liga",season:2027,seasonLabel:"2026/27",calendarType:"split-year",country:"Portugal",countryId:"portugal",federation:"Liga Portugal",tier:"Primeira divisão",status:"available",participantCount:18,startDate:"2026-08-09",endDate:"2027-05-16",relegationPlaces:2,gameCalendar:{roundIntervals:[...Array(17).fill(8),...Array(16).fill(9)],minRestDays:3},format:{firstPhase:"Pontos corridos em turno e returno; 18 clubes, 34 jornadas e 306 partidas.",relegation:"Os dois últimos descem diretamente à Segunda Liga. O 16º disputa play-off de permanência em ida e volta contra o melhor clube elegível seguinte da Segunda Liga.",europeanQualification:"Portugal ocupa o 6º lugar do ranking UEFA para 2027/28: 1º e 2º na fase de liga da Champions; 3º na 3ª pré-eliminatória da Champions; vencedor da Taça na fase de liga da Europa League; 4º na 2ª pré-eliminatória da Europa League; 5º na 2ª pré-eliminatória da Conference League, com redistribuição conforme a posição do vencedor da Taça."},rulesStatus:"official-2026-27-participants-and-34-round-format; 2027-28-uefa-access-list-rank-6; promotion-playoff-integrated",calendarPolicy:"Início em 09/08/2026 e encerramento em 16/05/2027; rodadas individuais geradas pelo Manager2027 a partir da janela oficial.",officialSource:"Liga Portugal — calendário e regulamento 2026/27; UEFA — ranking de associações e lista de acesso 2027/28."},
  {id:"portugal-liga-2-2026-27",name:"Liga Portugal 2 2026/27",shortName:"Liga Portugal 2",season:2027,seasonLabel:"2026/27",calendarType:"split-year",country:"Portugal",countryId:"portugal",federation:"Liga Portugal",tier:"Segunda divisão",status:"available",participantCount:18,startDate:"2026-08-09",endDate:"2027-05-26",relegationPlaces:0,gameCalendar:{roundIntervals:[...Array(17).fill(8),...Array(16).fill(9)],minRestDays:3},format:{firstPhase:"Pontos corridos em turno e returno; 18 clubes, 34 jornadas e 306 partidas.",promotion:"Os dois primeiros clubes elegíveis sobem diretamente à Primeira Liga. O melhor clube elegível seguinte disputa o play-off de acesso contra o 16º da Primeira Liga.",reserveTeams:"Benfica B, FC Porto B e Sporting CP B participam na liga, mas não podem subir à Primeira Liga nem disputar a Taça de Portugal.",relegation:"Nenhum clube é rebaixado da Segunda Liga, conforme regra definida para o Manager2027."},rulesStatus:"official-2026-27-participants-and-34-round-format; custom-no-relegation-rule; reserve-promotion-restrictions",calendarPolicy:"Início em 09/08/2026 e encerramento em 16/05/2027; rodadas individuais geradas pelo Manager2027 a partir da janela oficial.",officialSource:"Liga Portugal — calendário e regulamento das competições profissionais 2026/27; regra customizada do projeto sem rebaixamento."},
  {id:"portugal-promotion-playoff-2026-27",name:"Play-off de acesso — Primeira Liga x Liga Portugal 2",shortName:"Play-off de acesso",season:2027,seasonLabel:"2026/27",calendarType:"split-year",country:"Portugal",countryId:"portugal",federation:"Liga Portugal",tier:"Play-off de acesso",status:"available",careerSelectable:false,participantCount:2,startDate:"2027-05-29",endDate:"2027-06-06",format:{participants:"16º classificado da Primeira Liga contra o melhor clube elegível seguinte da Liga Portugal 2, após os dois acessos diretos.",format:"Ida e volta. Sem regra de gol fora; empate no agregado após 90 minutos da segunda partida leva à prorrogação e, se necessário, pênaltis.",dates:["2027-05-29","2027-06-06"]},rulesStatus:"official-2026-27-access-maintenance-playoff",calendarPolicy:"Play-off automático após a conclusão das duas ligas; datas-base oficiais de 29/05 e 06/06/2027.",officialSource:"Liga Portugal — calendário das competições profissionais 2026/27."},
  {id:"france-coupe-de-france-2026-27",name:"Coupe de France 2026/27",shortName:"Copa da França",season:2027,seasonLabel:"2026/27",calendarType:"split-year",country:"França",countryId:"france",federation:"FFF",tier:"Copa nacional",status:"available",participantCount:54,startDate:"2026-10-17",endDate:"2027-05-12",format:{participants:"54 clubes das três divisões profissionais; sem equipes amadoras ou regionais.",entry:"A Ligue 3 inicia a fase preliminar; a Ligue 2 entra na fase seguinte; os 16 classificados inferiores disputam uma repescagem para restarem 14; todos os 18 clubes da Ligue 1 entram nos 16 avos de final.",knockout:"Eliminação direta em jogo único, com byes para ajustar o chaveamento; empate após 90 minutos decidido em prorrogação e pênaltis.",adaptation:"Formato adaptado do Manager2027, não corresponde à edição oficial completa da FFF."},rulesStatus:"manager-adapted-format-54-professional-clubs",calendarPolicy:"Datas de fases geradas para a adaptação do jogo; não representam a tabela oficial completa da FFF.",officialSource:"FFF — Regulamento da Coupe de France 2026/27; formato adaptado por decisão do projeto."},
  {id:"france-ligue-3-2026-27",name:"Ligue 3 2026/27",shortName:"Ligue 3",season:2027,seasonLabel:"2026/27",calendarType:"split-year",country:"França",countryId:"france",federation:"FFF",tier:"Terceira divisão",status:"available",participantCount:18,startDate:"2026-08-07",endDate:"2027-05-21",relegationPlaces:0,format:{firstPhase:"Pontos corridos em turno e returno; 18 clubes e 34 rodadas.",promotion:"Os dois primeiros sobem diretamente; 3º x 6º e 4º x 5º em semifinais, final em jogo único; vencedor enfrenta o 16º da Ligue 2 em ida e volta. Regra do Manager2027: sem rebaixamento para divisão inferior."},rulesStatus:"official-2026-27-format; custom-no-relegation-rule",calendarPolicy:"Datas-base oficiais; rodadas individuais geradas pelo Manager2027.",officialSource:"FFF — regulamento e calendário da Ligue 3 2026/27."},
  {id:"france-ligue-2-2026-27",name:"Ligue 2 2026/27",shortName:"Ligue 2",season:2027,seasonLabel:"2026/27",calendarType:"split-year",country:"França",countryId:"france",federation:"LFP",tier:"Segunda divisão",status:"available",participantCount:18,startDate:"2026-08-08",endDate:"2027-05-22",relegationPlaces:2,format:{firstPhase:"Pontos corridos em turno e returno; 18 clubes, 34 rodadas e 306 partidas.",promotion:"Os dois primeiros sobem diretamente; 4º x 5º em jogo único, vencedor x 3º em jogo único; o vencedor enfrenta o 16º da Ligue 1 em ida e volta.",relegation:"Os dois últimos descem diretamente à Ligue 3; o 16º enfrenta o vencedor dos playoffs da Ligue 3 em ida e volta."},rulesStatus:"official-2026-27-participants-confirmed; promotion-and-relegation-playoffs-integrated",calendarPolicy:"Calendário gerado pelo Manager2027 a partir das datas oficiais de início e encerramento.",officialSource:"LFP — calendário e formato da Ligue 2 BKT 2026/27."},
  {id:"france-ligue-3-ligue-2-barrage-2026-27",name:"Barragem de acesso — Ligue 3 x Ligue 2",shortName:"Barragem Ligue 3/Ligue 2",season:2027,seasonLabel:"2026/27",calendarType:"split-year",country:"França",countryId:"france",federation:"LFP / FFF",tier:"Playoff de acesso",status:"available",careerSelectable:false,participantCount:2,startDate:"2027-06-01",endDate:"2027-06-06",format:{participants:"Vencedor dos playoffs da Ligue 3 contra o 16º colocado da Ligue 2.",format:"Ida e volta; empate no agregado após 90 minutos da volta leva à prorrogação e, se necessário, pênaltis.",dates:["2027-06-01","2027-06-06"]},rulesStatus:"official-2026-27-promotion-relegation-barrage",calendarPolicy:"Compromisso automático vinculado às classificações finais da Ligue 3 e Ligue 2.",officialSource:"FFF/LFP — barragem de acesso/permanência 2026/27."},
  {id:"france-ligue-1-2026-27",name:"Ligue 1 2026/27",shortName:"Ligue 1",season:2027,seasonLabel:"2026/27",calendarType:"split-year",country:"França",countryId:"france",federation:"LFP",tier:"Primeira divisão",status:"available",participantCount:18,startDate:"2026-08-21",endDate:"2027-05-29",relegationPlaces:2,format:{firstPhase:"Pontos corridos em turno e returno; 18 clubes, 34 rodadas e 306 partidas.",relegation:"Os dois últimos são rebaixados à Ligue 2; o 16º disputa barragem de permanência contra o vencedor dos playoffs da Ligue 2, em ida e volta."},rulesStatus:"official-2026-27-participants-confirmed; automatic-relegation-playoff-integrated",calendarPolicy:"Calendário gerado pelo Manager2027 a partir das datas oficiais de início e encerramento; datas individuais não são apresentadas como tabela oficial.",officialSource:"LFP — temporada 2026/27."},
  {
    id:"england-premier-league-2026-27", name:"Premier League 2026/27", shortName:"Premier League",
    season:2027, seasonLabel:"2026/27", calendarType:"split-year", country:"Inglaterra", countryId:"england", federation:"The FA / Premier League",
    tier:"Primeira divisão", status:"available", participantCount:20, startDate:"2026-08-21", endDate:"2027-05-30", relegationPlaces:3, gameCalendar:{roundIntervals:[...Array(18).fill(7),28,...Array(18).fill(7)],minRestDays:3},
    format:{ firstPhase:"Pontos corridos em turno e returno; 20 clubes, 38 rodadas e 380 partidas.", relegation:"Os três últimos são rebaixados à EFL Championship." },
    rulesStatus:"official-2026-27-participants-confirmed; league-format-confirmed; fixtures-generated-by-game; european-access-places-pending-2027-28-uefa-access-list",
    calendarPolicy:"Carreira começa em 01/07/2026 para permitir a janela de verão. Rodadas geradas semanalmente a partir da abertura oficial da temporada; datas individuais não são apresentadas como tabela oficial.",
    officialSource:"Premier League — line-up 2026/27 e FAQ de calendário."
  },
  {
    id:"spain-laliga-2026-27", name:"LaLiga EA SPORTS 2026/27", shortName:"LaLiga",
    season:2027, seasonLabel:"2026/27", calendarType:"split-year", country:"Espanha", countryId:"spain", federation:"RFEF / LALIGA",
    tier:"Primeira divisão", status:"available", participantCount:20, startDate:"2026-08-14", endDate:"2027-05-30", relegationPlaces:3, gameCalendar:{roundIntervals:[...Array(18).fill(7),35,...Array(18).fill(7)],minRestDays:3},
    format:{ firstPhase:"Pontos corridos em turno e returno; 20 clubes, 38 rodadas e 380 partidas.", relegation:"Os três últimos são rebaixados à Segunda División." },
    rulesStatus:"official-2026-27-participants-and-calendar-confirmed; league-format-confirmed; fixtures-generated-by-game; european-access-places-derived-from-uefa-access-list",
    calendarPolicy:"Carreira começa em 01/07/2026. A primeira rodada oficial inicia no fim de semana de 14 a 16/08/2026; partidas geradas pelo motor permanecem identificadas como calendário do jogo.",
    officialSource:"LALIGA — clubes e calendário oficial 2026/27."
  },
  {
    id:"germany-bundesliga-2026-27", name:"Bundesliga 2026/27", shortName:"Bundesliga",
    season:2027, seasonLabel:"2026/27", calendarType:"split-year", country:"Alemanha", countryId:"germany", federation:"DFL",
    tier:"Primeira divisão", status:"available", participantCount:18, startDate:"2026-08-28", endDate:"2027-05-22", relegationPlaces:2, gameCalendar:{roundIntervals:[...Array(13).fill(7),19,24,14,...Array(17).fill(7)],minRestDays:3},
    format:{ firstPhase:"Pontos corridos em turno e returno; 18 clubes, 34 rodadas e 306 partidas.", relegation:"Os dois últimos são rebaixados diretamente; o 16º disputa playoff de permanência contra o 3º da 2. Bundesliga." },
    rulesStatus:"official-2026-27-participants-confirmed; league-format-confirmed; fixtures-generated-by-game; european-access-places-derived-from-uefa-access-list",
    calendarPolicy:"Carreira começa em 01/07/2026. A liga tem 34 rodadas; o playoff de permanência será tratado em etapa própria quando o motor de divisões alemãs for implementado.",
    officialSource:"DFL / Bundesliga — lista oficial de clubes 2026/27."
  },
  {
    id:"germany-dfb-pokal-2026-27", name:"DFB-Pokal 2026/27", shortName:"DFB-Pokal",
    season:2027, seasonLabel:"2026/27", calendarType:"split-year", country:"Alemanha", countryId:"germany", federation:"DFB",
    tier:"Copa nacional", status:"available", participantCount:64, startDate:"2026-08-21", endDate:"2027-05-29",
    format:{participants:"64 clubes: 18 da Bundesliga, 18 da 2. Bundesliga, os quatro primeiros elegíveis da 3. Liga e 24 vagas de copas regionais/associações, com ajustes para evitar clubes duplicados e equipes reservas.",knockout:"32 jogos na primeira fase, 16 na segunda, oitavas, quartas, semifinais e final; todas as fases em partida única. Empate após 90 minutos: prorrogação de 2x15 minutos e pênaltis se necessário.",draw:"Primeira e segunda fases com dois potes; a partir das oitavas, pote único. Em confronto entre clube profissional e amador, o clube amador recebe o jogo."},
    rulesStatus:"official-2026-27-participants-and-first-round-draw-confirmed; later-round-draws-generated-by-career",
    calendarPolicy:"Primeira fase com 32 confrontos e datas oficiais do DFB. Demais fases usam as janelas oficiais; sorteios posteriores são gerados de forma determinística dentro da carreira, respeitando os potes e o mando regulamentar.",
    officialSource:"DFB — DFB-Pokal 2026/27: participantes, modo de disputa, sorteio e calendário oficial."
  },
  {
    id:"italy-serie-a-2026-27", name:"Serie A Enilive 2026/27", shortName:"Serie A",
    season:2027, seasonLabel:"2026/27", calendarType:"split-year", country:"Itália", countryId:"italy", federation:"FIGC / Lega Serie A",
    tier:"Primeira divisão", status:"available", participantCount:20, startDate:"2026-08-23", endDate:"2027-05-30", relegationPlaces:3, gameCalendar:{roundIntervals:[...Array(18).fill(7),28,...Array(18).fill(7)],minRestDays:3},
    format:{ firstPhase:"Pontos corridos em turno e returno; 20 clubes, 38 rodadas e 380 partidas.", relegation:"Três vagas de rebaixamento; empate decisivo pela permanência pode exigir playoff conforme o regulamento FIGC." },
    rulesStatus:"official-2026-27-club-licenses-confirmed; league-format-confirmed; fixtures-generated-by-game; italian-head-to-head-tiebreakers-pending-dedicated-implementation",
    calendarPolicy:"Carreira começa em 01/07/2026. A temporada oficial inicia no fim de semana de 23/08/2026 e termina em 30/05/2027.",
    officialSource:"Lega Serie A — datas da temporada 2026/27; FIGC — licenças nacionais dos clubes."
  },

  {
    id:"germany-2-bundesliga-2026-27", name:"2. Bundesliga 2026/27", shortName:"2. Bundesliga",
    season:2027, seasonLabel:"2026/27", calendarType:"split-year", country:"Alemanha", countryId:"germany", federation:"DFL",
    tier:"Segunda divisão", status:"available", participantCount:18, startDate:"2026-08-07", endDate:"2027-05-23", relegationPlaces:2,
    gameCalendar:{roundIntervals:Array.from({length:33},(_,index)=>index===16?28:[4,8,24,29].includes(index)?14:index===31?16:7),minRestDays:3},
    format:{firstPhase:"Pontos corridos em turno e returno; 18 clubes, 34 rodadas e 306 partidas.",promotion:"Os dois primeiros sobem diretamente à Bundesliga. O 3º disputa playoff de acesso contra o 16º da Bundesliga.",relegation:"Os dois últimos são rebaixados diretamente à 3. Liga. O 16º disputa playoff de permanência contra o 3º da 3. Liga."},
    rulesStatus:"official-2026-27-participants-and-league-format-confirmed; generated-fixtures-not-official-fixture-list",
    calendarPolicy:"Carreira europeia começa em 01/07/2026. Rodadas geradas pelo Manager2027 respeitam descanso mínimo de três dias.",
    officialSource:"DFL / Bundesliga — clubes oficiais da 2. Bundesliga 2026/27."
  },
  {
    id:"germany-3-liga-2026-27", name:"3. Liga 2026/27", shortName:"3. Liga",
    season:2027, seasonLabel:"2026/27", calendarType:"split-year", country:"Alemanha", countryId:"germany", federation:"DFB",
    tier:"Terceira divisão", status:"available", participantCount:20, startDate:"2026-08-07", endDate:"2027-05-22", relegationPlaces:4,
    gameCalendar:{roundIntervals:Array.from({length:37},(_,index)=>index===36?8:[8,15,22,29].includes(index)?14:7),minRestDays:3},
    format:{firstPhase:"Pontos corridos em turno e returno; 20 clubes, 38 rodadas e 380 partidas.",promotion:"Os dois primeiros sobem diretamente à 2. Bundesliga. O 3º disputa playoff de acesso contra o 16º da 2. Bundesliga.",relegation:"Os quatro últimos são rebaixados às Regionalligen, conforme o sistema de licenciamento e promoção regional do DFB."},
    rulesStatus:"official-2026-27-participants-confirmed-by-dfb; league-format-confirmed; generated-fixtures-not-official-fixture-list",
    calendarPolicy:"Carreira europeia começa em 01/07/2026. Rodadas geradas pelo Manager2027 respeitam descanso mínimo de três dias.",
    officialSource:"DFB — Teilnehmerfeld der 3. Liga 2026/27, comunicado de 11/06/2026."
  },
  {
    id:"germany-bundesliga-playoff-2026-27", name:"Playoff de acesso à Bundesliga 2026/27", shortName:"Playoff Bundesliga",
    season:2027, seasonLabel:"2026/27", calendarType:"split-year", country:"Alemanha", countryId:"germany", federation:"DFL",
    tier:"Playoff nacional", status:"available", participantCount:2, startDate:"2027-05-20", endDate:"2027-05-25",
    format:{participants:"3º colocado da 2. Bundesliga contra o 16º colocado da Bundesliga.",knockout:"Duas partidas, ida e volta, sem regra de gol fora. Empate no agregado após a volta: prorrogação e pênaltis."},
    rulesStatus:"official-two-leg-promotion-relegation-playoff-format-confirmed; participants-derived-from-career-final-rankings",
    calendarPolicy:"Participantes definidos automaticamente após o encerramento das duas ligas; datas geradas no intervalo oficial de maio.",
    officialSource:"DFL — regulamento de promoção e permanência da Bundesliga."
  },
  {
    id:"germany-2-bundesliga-playoff-2026-27", name:"Playoff de acesso à 2. Bundesliga 2026/27", shortName:"Playoff 2. Bundesliga",
    season:2027, seasonLabel:"2026/27", calendarType:"split-year", country:"Alemanha", countryId:"germany", federation:"DFB / DFL",
    tier:"Playoff nacional", status:"available", participantCount:2, startDate:"2027-05-21", endDate:"2027-05-26",
    format:{participants:"3º colocado da 3. Liga contra o 16º colocado da 2. Bundesliga.",knockout:"Duas partidas, ida e volta, sem regra de gol fora. Empate no agregado após a volta: prorrogação e pênaltis."},
    rulesStatus:"official-two-leg-promotion-relegation-playoff-format-confirmed; participants-derived-from-career-final-rankings",
    calendarPolicy:"Participantes definidos automaticamente após o encerramento da 2. Bundesliga e da 3. Liga.",
    officialSource:"DFB / DFL — regulamento de promoção e permanência entre 2. Bundesliga e 3. Liga."
  },
  {
    id:"italy-serie-b-2026-27", name:"Serie BKT 2026/27", shortName:"Serie B",
    season:2027, seasonLabel:"2026/27", calendarType:"split-year", country:"Itália", countryId:"italy", federation:"FIGC / Lega B",
    tier:"Segunda divisão", status:"available", participantCount:20, startDate:"2026-08-21", endDate:"2027-05-30",
    gameCalendar:{roundIntervals:Array.from({length:37},(_,index)=>[5,13,21,29].includes(index)?3:7),minRestDays:3},
    format:{firstPhase:"Pontos corridos em turno e returno; 20 clubes, 38 rodadas e 380 partidas.",promotion:"Os dois primeiros sobem diretamente à Serie A. A terceira vaga é definida por acesso direto do 3º se a vantagem sobre o 4º superar 14 pontos; caso contrário, playoff entre 3º e 8º.",relegation:"Três últimos rebaixados diretamente; o 17º também cai se ficar a mais de quatro pontos do 16º. Caso contrário, play-out entre 17º e 16º."},
    rulesStatus:"official-2026-27-clubs-and-promotion-relegation-rules-confirmed; generated-fixtures-not-official-fixture-list",
    calendarPolicy:"Carreira europeia começa em 01/07/2026. Temporada 2026/27 inicia em 21/08/2026; rodadas geradas pelo Manager2027 não substituem a tabela oficial da Lega B.",
    officialSource:"Lega B — elenco 2026/27; FIGC Comunicato Ufficiale 25/A, reproduzido no Comunicato Lega Pro 26/L de 29/07/2026."
  },
  {
    id:"italy-serie-c-2026-27", name:"Serie C Sky Wifi 2026/27", shortName:"Serie C",
    season:2027, seasonLabel:"2026/27", calendarType:"split-year", country:"Itália", countryId:"italy", federation:"FIGC / Lega Pro",
    tier:"Terceira divisão", status:"available", participantCount:60, startDate:"2026-08-23", endDate:"2027-06-07",
    gameCalendar:{roundIntervals:Array.from({length:37},(_,index)=>[3,12,19,26].includes(index)?3:7),minRestDays:3},
    format:{firstPhase:"60 clubes em três grupos regionais de 20 (Girone A, B e C); cada grupo disputa turno e returno, 38 rodadas e 380 partidas.",promotion:"Os campeões dos três grupos sobem diretamente à Serie B. A quarta vaga é decidida pelo playoff nacional da Serie C, com restrição às equipes Sub-23: Juventus Next Gen, Atalanta U23 e Inter U23 não podem ser promovidas.",relegation:"A última colocada de cada grupo cai diretamente; 16º x 19º e 17º x 18º disputam play-outs em ida e volta. Se a diferença superar oito pontos, o confronto não ocorre e a pior colocada cai diretamente."},
    rulesStatus:"official-2026-27-organic-and-three-groups-confirmed; direct-promotion-and-national-playoff-format-confirmed; relegation-playout-rules-confirmed-from-2025-2028-lega-pro-guidelines; generated-fixtures-not-official-fixture-list",
    calendarPolicy:"Carreira começa em 01/07/2026. A Serie C 2026/27 começou em 23/08/2026 e a fase regular termina em 25/04/2027; calendário interno gerado sem se apresentar como tabela oficial.",
    officialSource:"Lega Pro — organico e calendário 2026/27; Linee Guida 2025-2028; regulamento dos play-offs 2026/27."
  },
  {
    id:"italy-coppa-italia-2026-27", name:"Coppa Italia Frecciarossa 2026/27", shortName:"Coppa Italia",
    season:2027, seasonLabel:"2026/27", calendarType:"split-year", country:"Itália", countryId:"italy", federation:"FIGC / Lega Serie A",
    tier:"Copa nacional", status:"available", participantCount:44, startDate:"2026-08-08", endDate:"2027-05-19",
    gameCalendar:{roundIntervals:[7,14,13,14,14,42,7,49,77],minRestDays:3},
    format:{firstPhase:"44 clubes: 20 da Serie A, 20 da Serie B e quatro convidados da Serie C. Oito começam no preliminar, 28 entram nos 32-avos e oito cabeças de chave entram nas oitavas.",knockout:"Preliminar, 32-avos, 16-avos, oitavas e quartas em jogo único; semifinais em ida e volta; final em jogo único. Empate em jogos únicos até as quartas: pênaltis após 90 minutos. Semifinais e final: prorrogação e pênaltis se necessário."},
    rulesStatus:"official-2026-27-format-participants-opening-draw-and-bracket-confirmed",
    calendarPolicy:"Calendário e chave oficial da Lega Serie A 2026/27 importados; a carreira gera resultados próprios sem copiar placares reais.",
    officialSource:"Lega Serie A — Regolamento Coppa Italia 2026/27 e calendário ufficiale."
  },
  {
    id:"italy-supercoppa-2026-27", name:"EA SPORTS FC Supercup 2026/27", shortName:"Supercoppa Italiana",
    season:2027, seasonLabel:"2026/27", calendarType:"split-year", country:"Itália", countryId:"italy", federation:"FIGC / Lega Serie A",
    tier:"Supercopa nacional", status:"available", participantCount:2, startDate:"2026-12-22", endDate:"2026-12-22",
    format:{ final:"Partida única entre Inter (campeão da Serie A 2025/26) e Lazio (finalista da Coppa Italia 2025/26, após coincidência do campeão nacional e vencedor da Copa). Empate após 90 minutos: prorrogação de 30 minutos e, persistindo, pênaltis." },
    rulesStatus:"official-2026-27-participants-date-venue-and-match-format-confirmed",
    calendarPolicy:"Edição 2026/27 em 22/12/2026, no Stadio Giuseppe Meazza, em Milão. O formato de edições futuras depende da decisão anual da Lega Serie A.",
    officialSource:"Lega Serie A — comunicado EA SPORTS FC Supercup 2026/27 de 01/10/2026 e Comunicato Ufficiale n. 43."
  },

  {
    id:"spain-segunda-2026-27", name:"LaLiga HYPERMOTION 2026/27", shortName:"Segunda División",
    season:2027, seasonLabel:"2026/27", calendarType:"split-year", country:"Espanha", countryId:"spain", federation:"RFEF / LALIGA",
    tier:"Segunda divisão", status:"available", participantCount:22, startDate:"2026-08-15", endDate:"2027-06-20",
    gameCalendar:{minRestDays:3},
    format:{league:"22 clubes em grupo único, turno e returno, 42 rodadas.",promotion:"Os dois primeiros sobem diretamente à LaLiga. Do 3º ao 6º lugar disputam playoff por uma vaga adicional.",relegation:"Os quatro últimos são rebaixados à Primera Federación."},
    rulesStatus:"official-2026-27-competition-size-and-promotion-relegation-format-confirmed; generated-fixtures",
    calendarPolicy:"Calendário interno gerado a partir de agosto de 2026; resultados e acessos das próximas temporadas vêm da carreira.",
    officialSource:"RFEF — Bases de Competición de Primera y Segunda División 2026/27."
  },
  {
    id:"spain-primera-federacion-2026-27", name:"Primera Federación 2026/27", shortName:"Primera Federación",
    season:2027, seasonLabel:"2026/27", calendarType:"split-year", country:"Espanha", countryId:"spain", federation:"RFEF",
    tier:"Terceira divisão", status:"available", participantCount:40, startDate:"2026-08-29", endDate:"2027-05-30",
    gameCalendar:{minRestDays:3},
    format:{league:"40 clubes em dois grupos de 20, com turno e returno e 38 rodadas por grupo.",promotion:"Os campeões dos dois grupos sobem diretamente. Os clubes do 2º ao 5º lugar de cada grupo disputam playoff cruzado; os dois vencedores completam quatro acessos à Segunda División.",relegation:"Não implementado no Manager2027, conforme configuração aprovada para esta carreira."},
    rulesStatus:"official-2026-27-groups-and-promotion-format-confirmed; relegation-disabled-by-game-design",
    calendarPolicy:"Dois grupos independentes; as quatro vagas de acesso são registradas na transição anual da carreira.",
    officialSource:"RFEF — Bases de Competición de Primera Federación 2026/27."
  },
  {
    id:"spain-copa-del-rey-2026-27", name:"Copa del Rey 2026/27", shortName:"Copa del Rey",
    season:2027, seasonLabel:"2026/27", calendarType:"split-year", country:"Espanha", countryId:"spain", federation:"RFEF",
    tier:"Copa nacional", status:"available", participantCount:126, startDate:"2026-09-16", endDate:"2027-04-24",
    format:{participants:"126 clubes: equipes das divisões nacionais e representantes territoriais classificados; clubes de divisões inferiores participam somente desta copa e não tornam suas ligas jogáveis.",knockout:"Eliminatória prévia e semifinais em ida e volta; primeira eliminatória (56 jogos), segunda (28), dezesseis-avos (32 clubes, com os quatro da Supercopa), oitavas, quartas e final em jogo único. Empates em jogos únicos: prorrogação e pênaltis."},
    rulesStatus:"official-rfef-2026-27-format-and-126-participants-registered; career-generated-bracket-integrated",
    calendarPolicy:"A chave é gerada dentro da carreira, com entrada dos quatro classificados à Supercopa nos dezesseis-avos e janela de datas oficiais.",
    officialSource:"RFEF — Bases de Competición de la Copa de S.M. el Rey 2026/27."
  },
  {
    id:"spain-supercopa-2026-27", name:"Supercopa de España 2026/27", shortName:"Supercopa da Espanha",
    season:2027, seasonLabel:"2026/27", calendarType:"split-year", country:"Espanha", countryId:"spain", federation:"RFEF",
    tier:"Supercopa nacional", status:"available", participantCount:4, startDate:"2027-01-06", endDate:"2027-01-10",
    format:{participants:"Finalistas da Copa del Rey anterior e os dois primeiros da LaLiga anterior. Se houver coincidência, as vagas da liga passam aos próximos melhores classificados.",finalFour:"Duas semifinais e final, todas em jogo único. Empate após 90 minutos vai diretamente aos pênaltis, sem prorrogação."},
    rulesStatus:"official-final-four-format-and-qualification-criteria-confirmed; future-participants-derived-from-career-results",
    calendarPolicy:"Edições futuras aguardam o encerramento da LaLiga e da Copa del Rey da temporada anterior da carreira.",
    officialSource:"RFEF — Bases de Competición de la Supercopa de España 2026/27."
  },
  {
    id:"albania-superiore-2026-27",name:"Abissnet Superiore 2026/27",shortName:"Abissnet Superiore",season:2027,seasonLabel:"2026/27",calendarType:"split-year",country:"Albânia",countryId:"albania",federation:"FSHF",tier:"Primeira divisão",status:"available",participantCount:10,startDate:"2026-08-22",endDate:"2027-05-30",format:{regular:"10 clubes em três voltas, 27 rodadas.",finalPhase:"Os seis primeiros disputam play-off em ida e volta (10 rodadas); os quatro últimos disputam play-out em três voltas (9 rodadas). Os pontos da fase regular são reduzidos à metade antes da fase final.",relegation:"Não há rebaixamento no Manager2027; a liga mantém dez clubes."},rulesStatus:"official-2026-27-format; no-relegation-by-user-approved-game-policy; split-phase-engine-pending",calendarPolicy:"Início em 22/08/2026; fase final depende da implementação do motor de divisão de tabela.",officialSource:"FSHF — Abissnet Superiore 2026/27"
  },
  {
    id:"albania-cup-2026-27",name:"Kupa e Shqipërisë 2026/27",shortName:"Copa da Albânia",season:2027,seasonLabel:"2026/27",calendarType:"split-year",country:"Albânia",countryId:"albania",federation:"FSHF",tier:"Copa nacional",status:"available",participantCount:16,startDate:"2026-09-16",endDate:"2027-05-20",format:{participants:"16 clubes: dez da Abissnet Superiore e seis convidados exclusivos da copa.",roundOf16:"Partida única.",quarterFinals:"Ida e volta.",semiFinals:"Ida e volta.",final:"Partida única.",qualification:"Campeão classifica-se à UEFA Conference League Q1."},rulesStatus:"manager-simplified-16-club-field; european-qualification-confirmed",calendarPolicy:"Os seis convidados não integram divisão jogável.",officialSource:"FSHF — Kupa e Shqipërisë 2026/27; UEFA Access List 2027/28"
  },
  {
    id:"greece-super-league-2026-27", name:"Stoiximan Super League 2026/27", shortName:"Super League",
    season:2027, seasonLabel:"2026/27", calendarType:"split-year", country:"Grécia", countryId:"greece", federation:"EPO / Super League Greece",
    tier:"Primeira divisão", status:"available", participantCount:14, startDate:"2026-08-22", endDate:"2027-05-30",
    format:{regular:"14 clubes em turno e returno, 26 rodadas.",finalPhase:"Play-offs 1–4 pelo título; grupo 5–8 por vagas europeias com pontos reduzidos à metade e arredondados para cima; play-out 9–14.",relegation:"Sem rebaixamento no Manager2027, conforme decisão do usuário."},
    rulesStatus:"official-2026-27-14-club-competition-and-split-format; relegation-disabled-by-user-policy; UEFA-2027-28-base-slots-recorded",
    calendarPolicy:"Temporada europeia iniciada em agosto de 2026; 26 rodadas regulares e fases finais em 2027. Datas geradas pelo Manager2027 dentro das janelas oficiais, sem se apresentarem como tabela oficial.",
    officialSource:"Super League Greece — regulamento 2026/27; UEFA Access List 2027/28."
  },
  {
    id:"greece-cup-2026-27", name:"Κύπελλο Ελλάδας 2026/27", shortName:"Copa da Grécia",
    season:2027, seasonLabel:"2026/27", calendarType:"split-year", country:"Grécia", countryId:"greece", federation:"EPO",
    tier:"Copa nacional", status:"available", participantCount:28, startDate:"2026-08-11", endDate:"2027-05-22", finalVenue:"OAKA",
    format:{participants:"28 clubes: 14 participantes do pré-eliminatório (13 clubes elegíveis da Super League 2 e AO Trikala, campeão amador), nove clubes da Super League 1 não classificados à Europa e cinco representantes europeus da Super League 1.",qualifying:"Primeiro pré-eliminatório com 14 clubes (um jogo e 12 folgas); segundo pré-eliminatório com 22 clubes em 11 jogos.",leaguePhase:"16 clubes, quatro potes e quatro partidas por equipe (duas em casa e duas fora); os quatro primeiros avançam diretamente às quartas e do 5º ao 12º disputam playoffs.",knockout:"Playoffs e quartas em jogo único, sem prorrogação (pênaltis); semifinais em ida e volta com prorrogação e pênaltis se necessário; final única com prorrogação e pênaltis. A EPO exige dois jogadores elegíveis às seleções gregas, nascidos a partir de 01/01/2004, em campo durante todo o jogo e a prorrogação.",qualification:"Campeão classifica-se aos play-offs da UEFA Europa League 2027/28, sujeito à redistribuição oficial da UEFA."},
    rulesStatus:"official-EPO-2026-27-regulation-28-clubs-and-16-team-league-phase; cup-winner-UEFA-Europa-League-play-off-place",
    calendarPolicy:"Janelas oficiais da EPO para os pré-eliminatórios, League Phase, playoffs, quartas, semifinais e final; adversários são definidos pelo sorteio gerado na carreira.",
    officialSource:"EPO — Προκήρυξη Κυπέλλου Ελλάδας 2026/27, artigos 14–15; UEFA Europa League Regulations 2026/27."
  },
  {
    id:"belgium-jupiler-pro-league-2026-27",name:"Jupiler Pro League 2026/27",shortName:"Jupiler Pro League",season:2027,seasonLabel:"2026/27",calendarType:"split-year",country:"Bélgica",countryId:"belgium",federation:"RBFA / Pro League",tier:"Primeira divisão",status:"available",participantCount:18,startDate:"2026-08-07",endDate:"2027-05-21",relegationPlaces:0,gameCalendar:{roundIntervals:[14,7,7,14,7,7,14,7,7,14,7,7,14,7,7,14,7,7,14,7,7,14,7,7,7,7,7,7,7,7,7,7,7],minRestDays:3},format:{firstPhase:"Pontos corridos em turno e returno; 18 clubes, 34 rodadas e 306 partidas, sem playoffs.",relegation:"Nenhum rebaixamento no Manager2027, conforme decisão do usuário.",europeanQualification:"Bélgica ocupa o 8º lugar no coeficiente-base para 2027/28: campeão na fase de liga da Champions; vice na 3ª pré-eliminatória da Champions; campeão da Croky Cup no play-off da Europa League; 3º na 2ª pré-eliminatória da Europa League; 4º na 2ª pré-eliminatória da Conference League; se o campeão da Copa já estiver classificado via liga, a vaga pode descer ao 5º na Conference League."},rulesStatus:"official-2026-27-18-club-format; custom-no-relegation; uefa-access-list-2027-28-rank-8",calendarPolicy:"Abertura em 07/08/2026 e última rodada no fim de semana de 21–23/05/2027; datas geradas pelo Manager2027, sem midweeks e com pausas de calendário.",officialSource:"Pro League — formato e calendário 2026/27; RBFA — Regulamento Federal Livro B, art. B7.42; UEFA — ranking de associações e access list 2027/28."
  },
  {
    id:"belgium-croky-cup-2026-27",name:"Croky Cup 2026/27",shortName:"Croky Cup",season:2027,seasonLabel:"2026/27",calendarType:"split-year",country:"Bélgica",countryId:"belgium",federation:"RBFA / Pro League",tier:"Copa nacional",status:"available",careerSelectable:false,participantCount:33,startDate:"2026-09-26",endDate:"2027-05-30",format:{participants:"33 equipes ao longo da campanha: os 18 clubes da Jupiler Pro League e 15 classificados adicionais de divisões profissionais inferiores e futebol amador, cadastrados exclusivamente para a Copa. A fase principal de 1/16 avos reúne 32 clubes após a eliminatória preliminar de KSK Heist x KFC Nijlen.",knockout:"Eliminação direta em jogo único até as quartas; semifinais em ida e volta; final em jogo único.",schedule:"Oitavas em 04–06/12/2026; quartas em 02–04/02/2027; semifinais em 02–04/03 e 20–22/04/2027; final após o encerramento das ligas.",continentalQualification:"Campeão recebe a vaga belga na Europa League 2027/28, sujeita à redistribuição UEFA."},rulesStatus:"official-32-club-knockout-format; cup-only-lower-division-entrants",calendarPolicy:"Datas das fases finais seguem a janela publicada pela Pro League; a adaptação mantém os 14 classificados adicionais apenas na Copa, sem disponibilizar suas divisões para carreira.",officialSource:"RBFA — Regulamento Federal Livro B, arts. B7.53–B7.59; Pro League — calendário Croky Cup 2026/27; UEFA Access List 2027/28."},

  {
    id:"england-championship-2026-27",name:"EFL Championship 2026/27",shortName:"Championship",season:2027,seasonLabel:"2026/27",calendarType:"split-year",country:"Inglaterra",countryId:"england",federation:"EFL",tier:"Segunda divisão",status:"available",participantCount:24,startDate:"2026-08-14",endDate:"2027-05-08",relegationPlaces:3,
    format:{firstPhase:"Pontos corridos em turno e returno: 24 clubes, 46 rodadas e 552 partidas.",promotion:"Os dois primeiros sobem diretamente; do 3º ao 6º disputam os play-offs de acesso, com final em Wembley.",relegation:"Os três últimos são rebaixados à League One."},
    rulesStatus:"EFL-2026-27-24-club-format; official-promotion-playoffs; official-three-relegation-places",
    calendarPolicy:"Datas-base da EFL 2026/27; calendário completo gerado pelo motor da temporada, respeitando os intervalos e os jogos de copas.",
    officialSource:"EFL — calendário 2026/27 e regulamentos Sky Bet Championship."
  },
  {
    id:"england-league-one-2026-27",name:"EFL League One 2026/27",shortName:"League One",season:2027,seasonLabel:"2026/27",calendarType:"split-year",country:"Inglaterra",countryId:"england",federation:"EFL",tier:"Terceira divisão",status:"available",participantCount:24,startDate:"2026-08-14",endDate:"2027-05-08",relegationPlaces:4,
    format:{firstPhase:"Pontos corridos em turno e returno: 24 clubes, 46 rodadas e 552 partidas.",promotion:"Os dois primeiros sobem diretamente; do 3º ao 6º disputam os play-offs de acesso, com final em Wembley.",relegation:"Os quatro últimos são rebaixados à League Two."},
    rulesStatus:"EFL-2026-27-24-club-format; official-promotion-playoffs; official-four-relegation-places",
    calendarPolicy:"Datas-base da EFL 2026/27; calendário completo gerado pelo motor da temporada, respeitando os intervalos e os jogos de copas.",
    officialSource:"EFL — calendário 2026/27 e regulamentos Sky Bet League One."
  },
  {
    id:"england-league-two-2026-27",name:"EFL League Two 2026/27",shortName:"League Two",season:2027,seasonLabel:"2026/27",calendarType:"split-year",country:"Inglaterra",countryId:"england",federation:"EFL",tier:"Quarta divisão",status:"available",participantCount:24,startDate:"2026-08-14",endDate:"2027-05-08",relegationPlaces:2,
    format:{firstPhase:"Pontos corridos em turno e returno: 24 clubes, 46 rodadas e 552 partidas.",promotion:"Os três primeiros sobem diretamente; do 4º ao 7º disputam os play-offs de acesso, com final em Wembley.",relegation:"Os dois últimos são rebaixados à National League."},
    rulesStatus:"EFL-2026-27-24-club-format; official-promotion-playoffs; official-two-relegation-places",
    calendarPolicy:"Datas-base da EFL 2026/27; calendário completo gerado pelo motor da temporada, respeitando os intervalos e os jogos de copas.",
    officialSource:"EFL — calendário 2026/27 e regulamentos Sky Bet League Two."
  },
  {
    id:"england-fa-cup-2026-27",name:"Emirates FA Cup 2026/27",shortName:"FA Cup",season:2027,seasonLabel:"2026/27",calendarType:"split-year",country:"Inglaterra",countryId:"england",federation:"The FA",tier:"Copa nacional",status:"available",participantCount:124,startDate:"2026-08-08",endDate:"2027-05-22",
    format:{qualifying:"Fases preliminares e classificatórias definem os 32 clubes não profissionais que entram na primeira rodada principal.",participants:"124 clubes no total: 20 da Premier League, 24 da Championship, 48 da League One e League Two e 32 classificados não profissionais.",proper:"Os clubes da Premier League e Championship entram na terceira rodada; clubes da League One e League Two e os 32 classificados não profissionais entram na primeira rodada principal.",matches:"Partida única; empate após 90 minutos leva à prorrogação e, persistindo, disputa por pênaltis."},
    rulesStatus:"FA-2026-27-official-round-dates; 124-participants; tiered-entry; full-single-match-knockout-engine-integrated",
    calendarPolicy:"Datas oficiais da The FA 2026/27; o motor gera as fases eliminatórias em jogo único, com entrada dos clubes por divisão e os 32 classificados não profissionais.",
    officialSource:"The FA — Emirates FA Cup 2026/27, round dates and competition rules."
  },
  {
    id:"england-efl-cup-2026-27",name:"Carabao Cup 2026/27",shortName:"EFL Cup",season:2027,seasonLabel:"2026/27",calendarType:"split-year",country:"Inglaterra",countryId:"england",federation:"EFL",tier:"Copa da Liga",status:"available",participantCount:92,startDate:"2026-08-07",endDate:"2027-03-21",
    format:{participants:"92 clubes: 20 da Premier League e 72 da EFL; clubes participantes de competições UEFA entram na terceira fase, os demais clubes da Premier League na segunda fase e os clubes da EFL na primeira fase, com preliminar quando necessária.",knockout:"Eliminação direta em jogo único até as quartas; semifinais em ida e volta; final em jogo único.",tieBreak:"Até as quartas, empate após 90 minutos é decidido diretamente por pênaltis. Semifinais e final têm prorrogação antes dos pênaltis."},
    rulesStatus:"EFL-2026-27-official-round-dates; 92-club-entry-structure; preliminary-and-tiered-entry; full-knockout-engine-integrated",
    calendarPolicy:"Janelas oficiais da EFL 2026/27; motor respeita preliminar, regionalização nas duas primeiras fases e entrada dos clubes da Premier League conforme participação UEFA.",
    officialSource:"EFL — Carabao Cup 2026/27, key information and competition rules."
  },

  {
    id:"azerbaijan-premier-league-2026-27",name:"Misli Premyer Liqası 2026/27",shortName:"Premyer Liqası",season:2027,seasonLabel:"2026/27",calendarType:"split-year",country:"Azerbaijão",countryId:"azerbaijan",federation:"AFFA / PFL",tier:"Primeira divisão",status:"available",participantCount:12,startDate:"2026-08-14",endDate:"2027-05-16",relegationPlaces:0,gameCalendar:{roundIntervals:Array(32).fill(7),minRestDays:3},
    format:{firstPhase:"Pontos corridos em três voltas: 12 clubes, 33 rodadas e 198 partidas.",relegation:"Nenhum clube será rebaixado no Manager2027, conforme decisão do usuário.",continentalQualification:"Campeão à fase qualificatória da UEFA Champions League; 2º e 3º à fase qualificatória da UEFA Conference League. O vencedor da Copa do Azerbaijão ocupa a vaga da UEFA Europa League; se já classificado via liga, a vaga é redistribuída conforme a lista de acesso UEFA."},
    rulesStatus:"official-2026-27-12-club-triple-round-robin-33-rounds; custom-no-relegation-by-user-decision; uefa-2027-28-cup-and-league-places",
    calendarPolicy:"Temporada de 14/08/2026 a 16/05/2027; datas individuais distribuídas pelo Manager2027 ao longo da janela oficial.",
    officialSource:"AFFA/PFL — Premyer Liqası 2026/27; tabela e calendário oficiais; regras de acesso UEFA 2027/28."
  },
  {
    id:"azerbaijan-cup-2026-27",name:"Azərbaycan Kuboku 2026/27",shortName:"Copa do Azerbaijão",season:2027,seasonLabel:"2026/27",calendarType:"split-year",country:"Azerbaijão",countryId:"azerbaijan",federation:"AFFA / PFL",tier:"Copa nacional",status:"available",participantCount:34,startDate:"2026-10-07",endDate:"2027-05-12",
    format:{participants:"34 clubes: 12 da Premyer Liqası, 10 da Birinci Liqa e 12 da II Liqa. As divisões inferiores são cadastradas somente como participantes da Copa, não como ligas jogáveis.",knockout:"Seis partidas na primeira fase classificatória; 12 na segunda fase; oitavas com entrada dos quatro clubes restantes da elite. Quartas e semifinais em ida e volta; final em partida única."},
    continentalQualification:{competition:"UEFA Europa League 2027/28",round:"first-qualifying-round",cupWinner:true},
    rulesStatus:"official-2026-27-34-participants-12-premier-10-first-12-second; official-early-single-match-later-two-legs; cup-winner-europa-league-q1",
    calendarPolicy:"Fases classificatórias em outubro; oitavas em dezembro; quartas e semifinais em 2027; final prevista para 12/05/2027 em Ganja.",
    officialSource:"AFFA/PFL — sorteio da Copa do Azerbaijão 2026/27; 34 participantes e regulamento das fases."
  },
  {
    id:"austria-bundesliga-2026-27",name:"ADMIRAL Bundesliga 2026/27",shortName:"Bundesliga",season:2027,seasonLabel:"2026/27",calendarType:"split-year",country:"Áustria",countryId:"austria",federation:"ÖFB / Bundesliga",tier:"Primeira divisão",status:"available",participantCount:12,startDate:"2026-07-24",endDate:"2027-05-30",relegationPlaces:0,
    format:{firstPhase:"12 clubes em turno e returno: 22 rodadas. Os seis primeiros avançam ao grupo do campeonato e os seis últimos ao grupo de qualificação; cada grupo disputa mais dez rodadas em turno e returno, mantendo os pontos da fase inicial.",relegation:"Nenhum clube será rebaixado no Manager2027, conforme decisão do usuário."},
    rulesStatus:"official-2026-27-12-club-split-season-22-plus-10; custom-no-relegation-by-user-decision",
    calendarPolicy:"Datas-base distribuídas pelo Manager2027 dentro da janela oficial da temporada; grupos finais definidos pela classificação após 22 rodadas.",
    officialSource:"Österreichische Fußball-Bundesliga — Regulamento 2026/27, §§2 e 3."
  },
  {
    id:"austria-oefb-cup-2026-27",name:"UNIQA ÖFB Cup 2026/27 — formato reduzido",shortName:"Copa da Áustria",season:2027,seasonLabel:"2026/27",calendarType:"split-year",country:"Áustria",countryId:"austria",federation:"ÖFB",tier:"Copa nacional",status:"available",participantCount:24,startDate:"2026-08-28",endDate:"2027-05-01",
    format:{participants:"24 clubes: os 12 da Bundesliga e os 12 da 2. Liga; a segunda divisão existe apenas como cadastro de participantes da Copa.",knockout:"Formato reduzido: oito clubes da elite entram diretamente nas oitavas; os outros quatro da Bundesliga enfrentam os 12 clubes da 2. Liga em oito jogos preliminares; depois oitavas, quartas, semifinais e final, em jogo único."},
    rulesStatus:"official-2026-27-participant-pool-reduced-to-24-by-user; single-match-manager-adaptation",
    calendarPolicy:"Preliminar no fim de agosto de 2026; oitavas em outubro; quartas em fevereiro; semifinais em março; final em 1º de maio de 2027.",
    officialSource:"ÖFB — UNIQA ÖFB Cup 2026/27; adaptação de 24 participantes autorizada pelo usuário."
  },
  {
    id:"andorra-primera-divisio-2026-27",name:"Primera Divisió 2026/27",shortName:"Primera Divisió",season:2027,seasonLabel:"2026/27",calendarType:"split-year",country:"Andorra",countryId:"andorra",federation:"FAF",tier:"Primeira divisão",status:"available",participantCount:10,startDate:"2026-09-05",endDate:"2027-05-16",relegationPlaces:0,
    format:{firstPhase:"Pontos corridos em três voltas: 10 clubes, 27 jornadas e 135 partidas.",relegation:"Nenhum clube é rebaixado no Manager2027, conforme decisão do usuário; o formato oficial prevê descenso direto do último colocado e promoção/repescagem para o penúltimo."},
    rulesStatus:"official-2026-27-10-club-three-round-robin; custom-no-relegation-by-user-decision",
    calendarPolicy:"Janela oficial da temporada de 5 de setembro de 2026 a 16 de maio de 2027; datas individuais distribuídas pelo Manager2027 e identificadas como geradas.",
    officialSource:"FAF — Lliga Multisegur Assegurances 2026/27; classificação e calendário oficiais."
  },
  {
    id:"andorra-copa-constitucio-2027",name:"Copa Constitució Valira Seguretat 2027",shortName:"Copa de Andorra",season:2027,seasonLabel:"2026/27",calendarType:"split-year",country:"Andorra",countryId:"andorra",federation:"FAF",tier:"Copa nacional",status:"available",participantCount:16,startDate:"2027-01-09",endDate:"2027-05-23",
    format:{knockout:"16 clubes em quatro rondas eliminatórias: oitavas, quartas, semifinais e final, todas em partida única. O chaveamento das oitavas e as datas-base foram publicados pela FAF.",participants:"Os 10 clubes da primeira divisão e seis participantes adicionais da segunda divisão."},
    rulesStatus:"official-2027-16-participants-round-of-16-pairings-and-dates; single-match-knockout-engine; tie-break-detail-not-confirmed",
    calendarPolicy:"Oitavas em 9 e 10 de janeiro; quartas em 10 e 11 de março; semifinais em 28 e 29 de abril; final em 23 de maio. Datas publicadas pela FAF.",
    officialSource:"FAF — Definits els emparellaments de la Copa Constitució Valira Seguretat 2027 (24/11/2026)."
  },

  {
    id:"turkey-super-lig-2026-27",name:"Trendyol Süper Lig 2026/27",shortName:"Süper Lig",season:2027,seasonLabel:"2026/27",calendarType:"split-year",country:"Turquia",countryId:"turkey",federation:"TFF",tier:"Primeira divisão",status:"available",participantCount:18,startDate:"2026-08-08",endDate:"2027-05-16",relegationPlaces:0,gameCalendar:{roundIntervals:Array(33).fill(7),minRestDays:3},
    format:{firstPhase:"Pontos corridos em turno e returno; 18 clubes, 34 rodadas e 306 partidas.",relegation:"Nenhum clube é rebaixado no Manager2027, conforme decisão do usuário; o regulamento TFF original prevê três rebaixados.",adaptation:"A temporada usa os 18 participantes oficiais de 2026/27."},
    rulesStatus:"official-2026-27-18-club-double-round-robin; custom-no-relegation-by-user-decision",
    calendarPolicy:"Janela da temporada 2026/27; datas individuais das rodadas são geradas pelo Manager2027 e não são apresentadas como tabela oficial.",
    officialSource:"TFF — 2026–2027 Sezonu Süper Lig Müsabakaları Statüsü; lista oficial de participantes 2026/27."
  },
  {
    id:"turkey-cup-2026-27",name:"Ziraat Türkiye Kupası 2026/27",shortName:"Copa da Turquia",season:2027,seasonLabel:"2026/27",calendarType:"split-year",country:"Turquia",countryId:"turkey",federation:"TFF",tier:"Copa nacional",status:"available",participantCount:18,startDate:"2026-09-15",endDate:"2027-05-20",
    format:{officialFormat:"A edição oficial tem 146 clubes: cinco fases eliminatórias, oitavas, quartas, semifinais e final. Jogos únicos, exceto semifinais em ida e volta; empate em jogo único vai à prorrogação e pênaltis.",managerAdaptation:"Nesta etapa, o Manager2027 representa somente os 18 clubes da Süper Lig já cadastrados. Quatro disputam uma fase preliminar e 14 entram diretamente nas oitavas. Clubes das divisões inferiores e amadores ainda não estão cadastrados, portanto a adaptação não reproduz a participação oficial completa.",knockout:"Preliminar, oitavas, quartas e final em jogo único; semifinais em ida e volta."},
    rulesStatus:"official-146-club-tff-format-documented; manager-adaptation-limited-to-18-super-lig-clubs",
    calendarPolicy:"Datas-base geradas para a adaptação de 18 clubes; não correspondem ao calendário oficial completo da TFF.",
    officialSource:"TFF — 2026–2027 Sezonu Türkiye Kupası Müsabakaları Statüsü, arts. 1–5."
  },


  {
    id:"armenia-premier-league-2026-27",name:"IDBank Armenian Premier League 2026/27",shortName:"Premier League",season:2027,seasonLabel:"2026/27",calendarType:"split-year",country:"Armênia",countryId:"armenia",federation:"FFA",tier:"Primeira divisão",status:"available",participantCount:12,startDate:"2026-07-31",endDate:"2027-05-28",relegationPlaces:0,gameCalendar:{roundIntervals:Array(32).fill(7),minRestDays:3},
    format:{firstPhase:"Pontos corridos em três voltas: 12 clubes, 33 jornadas e 198 partidas.",relegation:"Não há rebaixamento nesta edição 2026/27, pois a liga foi ampliada para 12 clubes. BKMA também possui proteção regulamentar especial ligada ao serviço militar."},
    rulesStatus:"official-2026-27-12-club-triple-round-robin-no-relegation",
    calendarPolicy:"Temporada de 31/07/2026 a 28/05/2027. As datas individuais são distribuídas pelo Manager2027 e identificadas como geradas, não como tabela oficial completa.",
    officialSource:"FFA — regulamento 2026/27 e calendário da competição; RSSSF — formato de três voltas e ausência de rebaixamento na edição."
  },
  {
    id:"armenia-cup-2026-27",name:"Armenian Cup 2026/27",shortName:"Copa da Armênia",season:2027,seasonLabel:"2026/27",calendarType:"split-year",country:"Armênia",countryId:"armenia",federation:"FFA",tier:"Copa nacional",status:"available",participantCount:21,startDate:"2026-08-24",endDate:"2027-05-15",
    format:{participants:"21 clubes ativos: 12 da Premier League e nove participantes adicionais. Hayq foi excluído antes da disputa; Olympia avançou por bye.",preliminary:"Cinco confrontos preliminares; os cinco vencedores juntam-se a dez clubes da elite e ao Olympia nas oitavas. FC Cilicia é o adversário de FC Avshar/Ararat; Hayq foi excluído.",knockout:"Oitavas, quartas, semifinais e final em partida única."},
    rulesStatus:"2026-27-official-cup-entrants-and-preliminary-pairings; single-match-knockout-confirmed; tie-break-adaptation",
    calendarPolicy:"Preliminar entre 24 e 27/08/2026; oitavas entre 25 e 29/10/2026. Quartas em 16 e 17/03/2027; semifinais em 13 e 14/04/2027; final em 11 e 12/05/2027, conforme calendário de partidas publicado para a edição.",
    officialSource:"FFA — sorteio preliminar 2026/27; FC Pyunik — comunicado de 18/11/2026 confirma quartas em jogo único."
  },
  {
    id:"belarus-premier-league-2027",name:"Vysshaya Liga 2027",shortName:"Vysshaya Liga",season:2027,seasonLabel:"2027",calendarType:"calendar-year",country:"Belarus",countryId:"belarus",federation:"ABFF",tier:"Primeira divisão",status:"available",participantCount:16,startDate:"2027-03-20",endDate:"2027-11-29",relegationPlaces:0,gameCalendar:{roundIntervals:Array(29).fill(7),minRestDays:3},
    format:{firstPhase:"Pontos corridos em turno e returno: 16 clubes, 30 jornadas e 240 partidas.",relegation:"Sem rebaixamento no Manager2027, conforme decisão do projeto."},
    rulesStatus:"2027-season-participants-confirmed; 16-club-four-round-robin; no-relegation-by-user-decision",
    calendarPolicy:"Temporada de ano civil; datas de 20/03 a 29/11/2027 distribuídas pelo Manager2027, sem afirmar que cada data gerada é oficial.",
    officialSource:"ABFF — composição da Vysshaya Liga 2027; calendário anual do futebol bielorrusso."
  },
  {
    id:"belarus-cup-2027-28",name:"Copa do Belarus 2027/28",shortName:"Copa do Belarus",season:2028,seasonLabel:"2027/28",calendarType:"split-year",country:"Belarus",countryId:"belarus",federation:"ABFF",tier:"Copa nacional",status:"available",participantCount:16,startDate:"2027-07-14",endDate:"2027-10-20",
    format:{participants:"Adaptação reduzida do Manager2027: somente os 16 clubes da Vysshaya Liga 2027, sem equipes das divisões inferiores.",knockout:"Oitavas, quartas, semifinais e final em partida única; empate decidido por pênaltis."},
    rulesStatus:"manager-reduced-format-16-premier-league-clubs; 2027-28-official-draw-and-dates-not-yet-published",
    calendarPolicy:"Calendário gerado pelo Manager2027 entre julho e outubro de 2027. Datas e confrontos não são apresentados como oficiais.",
    officialSource:"ABFF — Copa nacional; adaptação de participantes reduzida por decisão do projeto."
  } ,{
    id:"bosnia-premier-league-2026-27",name:"Premijer Liga BiH 2026/27",shortName:"Premijer Liga",season:2027,seasonLabel:"2026/27",calendarType:"split-year",country:"Bósnia e Herzegovina",countryId:"bosnia-and-herzegovina",federation:"NFSBiH",tier:"Primeira divisão",status:"available",participantCount:10,startDate:"2026-08-02",endDate:"2027-05-30",relegationPlaces:0,gameCalendar:{roundIntervals:Array(35).fill(8),minRestDays:3},
    format:{firstPhase:"Pontos corridos em quatro turnos: 10 clubes em quatro voltas, 36 jornadas e 180 partidas (36 jogos por clube).",relegation:"Sem rebaixamento no Manager2027, conforme decisão do projeto."},
    rulesStatus:"2026-27-official-10-club-premier-league; double-round-robin; no-relegation-by-user-decision",
    calendarPolicy:"Temporada 2026/27. As datas individuais são distribuídas pelo Manager2027 entre agosto de 2026 e maio de 2027; não são apresentadas como calendário oficial jogo a jogo.",
    officialSource:"NFSBiH — participantes da Premijer Liga BiH 2026/27; formato de 10 clubes."
  },
  {
    id:"bosnia-cup-2026-27",name:"Kup Bosne i Hercegovine 2026/27",shortName:"Copa da Bósnia",season:2027,seasonLabel:"2026/27",calendarType:"split-year",country:"Bósnia e Herzegovina",countryId:"bosnia-and-herzegovina",federation:"NFSBiH",tier:"Copa nacional",status:"available",participantCount:16,startDate:"2026-09-16",endDate:"2027-05-19",
    format:{participants:"Adaptação reduzida do Manager2027: os 10 clubes da Premijer Liga e seis convidados de divisões inferiores, exclusivos da Copa.",knockout:"Oitavas, quartas, semifinais e final em partida única; empate decidido por pênaltis."},
    rulesStatus:"official-2026-27-premier-league-participants-and-cup-qualification; manager-reduced-16-club-format",
    calendarPolicy:"Calendário e confrontos gerados pelo Manager2027 entre setembro de 2026 e maio de 2027; não são apresentados como datas ou sorteio oficiais.",
    officialSource:"NFSBiH / EscudosFC — lista de participantes e escudos 2026/27; formato de 16 participantes é adaptação do projeto."
  }

  ,{
    id:"bulgaria-first-league-2026-27",name:"Parva Liga 2026/27",shortName:"Parva Liga",season:2027,seasonLabel:"2026/27",calendarType:"split-year",country:"Bulgária",countryId:"bulgaria",federation:"BFU",tier:"Primeira divisão",status:"available",participantCount:14,startDate:"2026-07-18",endDate:"2027-05-29",relegationPlaces:0,gameCalendar:{roundIntervals:Array(30).fill(7),minRestDays:3},
    format:{firstPhase:"Fase regular: 14 clubes em turno e returno, 26 jornadas e 182 partidas. Depois, grupos: 1º–4º (campeonato), 5º–8º (Conference) e 9º–14º (manutenção). Os dois primeiros grupos jogam ida e volta; o grupo de manutenção joga turno único. O quarto do grupo do campeonato enfrenta o vencedor do grupo Conference em playoff de jogo único por vaga continental.",relegation:"Sem rebaixamento no Manager2027, conforme decisão do projeto."},
    rulesStatus:"BFU-2026-27-14-club-three-groups-format; no-relegation-by-user-decision",
    calendarPolicy:"Abertura prevista em julho de 2026 e encerramento em maio de 2027. Datas individuais geradas pelo Manager2027; não representam a tabela oficial jogo a jogo.",
    officialSource:"BFU — Regulamento de competições 2026/27, art. 2; 14 clubes, fase regular e divisão em três grupos."
  },
  {
    id:"bulgaria-cup-2026-27",name:"Kupa na Bulgaria 2026/27",shortName:"Copa da Bulgária",season:2027,seasonLabel:"2026/27",calendarType:"split-year",country:"Bulgária",countryId:"bulgaria",federation:"BFU",tier:"Copa nacional",status:"available",participantCount:16,startDate:"2026-10-17",endDate:"2027-05-19",
    format:{participants:"Adaptação reduzida do Manager2027: os 14 clubes da Parva Liga e dois convidados da Vtora Liga (Beroe e Hebar), exclusivos da Copa.",knockout:"Oitavas, quartas, semifinais e final em jogo único; empate decidido por pênaltis. A competição oficial tem fase preliminar e 50 participantes; a adaptação usa 16."},
    rulesStatus:"official-2026-27-cup-50-team-format-documented; manager-reduced-16-club-format",
    calendarPolicy:"Calendário e confrontos gerados pelo Manager2027; não são apresentados como sorteio ou datas oficiais.",
    officialSource:"BFU — Regulamento 2026/27, arts. 18–20; fase final oficial com 32 equipes (14 da Parva Liga e 18 vencedores da preliminar)."
  }
  ,{id:"kazakhstan-premier-league-2027",name:"Kazakhstan Premier League 2027",shortName:"Premier League",season:2027,seasonLabel:"2027",calendarType:"calendar-year",country:"Cazaquistão",countryId:"kazakhstan",federation:"KFF",tier:"Primeira divisão",status:"available",participantCount:16,startDate:"2027-03-05",endDate:"2027-10-31",relegationPlaces:0,gameCalendar:{roundIntervals:Array(30).fill(7),minRestDays:3},format:{league:"16 clubes em turno e returno, 30 rodadas e 240 partidas.",relegation:"Sem rebaixamento no Manager2027, conforme orientação do usuário."},rulesStatus:"KFF-2027-fixture-calendar-published; 16-club-double-round-robin; no-relegation-by-user-decision",calendarPolicy:"A KFF publicou o calendário-base de 2027. O Manager2027 gera o chaveamento e as datas regulares; não afirma reproduzir todos os confrontos oficiais jogo a jogo.",officialSource:"KFF — 2027 Kazakhstan Premier League fixtures, publicado em 17/12/2026."},
  {id:"kazakhstan-cup-2027",name:"Kazakhstan Cup 2027",shortName:"Copa do Cazaquistão",season:2027,seasonLabel:"2027",calendarType:"calendar-year",country:"Cazaquistão",countryId:"kazakhstan",federation:"KFF",tier:"Copa nacional",status:"available",participantCount:16,startDate:"2027-04-28",endDate:"2027-11-06",format:{participants:"Adaptação reduzida com os 16 clubes da Premier League; sem participantes adicionais de divisões inferiores.",knockout:"Oitavas, quartas, semifinais e final em jogo único; empate decidido por pênaltis. A Copa oficial começa com 32 clubes."},rulesStatus:"KFF-2027-calendar-round-of-32-official; manager-reduced-16-club-format",calendarPolicy:"Datas-base adaptadas ao calendário publicado pela KFF; a edição reduzida começa nas oitavas e usa jogo único nas fases.",officialSource:"KFF — calendário 2027: Round of 32 em 14/04, Round of 16 em 28/04, quartas em 12/05, semifinais em junho e final em 06–07/11."}

]);

export function getCompetitionById(competitionId) {
  return competitions.find(competition => competition.id === competitionId) ?? null;
}
