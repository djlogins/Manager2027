# Histórico de versões — Manager2027

## [0.33.0] — 2026-12-20

### Adicionado
- Controle central da versão do aplicativo, sincronizado com o número do pacote.
- Número da versão atualizado e visível no cabeçalho do jogo.
- Histórico de alterações no arquivo `CHANGELOG.md`.

### Corrigido
- Identificação de cache dos arquivos de entrada HTML/CSS/JavaScript alinhada à versão do aplicativo.
- Cache do Service Worker incrementado para substituir o conjunto anterior de arquivos.
- Testes automatizados agora verificam a sincronização entre versão, interface, cache e histórico.

### Processo
- Cada nova correção ou implementação deverá atualizar a versão, o histórico, os identificadores de cache e os testes na mesma alteração.
- A versão só será considerada validada após os testes automatizados passarem.
