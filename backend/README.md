# backend

**Responsabilidade:** API (FastAPI, Pydantic, REST e WebSocket quando necessário),
autenticação, gerenciamento de projetos centralizados, integração com IA, processamento
de tarefas, armazenamento, exportação e validação de arquivos. Único lugar onde existem
chaves de provedores.

| Pasta | Responsabilidade |
| ----- | ---------------- |
| `app/api/` | Rotas REST/WebSocket; camada fina, sem regra de negócio |
| `app/core/` | Configuração (variáveis de ambiente), segurança, logging, injeção de dependências |
| `app/models/` | Modelos de persistência (PostgreSQL) |
| `app/schemas/` | Schemas Pydantic de entrada e saída (fonte do OpenAPI, ADR 0003) |
| `app/services/` | Casos de uso e regras de negócio do servidor |
| `app/providers/` | Adaptadores de IA, um por provedor, com interface comum |
| `app/workers/` | Tarefas assíncronas (geração, conversão, exportação) via Redis |
| `app/storage/` | Abstração de armazenamento (S3 compatível, disco local) |
| `tests/` | Testes pytest, espelhando `app/` |

**Status:** vazio. FastAPI mínimo na Fase 1 (F1-07); IA na Fase 3; banco na Fase 5.
