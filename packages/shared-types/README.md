# @forma3d/shared-types

**Responsabilidade:** tipos e contratos compartilhados entre os pacotes e com o backend.

- `src/api/`: tipos **gerados** a partir do OpenAPI do backend (ADR 0003). Não editar à mão.
- `schemas/`: JSON Schema versionado do `project.json` do formato `.forma3d`.
- Folha do grafo de dependências: não depende de nenhum outro pacote e não tem lógica de
  execução.

**Status:** vazio. Criado na Fase 1 (F1-02, F1-08).
