# @forma3d/asset-formats

**Responsabilidade:** leitura, validação e escrita de formatos: pacote `.forma3d`
(`project.json` versionado), importação de imagens (PNG, JPG/JPEG, WEBP), exportação
GLB e OBJ (futuro: FBX, STL, GLTF). Roda no cliente, offline (ADR 0002).

- Pode depender de: `shared-types`, loaders/exporters do Three.js.
- Não pode: importar React/UI nem fazer chamadas de rede.

**Status:** vazio. Criado nas Fases 2 e 5.
