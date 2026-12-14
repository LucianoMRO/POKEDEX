# Pokédex

Pokédex interativa desenvolvida com **React, TypeScript e Vite**. A aplicação consulta os dados dos Pokémon diretamente na **[PokéAPI](https://pokeapi.co/docs/v2)** e apresenta informações, evoluções, formas alternativas, filtros e favoritos.

**Autor:** Luciano ([@LucianoMRO](https://github.com/LucianoMRO)) · Avança Tech / Desenvolvimento Full Stack

## Captura de tela

![Captura de tela da Pokédex](docs/screenshot.png)

## Tecnologias

- React e React DOM
- TypeScript
- Vite
- CSS
- Fetch API (`fetch` e `async/await`)
- PokéAPI
- LocalStorage do navegador

## Como a PokéAPI é utilizada

As consultas são realizadas em `src/services/pokeapi.ts`:

1. **Lista de Pokémon:** `fetchAllPokemon()` faz uma requisição `GET` para `/pokemon?limit=100000`. A lista de nomes e URLs alimenta o catálogo e as sugestões da pesquisa; o número de cada entrada é extraído da URL.
2. **Pesquisa e ficha:** `fetchPokemon()` consulta `/pokemon/{nome-ou-número}`. O texto digitado é convertido para minúsculas e espaços são substituídos por hífens antes da requisição.
3. **Filtro por elemento:** `fetchPokemonByType()` consulta `/type/{tipo}` para obter os Pokémon associados ao elemento selecionado. `fetchPokemonTypes()` reúne os tipos de cada entrada para colorir os cards e identificar tipos duplos.
4. **Evoluções:** `fetchEvolutions()` consulta os dados da espécie para obter a URL da cadeia evolutiva e, em seguida, monta suas etapas a partir da resposta da API. As cadeias e suas etapas são mantidas em cache durante a execução da aplicação.
5. **Exibição dos dados:** a ficha usa os campos de imagem, nome, ID, tipos, habilidades e estatísticas recebidos da API. Altura (decímetros) e peso (hectogramas) são convertidos para metros e quilogramas.
6. **Erros e carregamento:** as respostas HTTP são verificadas. O status `404` gera o erro `PokemonNotFoundError`; outros erros são tratados como falhas de consulta. A aplicação também controla as requisições para impedir que uma busca antiga substitua o resultado de uma busca mais recente.


## Funcionalidades atuais

### Tela inicial e identidade visual

- **Tela de abertura com Poké Bola animada:** ao clicar em **Começar** ou **Explorar Pokédex**, os sete Pokémon exibidos no cenário voam em direção à Poké Bola central, que se abre para entrar na aplicação.
- **Cenário ilustrado:** céu, colinas, grama e área de terra, com Pokémon decorativos no campo. No catálogo, seis Pokémon decorativos são escolhidos aleatoriamente.
- **Cabeçalho e rodapé personalizados:** navegação entre a Pokédex e os favoritos, atalhos para as áreas do catálogo e acesso aos créditos.
- **Layout responsivo:** a interface e os controles se adaptam a diferentes larguras de tela.

### Pesquisa e ficha do Pokémon

- **Pesquisa por nome ou número**, com botão de busca.
- **Sugestões automáticas:** ao digitar o início de um nome, a busca apresenta até oito sugestões. É possível navegar por elas com as setas do teclado, confirmar com Enter ou fechar com Esc.
- **Ficha de detalhes:** imagem, nome, número de identificação, tipos, altura, peso e habilidades.
- **Estatísticas em barras:** HP, Ataque, Defesa, Ataque Especial, Defesa Especial e Velocidade.
- **Alternância para a imagem Shiny**, quando a API disponibiliza essa imagem.
- **Navegação Anterior e Próximo** para consultar os Pokémon pelos números de identificação.
- **Cadeia de evoluções clicável:** selecionar uma evolução abre os dados correspondentes. As consultas das cadeias são armazenadas em cache para evitar requisições repetidas.
- **Tratamento de erros:** mensagens para Pokémon não encontrado e falhas de comunicação com a PokéAPI.
- **Troca de ficha sem desmontar o cartão atual:** ao consultar outro Pokémon por meio da navegação ou das evoluções, o cartão atual permanece visível durante o carregamento.

### Catálogo

- **Duas abas:** Pokémon oficiais e formas alternativas.
- **Formas alternativas:** inclui variações disponibilizadas pela PokéAPI, como Mega Evoluções, formas regionais e Gigantamax. O código identifica essas entradas pelos IDs acima de `10000`.
- **Carregamento progressivo:** seis cards aparecem inicialmente; o botão **Carregar mais** acrescenta outros seis.
- **Filtro por elemento:** permite filtrar por qualquer um dos 18 tipos. Pokémon de tipo duplo também aparecem quando correspondem ao elemento selecionado.
- **Cards identificados por tipo:** exibem nome, número ou indicação de forma, tipos e cores correspondentes. Pokémon de tipo duplo recebem destaque visual com duas cores.
- **Acesso aos detalhes:** clicar em um card abre a ficha do Pokémon. Ao fechar a ficha, a lista retorna à posição de rolagem anterior.
- **Favoritar pelo card:** o ícone de coração permite adicionar ou remover o Pokémon dos favoritos.

### Favoritos

- **Página própria de favoritos**, aberta pela navegação do cabeçalho, com a quantidade de Pokémon salvos indicada no menu.
- **Salvamento no LocalStorage:** os favoritos permanecem no navegador após atualizar ou fechar a página; não é necessário criar uma conta.
- **Busca por nome ou número** e **filtro por elemento** dentro da página de favoritos.
- **Carregamento progressivo:** seis favoritos são exibidos inicialmente, com opção de carregar mais.
- **Ficha dentro da página de favoritos:** é possível abrir um Pokémon, navegar por suas evoluções e removê-lo dos favoritos.

### Personalizações e navegação

- **Fundo temático por tipo:** ao abrir a ficha de um Pokémon na Pokédex, o fundo recebe as cores do tipo correspondente. Para Pokémon de tipo duplo, considera as duas cores.
- **Efeitos elementais animados:** símbolos em SVG representam os tipos do Pokémon. Eles aparecem dos dois lados da tela e, em Pokémon de tipo duplo, são exibidas as formas dos dois elementos.
- **Botões flutuantes de rolagem:** setas no canto direito permitem subir suavemente até o topo ou descer até o final da página do catálogo.
- **Restauração da sessão:** a aplicação salva a página aberta, o Pokémon selecionado, o estado dos detalhes nos favoritos e a posição de rolagem. Ao atualizar a página, tenta restaurar essas informações.
- **Endereço e título dinâmicos:** o fragmento da URL e o título da aba são atualizados conforme a seção, o filtro ou o Pokémon selecionado.
- **Guia de informações:** a janela **Como usar a Pokédex?** explica os tipos, habilidades, medidas, estatísticas, formas alternativas, busca e evoluções.
- **Janela de créditos e direitos autorais:** apresenta informações sobre Pokémon, PokéAPI, imagens, fonte tipográfica, bibliotecas e autoria do código.


O projeto está publicado na **Vercel**.



## Estrutura do projeto

```text
pokedex/
├── docs/
│   └── screenshot.png             # captura de tela
├── public/
│   └── pokeball.svg               # favicon
├── src/
│   ├── components/
│   │   ├── Backpack.tsx           # página e catálogo de favoritos
│   │   ├── CreditsModal.tsx       # créditos e direitos autorais
│   │   ├── EvolutionChain.tsx     # cadeia evolutiva clicável
│   │   ├── FavoriteHeart.tsx      # ícone de favoritos
│   │   ├── InfoModal.tsx          # guia de uso da Pokédex
│   │   ├── Landing.tsx            # tela inicial e animação da Poké Bola
│   │   ├── PokemonCard.tsx        # ficha de detalhes do Pokémon
│   │   ├── PokemonList.tsx        # catálogo, abas e filtro por tipo
│   │   ├── SearchBar.tsx          # pesquisa e sugestões automáticas
│   │   ├── SiteFooter.tsx         # rodapé e links
│   │   └── SiteHeader.tsx         # cabeçalho e navegação
│   ├── hooks/
│   │   ├── useAllPokemon.ts       # carregamento da lista de Pokémon
│   │   └── useFavorites.ts        # gerenciamento dos favoritos no LocalStorage
│   ├── services/
│   │   └── pokeapi.ts             # consultas à PokéAPI e cache de evoluções
│   ├── App.tsx                    # estado, sessão, tema e composição da aplicação
│   ├── main.tsx                   # ponto de entrada do React
│   ├── styles.css                 # estilos, cenários, animações e responsividade
│   ├── typeInfo.ts                # nomes e cores dos tipos
│   └── types.ts                   # tipos TypeScript dos dados
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── vite.config.ts
├── THIRD_PARTY_NOTICES.md         # avisos e licenças de terceiros
└── README.md
```

## Créditos e direitos autorais

Este é um projeto independente, sem vínculo oficial com a Nintendo, a The Pokémon Company, a Game Freak ou a Creatures Inc. Os dados dos Pokémon são consultados pela **[PokéAPI](https://pokeapi.co/)**, e os sprites são carregados dos recursos do projeto **[PokeAPI/sprites](https://github.com/PokeAPI/sprites)**.

O código original da aplicação é de **Luciano ([@LucianoMRO](https://github.com/LucianoMRO))**. Os direitos sobre Pokémon, suas marcas, personagens e imagens permanecem com seus respectivos titulares. Consulte [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) para os avisos de direitos autorais, fontes e licenças de terceiros.
