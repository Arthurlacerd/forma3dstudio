# apps/web

**Responsabilidade:** aplicação React (Vite + TypeScript) do Forma3D Studio. É o **único
frontend**: roda no navegador e é empacotado pelo Desktop (`apps/desktop`).

- Compõe os pacotes `ui`, `editor-3d`, `project-core`, `asset-formats`, `shared-types`.
- Contém rotas, telas, cliente da API (`src/services/api/`) e adaptadores de plataforma
  (`src/platform/web/`, `src/platform/desktop/`), conforme ADR 0002.
- Não contém regra de negócio de projeto (fica em `project-core`) nem fala com provedores
  de IA.

**Status:** vazio. Criado na Fase 1 (tarefas F1-03 a F1-06).
