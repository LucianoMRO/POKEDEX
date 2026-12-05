// Hook que escolhe a descrição e a categoria do Pokémon no idioma do site:
// texto oficial da PokéAPI quando existe, senão tradução automática do inglês.
import { useEffect, useMemo, useState } from "react";
import { textoNativo, traduzir } from "../traducao";
import type { Detalhe } from "../types";

// Situação do texto: oficial, traduzindo, traduzido ou erro na tradução.
type StatusTexto = "nativo" | "traduzindo" | "traduzido" | "erro";

// O que o hook devolve: descrição, categoria e status.
interface Resultado {
  descricao: string;
  categoria: string;
  status: StatusTexto;
}

// Devolve descrição e categoria do Pokémon no idioma escolhido, com o status da tradução.
export function useTextos(detalhe: Detalhe | null, idioma: string): Resultado {
  const nativo = useMemo(
    () => (detalhe ? textoNativo(detalhe.textos, idioma) : null),
    [detalhe, idioma]
  );
  const [res, setRes] = useState<{
    chave: string;
    descricao: string;
    categoria: string;
    erro: boolean;
  } | null>(null);

  const original = detalhe?.textos.en ?? {
    descricao: detalhe?.descricao ?? "",
    categoria: detalhe?.categoria ?? "",
  };
  const chave = detalhe ? `${detalhe.id}:${idioma}` : "";

  useEffect(() => {
    if (!detalhe || nativo) return;
    let cancelado = false;
    const base = detalhe.textos.en ?? { descricao: detalhe.descricao, categoria: detalhe.categoria };

    Promise.all([
      traduzir(`${detalhe.id}:d`, base.descricao, idioma),
      traduzir(`${detalhe.id}:c`, base.categoria, idioma),
    ])
      .then(([descricao, categoria]) => {
        if (!cancelado) setRes({ chave, descricao, categoria, erro: false });
      })
      .catch(() => {
        if (!cancelado) setRes({ chave, ...base, erro: true });
      });

    return () => {
      cancelado = true;
    };
  }, [detalhe, nativo, idioma, chave]);

  if (nativo) return { ...nativo, status: "nativo" };
  const atual = res?.chave === chave ? res : null;
  if (!atual) return { ...original, status: "traduzindo" };
  return {
    descricao: atual.descricao,
    categoria: atual.categoria,
    status: atual.erro ? "erro" : "traduzido",
  };
}
