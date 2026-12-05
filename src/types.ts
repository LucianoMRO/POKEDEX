// Tipos TypeScript compartilhados pelo app (formato dos dados da PokéAPI já tratados em api.ts).
// Item da lista geral: só número e nome (usado na grade e na busca).
export interface PokemonResumo {
  id: number;
  name: string;
}

// Um tipo (fogo, água...) e de quais tipos ele leva dano dobrado, pela metade ou nenhum.
export interface TipoInfo {
  name: string;
  doubleFrom: string[];
  halfFrom: string[];
  noFrom: string[];
}

// Todos os tipos + o(s) tipo(s) de cada Pokémon, por número (usado no filtro por tipo).
export interface DadosTipos {
  tipos: TipoInfo[];
  porPokemon: Record<number, string[]>;
}

// Um Pokémon na árvore de evolução, com o requisito para evoluir e as evoluções seguintes (filhos).
export interface NoEvolucao {
  id: number;
  name: string;
  requisito: string;
  filhos: NoEvolucao[];
}

// Descrição e categoria de um Pokémon em um idioma.
export interface TextosIdioma {
  descricao: string;
  categoria: string;
}

// Tudo que o modal mostra de um Pokémon: medidas, tipos, habilidades, stats, grito, textos e evolução.
export interface Detalhe {
  id: number;
  name: string;
  height: number;
  weight: number;
  experienciaBase: number | null;
  taxaCaptura: number;
  types: string[];
  habilidades: { name: string; oculta: boolean }[];
  stats: { name: string; value: number }[];
  grito: string | null;
  descricao: string;
  categoria: string;
  textos: Record<string, TextosIdioma>;
  lendario: boolean;
  mitico: boolean;
  bebe: boolean;
  evolucao: NoEvolucao;
}

// Opções de ordenação da grade.
export type Ordem = "numero" | "numero-desc" | "nome" | "nome-desc";
