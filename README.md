# Manager 2027 — Etapa 01: Fundação

Projeto inicial sem dependências externas, usando HTML, CSS e JavaScript ES Modules.

## Como testar
1. Publique esta branch em hospedagem HTTPS (por exemplo, GitHub Pages) ou execute com um servidor local.
2. Não abra index.html diretamente como file://: módulos ES e Service Worker exigem servidor.
3. Abra o endereço no navegador do celular ou computador.

## O que esta etapa comprova
- Carregamento de módulos JavaScript separados.
- Registro central de módulos.
- Comunicação por eventos.
- Estado básico da sessão.
- Diagnóstico de inicialização.
- Base PWA com manifesto e Service Worker.

## Regras de arquitetura
- core/ contém infraestrutura compartilhada, não regras específicas de futebol.
- modules/ contém funcionalidades independentes.
- Um módulo não deve alterar diretamente os arquivos internos de outro módulo.
- Comunicação entre módulos deve ocorrer por contratos públicos e eventos documentados.
- Dados de clubes, atletas e competições ficarão separados da lógica.
- Não adicionar dependências sem justificar necessidade, custo, impacto e alternativa gratuita.

## Limites desta entrega
Esta é somente a fundação técnica. Ainda não contém carreira, clubes, jogadores, partidas, transferências ou salvamento de carreira. Esses recursos serão adicionados em etapas próprias, com testes de integração.

## Ícone do aplicativo

A branch inclui um ícone vetorial SVG adaptado à identidade visual aprovada do Manager2027. O manifesto PWA e o favicon apontam para esse arquivo, que também é incluído no cache offline. As variantes PNG do pacote de origem ainda não foram versionadas nesta branch.

Os arquivos PNG do emblema aprovado ainda serão adicionados nesta branch antes da publicação e do teste de instalação PWA.
