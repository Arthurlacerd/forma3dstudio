# ADR 0003: Contratos entre backend Python e frontend TS

- **Status:** Proposta (decidir na Fase 1, tarefa F1-08)
- **Data:** 2026-12-08
- **Decisores:** responsável pelo produto (aprovação), Claude (arquitetura)
- **Referência:** seções 2.1, 2.4, 4 e 8 (Compatibilidade) do Documento Mestre v1.0

## Contexto

O backend define contratos em Pydantic; o frontend consome tipos de
`packages/shared-types`. Mantidos à mão, os dois lados divergem com o tempo, o que viola
a regra de compatibilidade entre Web, Desktop e contratos compartilhados.

## Decisão proposta

1. **Fonte de verdade da API:** schemas Pydantic do backend. O FastAPI gera o documento
   OpenAPI, versionado em `docs/api/openapi.json`.
2. **Tipos TS gerados** a partir do OpenAPI em `packages/shared-types/src/api/` (pasta
   marcada como gerada, nunca editada à mão). A ferramenta de geração será escolhida e
   aprovada na tarefa F1-08.
3. **Formato `.forma3d`:** o schema de `project.json` é definido como **JSON Schema**
   versionado em `packages/shared-types/schemas/`, usado pelo TS e pelo Python.
4. **CI** falha se o OpenAPI ou os tipos gerados estiverem desatualizados em relação ao
   código.

## Alternativas consideradas

- Tipos escritos à mão nos dois lados: simples, mas sem garantia de consistência.
- Fonte de verdade em TS (ex.: schemas TS exportados para Python): inverte o fluxo
  natural do FastAPI e complica o backend.

## Consequências

- Uma etapa de geração passa a fazer parte do fluxo de alteração da API.
- Mudanças de contrato ficam visíveis no diff de `docs/api/openapi.json`.
