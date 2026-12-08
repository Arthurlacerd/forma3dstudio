# Roadmap do Forma3D Studio

> Fonte: seção 10 do Documento Mestre v1.0. Cada fase tem escopo, critérios de aceitação,
> tarefas, testes e revisão final. Uma fase só começa com aprovação explícita do
> responsável pelo produto.

## Status das fases

| Fase | Nome | Status | Entrega |
| ---- | ---- | ------ | ------- |
| 0 | Preparação | Em revisão (PR `feat/foundation`) | Monorepo, documentação, padrões e ambiente |
| 1 | Fundação funcional | Aguardando aprovação | Aplicação navegável e arquitetura executável |
| 2 | Motor 3D | Não iniciada | Editor que importa e manipula modelos existentes |
| 3 | Inteligência artificial | Não iniciada | Conversão funcional de imagem 2D em modelo 3D |
| 4 | Edição | Não iniciada | Personalização de modelos gerados |
| 5 | Persistência e exportação | Não iniciada | Gerenciamento completo de projetos |
| 6 | Desktop | Não iniciada | Aplicativo Desktop funcional |

## Fase 0: Preparação

**Escopo:** repositório e estrutura do monorepo; Git, README e documentação de
arquitetura; padrões de código e ambiente. **Sem dependências, sem código de produto.**

- [x] README inicial na `main`
- [x] Branch `feat/foundation`
- [x] `ARCHITECTURE.md`, `AGENTS.md`, `ROADMAP.md`
- [x] ADRs 0001 (monorepo e ferramentas), 0002 (offline), 0003 (contratos, proposta)
- [x] Padrões em `docs/development/` (código, testes, Git, ambiente)
- [x] Esqueleto de pastas da seção 4, com README de responsabilidade em cada módulo
- [x] Configurações de raiz: `.editorconfig`, `.gitignore`, `.gitattributes`,
      `.env.example`, `.nvmrc`, `.python-version`, `package.json`, `pnpm-workspace.yaml`
- [x] `scripts/check-structure.mjs` com testes (`node:test`)
- [x] CI no GitHub Actions executando a validação
- [x] Modelo de Pull Request (`.github/pull_request_template.md`)
- [ ] Revisão e aprovação do PR pelo responsável pelo produto

**Critérios de aceitação:** estrutura da seção 4 presente; validação passa local e no CI;
nenhuma dependência instalada; nenhuma credencial no repositório; documentação revisada.

## Fase 1: Fundação funcional (tarefas para o Codex)

**Entrega:** aplicação navegável e arquitetura executável. **Fora do escopo:** IA, editor
3D, banco de dados, persistência de projetos, integração Tauri completa.

Cada tarefa vira uma branch e um PR. Ordem recomendada abaixo; as dependências estão
indicadas.

### F1-01: Ferramentas de qualidade TS
- **Faz:** TypeScript (`tsconfig.base.json`, `strict`), ESLint (flat config,
  typescript-eslint), Prettier, scripts `lint`, `format`, `format:check`, `typecheck` na
  raiz.
- **Aceite:** `pnpm lint`, `pnpm format:check` e `pnpm typecheck` passam; versões
  fixadas no lockfile.
- **Testes:** o próprio CI; um arquivo com erro proposital deve falhar localmente (não
  commitado).

### F1-02: Pacotes base `shared-types` e `project-core`
- **Depende de:** F1-01.
- **Faz:** `package.json` (`@forma3d/shared-types`, `@forma3d/project-core`), Vitest,
  tipos iniciais (`ProjectId`, `ProjectSummary`), interfaces de porta `ProjectStorage` e
  `FileAccess` (ADR 0002), sem implementação de persistência.
- **Aceite:** `pnpm test` roda Vitest nos dois pacotes; `project-core` não importa React,
  Three.js nem APIs de rede (verificado por regra de lint).
- **Testes:** testes unitários dos tipos/guards e de uma implementação em memória de
  `ProjectStorage` usada só em teste.

### F1-03: Bootstrap do `apps/web`
- **Depende de:** F1-01.
- **Faz:** Vite + React + TypeScript; página inicial; alias de workspace.
- **Aceite:** `pnpm --filter @forma3d/web dev` sobe; `pnpm build` gera `dist/`.
- **Testes:** teste de renderização da raiz (Vitest + Testing Library, a aprovar).

### F1-04: Sistema visual adaptável (`packages/ui`)
- **Depende de:** F1-03.
- **Faz:** Tailwind CSS, tokens de cor, tema claro/escuro com detecção automática e
  seleção manual persistida localmente; componentes base (Button, Panel, Layout).
