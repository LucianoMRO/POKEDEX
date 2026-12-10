import { useCallback, useEffect, useState } from "react";
import type { PokemonListItem } from "../types";

const STORAGE_KEY = "pokedex:favorites:v1";

function readFavorites(): PokemonListItem[] {
  if (typeof window === "undefined") return [];

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];

    const parsed: unknown = JSON.parse(stored);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item): item is PokemonListItem =>
        item !== null &&
        typeof item === "object" &&
        Number.isInteger((item as PokemonListItem).id) &&
        typeof (item as PokemonListItem).name === "string"
    );
  } catch {
    // Se o armazenamento estiver indisponível ou corrompido, a Pokédex continua funcionando.
    return [];
  }
}

/** Persiste os Pokémon favoritos no navegador, sem exigir conta ou servidor. */
export function useFavorites() {
  const [favorites, setFavorites] = useState<PokemonListItem[]>(readFavorites);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // Navegação privada/armazenamento cheio não deve impedir o uso da Pokédex.
    }
  }, [favorites]);

  const toggleFavorite = useCallback((pokemon: PokemonListItem) => {
    setFavorites((current) => {
      const alreadySaved = current.some((item) => item.id === pokemon.id);
      if (alreadySaved) return current.filter((item) => item.id !== pokemon.id);
      return [...current, { id: pokemon.id, name: pokemon.name }].sort((a, b) => a.id - b.id);
    });
  }, []);

  const isFavorite = useCallback(
    (id: number) => favorites.some((pokemon) => pokemon.id === id),
    [favorites]
  );

  return { favorites, toggleFavorite, isFavorite };
}
