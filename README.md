# PokéDex

Pokédex completa feita com **React + TypeScript + Vite**, consumindo a [PokéAPI](https://pokeapi.co).

## Funcionalidades

- Grade que mostra primeiro uma tela de Pokémon, com o botão **Carregar todos os Pokémon** logo abaixo (sem rolagem infinita)
- Busca por nome ou número (aceita acentos e `#25`) com **botão Buscar** (ou Enter)
- Mensagem de **carregamento** e de **Pokémon não encontrado**
- Filtros por **tipo** e **geração**, e ordenação (número / nome)
- **Favoritos** salvos no navegador (localStorage)
- Botão **Aleatório**
- Página de detalhes (modal) com:
  - arte oficial, versão **shiny** e **grito**
  - descrição, categoria, altura, peso, geração, habilidades (incluindo ocultas)
  - estatísticas base com barras e total
  - **fraquezas, resistências e imunidades** calculadas pelos tipos
  - **linha de evolução** completa (inclusive ramificada) com requisitos, clicável
  - navegação anterior/próximo (setas do teclado), `Esc` para fechar
- Link compartilhável por Pokémon (`#/pokemon/25`) e botão voltar do navegador funcionando
- Cache local da lista e dos tipos para carregar rápido nas próximas visitas
- **Seletor de idioma** (~130 idiomas): lista vinda de uma API (com lista de reserva) e nomes via `Intl.DisplayNames`. O idioma escolhido vale para **o site inteiro** (botões, filtros, tipos, estatísticas, evoluções, mensagens), com `lang`/`dir` (RTL) ajustados no HTML
- Interface: texto-base em português; nos outros idiomas cada frase é traduzida por API em lotes na primeira vez que aparece e fica em cache no navegador (`src/i18n.ts`, uso `t("texto", valor)`)
- Descrição e categoria no idioma escolhido: texto oficial da PokéAPI quando existe (en, es, fr, de, it, ja, ko, zh) e **tradução automática** (MyMemory, com Google Translate como reserva) nos demais, incluindo português; traduções ficam em cache no navegador
- Botão **Info** no topo, que abre a mensagem **"Feito por fãs, para fãs"** com aviso de projeto não oficial e créditos aos donos de Pokémon (Nintendo, Creatures Inc., Game Freak, The Pokémon Company) e à PokéAPI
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
├── main.tsx          # ponto de entrada: monta o <App /> e carrega os estilos globais
├── App.tsx           # tela principal: filtros, grade, modal e rodapé
├── api.ts            # chamadas à PokéAPI, cache e montagem dos dados
├── types.ts          # tipos TypeScript compartilhados
├── constantes.ts     # tipos, cores, gerações e formatadores
├── efetividade.ts    # cálculo de fraquezas/resistências
├── router.ts         # rota por hash (#/pokemon/ID)
├── i18n.ts           # idioma do site e função t() de tradução da interface
├── idiomas.ts        # lista de idiomas do seletor
├── traducao.ts       # tradução automática (MyMemory/Google) com cache
├── hooks/            # useDados (lista, tipos, detalhe), useFavoritos, useVistos (descobertos) e useTextos
├── components/       # Topo (painel de nível/XP), Filtros, PokemonCard, PokemonModal (abas), Radar, Medidas, ...
└── *.css             # index.css (base), App.css (componentes), game.css (tema videogame)
```

Cada arquivo começa com um comentário explicando o que há dentro, e cada função/trecho tem um comentário logo acima.

## Como a API foi utilizada

O app usa `fetch` com `async/await` para consultar a [PokéAPI](https://pokeapi.co) (nenhum dado de Pokémon está escrito no código):

| Endpoint | Para quê |
| --- | --- |
| `GET /pokemon?limit=1025` | lista de nomes e IDs, usada na grade e na busca |
| `GET /type/{tipo}` | Pokémon de cada tipo (filtro) e relações de dano (fraquezas/resistências) |
| `GET /pokemon/{id}` | altura, peso, tipos, habilidades e estatísticas (HP, ataque, defesa...) |
| `GET /pokemon-species/{id}` | descrição, categoria e link da cadeia de evolução |
| `GET /evolution-chain/{id}` | linha de evolução completa |

Fluxo: o componente chama uma função em `api.ts` → `fetch` faz a requisição HTTP → `resposta.json()` converte o JSON em objeto → os dados são tipados com TypeScript e guardados com `useState` → a tela os exibe com `map`.

Tratamento de erros: se `resposta.ok` for falso ou a rede falhar, o `try/catch` (`.catch` nos hooks) guarda uma mensagem de erro e a tela mostra "Tentar novamente". Enquanto carrega, aparece "Carregando Pokémon...". Se a busca não achar nada, aparece "Nenhum Pokémon encontrado". As imagens vêm do repositório de sprites da PokéAPI.
