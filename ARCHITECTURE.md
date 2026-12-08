# Arquitetura do Forma3D Studio

> Fonte oficial: **Documento Mestre de Arquitetura e Desenvolvimento v1.0** (08/12/2026).
> Este arquivo traduz o documento mestre em regras técnicas aplicáveis ao repositório.
> Em caso de conflito, o documento mestre prevalece. Mudanças estruturais exigem ADR
> (`docs/architecture/adr/`) e aprovação explícita do responsável pelo produto.

## 1. Visão geral

O Forma3D Studio transforma imagens 2D em modelos 3D com apoio de IA. O usuário importa
uma imagem, solicita a conversão, recebe um modelo, ajusta-o no editor e exporta o
resultado. O produto roda na **Web** (navegador) e no **Desktop** (aplicativo instalado),
que compartilham lógica de negócio, componentes centrais e formato de projeto.

Princípio central: construir um estúdio modular, seguro, multiplataforma e expansível,
sem comprometer funcionalidades existentes em nome de velocidade.

## 2. Stack oficial

| Camada              | Tecnologias                                              | Fase de entrada |
| ------------------- | -------------------------------------------------------- | --------------- |
| Frontend            | React, TypeScript, Vite, Tailwind CSS, Framer Motion     | Fase 1          |
| Motor gráfico       | Three.js, React Three Fiber, Drei (quando necessário)    | Fase 2          |
| Desktop             | Tauri 2                                                  | Fase 1 (estrutura), Fase 6 (integração) |
| Backend             | Python, FastAPI, Pydantic, REST, WebSocket se necessário | Fase 1          |
| Dados               | PostgreSQL, Redis (filas), armazenamento compatível com S3 | Fase 5 (Redis na Fase 3) |
| IA                  | Adaptadores por provedor; Tripo API (1º candidato), Hunyuan3D (experimental, sujeito a licença) | Fase 3 |

Ferramentas de repositório (ADR 0001): monorepo com **pnpm workspaces**, **Node.js 26
LTS**, **Python 3.12** com **uv**. Nenhuma dependência é instalada na Fase 0.

## 3. Estrutura do monorepo

```text
forma3dstudio/
├── apps/
│   ├── web/              # Aplicação React (Vite). Frontend único, usado pela Web e pelo Desktop
│   └── desktop/          # Casca Tauri 2 (Rust) que empacota o frontend de apps/web
├── packages/
│   ├── ui/               # Design system: componentes visuais, temas claro/escuro, tokens
│   ├── editor-3d/        # Motor gráfico: viewport, câmera, luzes, materiais, transformações
│   ├── project-core/     # Regras de negócio do projeto (TS puro): estado, revisões, validações
│   ├── asset-formats/    # Leitura, validação e exportação de formatos (GLB, OBJ, .forma3d)
│   └── shared-types/     # Tipos e contratos compartilhados (inclui tipos gerados da API)
├── backend/
│   ├── app/
│   │   ├── api/          # Rotas REST/WebSocket (camada fina, sem regra de negócio)
│   │   ├── core/         # Configuração, segurança, logging, dependências
│   │   ├── models/       # Modelos de persistência (ORM)
│   │   ├── schemas/      # Schemas Pydantic de entrada/saída (contratos da API)
│   │   ├── services/     # Casos de uso e regras de negócio do servidor
│   │   ├── providers/    # Adaptadores de IA (um por provedor, interface comum)
│   │   ├── workers/      # Tarefas assíncronas (geração, conversão, exportação)
│   │   └── storage/      # Abstração de armazenamento (S3 compatível, disco local)
│   └── tests/
├── infrastructure/
│   ├── docker/           # Imagens e compose de desenvolvimento
│   └── deployment/       # Configuração de implantação
├── docs/
│   ├── architecture/     # ADRs e documentação de arquitetura detalhada
│   ├── api/              # Contratos da API (OpenAPI) e guias
│   └── development/      # Padrões de código, testes, Git e ambiente
├── scripts/              # Scripts de manutenção do repositório (Node puro)
├── ARCHITECTURE.md       # Este arquivo
├── AGENTS.md             # Regras para agentes (Codex, Claude)
├── ROADMAP.md            # Fases, status e tarefas
└── README.md
```

O documento mestre nomeia a raiz `forma3d-studio/`; o repositório oficial chama-se
`forma3dstudio` e é a própria raiz do monorepo (não há pasta aninhada).

## 4. Regras de dependência entre módulos

As setas indicam "pode importar". Qualquer import fora deste grafo é proibido.

```mermaid
flowchart TD
  web["apps/web"] --> ui["packages/ui"]
  web --> editor["packages/editor-3d"]
  web --> core["packages/project-core"]
  web --> formats["packages/asset-formats"]
  web --> types["packages/shared-types"]
  desktop["apps/desktop (Tauri)"] -. empacota o build de .-> web
  editor --> formats
  editor --> types
  core --> types
  formats --> types
  ui --> types
```

| Módulo          | Pode depender de                              | Não pode                                                      |
| --------------- | --------------------------------------------- | ------------------------------------------------------------- |
| `shared-types`  | nada (folha)                                  | ter lógica de execução                                        |
| `project-core`  | `shared-types`                                | importar React, Three.js, `fetch`, Tauri ou APIs de arquivo  |
| `asset-formats` | `shared-types`, Three.js (loaders/exporters)  | importar React, UI ou fazer chamadas de rede                  |
| `editor-3d`     | `shared-types`, `asset-formats`, Three/R3F/Drei | persistir dados, chamar o backend, conter regra de negócio  |
| `ui`            | `shared-types`, React, Tailwind, Framer Motion | importar Three.js, `project-core` ou chamar o backend       |
| `apps/web`      | todos os pacotes                              | falar com provedores de IA diretamente                        |
| `apps/desktop`  | build de `apps/web`, plugins Tauri            | duplicar telas ou lógica do frontend                          |

