# apps/desktop

**Responsabilidade:** casca Tauri 2 que empacota o build de `apps/web` como aplicativo
instalado, com acesso controlado ao sistema de arquivos, persistência local e
empacotamento. Windows é a primeira plataforma; Linux depois; macOS preparado.

- Não duplica telas nem lógica do frontend.
- Permissões (capabilities) do Tauri restritas ao mínimo necessário.

**Status:** vazio. Estrutura na Fase 1 (F1-09); integração completa na Fase 6.
