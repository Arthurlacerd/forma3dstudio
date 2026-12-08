# Registros de Decisão Arquitetural (ADR)

Toda alteração estrutural do Forma3D Studio é registrada aqui (documento mestre, seção 12).

## Como criar uma ADR

1. Copie `0000-template.md` para `NNNN-titulo-curto.md` (próximo número livre, 4 dígitos).
2. Preencha contexto, decisão, alternativas e consequências.
3. Abra um PR com status **Proposta**. A ADR passa a **Aceita** somente após aprovação
   explícita do responsável pelo produto.
4. ADRs aceitas não são editadas para mudar a decisão: crie uma nova ADR que a substitua
   e marque a antiga como **Substituída por NNNN**.

## Índice

| ADR                                                  | Título                                       | Status   |
| ---------------------------------------------------- | -------------------------------------------- | -------- |
| [0001](0001-monorepo-e-ferramentas.md)               | Monorepo e ferramentas de base               | Aceita   |
| [0002](0002-estrategia-offline.md)                   | Estratégia de funcionamento offline          | Proposta |
| [0003](0003-contratos-backend-frontend.md)           | Contratos entre backend Python e frontend TS | Proposta |
