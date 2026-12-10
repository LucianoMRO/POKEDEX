// Formato (parcial) do JSON devolvido por https://pokeapi.co/api/v2/pokemon/{nome ou id}.
// Só tipamos os campos que a aplicação realmente usa.
export interface Pokemon {
  id: number;
  name: string;
  // Espécie do Pokémon: a URL leva até a cadeia de evolução.
  species: { name: string; url: string };
  // Altura em decímetros (divida por 10 para obter metros).
  height: number;
  // Peso em hectogramas (divida por 10 para obter quilos).
  weight: number;
  types: { slot: number; type: { name: string } }[];
  abilities: { ability: { name: string }; is_hidden: boolean }[];
  stats: { base_stat: number; stat: { name: string } }[];
  sprites: {
    front_default: string | null;
    front_shiny: string | null;
    other?: {
      "official-artwork"?: { front_default: string | null; front_shiny: string | null };
    };
  };
}

// Item das listas (todos os Pokémon e evoluções): nome e número.
export interface PokemonListItem {
  id: number;
  name: string;
}