Princípios de separação (documento mestre, seção 8):

- Interface separada de regra de negócio.
- Renderização separada de persistência.
- Provedores de IA separados de componentes visuais (somente o backend fala com provedores).
- Acesso a arquivos separado da apresentação.

## 5. Web e Desktop: frontend compartilhado

- Há **um único frontend** (`apps/web`). O Tauri (`apps/desktop`) empacota o build dele.
- Diferenças de plataforma (arquivos, armazenamento local, diálogos) ficam atrás de
  **interfaces (portas)** definidas em `project-core`, por exemplo `ProjectStorage` e
  `FileAccess`. As implementações (adaptadores) ficam em `apps/web/src/platform/`:
  `web/` (IndexedDB, download, backend) e `desktop/` (plugins Tauri), escolhidas em tempo
  de execução. O código de componentes nunca importa APIs do Tauri diretamente.
- O Tauri concede acesso ao sistema de arquivos por permissões explícitas (capabilities),
  restritas ao mínimo necessário.

## 6. Fluxo principal (visão alvo)

```mermaid
sequenceDiagram
  participant U as Usuário
  participant W as apps/web
  participant B as Backend (FastAPI)
  participant Q as Fila (Redis) + worker
  participant P as Provedor de IA
  participant S as Armazenamento (S3)
  U->>W: Importa imagem (PNG/JPG/WEBP)
  W->>W: Valida tipo e tamanho, pré-visualiza
  W->>B: Envia imagem e pede geração
  B->>S: Guarda imagem
  B->>Q: Cria Generation Job
  B-->>W: Retorna id do job
  Q->>P: Chama adaptador do provedor
  P-->>Q: Modelo 3D (GLB)
  Q->>Q: Valida modelo recebido
  Q->>S: Guarda modelo
  W->>B: Consulta progresso (REST ou WebSocket)
  B-->>W: Job concluído + URL do modelo
  W->>W: editor-3d carrega o GLB
  U->>W: Edita, salva, exporta GLB/OBJ
```

## 7. Inteligência artificial

- Interface comum de provedor em `backend/app/providers/` (ex.: `submit`, `status`,
  `fetch_result`, `cancel`). Cada provedor é um adaptador independente.
- Chaves de API existem **somente** no backend, lidas de variáveis de ambiente.
- Todo modelo recebido é validado (formato, tamanho, integridade) antes de chegar ao editor.
- Hunyuan3D só pode ser integrado após análise formal dos termos de licença e uso.
- Nenhuma funcionalidade de IA é implementada antes da Fase 3.

## 8. Modelo de dados inicial

Entidades previstas: `Users`, `Projects`, `Assets`, `Generations`, `GenerationJobs`,
`Revisions`, `Exports`. Os modelos definitivos (campos, índices, relações) devem ser
especificados em `docs/architecture/` e aprovados **antes** da primeira migração.

## 9. Formato de projeto `.forma3d`

```text
meu-projeto.forma3d
├── project.json   # id, schemaVersion, metadados, referências a arquivos, revisões
├── source/        # imagens originais
├── models/        # modelos 3D
├── textures/
├── previews/
└── history/       # revisões
```

- O schema de `project.json` é versionado (`schemaVersion`) e documentado em
  `docs/architecture/`. Leitura e escrita ficam em `asset-formats`; regras em `project-core`.
- Toda mudança de schema exige migração explícita entre versões e testes.
- O formato é o mesmo na Web e no Desktop.

## 10. Requisitos não funcionais

- **Segurança:** chaves só no backend; validação e limite de tamanho de uploads; controle
  de permissões; validação de modelos recebidos; proteção contra sobrescrita involuntária;
  registro de erros.
- **Desempenho:** carregamento progressivo e sob demanda; otimização e compressão de
  modelos quando adequado; gestão de memória gráfica; `dispose()` de geometrias,
  materiais e texturas Three.js ao descartar objetos.
- **Confiabilidade:** salvamento seguro (escrita atômica), histórico de revisões,
  recuperação de tarefas de IA, integridade de arquivos, testes automatizados.
- **Compatibilidade:** navegadores modernos; Windows é a primeira plataforma Desktop;
  Linux depois; arquitetura preparada para macOS.
- **Offline:** ver ADR 0002.

## 11. Governança

- Decisões estruturais são registradas como ADR em `docs/architecture/adr/`.
- Cada fase tem escopo, critérios de aceitação, tarefas, testes e revisão final (ver `ROADMAP.md`).
- Papéis: Claude (arquitetura e supervisão), Codex (implementação), responsável pelo
  produto (aprovações). Regras operacionais em `AGENTS.md`.

## 12. ADRs vigentes

| ADR | Título                                    | Status   |
| --- | ----------------------------------------- | -------- |
| 0001 | Monorepo e ferramentas de base           | Aceita   |
| 0002 | Estratégia de funcionamento offline      | Proposta |
| 0003 | Contratos entre backend Python e frontend TS | Proposta |
