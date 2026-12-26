# Etapa 39 — Copa Verde 2027

## Escopo

A Copa Verde foi integrada como decisão geral entre os campeões da Copa Norte e da Copa Centro-Oeste. A competição não cadastra clubes próprios: seus dois participantes são determinados automaticamente pelos motores regionais já existentes.

## Formato de referência

A implementação usa o REC da Copa Verde 2026 como referência provisória:

- Final em dois jogos, ida e volta.
- Participantes: campeão da Copa Norte e campeão da Copa Centro-Oeste.
- Desempate: pontos ganhos nos dois jogos; saldo de gols; cobranças de pênaltis na partida de volta.
- Os títulos regionais continuam sendo decididos dentro de seus próprios motores e os campeões mantêm as vagas nacionais previstas para as copas regionais.

A CBF ainda não publicou, nesta etapa, o REC, os participantes homologados, o sorteio ou a tabela detalhada da edição 2027. Portanto, os dias 3 e 7 de junho são datas projetadas a partir da janela de 2027 e do calendário de referência de 2026, não datas oficiais confirmadas.

## Integração no Manager2027

- A final só aparece quando os dois motores regionais registram seus campeões.
- Os resultados da Copa Norte e da Copa Centro-Oeste são lidos do estado global da carreira.
- A decisão geral é integrada à simulação autônoma, ao calendário global e à agenda pessoal.
- Os resultados próprios da Copa Verde são armazenados separadamente dos resultados regionais.
- A Copa Verde aparece como disponível no catálogo, mas não como opção independente de clube para iniciar carreira: os participantes são os campeões regionais.
- A decisão não concede uma vaga nacional adicional, pois os campeões regionais já recebem as vagas previstas.

## Fontes

- CBF — [Copa Verde 2026 com novo formato](https://www.cbf.com.br/futebol-brasileiro/noticias/copa-verde/a/cbf-sorteia-copa-verde-2026-com-novo-formato-e-mais-que-o-dobro-de-jogos).
- CBF — [Documentos técnicos da Copa Verde 2026](https://www.cbf.com.br/futebol-brasileiro/noticias/supercopa-feminina/a/cbf-publica-documentos-tecnicos-da-copa-verde-de-2026-2).
- REC Copa Verde 2026 — [Regulamento Específico](https://stcbfsiteprdimgbrs.blob.core.windows.net/img-site/cdn/REC_COPA_VERDE_2026_733ec5eed1.pdf).

## Validação

- Testes específicos cobrem a espera pelos campeões regionais, criação das duas partidas, critérios de desempate e temporadas futuras.
- Testes de integração cobrem a propagação dos resultados regionais para a agenda, o calendário global e a simulação autônoma.
- Saves existentes não são migrados nem alterados por esta etapa.
- Branch de integração: `integracao-etapa-39-copa-verde`.
- PR de integração: #36, pendente de CI; PR #28 permanece aberta e sem merge.
