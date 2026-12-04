<<<<<<< HEAD
# PokéDex

Pokédex completa feita com **React + TypeScript + Vite**, consumindo a [PokéAPI](https://pokeapi.co).

## Funcionalidades

- Grade com todos os 1025 Pokémon, com rolagem infinita
- Busca por nome ou número (aceita acentos e `#25`)
- Filtros por **tipo** e **geração**, e ordenação (número / nome)
- **Favoritos** salvos no navegador (localStorage)
- Botão **Aleatório**
- Página de detalhes (modal) com:
  - arte oficial, sprites 8-bit (frente/costas), versão **shiny** e **grito**
  - descrição, categoria, altura, peso, geração, habilidades (incluindo ocultas)
  - estatísticas base com barras e total
  - **fraquezas, resistências e imunidades** calculadas pelos tipos
  - **linha de evolução** completa (inclusive ramificada) com requisitos
  - navegação anterior/próximo (setas do teclado), `Esc` para fechar
- Link compartilhável por Pokémon (`#/pokemon/25`) e botão voltar do navegador funcionando
- Cache local da lista e dos tipos para carregar rápido nas próximas visitas
- Layout responsivo e acessível (foco visível, aria, `prefers-reduced-motion`)

## Como rodar

```bash
npm install
npm run dev
```

Outros comandos: `npm run build`, `npm run preview`, `npm run lint`.

## Estrutura

```
src/
├── api.ts            # chamadas à PokéAPI, cache e montagem dos dados
├── constantes.ts     # tipos, cores, gerações e formatadores
├── efetividade.ts    # cálculo de fraquezas/resistências
├── router.ts         # rota por hash (#/pokemon/ID)
├── hooks/            # useDados (lista, tipos, detalhe) e useFavoritos
└── components/       # Topo, Filtros, PokemonCard, PokemonModal, ...
```
=======

>>>>>>> 59b4367c9943d97e0e0c9041ea027afa68c19371
