# @forma3d/editor-3d

**Responsabilidade:** motor gráfico. Viewport, carregamento GLB/GLTF, câmera,
iluminação, materiais, texturas, transformações, wireframe. Isolado da lógica de negócio.

- Pode depender de: `shared-types`, `asset-formats`, Three.js, React Three Fiber, Drei.
- Não pode: persistir dados, chamar o backend ou conter regra de negócio.
- Obrigatório: descartar (`dispose()`) recursos gráficos ao removê-los.

**Status:** vazio. Criado na Fase 2.
