# Forma3D Studio

Aplicação multiplataforma (Web e Desktop) para transformar imagens 2D em personagens e objetos 3D utilizando inteligência artificial, com editor 3D interativo, biblioteca de projetos e exportação de modelos.

## Status

**Fase 0: Preparação.** O repositório contém a estrutura do monorepo e a documentação de arquitetura. Ainda não há código de produto. Veja o [ROADMAP](ROADMAP.md).

## Documentação

| Documento | Conteúdo |
| --------- | -------- |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Stack, estrutura do monorepo, regras de dependência, fluxos, requisitos não funcionais |
| [AGENTS.md](AGENTS.md) | Regras obrigatórias para agentes (Codex, Claude) e modelo de relatório |
| [ROADMAP.md](ROADMAP.md) | Fases, tarefas da Fase 1 e decisões pendentes |
| [docs/architecture/adr](docs/architecture/adr/README.md) | Decisões arquiteturais (ADR) |
| [docs/development](docs/development/README.md) | Padrões de código, testes, Git e ambiente |

## Stack

React, TypeScript, Vite, Tailwind CSS, Framer Motion, Three.js / React Three Fiber, Tauri 2, Python, FastAPI, Pydantic, PostgreSQL, Redis e armazenamento S3 compatível. Monorepo com pnpm workspaces.

## Validação da estrutura

Requer Node.js 26 LTS (`.nvmrc`). Sem dependências a instalar nesta fase.

```bash
node scripts/check-structure.mjs
node --test "scripts/**/*.test.mjs"
```
