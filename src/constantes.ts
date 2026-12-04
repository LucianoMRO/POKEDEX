import type { CSSProperties } from "react";

export const TIPOS: string[] = [
  "normal",
  "fire",
  "water",
  "electric",
  "grass",
  "ice",
  "fighting",
  "poison",
  "ground",
  "flying",
  "psychic",
  "bug",
  "rock",
  "ghost",
  "dragon",
  "dark",
  "steel",
  "fairy",
];

export const TIPO_PT: Record<string, string> = {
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
};

export const TIPO_COR: Record<string, string> = {
  normal: "#a8a77a",
  fire: "#ee8130",
  water: "#6390f0",
  electric: "#f7d02c",
  grass: "#7ac74c",
  ice: "#96d9d6",
  fighting: "#c22e28",
  poison: "#a33ea1",
  ground: "#e2bf65",
  flying: "#a98ff3",
  psychic: "#f95587",
  bug: "#a6b91a",
  rock: "#b6a136",
  ghost: "#735797",
  dragon: "#6f35fc",
  dark: "#705746",
  steel: "#b7b7ce",
  fairy: "#d685ad",
};

export const STAT_PT: Record<string, string> = {
  hp: "HP",
  attack: "Ataque",
  defense: "Defesa",
  "special-attack": "Atq. Esp.",
  "special-defense": "Def. Esp.",
  speed: "Velocidade",
};

export interface Geracao {
  numero: number;
  regiao: string;
  de: number;
  ate: number;
}

export const GERACOES: Geracao[] = [
  { numero: 1, regiao: "Kanto", de: 1, ate: 151 },
  { numero: 2, regiao: "Johto", de: 152, ate: 251 },
  { numero: 3, regiao: "Hoenn", de: 252, ate: 386 },
  { numero: 4, regiao: "Sinnoh", de: 387, ate: 493 },
  { numero: 5, regiao: "Unova", de: 494, ate: 649 },
  { numero: 6, regiao: "Kalos", de: 650, ate: 721 },
  { numero: 7, regiao: "Alola", de: 722, ate: 809 },
  { numero: 8, regiao: "Galar", de: 810, ate: 905 },
  { numero: 9, regiao: "Paldea", de: 906, ate: 1025 },
];

export function geracaoDoId(id: number): Geracao | undefined {
  return GERACOES.find((g) => id >= g.de && id <= g.ate);
}

export function corDoTipo(tipo: string | undefined): string {
  return (tipo && TIPO_COR[tipo]) || "#8b5cf6";
}

export function estiloTipos(tipos: string[] | undefined): CSSProperties {
  const primeiro = tipos?.[0];
  const segundo = tipos?.[1] ?? primeiro;
  return {
    "--cor": corDoTipo(primeiro),
    "--cor2": corDoTipo(segundo),
  } as CSSProperties;
}

const MANTER_HIFEN = new Set([
  "ho-oh",
  "porygon-z",
  "jangmo-o",
  "hakamo-o",
  "kommo-o",
  "wo-chien",
  "chien-pao",
  "ting-lu",
  "chi-yu",
]);

function capitalizar(parte: string): string {
  return parte.charAt(0).toUpperCase() + parte.slice(1);
}

export function formatarNome(nome: string): string {
  if (nome === "nidoran-f") return "Nidoran ♀";
  if (nome === "nidoran-m") return "Nidoran ♂";

  const separador = MANTER_HIFEN.has(nome) ? "-" : " ";
  return nome.split("-").map(capitalizar).join(separador);
}

export function formatarNumero(id: number): string {
  return `#${String(id).padStart(3, "0")}`;
}

export function normalizarBusca(texto: string): string {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/^#/, "")
    .trim();
}
