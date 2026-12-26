
# Etapa 41 — Campeonato Goiano 2027

## Base e segurança
- Desenvolvimento isolado na branch `etapa-41-campeonato-goiano-2027`, criada a partir da `main` atual.
- Não alterar arquivos de saves de carreira.
- Não integrar nem publicar na `main` sem autorização explícita.
- Escudos locais existentes são reaproveitados; Rio Verde e Goianésia usam placeholder até confirmação de arquivo local confiável.

## Participantes e grupos oficiais
Conforme REC da FGF publicado em 19/11/2026:
- Grupo A: Vila Nova, Agro Esporte, Anápolis e Rio Verde.
- Grupo B: Atlético Goianiense, Aparecidense, Anapolina e Goiatuba.
- Grupo C: Goiás, CRAC, Goianésia e Jataiense.

## Primeira fase
- Três grupos de quatro; clubes do mesmo grupo não se enfrentam.
- Cada clube enfrenta os oito clubes dos outros dois grupos, em turno único.
- Oito rodadas, 48 partidas, quatro mandos e quatro jogos fora por clube.
- Classificação única geral; os oito primeiros avançam.
- Desempate da primeira fase: vitórias, saldo de gols, gols pró, menos vermelhos, menos amarelos e sorteio.
- Datas, horários e estádios importados da tabela detalhada da FGF publicada em 18/12/2026. A 7ª rodada mantém datas-base 30 ou 31/01 sem horários confirmados.

## Fases finais oficiais
- Quartas em jogo único: 1º x 8º, 2º x 7º, 3º x 6º e 4º x 5º; mando do melhor classificado e empate decidido em pênaltis.
- Semifinais em ida e volta: melhor campanha acumulada x 4ª; 2ª x 3ª. Desempate por pontos ganhos nos dois jogos, saldo de gols e pênaltis.
- Final em ida e volta; a volta pertence ao clube com melhor campanha acumulada nas fases anteriores. Desempate por pontos, saldo de gols e pênaltis.
- Datas previstas pela FGF: finais em 28/02 e 07/03/2027. Quartas e semifinais usam datas-base geradas pelo Manager2027 até publicação de tabela detalhada específica.

## Copa Goiás — Troféu Maguito Vilela
- Os quatro eliminados nas quartas disputam a Copa Goiás, em duas semifinais e final, todas em ida e volta.
- Ordenação dos quatro clubes por desempenho na primeira fase e nas quartas: 1º x 4º e 2º x 3º.
- Os melhores classificados decidem as semifinais em casa. A volta da final pertence ao clube com melhor campanha acumulada, incluindo as semifinais.
- Campeão recebe o Troféu Maguito Vilela, premiação de R$ 100 mil e termina em 5º; vice termina em 6º; eliminados nas semifinais ficam em 7º e 8º por campanha.

## Permanência e rebaixamento
- 12º colocado é rebaixado diretamente.
- 10º x 11º disputam playoff se a diferença não ultrapassar seis pontos e duas vitórias.
- A volta só ocorre se, após a ida, a diferença não ultrapassar três pontos e uma vitória.
- Ida na casa do 11º; eventual volta na casa do 10º.
- Após os jogos, compara-se a soma de pontos de toda a competição; desempates por vitórias, saldo, gols pró, menos vermelhos, menos amarelos e sorteio. O 11º e o 12º caem para a Divisão de Acesso 2028.

## Campeão do Interior e vagas nacionais
- O Campeão do Interior é o primeiro clube do interior na classificação final.
- Vagas goianas na Série D, Copa do Brasil e Copa Verde de 2028 seguem os critérios técnicos dos regulamentos da CBF; não foram pré-fixadas no motor.

## Implementação
- Catálogo de competição, seleção de carreira, clubes e geografia integrados.
- Motor próprio em `js/core/goiano-engine.js`, conectado a `season-engine.js`.
- Testes cobrem participantes, grupos, 48 partidas, fases eliminatórias, Copa Goiás, permanência e temporada futura.
- Versão 0.125.0; cache offline v218.
- Nenhum save alterado.

## Fontes
- FGF — Conselho Técnico e formato: https://www.fgf.esp.br/pt/noticias/view.php?q=25528
- FGF — Tabela e REC oficiais publicados em 19/11/2026: https://fgf.esp.br/pt/noticias/view.php?q=25537
- FGF — REC específico 2027: https://fgf.esp.br/assets/uploads/file/2027%20-%20GOIAN%C3%83O%20-%20REGULAMENTO%20ESPEC%C3%8DFICO%20(REC).pdf
- FGF — Tabela detalhada publicada em 18/12/2026: https://www.fgf.esp.br/pt/noticias/view.php?q=25551

## Validação
- CI: aguardando nova execução.
- Prévia/teste manual: aguardando.
- Merge na `main`: proibido sem autorização explícita.
