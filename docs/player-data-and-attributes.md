# Modelo de jogadores e atributos — Manager2027

## Princípios do cadastro
- Elenco, vínculo com o clube e registro federativo são informações separadas.
- Lista de candidatos não significa contrato confirmado.
- BID é evidência de registro/regularidade, não a única fonte para descobrir quem compõe o elenco.
- Somente atleta com vínculo confirmado e registro verificado fica elegível para escalação profissional. Exceções de base seguem o regulamento.
- Toda captura de informação factual guarda data, fonte e observação de confiança.
- Atributos gerados são estimativas próprias do jogo, não notas oficiais nem cópias de bases comerciais.

## Situação do jogador
- `confirmed`: vínculo com o clube confirmado por fonte adequada.
- `candidate`: nome encontrado em fonte de levantamento; vínculo atual ainda não confirmado.
- `loaned-out`: emprestado para outro clube.
- `departed`: saída confirmada.
- `youth`: atleta de formação.
Registro separado:
- `verified`: conferência positiva no BID; exige evidência oficial.
- `unverified`: ainda não conferido.
- `not-required`: categoria/competição em que o BID profissional não se aplica.
- `unknown`: informação ainda indisponível.

## Modelo de atributos — escala 1 a 99
Estrutura inspirada no EAFC, com seis grupos de jogadores de linha:

| Grupo | Subatributos |
|---|---|
| Ritmo | Aceleração, velocidade de pique |
| Finalização | Posicionamento ofensivo, finalização, potência do chute, chutes de longe, voleios, pênaltis, cabeceio |
| Passe | Visão, cruzamento, precisão de faltas, passe curto, passe longo, curva |
| Drible | Agilidade, equilíbrio, reações, controle de bola, condução, compostura |
| Defesa | Interceptações, consciência defensiva, desarme em pé, carrinho |
| Físico | Impulsão, resistência, força, agressividade |

Goleiros têm conjunto próprio: mergulho, defesa com as mãos, reposição, reflexos, velocidade e posicionamento.

## Geração determinística
A ficha inicial é calculada com estas prioridades:
1. Overall já avaliado e válido na ficha do atleta.
2. Overall calculável a partir de atributos que já existam.
3. Força do clube, quando informada ao gerador.
4. Estimativa conservadora por posição, idade e categoria, quando não houver informação melhor.

O gerador usa a posição para formar um perfil coerente. Centroavantes recebem ênfase em finalização e posicionamento; zagueiros em defesa e físico; laterais em ritmo e participação pelos lados; meio-campistas em passe, drible e/ou defesa conforme a função. A variação entre subatributos é determinística por ID do atleta: o mesmo jogador recebe a mesma ficha enquanto seus dados de entrada não mudarem.

Quando já existem notas agregadas antigas (ritmo, finalização, passe, drible, defesa e físico), elas servem de base para distribuir valores entre os subatributos, preservando a compatibilidade com os dados existentes. O overall cadastrado é mantido como referência de calibração. Atributos fornecidos individualmente são preservados sempre que válidos e não são alterados para forçar a coincidência com um overall antigo. Códigos posicionais equivalentes são normalizados para as funções do modelo. Posições ausentes ou desconhecidas (como `UNK`) não recebem um perfil inventado: ficam pendentes de classificação.

Jogadores sem nota recebem uma estimativa explicitamente identificada pela origem. Essas estimativas não devem ser apresentadas como avaliações verificadas.

## Overall por posição
O overall não é a média simples de todos os atributos. Primeiro são calculadas as médias dos seis grupos; depois cada posição aplica seus próprios pesos. Exemplos:
- ZAG: maior peso para defesa e físico.
- LE/LD: equilíbrio entre ritmo, defesa, passe e drible.
- VOL: defesa, físico e passe.
- MC/MEI: passe e drible, com pesos diferentes conforme a função.
- PE/PD: ritmo, drible e finalização.
- ATA: finalização e posicionamento ofensivo.
- GOL: média dos seis atributos específicos de goleiro.

A tabela completa de pesos fica centralizada em `js/core/player-attributes.js`, para que o motor de partidas, a força do elenco e as telas consultem a mesma regra.

## Potencial
Potencial é separado do overall atual e nunca aumenta a nota atual automaticamente. Quando não há potencial cadastrado, o gerador produz uma estimativa inicial baseada na idade e no overall e marca essa origem como estimada. A evolução futura dependerá do sistema de desenvolvimento, idade, treinamento, minutos, desempenho e contexto do clube; potencial não é garantia de que o atleta chegará à nota indicada.

## Desenvolvimento individual — versão 0.69.0
O desenvolvimento pertence ao mundo salvo de cada carreira e não altera elencos globais nem outras carreiras. Cada atleta pode receber um foco: equilibrado, ritmo, finalização, passe, drible, defesa, físico ou goleiro. O processamento ocorre em ciclos semanais quando o calendário avança; a taxa depende da idade e da distância entre overall atual e potencial. O potencial limita o overall e não é aumentado pelo treinamento. A idade avança uma vez por ano-calendário; quando houver datas de nascimento confiáveis, o modelo poderá evoluir para aniversários individuais. Progresso fracionário e foco ficam persistidos junto ao atleta. Jogadores com posição desconhecida são preservados sem receber perfil fictício.

## Integração no motor de partidas — versão 0.67.0
Os atributos agora participam das duas formas de simulação:
- Simulação de 90 minutos: finalização e posicionamento ofensivo afetam a precisão e a conversão das chances; reflexos, mergulho, posicionamento e manejo do goleiro, junto à capacidade defensiva do adversário, reduzem a probabilidade de gol. A escolha do autor do gol considera a capacidade de finalização, sem excluir gols de defensores.
- Partida ao vivo: finalização, posicionamento e potência do chute influenciam as decisões de arremate; reflexos, mergulho, posicionamento e manejo afetam as defesas; passe e visão participam da construção; drible e controle de bola são confrontados com desarme, consciência defensiva e reações; interceptações e passe influenciam a disputa por linhas de passe.
- Pênaltis consideram a nota de pênaltis do cobrador contra os atributos específicos do goleiro.
- Atributos são anexados ao estado temporário da partida. O cadastro original do elenco e os saves anteriores não são modificados.
- Se uma posição não for reconhecida, o motor mantém os valores neutros/legados disponíveis, sem criar um perfil posicional fictício.

## Próximas etapas
1. Validar o comportamento estatístico em diferentes elencos e sementes, ajustando probabilidades para manter resultados plausíveis.
2. Integrar a evolução individual dos atributos, potencial, treinamento e desgaste ao longo das temporadas.

## Fontes e confiança
1. Clube: anúncio oficial, página oficial de elenco e comunicados.
2. CBF/federação: inscrição em competição, súmula, cadastro e BID.
3. Bases de referência (Transfermarkt, SofaScore, FBref): conferência cruzada de posição, idade, histórico e desempenho; nunca como única prova de contrato.
4. Notícias confiáveis: apoio para identificar movimentações; confirmar em fonte primária quando possível.
Guardar URL, data de consulta, tipo de fonte e confiança. Rumor não vira contratação.
