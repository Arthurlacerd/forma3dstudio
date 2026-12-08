# Fluxo Git

## Branches

- `main`: estável, alterada **somente** por Pull Request aprovado pelo responsável pelo
  produto. Nunca há push direto.
- Branches de trabalho a partir de `main` atualizada:
  `<tipo>/<id-tarefa>-<descricao-curta>`, por exemplo `feat/f1-03-web-bootstrap`,
  `fix/f2-04-camera-reset`, `docs/adr-0004-auth`.
- Tipos: `feat`, `fix`, `docs`, `chore`, `refactor`, `test`, `ci`.

## Commits (Conventional Commits, em inglês)

```text
<tipo>(<escopo opcional>): <resumo no imperativo, até 72 caracteres>

<corpo opcional: o porquê da mudança>
```

Escopos sugeridos: `web`, `desktop`, `ui`, `editor-3d`, `project-core`, `asset-formats`,
`shared-types`, `backend`, `infra`, `docs`, `repo`.

Exemplos: `feat(ui): add theme toggle with system detection`,
`test(backend): cover health endpoint`.

## Pull Requests

- Um PR por tarefa do `ROADMAP.md`, usando `.github/pull_request_template.md`.
- CI verde é pré-requisito para revisão.
- Merge somente com aprovação explícita do responsável pelo produto.

## Operações proibidas sem autorização explícita

`merge` em `main`, `reset --hard` em branch compartilhada, `push --force`, rebase de
branch compartilhada, exclusão de branches ou tags, reescrita de histórico.
