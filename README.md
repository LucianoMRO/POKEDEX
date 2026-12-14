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

Aqui está a seção **Como utilizei a PokéAPI**, escrita com base no código atual do seu projeto, pronta para copiar e colar no README:

## Como utilizei a PokéAPI

A PokéAPI é utilizada para buscar os dados dos Pokémon em tempo real. As requisições são feitas com `fetch`, utilizando `async/await`, e estão organizadas no arquivo `src/services/pokeapi.ts`.

### 1. Busca dos Pokémon

A função `fetchPokemon()` consulta o endpoint `/pokemon/{nome-ou-número}`. Assim, é possível pesquisar um Pokémon pelo nome ou pelo número de identificação, como `pikachu` ou `25`.

Antes da consulta, o texto digitado é padronizado: convertido para letras minúsculas e com espaços substituídos por hífens.

### 2. Carregamento da lista

A função `fetchAllPokemon()` utiliza o endpoint `/pokemon?limit=100000` para carregar a lista de Pokémon disponibilizada pela API.

A resposta fornece os nomes e as URLs dos registros. O número de identificação de cada Pokémon é extraído diretamente da URL. Esses dados são utilizados no catálogo e nas sugestões automáticas do campo de pesquisa.

### 3. Filtro por tipo

A função `fetchPokemonByType()` consulta o endpoint `/type/{tipo}` para encontrar os Pokémon associados ao elemento selecionado.

Também utilizo a função `fetchPokemonTypes()` para reunir os tipos de cada Pokémon e identificar aqueles que possuem tipo duplo. Essas informações são utilizadas na identificação visual dos cards e nos filtros do catálogo.

### 4. Exibição das informações

Após a consulta, a API retorna os dados em formato JSON. A aplicação utiliza essas informações para apresentar:

- Nome e número de identificação;
- Imagem oficial e versão Shiny, quando disponíveis;
- Tipos e habilidades;
- Altura e peso;
- Estatísticas de HP, ataque, defesa, ataque especial, defesa especial e velocidade.

Os dados utilizados são tipados pela interface `Pokemon`, definida em `src/types.ts`. A altura, recebida em decímetros, e o peso, recebido em hectogramas, são convertidos para metros e quilogramas.

### 5. Cadeia de evoluções

Para apresentar as evoluções, a aplicação utiliza a URL da espécie do Pokémon (`species.url`) para consultar os dados de sua espécie e obter o endereço da cadeia evolutiva (`evolution_chain.url`).

Em seguida, consulta essa cadeia e organiza as evoluções por etapas. Cada Pokémon da cadeia pode ser selecionado para abrir sua ficha.

### 6. Tratamento de erros e carregamento

As respostas HTTP são verificadas antes de serem convertidas em JSON. Quando a API retorna o status `404`, a aplicação identifica que o Pokémon não foi encontrado por meio do erro `PokemonNotFoundError`. Outros erros HTTP são tratados como falhas na consulta.

Durante as buscas, a interface controla o estado de carregamento e apresenta mensagens adequadas quando ocorre algum problema. Também existe um controle de requisições para impedir que uma resposta de uma pesquisa anterior substitua o resultado de uma pesquisa mais recente.

### 7. Otimização das consultas

As cadeias evolutivas são armazenadas em cache durante a execução da aplicação. Dessa forma, quando diferentes Pokémon pertencem à mesma família evolutiva, os dados já consultados podem ser reutilizados, evitando requisições repetidas.
