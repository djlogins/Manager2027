# Etapa 32 — Campeonato Capixaba 2027

## Base e segurança
- Branch criada a partir da `main` após o merge da Etapa 31.
- Não alterar arquivos de saves de carreira.
- Não integrar à `main` sem testes automatizados, CI verde, teste manual do usuário e autorização explícita.
- Manter escudos genéricos quando não houver arquivo local obtido de fonte confiável.

## Participantes oficiais
1. Porto Vitória
2. Serra
3. Vitória-ES
4. Vilavelhense
5. Real Noroeste
6. Rio Branco-ES
7. Desportiva Ferroviária
8. Forte FC
9. Estrela do Norte
10. Linhares FC

## Regulamento
- Primeira fase em grupo único, turno único: 9 rodadas e 45 partidas.
- Os oito primeiros avançam às quartas de final.
- Os dois últimos são rebaixados à Série B de 2028.
- Quartas, semifinais e final em ida e volta.
- Os quatro primeiros colocados da primeira fase têm mando da segunda partida das quartas e vantagem do empate no agregado nessa fase.
- Nas semifinais e final, mando da volta para a equipe de melhor campanha na fase anterior; desempate conforme regulamento oficial.

## Calendário e classificação
- Usar a tabela detalhada publicada pela FES em dezembro de 2026 para datas, horários, mandos e estádios.
- Campeão: vagas para Série D 2028, Copa do Brasil 2028 e competição regional 2028 (Copa Verde, conforme definição aplicável).
- Vice-campeão: vaga na Copa do Brasil 2028.
- Não inventar datas, horários, estádios ou critérios que não estejam confirmados nas fontes.

## Fontes iniciais
- Governo do ES / TVE: https://www.es.gov.br/tabela-do-capixabao-2027-e-divulgada-pela-tve
- Ge — tabela detalhada: https://ge.globo.com/es/futebol/campeonato-capixaba/noticia/2026/12/07/campeonato-capixaba-2027-federacao-divulga-tabela-detalhada-veja-os-jogos.ghtml
- FES — regulamento e tabela básica: https://futebolcapixaba.com/2026/11/fes-publica-tabela-basica-e-regulamento-do-capixabao-2027/

## Pendências de implementação
- Integrar clubes e competição no catálogo brasileiro.
- Implementar motor/regulamento e calendário no padrão das competições estaduais existentes.
- Verificar escudos locais já disponíveis; adicionar somente imagens confiáveis.
- Atualizar versão/cache conforme padrão atual.
- Criar testes automatizados para formato, classificação, rebaixamento, mata-mata e integração com carreira.
