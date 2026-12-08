# ADR 0001: Monorepo e ferramentas de base

- **Status:** Aceita (plano da Fase 0 aprovado em 2026-12-08)
- **Data:** 2026-12-08
- **Decisores:** responsável pelo produto (aprovação), Claude (arquitetura)
- **Referência:** seções 2, 4 e 10 (Fase 0) do Documento Mestre v1.0

## Contexto

O documento mestre define um monorepositório (seção 4) com frontend TypeScript e backend
Python, mas não define gerenciador de pacotes, versões de runtime nem convenções de
idioma e de Git. Essas lacunas precisam ser fechadas antes da Fase 1 para que o Codex
trabalhe sobre uma base estável.

## Decisão

1. **Monorepo JS com pnpm workspaces** (`pnpm-workspace.yaml` cobre `apps/*` e
   `packages/*`). Sem orquestrador extra (Turborepo, Nx) enquanto não houver necessidade
   medida de cache de build.
2. **Node.js 26 LTS** fixado em `.nvmrc`; `packageManager` fixa a versão do pnpm.
3. **Python 3.12** fixado em `.python-version`; **uv** gerencia ambiente e dependências do
   backend (`backend/pyproject.toml`, criado na Fase 1).
4. **Fase 0 sem dependências instaladas.** Lint e formatação (ESLint, Prettier, Ruff),
   TypeScript, Vitest e pytest entram na Fase 1, junto com o primeiro código que validam.
   Na Fase 0 os padrões são documentados e o `.editorconfig` garante o básico.
5. **Idioma:** documentação, ADRs e mensagens ao usuário em português do Brasil;
   código, identificadores, nomes de arquivos de código e commits em inglês.
6. **Git:** Conventional Commits; branches `feat/`, `fix/`, `docs/`, `chore/`, `refactor/`,
   `test/`; `main` protegida, alterada somente via Pull Request aprovado.
7. **Validação de estrutura** por `scripts/check-structure.mjs` (Node puro, sem
   dependências), executada no CI a cada push e PR.

## Alternativas consideradas

- **npm/yarn workspaces:** funcionam, mas pnpm é mais rápido, economiza disco e impede
  acesso a dependências não declaradas (bom para manter as fronteiras da seção 4 do
  `ARCHITECTURE.md`).
- **Turborepo/Nx agora:** adiciona dependência e configuração sem ganho mensurável com
  poucos pacotes. Reavaliar quando o tempo de CI justificar.
- **Poetry/pip-tools no backend:** uv é mais rápido e unifica gestão de Python e
  dependências, com lockfile.
- **Python 3.13:** viável; 3.12 é a escolha conservadora, com a maior janela de
  compatibilidade com bibliotecas de terceiros. Reavaliar na Fase 1 se todas as dependências suportarem 3.13.

## Consequências

- Contribuidores precisam de Node 26, pnpm (via Corepack) e uv instalados (ver
  `docs/development/ambiente.md`).
- A primeira tarefa da Fase 1 (F1-01) configura lint, formatação e TypeScript.
- Mudar gerenciador de pacotes ou versão de runtime exige nova ADR.
