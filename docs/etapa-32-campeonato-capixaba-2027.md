# Etapa 32 — Campeonato Capixaba 2027

## Base e segurança
- Branch isolada criada a partir da `main` após o merge da Etapa 31.
- Não alterar arquivos de saves de carreira.
- Não integrar à `main` sem CI verde, teste manual do usuário e autorização explícita.
- Escudos não localizados em fontes confiáveis permanecem como placeholders genéricos.

## Participantes oficiais
1. Porto Vitória
2. Serra
3. Vitória-ES
4. Vilavelhense
5. Real Noroeste
6. Rio Branco-ES (Rio Branco Atlético Clube SAF)
7. Desportiva Ferroviária
8. Forte FC
9. Estrela do Norte
10. Linhares FC

## Regulamento oficial
- Primeira fase em grupo único, turno único: 9 rodadas e 45 partidas.
- Os oito primeiros avançam às quartas de final; os dois últimos são rebaixados à Série B de 2028.
- Quartas de final em ida e volta: 8º x 1º, 7º x 2º, 6º x 3º e 5º x 4º.
- Os quatro melhores da primeira fase fazem o segundo jogo das quartas em casa e avançam em caso de empate no agregado, após considerado o saldo de gols da fase.
- Semifinais: vencedor do confronto 4 x vencedor do confronto 1; vencedor do confronto 3 x vencedor do confronto 2. Ida e volta; o clube de melhor campanha na primeira fase decide em casa. Empate no agregado vai aos pênaltis.
- Final em ida e volta, com mando da volta para o clube de melhor campanha na primeira fase. Empate no agregado vai aos pênaltis.
- Total: 59 partidas (45 + 8 + 4 + 2).

## Calendário oficial
- Primeira fase: 12/01 a 20/02/2027, com horários e estádios preservados da tabela detalhada.
- Quartas: 24 e 27/02/2027.
- Semifinais: 06 e 13/03/2027.
- Final: 20 e 27/03/2027.
- Horários e estádios das fases finais ainda não foram publicados; não inventar esses dados.

## Vagas 2028
- Campeão: Campeonato Brasileiro Série D, Copa do Brasil e Copa Regional (Copa Verde ou Copa Sul-Sudeste, conforme definição da CBF).
- Vice-campeão: Copa do Brasil.

## Implementação nesta etapa
- Catálogo de competição, estado, clubes e modo carreira integrado.
- Motor dedicado para 45 partidas da primeira fase e mata-mata dinâmico até a final.
- Desempates da tabela da primeira fase conforme REC: pontos, vitórias, saldo, gols pró, confronto direto quando somente dois clubes permanecem empatados, cartões vermelhos, cartões amarelos e sorteio (o último critério é representado por ordenação estável no jogo).
- Quartas com vantagem de classificação para os quatro melhores; semifinais e final com pênaltis após empate no agregado.
- Versão 0.116.0; cache do service worker v207.
- Testes automatizados em `tests/capixaba-engine.test.js`.

## Escudos
Não foram encontrados arquivos locais confiáveis para os nove novos participantes; Porto Vitória já existia no catálogo da Série D, mas também não tinha asset local. Nenhum escudo foi desenhado ou substituído por imagem não confirmada. Os dez clubes usam o placeholder padrão até obtenção de fontes confiáveis.

## Fontes oficiais
- FES — Tabela detalhada publicada em 07/12/2026: https://futebolcapixaba.com/2026/12/fes-publica-tabela-detalhada-do-capixabao-2027-confira/
- PDF oficial da tabela detalhada: https://futebolcapixaba.com/site/wp-content/uploads/2026/12/Tabela-Detalhada-Estadual-Serie-A-de-2027.pdf
- FES — Regulamento Específico 2027: https://futebolcapixaba.com/site/wp-content/uploads/2026/11/Regulamento-Estadual-Serie-A-de-2027.pdf
- Governo do ES / TVE: https://www.es.gov.br/tabela-do-capixabao-2027-e-divulgada-pela-tve

## Pendências antes do merge
- Aguardar CI verde.
- Disponibilizar preview para teste manual do usuário.
- Corrigir qualquer problema encontrado no teste.
- Não fazer merge sem autorização explícita.
