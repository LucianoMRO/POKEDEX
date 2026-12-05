// Hooks que carregam os dados da PokéAPI para as telas (lista, tipos e detalhe de um Pokémon).
import { useEffect, useState } from "react";
import { carregarDetalhe, carregarLista, carregarTipos, detalheEmCache } from "../api";
import type { DadosTipos, Detalhe, PokemonResumo } from "../types";

// Lista vazia reutilizada (evita criar um array novo a cada render).
const LISTA_VAZIA: PokemonResumo[] = [];

// Carrega a lista de Pokémon; devolve a lista, "carregando", mensagem de erro e função para tentar de novo.
export function useLista() {
  const [tentativa, setTentativa] = useState(0);
  const [resultado, setResultado] = useState<{
    tentativa: number;
    lista: PokemonResumo[];
    erro: string;
  } | null>(null);

  useEffect(() => {
    let cancelado = false;

    carregarLista()
      .then((lista) => {
        if (!cancelado) setResultado({ tentativa, lista, erro: "" });
      })
      .catch(() => {
        if (!cancelado)
          setResultado({
            tentativa,
            lista: LISTA_VAZIA,
            erro: "Não foi possível carregar a lista de Pokémon. Verifique sua conexão.",
          });
      });

    return () => {
      cancelado = true;
    };
  }, [tentativa]);

  const atual = resultado?.tentativa === tentativa ? resultado : null;

  return {
    lista: atual?.lista ?? LISTA_VAZIA,
    carregando: atual === null,
    erro: atual?.erro ?? "",
    recarregar: () => setTentativa((t) => t + 1),
  };
}

// Carrega os dados de tipos (relações de dano e Pokémon de cada tipo); null enquanto não chega.
export function useTipos(): DadosTipos | null {
  const [dados, setDados] = useState<DadosTipos | null>(null);

  useEffect(() => {
    let cancelado = false;

    carregarTipos()
      .then((resultado) => {
        if (!cancelado) setDados(resultado);
      })
      .catch(() => undefined);

    return () => {
      cancelado = true;
    };
  }, []);

  return dados;
}

// Carrega os detalhes de um Pokémon; devolve o detalhe, "carregando", erro e função para tentar de novo.
export function useDetalhe(id: number) {
  const [tentativa, setTentativa] = useState(0);
  const [estado, setEstado] = useState<{
    chave: string;
    detalhe: Detalhe | null;
    erro: string;
  } | null>(null);

  const chave = `${id}:${tentativa}`;

  useEffect(() => {
    let cancelado = false;

    carregarDetalhe(id)
      .then((detalhe) => {
        if (!cancelado) setEstado({ chave, detalhe, erro: "" });
      })
      .catch(() => {
        if (!cancelado)
          setEstado({
            chave,
            detalhe: null,
            erro: "Não foi possível carregar este Pokémon.",
          });
      });

    return () => {
      cancelado = true;
    };
  }, [id, chave]);

  const emCache = detalheEmCache(id);
  const atual = estado?.chave === chave ? estado : null;

  return {
    detalhe: emCache ?? atual?.detalhe ?? null,
    erro: emCache ? "" : (atual?.erro ?? ""),
    carregando: !emCache && atual === null,
    tentarNovamente: () => setTentativa((t) => t + 1),
  };
}
