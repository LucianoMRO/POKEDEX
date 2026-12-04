import { IDIOMAS, type Idioma } from "./textos";

export const CHAVE_IDIOMA = "pokedex:idioma";

function ehIdioma(valor: string | null): valor is Idioma {
  return IDIOMAS.some((i) => i.codigo === valor);
}

/**
 * Recebe a lista de idiomas do navegador (ex.: ["pt-BR", "en-US"]) e devolve
 * o primeiro que a Pokédex suporta. Sem correspondência, usa inglês.
 */
export function detectarIdioma(linguas: readonly string[]): Idioma {
  for (const lingua of linguas) {
    const base = lingua.toLowerCase().split("-")[0];
    const achado = IDIOMAS.find((i) => i.codigo === base);
    if (achado) return achado.codigo;
  }
  return "en";
}

/** Idioma salvo pela pessoa; se não houver, o idioma do navegador. */
export function idiomaInicial(): Idioma {
  try {
    const salvo = localStorage.getItem(CHAVE_IDIOMA);
    if (ehIdioma(salvo)) return salvo;
  } catch {
    // sem acesso ao armazenamento: usa o idioma do navegador
  }

  const linguas =
    navigator.languages && navigator.languages.length > 0
      ? navigator.languages
      : [navigator.language];

  return detectarIdioma(linguas);
}
