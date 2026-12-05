// Hook dos favoritos: guarda os números dos Pokémon favoritados no localStorage.
import { useCallback, useEffect, useMemo, useState } from "react";

// Chave do localStorage onde os favoritos ficam salvos.
const CHAVE = "pokedex:favoritos";

// Lê os favoritos salvos (ignora dados inválidos).
function ler(): number[] {
  try {
    const bruto = localStorage.getItem(CHAVE);
    const dados: unknown = bruto ? JSON.parse(bruto) : [];
    return Array.isArray(dados)
      ? dados.filter((x): x is number => typeof x === "number")
      : [];
  } catch {
    return [];
  }
}

// Devolve o conjunto de favoritos e a função "alternar" (favoritar/desfavoritar).
export function useFavoritos() {
  const [ids, setIds] = useState<number[]>(ler);

  useEffect(() => {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(ids));
    } catch {
      // sem armazenamento disponível
    }
  }, [ids]);

  const favoritos = useMemo(() => new Set(ids), [ids]);

  const alternar = useCallback((id: number) => {
    setIds((atual) =>
      atual.includes(id) ? atual.filter((x) => x !== id) : [...atual, id]
    );
  }, []);

  return { favoritos, alternar };
}
