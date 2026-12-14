import { useCallback, useEffect, useState } from "react";
import type { PokemonListItem } from "../types";

const STORAGE_KEY = "pokedex:team:v1";

function readTeam(): PokemonListItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is PokemonListItem =>
      item !== null && typeof item === "object" &&
      Number.isInteger((item as PokemonListItem).id) &&
      typeof (item as PokemonListItem).name === "string"
    ).slice(0, 6);
  } catch {
    return [];
  }
}

/** Saves a six-slot team locally. No account or remote storage is required. */
export function useTeam() {
  const [team, setTeam] = useState<PokemonListItem[]>(readTeam);

  useEffect(() => {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(team)); } catch { /* Local storage can be unavailable. */ }
  }, [team]);

  const toggleTeam = useCallback((pokemon: PokemonListItem) => {
    setTeam((current) => {
      if (current.some((item) => item.id === pokemon.id)) return current.filter((item) => item.id !== pokemon.id);
      if (current.length >= 6) return current;
      return [...current, { id: pokemon.id, name: pokemon.name }];
    });
  }, []);

  const isInTeam = useCallback((id: number) => team.some((item) => item.id === id), [team]);
  const removeFromTeam = useCallback((pokemon: PokemonListItem) => {
    setTeam((current) => current.filter((item) => item.id !== pokemon.id));
  }, []);

  const importTeam = useCallback((items: PokemonListItem[]) => {
    setTeam((current) => {
      const merged = new Map<number, PokemonListItem>();
      [...current, ...items].forEach((item) => {
        if (merged.size < 6 || merged.has(item.id)) merged.set(item.id, { id: item.id, name: item.name });
      });
      return [...merged.values()].slice(0, 6);
    });
  }, []);

  return { team, toggleTeam, removeFromTeam, isInTeam, importTeam };
}
