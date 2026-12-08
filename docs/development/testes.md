# Estratégia de testes

Regra do documento mestre: toda funcionalidade relevante tem testes, e nada é declarado
concluído sem verificação com resultado observável.

## Ferramentas

| Camada | Ferramenta | Fase |
| ------ | ---------- | ---- |
| Scripts do repositório | `node:test` (embutido no Node, sem dependência) | 0 |
| Pacotes TS e componentes | Vitest (+ Testing Library, a aprovar) | 1 |
| Backend | pytest + `TestClient` do FastAPI | 1 |
| Ponta a ponta | a definir (ROADMAP, decisões pendentes) | 2 ou posterior |

## Níveis

1. **Unidade:** funções puras de `project-core`, `asset-formats`, `services/`.
   Rápidos, sem rede nem disco real.
2. **Componente:** componentes de `ui` e telas de `apps/web` com dependências simuladas.
3. **Integração:** rotas do backend com banco/armazenamento de teste; frontend contra o
   backend real em CI.
4. **Ponta a ponta:** fluxos dos critérios de aceitação da v1 (seção 11 do documento mestre).

## Regras

- Testes ficam ao lado do código no TS (`*.test.ts`) e em `backend/tests/` no Python.
- Fixtures pequenas (imagens, GLB mínimos, `project.json` de exemplo) ficam em
  `tests/fixtures/` do pacote; as fixtures do formato `.forma3d` são compartilhadas entre
  TS e Python (ADR 0003).
- Provedores de IA **nunca** são chamados de verdade em testes automatizados: use
  implementações falsas da interface de provedor. Testes contra o provedor real são
  manuais, documentados e fora do CI.
- Bug corrigido ganha teste que falhava antes da correção.
- Proibido pular, desabilitar ou apagar teste para o CI passar.
- Relatórios distinguem "validado com evidência" de "escrito, mas não validado".
