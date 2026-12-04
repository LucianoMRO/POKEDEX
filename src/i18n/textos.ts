export type Idioma = "pt" | "en" | "es";

export const IDIOMAS: { codigo: Idioma; nome: string }[] = [
  { codigo: "pt", nome: "Português" },
  { codigo: "en", nome: "English" },
  { codigo: "es", nome: "Español" },
];

/** Idiomas pedidos à PokéAPI (descrição e categoria), em ordem de preferência. */
export const IDIOMAS_API: Record<Idioma, string[]> = {
  pt: ["pt-BR", "pt-br", "pt", "en"],
  en: ["en"],
  es: ["es", "en"],
};

export interface Textos {
  // geral
  codigoHtml: string;
  locale: string;
  tituloSite: string;
  descricaoSite: string;
  idiomaRotulo: string;

  // topo
  topoEtiqueta: string;
  topoSubtitulo: string;
  resumo: string;
  numPokemon: string;
  numGeracoes: string;
  numTipos: string;
  numFavoritos: string;

  // filtros
  filtrosAria: string;
  buscaPlaceholder: string;
  buscaAria: string;
  buscar: string;
  limparBusca: string;
  geracao: string;
  todas: string;
  ordenar: string;
  ordemNumeroAsc: string;
  ordemNumeroDesc: string;
  ordemNomeAsc: string;
  ordemNomeDesc: string;
  favoritos: string;
  aleatorio: string;
  filtrarTipoAria: string;
  todos: string;
  limparFiltros: string;

  // página
  tentarNovamente: string;
  contador: (mostrados: number, total: number) => string;
  carregandoLista: string;
  carregarMais: string;
  nenhumTitulo: string;
  semFavoritos: string;
  tenteOutro: string;
  voltarTopo: string;
  erroLista: string;
  rodapeAntes: string;
  rodapeDepois: (total: number) => string;

  // cartão
  verDetalhes: (nome: string, numero: string) => string;
  removerFavoritoDe: (nome: string) => string;
  adicionarFavoritoA: (nome: string) => string;

  // modal
  carregando: string;
  carregandoTipos: string;
  erroPokemon: string;
  lendario: string;
  mitico: string;
  bebe: string;
  removerFavorito: string;
  adicionarFavorito: string;
  fechar: string;
  tipoImagem: string;
  arteOficial: string;
  sprite: string;
  shiny: string;
  grito: string;
  descricaoSoIngles: string;
  informacoes: string;
  altura: string;
  peso: string;
  geracaoRotulo: string;
  expBase: string;
  captura: string;
  habilidades: string;
  oculta: string;
  estatisticas: string;
  total: string;
  fraquezas: string;
  linhaEvolucao: string;
  semEvolucao: string;
  inicio: string;
  fim: string;
  dicaTeclado: string;
  arteAlt: (nome: string, shiny: boolean) => string;
  spriteFrente: (nome: string) => string;
  spriteCostas: (nome: string) => string;
  verPokemon: (nome: string) => string;
  efet: { x4: string; x2: string; x05: string; x025: string; x0: string };

  // nomes vindos de códigos da API
  tipos: Record<string, string>;
  stats: Record<string, string>;

  // requisitos de evolução
  evo: {
    nivel: (n: number) => string;
    troca: string;
    trocaCom: (item: string) => string;
    amizade: string;
    afeicao: string;
    subirNivel: string;
    conhecendo: (golpe: string) => string;
    segurando: (item: string) => string;
    dia: string;
    noite: string;
    localEspecial: string;
  };
}