- **Aceite:** tema segue o sistema por padrão; troca manual persiste após recarregar;
  contraste AA nos dois temas.
- **Testes:** unidade do hook de tema; teste de componente para alternância.

### F1-05: Navegação e casca da aplicação
- **Depende de:** F1-04. **Decisão pendente:** biblioteca de rotas (aprovar antes).
- **Faz:** layout principal, rotas Dashboard, Biblioteca, Editor (placeholder sem 3D),
  Configurações; indicador de conectividade `online | offline | backend-indisponivel`
  (ADR 0002).
- **Aceite:** navegação entre as quatro rotas; indicador reflete o estado real.
- **Testes:** testes de rota e do estado de conectividade.

### F1-06: Dashboard inicial
- **Depende de:** F1-05.
- **Faz:** projetos recentes (estado vazio), atalhos de criação desabilitados com aviso
  de fase futura, animações discretas com Framer Motion.
- **Aceite:** dashboard renderiza estados vazio e com dados de exemplo (mock local).
- **Testes:** testes de componente dos dois estados.

### F1-07: Backend FastAPI mínimo
- **Faz:** `backend/pyproject.toml` (uv, Python 3.12), FastAPI, Pydantic Settings,
  Ruff, pytest; rota `GET /health`; configuração por variável de ambiente; logging.
- **Aceite:** `uv run fastapi dev` sobe; `/health` responde `200`; Ruff e pytest passam.
- **Testes:** teste de `/health` com `TestClient`; teste de carregamento de settings.

### F1-08: Contrato da API (ADR 0003)
- **Depende de:** F1-02, F1-07.
- **Faz:** exportar `docs/api/openapi.json`; gerar tipos em
  `packages/shared-types/src/api/`; cliente HTTP em `apps/web/src/services/api/`; o
  indicador de conectividade usa `/health`.
- **Aceite:** CI falha se o OpenAPI ou os tipos estiverem desatualizados; ADR 0003
  aprovada.
- **Testes:** teste do cliente com servidor simulado; teste de integração web↔backend
  rodando os dois.

### F1-09: Estrutura do Desktop (Tauri 2)
- **Depende de:** F1-03.
- **Faz:** `apps/desktop/src-tauri` apontando para o build de `apps/web`; capabilities
  mínimas; adaptador `apps/web/src/platform/desktop/` vazio atrás das portas.
- **Aceite:** `pnpm --filter @forma3d/desktop tauri dev` abre a janela com o app no
  Windows; build de debug gerado. Integração de arquivos fica para a Fase 6.
- **Testes:** smoke test manual documentado com captura; build no CI (runner Windows).

### F1-10: CI completo da Fase 1
- **Depende de:** F1-01 a F1-08.
- **Faz:** jobs de lint, format, typecheck, Vitest, build web, Ruff, pytest; cache de pnpm
  e uv.
- **Aceite:** CI verde no PR; falha comprovada quando um teste quebra.

## Fases 2 a 6

Escopo conforme o documento mestre (seção 10). O detalhamento em tarefas será feito por
Claude e aprovado pelo responsável pelo produto antes do início de cada fase.

## Critérios de aceitação da v1 (documento mestre, seção 11)

1. Abrir o aplicativo Web.
2. Importar uma imagem.
3. Backend solicita uma geração por IA.
4. O sistema acompanha o processamento.
5. O modelo gerado carrega no editor.
6. Rotacionar, mover e dimensionar o modelo.
7. Alterar materiais e cores.
8. Salvar e reabrir o projeto.
9. Exportar em GLB.
10. Fluxos principais passam nos testes definidos.

## Decisões pendentes

| Tema | Quando decidir |
| ---- | -------------- |
| Biblioteca de rotas do frontend | Antes de F1-05 |
| Gerenciamento de estado do frontend | Antes de F1-05 |
| Testing Library para testes de componente e ferramenta E2E | Antes de F1-03 |
| Ferramenta de geração de tipos a partir do OpenAPI | F1-08 |
| Estratégia de autenticação | Antes da Fase 3 |
| Provedor S3 compatível e hospedagem | Antes da Fase 5 |
| Licença do Hunyuan3D (termos de uso e território) | Antes de qualquer integração na Fase 3 |
| Remoção de fundo: local ou por serviço | Fase em que for implementada |
| Licença do repositório | A critério do responsável pelo produto |
