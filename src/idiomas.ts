// Lista de idiomas (vinda de uma API, com lista embutida como reserva) e nomes via Intl.DisplayNames.

// Um idioma da lista: código e, opcionalmente, o nome em inglês vindo da API.
export interface Idioma {
  codigo: string; // BCP-47: pt-BR, zh-CN, ja...
  nomeApi?: string; // nome em inglês vindo da API (usado só se o navegador não souber o nome)
}

// Reserva usada se a API de idiomas estiver fora do ar (~130 idiomas).
const CODIGOS_RESERVA =
  "af sq am ar hy az eu be bn bs bg ca ceb zh-CN zh-TW co hr cs da nl en eo et fi fr fy gl ka de el gu ht ha haw he hi hmn hu is ig id ga it ja jv kn kk km rw ko ku ky lo la lv lt lb mk mg ms ml mt mi mr mn my ne no ny or ps fa pl pt-BR pt-PT pa ro ru sm gd sr st sn sd si sk sl so es su sw sv tl tg ta tt te th tr tk uk ur ug uz vi cy xh yi yo zu".split(
    " "
  );

// A API usa alguns códigos antigos; converte para BCP-47.
const NORMALIZAR: Record<string, string> = {
  zh: "zh-CN",
  zh_HANT: "zh-TW",
  iw: "he",
  jw: "jv",
  pt: "pt-BR",
};

// API que fornece a lista de idiomas.
const URL_IDIOMAS = "https://lingva.ml/api/v1/languages/target";
// Validade do cache da lista de idiomas: 7 dias.
const SETE_DIAS = 1000 * 60 * 60 * 24 * 7;

// Nome de um idioma escrito em outro idioma (via Intl.DisplayNames).
function nomeDoIdioma(codigo: string, alvo: string): string | null {
  try {
    const nome = new Intl.DisplayNames([alvo], { type: "language" }).of(codigo);
    return nome && nome !== codigo ? nome : null;
  } catch {
    return null;
  }
}

// "日本語 — Japanese": nome nativo + nome no idioma atual do site.
export function rotuloIdioma(item: Idioma, idiomaDoSite: string): string {
  const nativo = nomeDoIdioma(item.codigo, item.codigo);
  const local = nomeDoIdioma(item.codigo, idiomaDoSite) ?? item.nomeApi ?? item.codigo;
  return nativo && nativo.toLowerCase() !== local.toLowerCase() ? `${nativo} — ${local}` : local;
}

// Lista embutida usada quando a API de idiomas não responde.
export function idiomasReserva(): Idioma[] {
  return CODIGOS_RESERVA.map((codigo) => ({ codigo }));
}

// Carrega a lista de idiomas (cache → API → lista de reserva).
export async function carregarIdiomas(): Promise<Idioma[]> {
  try {
    const bruto = localStorage.getItem("pokedex:v2:idiomas");
    if (bruto) {
      const { ts, dados } = JSON.parse(bruto) as { ts: number; dados: Idioma[] };
      if (Date.now() - ts < SETE_DIAS && dados.length > 20) return dados;
    }
  } catch {
    // sem cache
  }

  try {
    const resposta = await fetch(URL_IDIOMAS);
    if (!resposta.ok) throw new Error(String(resposta.status));
    const json = (await resposta.json()) as { languages?: { code: string; name: string }[] };
    const vistos = new Set<string>();
    const lista: Idioma[] = [];
    for (const item of json.languages ?? []) {
      const codigo = NORMALIZAR[item.code] ?? item.code;
      if (!codigo || codigo === "auto" || vistos.has(codigo)) continue;
      vistos.add(codigo);
      lista.push({ codigo, nomeApi: item.name });
    }
    if (!vistos.has("pt-BR")) lista.push({ codigo: "pt-BR" });
    if (lista.length < 20) throw new Error("lista curta");

    try {
      localStorage.setItem("pokedex:v2:idiomas", JSON.stringify({ ts: Date.now(), dados: lista }));
    } catch {
      // sem cache
    }
    return lista;
  } catch {
    return idiomasReserva();
  }
}