const pt: Textos = {
  codigoHtml: "pt-BR",
  locale: "pt-BR",
  tituloSite: "Pokédex | Explore o mundo Pokémon",
  descricaoSite:
    "Pokédex completa: busque, filtre por tipo e geração, veja estatísticas, fraquezas e evoluções de todos os Pokémon.",
  idiomaRotulo: "Idioma",

  topoEtiqueta: "POKÉDEX // NACIONAL",
  topoSubtitulo:
    "Explore todos os Pokémon, veja estatísticas, fraquezas e linhas de evolução.",
  resumo: "Resumo",
  numPokemon: "Pokémon",
  numGeracoes: "Gerações",
  numTipos: "Tipos",
  numFavoritos: "Favoritos",

  filtrosAria: "Pesquisa e filtros",
  buscaPlaceholder: "Buscar por nome ou número (ex.: pikachu, 25)",
  buscaAria: "Pesquisar por nome ou número",
  buscar: "Buscar",
  limparBusca: "Limpar busca",
  geracao: "Geração",
  todas: "Todas",
  ordenar: "Ordenar",
  ordemNumeroAsc: "Número ↑",
  ordemNumeroDesc: "Número ↓",
  ordemNomeAsc: "Nome A–Z",
  ordemNomeDesc: "Nome Z–A",
  favoritos: "Favoritos",
  aleatorio: "Aleatório",
  filtrarTipoAria: "Filtrar por tipo",
  todos: "Todos",
  limparFiltros: "Limpar todos os filtros",

  tentarNovamente: "Tentar novamente",
  contador: (m, n) => `Mostrando ${m} de ${n} Pokémon`,
  carregandoLista: "Carregando Pokémon...",
  carregarMais: "Carregar mais",
  nenhumTitulo: "Nenhum Pokémon encontrado",
  semFavoritos: "Você ainda não favoritou nenhum Pokémon. Use o ♡ nos cartões.",
  tenteOutro: "Tente outro termo ou remova alguns filtros.",
  voltarTopo: "Voltar ao topo",
  erroLista: "Não foi possível carregar a lista de Pokémon. Verifique sua conexão.",
  rodapeAntes: "Dados da ",
  rodapeDepois: (n) =>
    ` · ${n} Pokémon · Pokémon e seus personagens são marcas da Nintendo, Game Freak e The Pokémon Company.`,

  verDetalhes: (nome, numero) => `Ver detalhes de ${nome}, ${numero}`,
  removerFavoritoDe: (nome) => `Remover ${nome} dos favoritos`,
  adicionarFavoritoA: (nome) => `Adicionar ${nome} aos favoritos`,

  carregando: "Carregando...",
  carregandoTipos: "Carregando tabela de tipos...",
  erroPokemon: "Não foi possível carregar este Pokémon.",
  lendario: "Lendário",
  mitico: "Mítico",
  bebe: "Bebê",
  removerFavorito: "Remover dos favoritos",
  adicionarFavorito: "Adicionar aos favoritos",
  fechar: "Fechar",
  tipoImagem: "Tipo de imagem",
  arteOficial: "Arte oficial",
  sprite: "Sprite 8-bit",
  shiny: "Shiny",
  grito: "Grito",
  descricaoSoIngles: "Descrição disponível apenas em inglês (fonte: PokéAPI).",
  informacoes: "Informações",
  altura: "Altura",
  peso: "Peso",
  geracaoRotulo: "Geração",
  expBase: "Exp. base",
  captura: "Captura",
  habilidades: "Habilidades",
  oculta: "Oculta",
  estatisticas: "Estatísticas base",
  total: "Total",
  fraquezas: "Fraquezas e resistências",
  linhaEvolucao: "Linha de evolução",
  semEvolucao: "Este Pokémon não possui evolução.",
  inicio: "Início",
  fim: "Fim",
  dicaTeclado: "← → navegam · Esc fecha",
  arteAlt: (nome, shiny) => `Arte oficial de ${nome}${shiny ? " (shiny)" : ""}`,
  spriteFrente: (nome) => `Sprite frontal de ${nome}`,
  spriteCostas: (nome) => `Sprite traseiro de ${nome}`,
  verPokemon: (nome) => `Ver ${nome}`,
  efet: {
    x4: "Fraco ×4",
    x2: "Fraco ×2",
    x05: "Resiste ×½",
    x025: "Resiste ×¼",
    x0: "Imune ×0",
  },

  tipos: {
    normal: "Normal",
    fire: "Fogo",
    water: "Água",
    electric: "Elétrico",
    grass: "Planta",
    ice: "Gelo",
    fighting: "Lutador",
    poison: "Veneno",
    ground: "Terra",
    flying: "Voador",
    psychic: "Psíquico",
    bug: "Inseto",
    rock: "Pedra",
    ghost: "Fantasma",
    dragon: "Dragão",
    dark: "Sombrio",
    steel: "Aço",
    fairy: "Fada",
  },
  stats: {
    hp: "HP",
    attack: "Ataque",
    defense: "Defesa",
    "special-attack": "Atq. Esp.",
    "special-defense": "Def. Esp.",
    speed: "Velocidade",
  },

  evo: {
    nivel: (n) => `Nv. ${n}`,
    troca: "Troca",
    trocaCom: (item) => `Troca com ${item}`,
    amizade: "Amizade",
    afeicao: "Afeição",
    subirNivel: "Subir de nível",
    conhecendo: (golpe) => `conhecendo ${golpe}`,
    segurando: (item) => `segurando ${item}`,
    dia: "de dia",
    noite: "à noite",
    localEspecial: "em local especial",
  },
};

