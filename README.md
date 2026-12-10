# Pokédex

Pokédex interativa desenvolvida com **React + TypeScript + Vite**, consumindo a **[PokéAPI](https://pokeapi.co/docs/v2)** em tempo real. As informações dos Pokémon são consultadas diretamente na API, sem cadastro manual dos dados no código.

**Autor:** Luciano ([@LucianoMRO](https://github.com/LucianoMRO)) · Avança Tech / Desenvolvimento Full Stack

## Captura de tela

![Pokédex funcionando](docs/screenshot.png)

## Tecnologias

React 18 · TypeScript · Vite · CSS · Fetch API · PokéAPI

As tecnologias utilizadas atendem ao enunciado da atividade: **React, TypeScript, Vite, CSS, Fetch API e PokéAPI**.

## Funcionalidades do projeto

A organização abaixo segue o documento **Pokedex_Versao_do_Estudante.pdf**. Os requisitos da atividade, os desafios opcionais propostos no PDF e as personalizações desenvolvidas além do enunciado estão separados para facilitar a avaliação.

### 1. Requisitos obrigatórios

- [x] **Nome e identidade visual da Pokédex.**
- [x] **Pesquisa por nome ou número**, com campo de texto e botão de busca.
- [x] **Imagem, nome e número de identificação** do Pokémon pesquisado.
- [x] **Tipos, altura, peso e habilidades** do Pokémon.
- [x] **Estatísticas principais:** HP (vida), ataque e defesa. A aplicação também apresenta ataque especial, defesa especial e velocidade.
- [x] **Carregamento e tratamento de erros**, incluindo mensagem para Pokémon não encontrado.
- [x] **Interface organizada, personalizada e responsiva**, adaptada a diferentes tamanhos de tela.

### 2. Desafios extras do enunciado (opcionais)

- [x] **Lista de Pokémon**, com navegação pelos botões Anterior e Próximo na ficha.
- [x] **Cores da interface conforme o tipo** do Pokémon.
- [x] **Sistema de favoritos com LocalStorage**, permitindo salvar e remover Pokémon favoritos.
- [x] **Versão Shiny** e **filtros por tipo/elemento**.
- [x] **Publicação do projeto na Vercel**.

### 3. Personalizações extras

Recursos adicionais desenvolvidos para ampliar a experiência da Pokédex, além do que é solicitado no enunciado:

- [x] **Tela inicial personalizada**, com uma Poké Bola que se abre ao clicar em Começar e percorre cores dos elementos durante a animação.
- [x] **Favicon de Poké Bola** na aba do navegador.
- [x] **Header e footer personalizados**, com navegação para as principais áreas do site.
- [x] **Autocompletar na pesquisa**, com sugestões de Pokémon enquanto o usuário digita.
- [x] **Catálogo dividido em abas**, separando Pokémon oficiais, formas alternativas e favoritos.
- [x] **Formas alternativas**, incluindo variações como formas regionais, Mega Evoluções e outras disponibilizadas pela API.
- [x] **Cadeia de evoluções clicável**, permitindo selecionar outra evolução diretamente na ficha.
- [x] **Janela Info**, com explicações sobre tipos, habilidades, medidas, estatísticas e recursos da Pokédex.
- [x] **Cards personalizados e uniformes**, com destaque visual para o tipo do Pokémon e identificação de Pokémon com tipo duplo por meio de duas cores.
- [x] **Botão de favoritos em formato de Poké Bola:** aberta quando o Pokémon ainda não foi favoritado e fechada quando está salvo; clicar alterna entre os dois estados.
- [x] **Botão flutuante para voltar à lista**, restaurando a posição em que o usuário estava navegando.
- [x] **Troca de evoluções otimizada**, mantendo o Pokémon atual visível durante o carregamento do próximo e reutilizando dados em cache.
- [x] **Janela de créditos e direitos autorais**, com identificação das fontes de dados, imagens, tipografia, bibliotecas e autoria do código.

> **Observação:** os itens desta terceira seção são personalizações adicionais do projeto. Eles não substituem os requisitos obrigatórios nem os desafios extras definidos no PDF.

## Como executar

Requisito: [Node.js](https://nodejs.org/) 18 ou superior.

```bash
npm install     # instala as dependências
npm run dev     # inicia em http://localhost:5173
npm run build   # gera a versão de produção na pasta dist
```

## Publicação

O projeto está publicado na **Vercel**. Para gerar uma nova versão, execute `npm run build`; a pasta de saída do Vite é `dist`.

## Como a API foi utilizada

1. **Requisição HTTP.** O arquivo `src/services/pokeapi.ts` usa `fetch` com `async/await` para fazer uma requisição `GET` a `https://pokeapi.co/api/v2/pokemon/{nome ou número}`. Exemplos: `.../pokemon/pikachu` ou `.../pokemon/25`. O texto digitado é padronizado (minúsculas e espaços substituídos por hífen) antes de ser usado na URL.
2. **Resposta.** A API devolve um JSON. O código verifica o status HTTP: `404` indica que o Pokémon não foi encontrado (`PokemonNotFoundError`); outros erros geram uma exceção genérica. Quando a resposta é válida, `response.json()` converte o conteúdo em um objeto JavaScript tipado pela interface `Pokemon`, definida em `src/types.ts`.
3. **Estado.** Em `src/App.tsx`, o React usa `useState` para guardar o Pokémon recebido, o estado de carregamento e mensagens de erro. Quando esses estados mudam, a interface é atualizada.
4. **Tratamento de erros.** A busca utiliza `try / catch / finally`: o `catch` apresenta uma mensagem adequada para Pokémon não encontrado ou falha de conexão, e o `finally` encerra o estado de carregamento. Um contador (`useRef`) impede que uma resposta antiga sobrescreva uma busca mais recente.
5. **Exibição dos dados** (`src/components/PokemonCard.tsx`):
   - imagem: `sprites.other["official-artwork"]` e `front_shiny` para a versão Shiny;
   - nome e número: `name` e `id`;
   - tipos: `types[].type.name`, renderizados com `map`;
   - altura e peso: `height` (decímetros convertidos para metros) e `weight` (hectogramas convertidos para quilogramas);
   - habilidades: `abilities[].ability.name`;
   - estatísticas: `stats[].base_stat`, exibidas em barras.
6. **Anterior / Próximo.** Os botões fazem uma nova consulta usando o ID atual menos 1 ou mais 1.
7. **Evoluções.** O Pokémon possui uma URL de espécie em `species.url`. A função `fetchEvolutions` consulta os dados da espécie para obter `evolution_chain.url` e, em seguida, consulta a cadeia evolutiva. A estrutura aninhada `chain.evolves_to[]` é percorrida para montar as etapas e permitir a seleção de outra evolução.
8. **Lista e autocompletar.** A consulta `GET /pokemon?limit=100000` carrega os nomes e URLs dos Pokémon. A função `isAlternateForm` separa os Pokémon oficiais das formas alternativas. A lista apresenta os resultados em páginas de 30 itens, e os mesmos dados alimentam as sugestões do campo de pesquisa.
9. **Favoritos.** O hook `src/hooks/useFavorites.ts` salva pares de nome e número no `localStorage` do navegador. Os favoritos são restaurados quando a aplicação é aberta e podem ser adicionados ou removidos pela ficha ou pelos cards. A aba `Favoritos` exibe os Pokémon salvos; não é necessário criar uma conta.
10. **Filtro por tipo.** A seleção de um elemento consulta os Pokémon relacionados a esse tipo na PokéAPI. Pokémon com dois tipos aparecem quando possuem o elemento escolhido, e os cards identificam visualmente os dois tipos.

## Estrutura do projeto

```text
pokedex/
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── vite.config.ts
├── THIRD_PARTY_NOTICES.md
├── docs/                         # captura de tela: screenshot.png
├── public/
│   └── pokeball.svg               # favicon
└── src/
    ├── main.tsx                   # ponto de entrada do React
    ├── App.tsx                    # estado e organização da aplicação
    ├── types.ts                   # tipos TypeScript dos dados da API
    ├── typeInfo.ts                # nomes e cores dos tipos Pokémon
    ├── styles.css                 # estilos, animações e responsividade
    ├── services/
    │   └── pokeapi.ts              # consultas à PokéAPI
    ├── hooks/
    │   ├── useAllPokemon.ts        # carrega a lista de Pokémon
    │   └── useFavorites.ts         # favoritos persistidos no LocalStorage
    └── components/
        ├── Landing.tsx             # tela inicial e animação da Poké Bola
        ├── SiteHeader.tsx          # cabeçalho e navegação
        ├── SiteFooter.tsx          # rodapé e créditos
        ├── SearchBar.tsx            # pesquisa e autocompletar
        ├── PokemonCard.tsx          # ficha de detalhes do Pokémon
        ├── PokemonList.tsx          # catálogo, filtros e favoritos
        ├── FavoritePokeball.tsx     # ícone de Poké Bola aberta/fechada para favoritos
        ├── EvolutionChain.tsx       # cadeia evolutiva clicável
        ├── InfoModal.tsx            # explicações de uso e informações
        └── CreditsModal.tsx         # créditos e direitos autorais
```

## Créditos e direitos autorais

A Pokédex possui uma janela de **Créditos e direitos autorais**, disponível no rodapé e na tela inicial. Ela identifica a propriedade intelectual de Pokémon, as fontes de dados e imagens, a tipografia, as bibliotecas utilizadas e a autoria do código original.

Os avisos e links das licenças de terceiros também estão documentados em [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).
