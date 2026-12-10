import { useEffect, useState } from "react";
import { fetchAllPokemon } from "../services/pokeapi";
import type { PokemonListItem } from "../types";

// Carrega uma única vez a lista com todos os Pokémon.
// Ela alimenta tanto a lista da página quanto o autocompletar do campo de busca.
export function useAllPokemon() {
  const [pokemons, setPokemons] = useState<PokemonListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    // "ignore" evita atualizar o estado se o componente for desmontado antes da resposta.
    let ignore = false;
    fetchAllPokemon()
      .then((data) => !ignore && setPokemons(data))
      .catch(() => !ignore && setError(true))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, []);

  return { pokemons, loading, error };
}