const en: Textos = {
  codigoHtml: "en",
  locale: "en-US",
  tituloSite: "Pokédex | Explore the Pokémon world",
  descricaoSite:
    "Complete Pokédex: search, filter by type and generation, and see stats, weaknesses and evolutions of every Pokémon.",
  idiomaRotulo: "Language",

  topoEtiqueta: "POKÉDEX // NATIONAL",
  topoSubtitulo:
    "Explore every Pokémon and see their stats, weaknesses and evolution lines.",
  resumo: "Summary",
  numPokemon: "Pokémon",
  numGeracoes: "Generations",
  numTipos: "Types",
  numFavoritos: "Favorites",

  filtrosAria: "Search and filters",
  buscaPlaceholder: "Search by name or number (e.g. pikachu, 25)",
  buscaAria: "Search by name or number",
  buscar: "Search",
  limparBusca: "Clear search",
  geracao: "Generation",
  todas: "All",
  ordenar: "Sort",
  ordemNumeroAsc: "Number ↑",
  ordemNumeroDesc: "Number ↓",
  ordemNomeAsc: "Name A–Z",
  ordemNomeDesc: "Name Z–A",
  favoritos: "Favorites",
  aleatorio: "Random",
  filtrarTipoAria: "Filter by type",
  todos: "All",
  limparFiltros: "Clear all filters",

  tentarNovamente: "Try again",
  contador: (m, n) => `Showing ${m} of ${n} Pokémon`,
  carregandoLista: "Loading Pokémon...",
  carregarMais: "Load more",
  nenhumTitulo: "No Pokémon found",
  semFavoritos: "You haven't favorited any Pokémon yet. Use the ♡ on the cards.",
  tenteOutro: "Try another term or remove some filters.",
  voltarTopo: "Back to top",
  erroLista: "Could not load the Pokémon list. Check your connection.",
  rodapeAntes: "Data from ",
  rodapeDepois: (n) =>
    ` · ${n} Pokémon · Pokémon and its characters are trademarks of Nintendo, Game Freak and The Pokémon Company.`,

  verDetalhes: (nome, numero) => `View details of ${nome}, ${numero}`,
  removerFavoritoDe: (nome) => `Remove ${nome} from favorites`,
  adicionarFavoritoA: (nome) => `Add ${nome} to favorites`,

  carregando: "Loading...",
  carregandoTipos: "Loading type chart...",
  erroPokemon: "Could not load this Pokémon.",
  lendario: "Legendary",
  mitico: "Mythical",
  bebe: "Baby",
  removerFavorito: "Remove from favorites",
  adicionarFavorito: "Add to favorites",
  fechar: "Close",
  tipoImagem: "Image type",
  arteOficial: "Official artwork",
  sprite: "8-bit sprite",
  shiny: "Shiny",
  grito: "Cry",
  descricaoSoIngles: "",
  informacoes: "Information",
  altura: "Height",
  peso: "Weight",
  geracaoRotulo: "Generation",
  expBase: "Base exp.",
  captura: "Catch rate",
  habilidades: "Abilities",
  oculta: "Hidden",
  estatisticas: "Base stats",
  total: "Total",
  fraquezas: "Weaknesses and resistances",
  linhaEvolucao: "Evolution line",
  semEvolucao: "This Pokémon does not evolve.",
  inicio: "Start",
  fim: "End",
  dicaTeclado: "← → navigate · Esc closes",
  arteAlt: (nome, shiny) => `Official artwork of ${nome}${shiny ? " (shiny)" : ""}`,
  spriteFrente: (nome) => `Front sprite of ${nome}`,
  spriteCostas: (nome) => `Back sprite of ${nome}`,
  verPokemon: (nome) => `View ${nome}`,
  efet: {
    x4: "Weak ×4",
    x2: "Weak ×2",
    x05: "Resists ×½",
    x025: "Resists ×¼",
    x0: "Immune ×0",
  },

  tipos: {
    normal: "Normal",
    fire: "Fire",
    water: "Water",
    electric: "Electric",
    grass: "Grass",
    ice: "Ice",
    fighting: "Fighting",
    poison: "Poison",
    ground: "Ground",
    flying: "Flying",
    psychic: "Psychic",
    bug: "Bug",
    rock: "Rock",
    ghost: "Ghost",
    dragon: "Dragon",
    dark: "Dark",
    steel: "Steel",
    fairy: "Fairy",
  },
  stats: {
    hp: "HP",
    attack: "Attack",
    defense: "Defense",
    "special-attack": "Sp. Atk",
    "special-defense": "Sp. Def",
    speed: "Speed",
  },

  evo: {
    nivel: (n) => `Lv. ${n}`,
    troca: "Trade",
    trocaCom: (item) => `Trade holding ${item}`,
    amizade: "Friendship",
    afeicao: "Affection",
    subirNivel: "Level up",
    conhecendo: (golpe) => `knowing ${golpe}`,
    segurando: (item) => `holding ${item}`,
    dia: "during the day",
    noite: "at night",
    localEspecial: "at a special location",
  },
};

