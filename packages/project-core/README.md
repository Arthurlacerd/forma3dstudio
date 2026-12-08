# @forma3d/project-core

**Responsabilidade:** regras de negócio do projeto em TypeScript puro: estado do projeto,
revisões, validações, e as **portas** de plataforma (`ProjectStorage`, `FileAccess`) que a
Web e o Desktop implementam (ADR 0002). Roda offline.

- Pode depender de: `shared-types`.
- Não pode: importar React, Three.js, `fetch`, Tauri ou APIs de arquivo diretamente.

**Status:** vazio. Criado na Fase 1 (F1-02).
