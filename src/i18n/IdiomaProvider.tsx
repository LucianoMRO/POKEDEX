import { useCallback, useLayoutEffect, useMemo, useState, type ReactNode } from "react";
import { IdiomaContext } from "./contexto";
import { CHAVE_IDIOMA, idiomaInicial } from "./detectar";
import { TEXTOS, type Idioma } from "./textos";

export default function IdiomaProvider({ children }: { children: ReactNode }) {
  const [idioma, setIdiomaEstado] = useState<Idioma>(idiomaInicial);

  const setIdioma = useCallback((novo: Idioma) => {
    setIdiomaEstado(novo);
    try {
      localStorage.setItem(CHAVE_IDIOMA, novo);
    } catch {
      // sem armazenamento: a escolha vale só até recarregar
    }
  }, []);

  const t = TEXTOS[idioma];

  // atualiza <html lang>, título e descrição da página
  useLayoutEffect(() => {
    document.documentElement.lang = t.codigoHtml;
    document.title = t.tituloSite;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", t.descricaoSite);
  }, [t]);

  const valor = useMemo(() => ({ idioma, setIdioma, t }), [idioma, setIdioma, t]);

  return <IdiomaContext.Provider value={valor}>{children}</IdiomaContext.Provider>;
}
