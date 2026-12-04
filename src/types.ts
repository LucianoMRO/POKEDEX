export interface PokemonResumo {
  id: number;
  name: string;
}

export interface TipoInfo {
  name: string;
  doubleFrom: string[];
  halfFrom: string[];
  noFrom: string[];
}

export interface DadosTipos {
  tipos: TipoInfo[];
  porPokemon: Record<number, string[]>;
}

export interface NoEvolucao {
  id: number;
  name: string;
  requisito: string;
  filhos: NoEvolucao[];
}

export interface TextosIdioma {
  descricao: string;
  categoria: string;
}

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
  descricaoEmIngles: boolean;
  categoria: string;
  textos: Record<string, TextosIdioma>;
  lendario: boolean;
  mitico: boolean;
  bebe: boolean;
  evolucao: NoEvolucao;
}

export type Ordem = "numero" | "numero-desc" | "nome" | "nome-desc";
