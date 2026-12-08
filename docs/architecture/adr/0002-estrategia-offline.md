# ADR 0002: Estratégia de funcionamento offline

- **Status:** Proposta (aguarda aprovação do responsável pelo produto no PR da Fase 0)
- **Data:** 2026-12-08
- **Decisores:** responsável pelo produto (aprovação), Claude (arquitetura)
- **Referência:** seções 1.2, 2.3, 2.4, 2.5, 6 e 7.5 do Documento Mestre v1.0

## Contexto

O documento mestre exige que o Desktop permita **visualizar, editar e exportar projetos
existentes sem conexão**, desde que os recursos estejam disponíveis localmente, e que a
geração por provedores hospedados exija conexão (seção 7.5). Ao mesmo tempo, a seção 2.4
atribui ao backend o gerenciamento de projetos, o armazenamento e a exportação.

Se a lógica de projeto e de exportação existir **somente** no backend, o Desktop offline
fica impossível. É preciso definir, operação por operação, onde cada uma roda e de que
ela depende.

## Decisão

### 1. Três categorias de operação

| Categoria | Definição | Onde roda | Exige |
| --------- | --------- | --------- | ----- |
| **L: Local** | Funciona sem rede, só com recursos já presentes no dispositivo | Cliente (TS em `packages/*` + adaptadores de plataforma) | Nada além do dispositivo |
| **B: Backend** | Precisa do backend do Forma3D Studio (dados centralizados, autenticação, filas) | `backend/` | Conexão com o backend |
| **E: Externa** | Precisa de um serviço de terceiros (provedor de IA), sempre intermediado pelo backend | `backend/app/providers/` + workers | Conexão com o backend **e** disponibilidade do provedor |

Toda operação E também é B: o cliente nunca fala com provedores externos (seção 2.6).

### 2. Classificação das operações

| Operação | Desktop | Web | Observação |
| -------- | ------- | --- | ---------- |
| Abrir o aplicativo e navegar | L | B (servir o app) | Web pode ganhar cache de app no futuro; não é requisito da v1 |
| Alternar tema claro/escuro | L | L | Preferência guardada localmente |
| Importar imagem (PNG/JPG/WEBP), pré-visualizar e validar tipo/tamanho | L | L | Validação no cliente; o backend valida de novo ao receber |
| Remoção de fundo | B ou E (a definir) | B ou E | Decidir na fase em que for implementada; se houver opção local, documentar em nova ADR |
| Solicitar geração 3D por IA | E | E | Exige conexão; sem conexão a ação fica desabilitada com aviso |
| Acompanhar progresso de geração | B | B | REST ou WebSocket |
| Recuperar modelo gerado | B | B | Após o download, o modelo vira recurso local no Desktop |
| Abrir projeto `.forma3d` local | L | não se aplica | Leitura em `asset-formats`, regras em `project-core` |
| Abrir projeto da biblioteca na nuvem | B | B | Desktop pode manter cópia em cache local |
| Visualizar e editar modelo (câmera, transformações, materiais, cores, wireframe, desfazer/refazer) | L | L | Todo o editor roda no cliente (`editor-3d` + `project-core`) |
| Salvar projeto | L (disco) | B (biblioteca) | No Desktop a escrita é atômica no disco local |
| Histórico de revisões | L | B | Desktop guarda em `history/` do pacote `.forma3d` |
| Exportar GLB/OBJ | L | L | Exportação no cliente (`asset-formats`); o backend pode oferecer exportação adicional como B |
| Biblioteca: listar, pesquisar, filtrar projetos | L (projetos locais) / B (nuvem) | B | |
| Autenticação e conta | B | B | Desktop offline funciona sem login para projetos locais |
| Sincronizar projetos locais com a nuvem | B | não se aplica | Fora do escopo da v1; exigirá ADR própria (conflitos, versões) |

### 3. Consequências técnicas obrigatórias

1. **Lógica de projeto no cliente.** `project-core` (regras, revisões, validação do
   `project.json`) e `asset-formats` (leitura/escrita `.forma3d`, exportação GLB/OBJ) são
   TypeScript puro e rodam no cliente. Eles não podem depender de rede.
2. **Backend como fonte de verdade apenas para dados centralizados.** O backend valida
   tudo o que recebe (uploads, projetos, modelos) com seus próprios schemas Pydantic. A
   coerência entre as duas validações é garantida por contrato (ADR 0003) e por testes
   com os mesmos arquivos de exemplo (fixtures) nos dois lados.
3. **Portas de plataforma.** Operações L que tocam disco ou armazenamento passam por
   interfaces em `project-core` (`ProjectStorage`, `FileAccess`), com adaptadores Web e
   Desktop em `apps/web/src/platform/`.
4. **Estado de conectividade explícito.** O frontend expõe um estado
   `online | offline | backend-indisponivel`. Ações B e E ficam desabilitadas com
   mensagem clara quando o requisito não está disponível; nenhuma ação falha em silêncio.
5. **Recursos locais.** Modelos, texturas e prévias baixados são gravados no pacote
   `.forma3d` (Desktop) ou em cache local, para que a edição posterior seja L.
6. **Sem dependência de CDN em tempo de execução** para recursos do editor (HDRIs,
   fontes, decoders como Draco/Meshopt): tudo empacotado com o aplicativo.

## Alternativas consideradas

- **Backend local embutido no Desktop (Python empacotado):** reaproveitaria a lógica
  Python, mas aumenta muito o tamanho e a complexidade do instalador e cria um segundo
  ambiente de execução para manter. Rejeitada para a v1.
- **Toda lógica só no backend:** viola a seção 7.5. Rejeitada.
- **Toda lógica só no cliente:** viola as seções 2.4 e 7.1 (validação no servidor,
  chaves só no backend). Rejeitada.

## Consequências

- Positivas: Desktop utilizável offline; editor rápido, sem ida ao servidor; formato
  `.forma3d` idêntico nas duas plataformas.
- Negativas: validação de projeto existe em TS e em Python. Mitigação: contratos gerados
  e fixtures compartilhadas (ADR 0003).
- Tarefas derivadas: definir o schema de `project.json` antes da Fase 4; implementar o
  estado de conectividade na Fase 1 (casca da aplicação); testes de exportação GLB/OBJ
  sem rede na Fase 5; teste offline do Desktop na Fase 6.
