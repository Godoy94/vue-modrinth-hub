# Modrinth Hub

Catálogo de mods, shaders, modpacks, pacotes de recursos e datapacks de Minecraft construído com **Vue 3.5.48** (`<script setup lang="ts">`, Composition API + composables) e **TypeScript**, consumindo a **API v2 do Modrinth** (pública, com CORS liberado e sem chave).

![Captura de tela do Modrinth Hub](docs/screenshot.png)

## Funcionalidades

- **Busca** de projetos com debounce, mostrando ícone, autor, descrição, downloads, seguidores e data de atualização.
- **Filtro por tipo** (mods, modpacks, shaders, pacotes de recursos, datapacks) e **por loader** (Fabric, Forge, NeoForge, Quilt, Iris, OptiFine), aplicados no servidor via `facets`.
- **Ordenação** por relevância, downloads, seguidores, atualização ou data de criação.
- **Paginação** dos resultados.
- **Detalhes do projeto**: downloads, seguidores, licença, suporte a cliente/servidor, categorias e versões recentes do Minecraft, com link para o Modrinth.
- **Meu modpack**: lista pessoal salva no `localStorage`, com resumo por tipo, remoção individual e limpeza.
- Estados de **carregamento, erro com nova tentativa e vazio**.
- Layout responsivo e interface em português (pt-BR).

## API utilizada

- `GET https://api.modrinth.com/v2/search?query=...&limit=20&offset=...&index=...&facets=...`

## Stack

- **Vue 3.5.48** (Composition API + `<script setup lang="ts">` + composables)
- **TypeScript 6** (modo estrito + `vue-tsc`)
- **Vite 8** + `@vitejs/plugin-vue`
- **Vitest 5** + `@vue/test-utils` + jsdom (testes com `fetch` mockado, sem rede)
- **ESLint 10** + `eslint-plugin-vue` + `typescript-eslint`
- **GitHub Actions** (CI em Node 22: lint, testes e build)

## Estrutura de pastas

```text
src/
├── components/ (DetalheProjeto, ModpackPanel, ProjetoCard, StatePanel)
├── composables/ (useLocalStorage)
├── services/ (modrinthApi, http)
├── types/ (projeto)
├── utils/ (projetos: mapeamento, facets, formatação, modpack)
├── test/ (fixtures)
├── App.vue
├── main.ts
└── style.css
```

## Como rodar

```bash
npm install
npm run dev      # servidor de desenvolvimento
npm run lint     # ESLint
npm test         # testes unitários e de componente
npm run build    # checagem de tipos + build de produção
npm run preview  # pré-visualiza o build
```

Nenhuma chave de API é necessária. Minecraft é marca registrada da Mojang Studios.
