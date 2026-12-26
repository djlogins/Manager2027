# Etapa 41 — Campeonato Goiano 2027

## Base e segurança
- Desenvolvimento isolado na branch `etapa-41-campeonato-goiano-2027`, criada a partir da `main` atual.
- Não alterar arquivos de saves de carreira.
- Não integrar nem publicar na `main` sem autorização explícita.
- Escudos locais existentes são reaproveitados; Rio Verde e Goianésia usam placeholder até confirmação de arquivo local confiável.

## Participantes e grupos oficiais
Conforme sorteio do Conselho Técnico da FGF em 12/11/2026:
- Grupo A: Vila Nova, Agro EC, Anápolis e Rio Verde.
- Grupo B: Atlético Goianiense, Aparecidense, Anapolina e Goiatuba.
- Grupo C: Goiás, CRAC, Goianésia e Jataiense.

## Primeira fase
- Três grupos de quatro utilizados apenas para definir os cruzamentos.
- Cada clube enfrenta os oito clubes dos outros dois grupos, em turno único.
- Oito rodadas, 48 partidas, quatro mandos e quatro jogos fora por clube.
- Classificação única geral; os oito primeiros avançam.
- Datas, horários e estádios importados da tabela detalhada da FGF publicada em 18/12/2026. Na 7ª rodada, a FGF manteve datas-base 30 ou 31/01 sem horários definidos; o jogo identifica essa janela como oficial, não como horário confirmado.

## Fases finais
- Vila Nova garantiu acesso à Série A de 2027; aplica-se a condição anunciada pela FGF para quartas de final em jogo único, com mando do melhor classificado.
- Quartas: 1º x 8º, 2º x 7º, 3º x 6º e 4º x 5º; empate em pênaltis.
- Semifinais e final em ida e volta; desempate por pontos ganhos nos dois jogos, saldo de gols e pênaltis.
- Datas das finais previstas pela FGF: 28/02 e 07/03/2027. Datas de quartas e semifinais são janelas geradas até publicação da tabela oficial.

## Copa Goiás — Troféu Maguito Vilela
Os quatro eliminados nas quartas disputam duas semifinais e uma final, todas em ida e volta, para determinar as posições do 5º ao 8º lugar. Critérios de ordenação por campanha acumulada são provisórios até confirmação do REC 2027.

## Permanência
- 12º colocado da primeira fase é rebaixado diretamente.
- 10º e 11º disputam playoff se a diferença de pontos ao fim da primeira fase for de até seis.
- A volta só é realizada se, após a ida, a diferença acumulada de pontos for de até três.
- A implementação usa critérios complementares do REC 2026 como referência provisória, aguardando o REC específico de 2027.

## Vagas nacionais
As vagas de 2028 não foram automatizadas: aguardam publicação/confirmação do REC específico 2027 e critérios da CBF.

## Implementação
- Catálogo de competição, seleção de carreira, clubes e geografia integrados.
- Motor próprio em `js/core/goiano-engine.js`, conectado a `season-engine.js`.
- Testes cobrem participantes, grupos, 48 partidas, fases eliminatórias, Copa Goiás, playoff de permanência e temporada futura.
- Versão 0.125.0; cache offline v218.
- Nenhum save alterado.

## Fontes
- FGF — Conselho Técnico e formato: https://www.fgf.esp.br/pt/noticias/view.php?q=25528
- FGF — Tabela oficial: https://www.fgf.esp.br/assets/uploads/file/2027%20-%20GOIAN%C3%83O%20-%20TABELA%20OFICIAL.pdf
- FGF — Tabela detalhada publicada em 18/12/2026: https://www.fgf.esp.br/assets/uploads/file/2027%20-%20GOIAN%C3%83O%20-%20TABELA%20DETALHADA.pdf
- CBF — Vila Nova promovido à Série A 2027: https://www.cbf.com.br/futebol-brasileiro/noticias/campeonato-brasileiro-serie-b/a/fortaleza-e-vila-nova-garantem-acesso-a-serie-a-de-2027
- REC Goianão 2026, usado apenas como referência provisória: https://www.fgf.esp.br/assets/uploads/176833012335.pdf

## Validação
- CI: aguardando.
- Prévia/teste manual: aguardando.
- Merge na `main`: proibido sem autorização explícita.
