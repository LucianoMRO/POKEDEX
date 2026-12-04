import { useCallback, useEffect, useMemo, useState } from "react";

const CHAVE = "pokedex:favoritos";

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