const es: Textos = {
  codigoHtml: "es",
  locale: "es-ES",
  tituloSite: "Pokédex | Explora el mundo Pokémon",
  descricaoSite:
    "Pokédex completa: busca, filtra por tipo y generación, y mira estadísticas, debilidades y evoluciones de todos los Pokémon.",
  idiomaRotulo: "Idioma",

  topoEtiqueta: "POKÉDEX // NACIONAL",
  topoSubtitulo:
    "Explora todos los Pokémon y mira sus estadísticas, debilidades y líneas de evolución.",
  resumo: "Resumen",
  numPokemon: "Pokémon",
  numGeracoes: "Generaciones",
  numTipos: "Tipos",
  numFavoritos: "Favoritos",

  filtrosAria: "Búsqueda y filtros",
  buscaPlaceholder: "Buscar por nombre o número (ej.: pikachu, 25)",
  buscaAria: "Buscar por nombre o número",
  buscar: "Buscar",
  limparBusca: "Borrar búsqueda",
  geracao: "Generación",
  todas: "Todas",
  ordenar: "Ordenar",
  ordemNumeroAsc: "Número ↑",
  ordemNumeroDesc: "Número ↓",
  ordemNomeAsc: "Nombre A–Z",
  ordemNomeDesc: "Nombre Z–A",
  favoritos: "Favoritos",
  aleatorio: "Aleatorio",
  filtrarTipoAria: "Filtrar por tipo",
  todos: "Todos",
  limparFiltros: "Borrar todos los filtros",

  tentarNovamente: "Intentar de nuevo",
  contador: (m, n) => `Mostrando ${m} de ${n} Pokémon`,
  carregandoLista: "Cargando Pokémon...",
  carregarMais: "Cargar más",
  nenhumTitulo: "No se encontró ningún Pokémon",
  semFavoritos: "Aún no has marcado ningún Pokémon como favorito. Usa el ♡ de las tarjetas.",
  tenteOutro: "Prueba otro término o quita algunos filtros.",
  voltarTopo: "Volver arriba",
  erroLista: "No se pudo cargar la lista de Pokémon. Revisa tu conexión.",
  rodapeAntes: "Datos de ",
  rodapeDepois: (n) =>
    ` · ${n} Pokémon · Pokémon y sus personajes son marcas de Nintendo, Game Freak y The Pokémon Company.`,

  verDetalhes: (nome, numero) => `Ver detalles de ${nome}, ${numero}`,
  removerFavoritoDe: (nome) => `Quitar a ${nome} de favoritos`,
  adicionarFavoritoA: (nome) => `Añadir a ${nome} a favoritos`,

  carregando: "Cargando...",
  carregandoTipos: "Cargando tabla de tipos...",
  erroPokemon: "No se pudo cargar este Pokémon.",
  lendario: "Legendario",
  mitico: "Mítico",
  bebe: "Bebé",
  removerFavorito: "Quitar de favoritos",
  adicionarFavorito: "Añadir a favoritos",
  fechar: "Cerrar",
  tipoImagem: "Tipo de imagen",
  arteOficial: "Arte oficial",
  sprite: "Sprite 8-bit",
  shiny: "Shiny",
  grito: "Grito",
  descricaoSoIngles: "Descripción disponible solo en inglés (fuente: PokéAPI).",
  informacoes: "Información",
  altura: "Altura",
  peso: "Peso",
  geracaoRotulo: "Generación",
  expBase: "Exp. base",
  captura: "Captura",
  habilidades: "Habilidades",
  oculta: "Oculta",
  estatisticas: "Estadísticas base",
  total: "Total",
  fraquezas: "Debilidades y resistencias",
  linhaEvolucao: "Línea de evolución",
  semEvolucao: "Este Pokémon no tiene evolución.",
  inicio: "Inicio",
  fim: "Final",
  dicaTeclado: "← → navegan · Esc cierra",
  arteAlt: (nome, shiny) => `Arte oficial de ${nome}${shiny ? " (shiny)" : ""}`,
  spriteFrente: (nome) => `Sprite frontal de ${nome}`,
  spriteCostas: (nome) => `Sprite trasero de ${nome}`,
  verPokemon: (nome) => `Ver ${nome}`,
  efet: {
    x4: "Débil ×4",
    x2: "Débil ×2",
    x05: "Resiste ×½",
    x025: "Resiste ×¼",
    x0: "Inmune ×0",
  },

  tipos: {
    normal: "Normal",
    fire: "Fuego",
    water: "Agua",
    electric: "Eléctrico",
    grass: "Planta",
    ice: "Hielo",
    fighting: "Lucha",
    poison: "Veneno",
    ground: "Tierra",
    flying: "Volador",
    psychic: "Psíquico",
    bug: "Bicho",
    rock: "Roca",
    ghost: "Fantasma",
    dragon: "Dragón",
    dark: "Siniestro",
    steel: "Acero",
    fairy: "Hada",
  },
  stats: {
    hp: "PS",
    attack: "Ataque",
    defense: "Defensa",
    "special-attack": "Atq. Esp.",
    "special-defense": "Def. Esp.",
    speed: "Velocidad",
  },

  evo: {
    nivel: (n) => `Nv. ${n}`,
    troca: "Intercambio",
    trocaCom: (item) => `Intercambio con ${item}`,
    amizade: "Amistad",
    afeicao: "Afecto",
    subirNivel: "Subir de nivel",
    conhecendo: (golpe) => `conociendo ${golpe}`,
    segurando: (item) => `con ${item}`,
    dia: "de día",
    noite: "de noche",
    localEspecial: "en un lugar especial",
  },
};

export const TEXTOS: Record<Idioma, Textos> = { pt, en, es };
