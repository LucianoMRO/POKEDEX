# Pokédex

Pokédex interativa feita com **React + TypeScript + Vite** que consulta a **[PokéAPI](https://pokeapi.co/docs/v2)** em tempo real. Nenhum dado de Pokémon está escrito no código: tudo vem da API.

**Autor:** Luciano ([@LucianoMRO](https://github.com/LucianoMRO)) · Avança Tech / Desenvolvimento Full Stack

## Captura de tela

![Pokédex funcionando](docs/screenshot.png)

## Tecnologias

React 18 · TypeScript · Vite · CSS · Fetch API · PokéAPI

## Funcionalidades

**Obrigatórias**

- [x] Nome e identidade visual (tema roxo com fonte pixel 8-bit) e tela inicial com pokébola animada
- [x] Pesquisa por nome ou número, com botão de busca (também funciona com Enter) e autocompletar com sugestões de nomes
- [x] Imagem, nome e número do Pokémon
- [x] Tipos, altura, peso e lista de habilidades
- [x] Estatísticas (HP, ataque e defesa, além de ataque/defesa especial e velocidade)
- [x] Mensagem de carregamento e tratamento de Pokémon não encontrado
- [x] Interface organizada, personalizada e responsiva

**Desafios extras**

- [x] Botões Anterior e Próximo
- [x] Cores da interface mudam conforme o tipo do Pokémon
- [x] Versão Shiny
- [x] Lista com todos os Pokémon, separada em abas "Oficiais" e "Formas alternativas" (megas, regionais, Gmax, bonés...), com botão "Mostrar mais"
- [x] Filtro de Pokémon por elemento/tipo, integrado à PokéAPI
- [x] Botão de informações que explica tipos, habilidades, medidas, estatísticas e recursos da Pokédex
- [x] Evoluções do Pokémon (clicáveis)
- [ ] Favoritos (LocalStorage) · [ ] Publicação na Vercel

## Como executar

Requisito: [Node.js](https://nodejs.org/) 18 ou superior.

```bash
npm install     # instala as dependências
npm run dev     # inicia em http://localhost:5173
npm run build   # gera a versão de produção (pasta dist)
```

## Como a API foi utilizada

1. **Requisição HTTP.** O arquivo `src/services/pokeapi.ts` usa `fetch` com `async/await` para fazer um `GET` em `https://pokeapi.co/api/v2/pokemon/{nome ou número}`. Exemplo: `.../pokemon/pikachu` ou `.../pokemon/25`. O texto digitado é padronizado (minúsculas, espaços viram hífen) antes de ir para a URL.
2. **Resposta.** A API devolve um **JSON**. Primeiro o código confere o status HTTP: `404` significa que o Pokémon não existe (lança `PokemonNotFoundError`) e qualquer outro status de erro lança um erro genérico. Se estiver tudo certo, `response.json()` converte o corpo em um objeto JavaScript, tipado pela interface `Pokemon` (`src/types.ts`).
3. **Estado.** Em `src/App.tsx`, o `useState` guarda o Pokémon recebido, o `loading` e a mensagem de `error`. Quando o estado muda, o React redesenha a tela.
4. **Tratamento de erros.** A busca fica dentro de `try / catch / finally`: o `catch` mostra "Pokémon não encontrado" (404) ou "falha de conexão" (rede/outros erros), e o `finally` sempre encerra o "Carregando...". Um contador (`useRef`) garante que uma resposta antiga não sobrescreva uma busca mais nova.
5. **Exibição dos dados** (`src/components/PokemonCard.tsx`):
   - imagem: `sprites.other["official-artwork"]` (e `front_shiny` para a versão Shiny)
   - nome e número: `name` e `id`
   - tipos: `types[].type.name`, listados com `map`; o primeiro tipo define a cor de destaque
   - altura e peso: `height` (decímetros ÷ 10 = metros) e `weight` (hectogramas ÷ 10 = kg)
   - habilidades: `abilities[].ability.name`
   - estatísticas: `stats[].base_stat`, desenhadas como barras proporcionais ao valor máximo (255)
6. **Anterior / Próximo.** Fazem uma nova busca com o `id` atual −1 ou +1.
7. **Evoluções.** O JSON do Pokémon traz `species.url`. A função `fetchEvolutions` consulta essa URL (`/pokemon-species/{id}`), que informa `evolution_chain.url`, e faz uma segunda requisição para a cadeia (`/evolution-chain/{id}`). A cadeia é um JSON aninhado (`chain.evolves_to[]`) percorrido nível a nível; o número de cada evolução é extraído da URL e usado para mostrar o sprite.
8. **Lista de todos os Pokémon.** `GET /pokemon?limit=100000` devolve o nome e a URL de todos (inclui as formas alternativas, que a API numera a partir de 10001; a função `isAlternateForm` as separa dos oficiais em duas abas). O número sai da URL, e a lista mostra 30 por vez. A mesma lista, carregada uma única vez pelo hook `useAllPokemon`, alimenta o autocompletar: ao digitar, o campo sugere os nomes que começam com o texto.

## Estrutura do projeto

```
pokedex/
├── index.html
├── package.json · tsconfig.json · vite.config.ts
├── docs/                    # coloque aqui a captura de tela (screenshot.png)
└── src/
    ├── main.tsx             # ponto de entrada do React
    ├── App.tsx              # estado, busca e organização da tela
    ├── types.ts             # tipos TypeScript do JSON da API
    ├── typeInfo.ts          # nomes e cores dos tipos (apenas visual)
    ├── styles.css           # estilos e responsividade
    ├── services/pokeapi.ts  # requisição à PokéAPI (fetch)
    ├── hooks/useAllPokemon.ts  # carrega a lista de todos os Pokémon
    └── components/
        ├── Landing.tsx         # tela inicial (pokébola que abre)
        ├── SearchBar.tsx       # campo de pesquisa e botão
        ├── PokemonCard.tsx     # exibição dos dados do Pokémon
        ├── EvolutionChain.tsx  # linha evolutiva (clicável)
        └── PokemonList.tsx     # lista com todos os Pokémon
```


## Créditos e direitos autorais

A Pokédex inclui uma janela de **Créditos e direitos autorais**, disponível no rodapé e também na tela inicial. Ela identifica a propriedade intelectual de Pokémon, as fontes de dados e imagens, a tipografia, as bibliotecas e a autoria do código original.

Os mesmos avisos e links de licenças estão documentados em [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).
