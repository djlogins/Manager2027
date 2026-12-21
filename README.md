# Manager2027

Jogo independente de gestão de futebol, desenvolvido com HTML, CSS e JavaScript ES Modules, com experiência mobile-first e instalação como PWA.

**Versão de desenvolvimento:** 0.45.5  
**Branch de desenvolvimento:** `etapa-07-elencos-jogadores`

## Como testar

1. Abra o preview da branch de desenvolvimento:  
   `https://raw.githack.com/djlogins/Manager2027/etapa-07-elencos-jogadores/index.html?v=0.45.5`
2. No celular, use o Chrome e, se desejar, instale o aplicativo pela opção de instalação do navegador.
3. Para desenvolvimento local, sirva os arquivos por HTTPS ou servidor local. Não abra `index.html` diretamente com `file://`, pois módulos ES e Service Worker exigem um servidor.

## Recursos já implementados

- Fundação modular, navegação principal e instalação PWA.
- Consulta de clubes, competições e elencos cadastrados.
- Criação e carregamento de carreiras com cinco espaços de salvamento local.
- Temporadas 2027 do Campeonato Carioca e Paulistão A1, com fases, classificação e resultados registrados.
- Preparação de partidas, escalação, formação e instruções táticas persistidas.
- Partida ao vivo com jogadores autônomos, controle tático do treinador, energia/desgaste, eventos, cartões e substituições.
- Notas individuais de desempenho durante a partida e relatório pós-jogo das duas equipes.
- Finalização e salvamento idempotente do resultado, relatório, resultados da rodada e processamento pós-jogo.
- Estruturas iniciais de finanças, mercado de transferências, força dos clubes e dados dos jogadores.

## Regras e calendário das competições

O projeto usa os regulamentos oficiais publicados pelas federações e as Regras do Jogo da IFAB. Não são criados regulamentos fictícios.

- **Carioca 2027:** grupos, Taça Guanabara, quartas, semifinais, final, Taça Rio e Grupo X seguem o REC 2027 da FERJ. As datas detalhadas da fase inicial no jogo ainda são datas de simulação até serem conferidas integralmente com a tabela oficial.
- **Paulistão A1 2027:** confrontos e datas-base da primeira fase seguem a tabela oficial da FPF. O formato da final está pendente da definição conjunta entre FPF e CBF e, por isso, o jogo não inventa uma final em jogo único ou ida e volta.

## Limitações conhecidas nesta etapa

- Os salvamentos de carreira ficam neste aparelho; ainda não há sincronização em nuvem.
- A área **Meu Elenco** aparece na Central do Treinador, mas será desenvolvida na próxima etapa.
- Treinamentos, comissão técnica, observação, categorias de base e outras áreas do painel ainda não estão completas.
- Suspensões automáticas por acúmulo de cartões e todas as regras de inscrição/condição de jogo específicas das competições ainda não estão automatizadas.
- Assistências, passes errados e defesas difíceis ainda não entram nas notas porque o motor não registra esses eventos com confiabilidade suficiente.
- A tabela-base pode sofrer alterações oficiais de datas, horários e locais pelas federações.

## Testes

Execute `npm test` para rodar a suíte automatizada. A aprovação dos testes não substitui os testes manuais de navegação, carreira, partida e PWA em aparelho real.

## Arquitetura

- `js/core/` contém infraestrutura e motores compartilhados.
- `js/modules/` contém as áreas funcionais do jogo.
- `js/data/` contém clubes, jogadores, competições, regulamentos e tabelas.
- `tests/` contém testes automatizados de regras, motores, persistência e interface.
- Cada atualização funcional sincroniza versão, histórico, testes, cache do Service Worker e link de preview.
