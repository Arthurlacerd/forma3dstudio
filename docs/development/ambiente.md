# Ambiente de desenvolvimento

## Pré-requisitos

| Ferramenta | Versão | Uso | Necessária desde |
| ---------- | ------ | --- | ---------------- |
| Git | recente | controle de versão | Fase 0 |
| Node.js | 26 LTS (`.nvmrc`) | scripts, frontend | Fase 0 |
| pnpm | fixado em `package.json` (`packageManager`), via Corepack | workspaces JS | Fase 1 |
| Python | 3.12 (`.python-version`) | backend | Fase 1 |
| uv | recente | ambiente e dependências Python | Fase 1 |
| Rust + toolchain Tauri 2 | estável | Desktop | Fase 1 (F1-09) |
| Docker | recente | PostgreSQL, Redis, S3 local | Fase 3/5 |

No Windows, o Tauri 2 exige ainda Microsoft C++ Build Tools e WebView2 (já presente no
Windows 11). Siga o guia oficial de pré-requisitos do Tauri ao chegar na F1-09.

## Primeiros passos (Fase 0)

```bash
git clone https://github.com/Arthurlacerd/forma3dstudio.git
cd forma3dstudio
nvm use            # ou instale o Node indicado em .nvmrc
corepack enable    # disponibiliza a versão de pnpm fixada (usada a partir da Fase 1)
node scripts/check-structure.mjs
node --test "scripts/**/*.test.mjs"
```

## Variáveis de ambiente

- Copie `.env.example` para `.env` e preencha localmente. `.env` está no `.gitignore`.
- Chaves de provedores de IA existem **somente** no ambiente do backend.
- Variáveis expostas ao frontend (prefixo `VITE_`) nunca contêm segredos: tudo que vai
  para o bundle é público.
