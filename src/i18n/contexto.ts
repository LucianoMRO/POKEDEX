import { createContext, useContext } from "react";
import type { Idioma, Textos } from "./textos";

export interface ValorIdioma {
  idioma: Idioma;
  setIdioma: (idioma: Idioma) => void;
  t: Textos;
}

export const IdiomaContext = createContext<ValorIdioma | null>(null);

export function useIdioma(): ValorIdioma {
  const valor = useContext(IdiomaContext);
  if (!valor) throw new Error("useIdioma precisa estar dentro de <IdiomaProvider>.");
  return valor;
}
