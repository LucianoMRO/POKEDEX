// Hook dos Pokémon "descobertos": todo Pokémon aberto entra na coleção (salva no localStorage) e rende XP.
import { useCallback, useState } from "react";

const CHAVE = "pokedex:vistos";

// Lê os números descobertos (ignora dados inválidos).
function ler(): Set<number> {
  try {
    const dados: unknown = JSON.parse(localStorage.getItem(CHAVE) ?? "[]");
    return new Set(Array.isArray(dados) ? dados.filter((x): x is number => typeof x === "number") : []);
  } catch {
    return new Set();
  }
}

// Devolve o conjunto de descobertos e "marcar", que registra um Pokémon novo.
export function useVistos() {
  const [vistos, setVistos] = useState<Set<number>>(ler);

  const marcar = useCallback((id: number) => {
    setVistos((atual) => {
      if (atual.has(id)) return atual;
      const novo = new Set(atual).add(id);
      try {
        localStorage.setItem(CHAVE, JSON.stringify([...novo]));
      } catch {
        // sem armazenamento: vale só nesta sessão
      }
      return novo;
    });
  }, []);

  return { vistos, marcar };
}
