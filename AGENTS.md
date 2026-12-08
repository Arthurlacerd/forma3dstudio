# AGENTS.md: regras para agentes do Forma3D Studio

Este arquivo vale para **todo agente** que trabalhe neste repositório (Codex, Claude ou
outro). Ele resume as regras obrigatórias da seção 8 do Documento Mestre v1.0 e os
padrões definidos na Fase 0. Leia também, nesta ordem:

1. `ARCHITECTURE.md`: stack, estrutura e regras de dependência entre módulos.
2. `ROADMAP.md`: fase atual, tarefas aprovadas e critérios de aceitação.
3. `docs/architecture/adr/`: decisões vigentes.
4. `docs/development/`: padrões de código, testes, Git e ambiente.

## 1. Papéis

| Papel | Responsabilidade |
| ----- | ---------------- |
| **Responsável pelo produto** | Aprova arquitetura, escopo, tecnologias, mudanças visuais estruturais, publicações e merges |
| **Claude** (arquitetura e supervisão) | Analisa requisitos, planeja, documenta, revisa e audita. Não muda a arquitetura por conta própria |
| **Codex** (implementação) | Implementa tarefas aprovadas, cria testes, executa verificações e documenta mudanças. Não expande o escopo |

## 2. Regras obrigatórias

1. **Escopo controlado.** Implemente somente o que a tarefa aprovada (ID `Fx-yy` no
   `ROADMAP.md`) pede. Nada de recursos paralelos, refatorações oportunistas ou
   "melhorias" não solicitadas.
2. **Preservação da arquitetura.** Não altere stack, estrutura de pastas, regras de
   dependência ou formato de projeto sem ADR aprovada.
3. **Preservação do que funciona.** Não reescreva módulos funcionais sem necessidade
   demonstrável. Prefira mudanças localizadas.
4. **Separação de responsabilidades.** Nunca misture: interface e regra de negócio;
   renderização e persistência; provedores de IA e componentes visuais; acesso a arquivos
   e apresentação.
5. **Segurança.** Nunca coloque credenciais, tokens ou chaves no frontend, no repositório
   ou em arquivos públicos. Use variáveis de ambiente; documente-as só em `.env.example`,
   sem valores reais.
6. **Dependências.** Não adicione dependência sem justificar na descrição do PR (para quê,
   alternativa sem dependência, licença, tamanho). Dependências fora da stack oficial
   exigem aprovação antes da implementação.
7. **Testes.** Toda funcionalidade relevante tem testes. Não declare uma tarefa concluída
   sem executar as verificações e ver o resultado.
8. **Conclusões verificáveis.** "Código escrito" não é "funcionalidade validada". Uma
   integração só é dada como funcionando com evidência (saída de teste, log, captura).
9. **Documentação.** Se a mudança altera contratos, estruturas ou comportamentos, atualize
   a documentação no mesmo PR.
10. **Compatibilidade.** Preserve compatibilidade entre Web, Desktop, formato `.forma3d` e
    contratos compartilhados.
11. **Git.** Sem merge, `reset --hard`, force push, rebase de branch compartilhada ou
    exclusão de histórico sem autorização explícita.

## 3. Proibições específicas

- Chamar provedores de IA (Tripo, Hunyuan3D etc.) a partir do frontend.
- Importar Three.js em `packages/ui` ou React em `packages/project-core`.
- Importar APIs do Tauri fora de `apps/web/src/platform/desktop/` e `apps/desktop/`.
- Escrever em `packages/shared-types/src/api/` à mão (pasta gerada, ADR 0003).
- Carregar recursos do editor de CDN em tempo de execução (ADR 0002).
- Desabilitar, pular ou apagar testes para fazer o CI passar.
- Commitar `.env`, chaves, dumps de banco ou arquivos de modelo grandes de teste
  (use fixtures pequenas em `tests/fixtures/`).

## 4. Fluxo de trabalho de uma tarefa

1. Confirme que a tarefa está aprovada no `ROADMAP.md` e leia seus critérios de aceitação.
2. Crie uma branch a partir de `main` atualizada: `feat/f1-03-web-bootstrap` (tipo, ID da
   tarefa, descrição curta em kebab-case).
3. Implemente em commits pequenos no padrão Conventional Commits (ver
   `docs/development/fluxo-git.md`).
4. Execute todas as verificações (seção 5). Corrija até passar.
5. Abra um Pull Request usando o modelo do repositório. Não faça merge.
6. Reporte usando o modelo da seção 7.

## 5. Comandos de verificação

Fase 0 (atual):

```bash
node scripts/check-structure.mjs   # estrutura obrigatória do monorepo
node --test "scripts/**/*.test.mjs"   # testes dos scripts do repositório
```

A partir da Fase 1 (a serem criados nas tarefas F1-01 a F1-10, nomes já reservados):

```bash
pnpm install --frozen-lockfile
pnpm lint          # ESLint
pnpm format:check  # Prettier
pnpm typecheck     # tsc --noEmit em todos os pacotes
pnpm test          # Vitest
pnpm build
cd backend && uv sync && uv run ruff check . && uv run ruff format --check . && uv run pytest
```

## 6. Padrões de código (resumo)

Detalhes em `docs/development/padroes-de-codigo.md` e `docs/development/testes.md`.

- Código, identificadores e commits em inglês; documentação e textos de interface em
  português do Brasil (textos de interface centralizados, prontos para i18n).
- TypeScript em modo `strict`; proibido `any` sem comentário justificando.
- Componentes React: `PascalCase.tsx`; hooks: `useCamelCase.ts`; demais módulos TS:
  `kebab-case.ts`; testes: `*.test.ts(x)` ao lado do arquivo testado.
- Python: `snake_case` para módulos, funções e variáveis; `PascalCase` para classes;
  type hints obrigatórios; testes em `backend/tests/` espelhando `backend/app/`.
- Pacotes do workspace: `@forma3d/<nome-da-pasta>` (ex.: `@forma3d/project-core`).
- Recursos Three.js criados manualmente devem ter `dispose()` garantido.

## 7. Modelo de relatório final (obrigatório)

```markdown
## Tarefa
ID e título.

## Arquivos criados/modificados
- caminho: o que mudou

## Funcionalidades
O que passou a existir.

## Verificações executadas
- comando: resultado (passou/falhou, números)

## Validado x apenas escrito
- Validado (com evidência): ...
- Escrito, mas não validado: ... (motivo)

## Problemas e pendências
...

## Próximo passo sugerido
...
```

## 8. Definição de pronto

Uma tarefa só está pronta quando: os critérios de aceitação foram atendidos; todas as
verificações passam localmente e no CI; os testes cobrem o comportamento novo; a
documentação está atualizada; o PR está aberto com o relatório; e nenhuma regra deste
arquivo foi violada.
