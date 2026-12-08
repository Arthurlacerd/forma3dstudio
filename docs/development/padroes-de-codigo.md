# Padrões de código e nomenclatura

Complementa `AGENTS.md`. As ferramentas que aplicam estes padrões automaticamente (ESLint,
Prettier, Ruff) entram na tarefa F1-01 / F1-07. Até lá, valem o `.editorconfig` e a revisão.

## Geral

- Codificação UTF-8, fim de linha LF, indentação de 2 espaços (TS/JS/JSON/YAML/MD) e 4
  espaços (Python), linha final obrigatória. Definido em `.editorconfig`.
- Limite de linha: 100 colunas (TS e Python).
- Código, identificadores, nomes de arquivos de código e mensagens de commit em inglês.
- Documentação, ADRs e textos da interface em português do Brasil. Textos de interface
  ficam em arquivos de mensagens, nunca espalhados em componentes (preparação para i18n).
- Comentários explicam o **porquê**, não o **o quê**.

## TypeScript / React

| Item | Convenção | Exemplo |
| ---- | --------- | ------- |
| Pacote do workspace | `@forma3d/<pasta>` | `@forma3d/editor-3d` |
| Componente React | `PascalCase.tsx`, um componente exportado por arquivo | `ProjectCard.tsx` |
| Hook | `useCamelCase.ts` | `useTheme.ts` |
| Outros módulos | `kebab-case.ts` | `project-schema.ts` |
| Tipos e interfaces | `PascalCase`, sem prefixo `I` | `ProjectStorage` |
| Funções e variáveis | `camelCase` | `loadProject` |
| Constantes globais | `SCREAMING_SNAKE_CASE` | `MAX_UPLOAD_BYTES` |
| Teste | `*.test.ts(x)` ao lado do arquivo | `project-schema.test.ts` |

Regras:

- `strict: true`; `any` só com comentário justificando; prefira `unknown` + validação.
- Exportações nomeadas; evite `export default` (exceto onde a ferramenta exige).
- Cada pacote expõe sua API pública por `src/index.ts`. Importar caminhos internos de
  outro pacote é proibido.
- Componentes não fazem `fetch` nem acessam armazenamento: usam serviços/hooks.
- Recursos Three.js (geometrias, materiais, texturas, render targets) criados fora do
  ciclo do R3F precisam de `dispose()` explícito.
- Efeitos colaterais (rede, disco, tempo, aleatoriedade) entram por injeção, para serem
  testáveis.

## Python (backend)

| Item | Convenção | Exemplo |
| ---- | --------- | ------- |
| Módulos e pacotes | `snake_case` | `generation_service.py` |
| Classes | `PascalCase` | `TripoProvider` |
| Funções e variáveis | `snake_case` | `create_job` |
| Constantes | `SCREAMING_SNAKE_CASE` | `MAX_UPLOAD_BYTES` |
| Schemas Pydantic | sufixo do papel | `ProjectCreate`, `ProjectRead` |
| Testes | `backend/tests/<espelho>/test_<modulo>.py` | `tests/services/test_generation_service.py` |

Regras:

- Type hints obrigatórios em funções públicas.
- Rotas (`api/`) são finas: validam entrada, chamam `services/`, devolvem `schemas/`.
- `services/` não importa nada de `api/`. `providers/` implementam uma interface comum e
  não conhecem rotas nem modelos de banco.
- Configuração somente via `core/` (Pydantic Settings, variáveis de ambiente).
- Erros de provedores externos são convertidos em erros de domínio com mensagem clara e
  registrados em log.

## Erros e logs

- Nunca engolir exceções em silêncio. Erro esperado vira mensagem clara ao usuário;
  erro inesperado é registrado com contexto (sem dados sensíveis).
- Logs nunca contêm chaves, tokens, conteúdo de arquivos do usuário ou dados pessoais.
