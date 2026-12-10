// Rótulo em português e cor de cada tipo. É só apresentação visual:
// os tipos de cada Pokémon continuam vindo da API.
const TYPE_INFO: Record<string, { label: string; color: string }> = {
  normal: { label: "Normal", color: "#8a8960" },
  fire: { label: "Fogo", color: "#e8590c" },
  water: { label: "Água", color: "#3b6fe0" },
  electric: { label: "Elétrico", color: "#d4a50a" },
  grass: { label: "Planta", color: "#4f9e2a" },
  ice: { label: "Gelo", color: "#3fa7a3" },
  fighting: { label: "Lutador", color: "#c22e28" },
  poison: { label: "Veneno", color: "#a33ea1" },
  ground: { label: "Terra", color: "#b8913a" },
  flying: { label: "Voador", color: "#7f66e0" },
  psychic: { label: "Psíquico", color: "#e8336d" },
  bug: { label: "Inseto", color: "#8a9a10" },
  rock: { label: "Pedra", color: "#8f7d22" },
  ghost: { label: "Fantasma", color: "#735797" },
  dragon: { label: "Dragão", color: "#6f35fc" },
  dark: { label: "Sombrio", color: "#6b5444" },
  steel: { label: "Aço", color: "#7d8aa6" },
  fairy: { label: "Fada", color: "#d0699f" },
};

// Devolve rótulo e cor de um tipo; se o tipo for desconhecido, usa o nome da API e um roxo padrão.
export function getTypeInfo(name: string) {
  return TYPE_INFO[name] ?? { label: name, color: "#8b5cf6" };
}

// Tipos disponíveis para o filtro da lista.
export const POKEMON_TYPES = Object.keys(TYPE_INFO);
