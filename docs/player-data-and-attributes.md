# Modelo de jogadores e atributos — Manager2027

## Princípios
- Elenco, vínculo com o clube e registro federativo são informações separadas.
- Lista de candidatos não significa contrato confirmado.
- BID é evidência de registro/regularidade, não a única fonte para descobrir quem compõe o elenco.
- Somente atleta com vínculo confirmado e registro verificado fica elegível para escalação profissional.
- Toda captura guarda data, fonte e observação de confiança.

## Situação do jogador
- `confirmed`: vínculo com o clube confirmado por fonte adequada.
- `candidate`: nome encontrado em fonte de levantamento; vínculo atual ainda não confirmado.
- `loaned-out`: emprestado para outro clube.
- `departed`: saída confirmada.
- `youth`: atleta de formação; regras de utilização serão tratadas por competição.
Registro separado:
- `verified`: conferência positiva no BID; exige evidência oficial.
- `unverified`: ainda não conferido.
- `not-required`: categoria/competição em que o BID profissional não se aplica.
- `unknown`: informação ainda indisponível.
Elegibilidade profissional exige `confirmed + verified`. Exceções de base seguem o regulamento.

## Fontes e confiança
1. Clube: anúncio oficial, página oficial de elenco e comunicados.
2. CBF/federação: inscrição em competição, súmula, cadastro e BID.
3. Bases de referência (Transfermarkt, SofaScore, FBref): conferência cruzada de posição, idade, histórico e desempenho; nunca como única prova de contrato.
4. Notícias confiáveis: apoio para identificar movimentações; confirmar em fonte primária quando possível.
Guardar URL, data de consulta, tipo de fonte e confiança. Rumor não vira contratação.

## Modelo de atributos
Escala própria de 1 a 99:
- Ritmo: aceleração e velocidade.
- Finalização: posicionamento ofensivo, finalização, potência e jogo aéreo ofensivo.
- Passe: visão, passe curto/longo e cruzamento.
- Drible: controle, condução, agilidade e equilíbrio.
- Defesa: interceptação, posicionamento defensivo e desarmes.
- Físico: força, resistência, impulsão e intensidade.
Goleiros têm conjunto próprio: defesa, encaixe, reposição, reflexos, velocidade e posicionamento.
Overall calculado com pesos diferentes por posição. Potencial é separado e não altera o overall atual.
Notas não serão copiadas automaticamente do SoFIFA ou de outro banco. Cada avaliação terá fonte, data e confiança; sem evidência suficiente, fica sem nota.

## Preenchimento
1. Confirmar elenco e situação contratual.
2. Confirmar posição, idade e número quando disponíveis.
3. Avaliar atributos com mais de uma referência quando possível.
4. Revisar coerência entre jogadores e nível competitivo.
5. Atualizar após transferências, empréstimos ou mudanças relevantes.
