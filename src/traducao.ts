// Tradução automática com cache local.
// - Descrições: inglês → idioma escolhido (MyMemory primeiro; Google Translate como reserva).
// - Interface: traduzida em lotes (origem detectada automaticamente).

import type { TextosIdioma } from "./types";

// Idiomas em que a própria PokéAPI já traz o texto oficial (não precisa traduzir).
const NATIVOS: Record<string, string[]> = {
  en: ["en"],
  es: ["es"],
  fr: ["fr"],
  de: ["de"],
  it: ["it"],
  ja: ["ja", "ja-Hrkt"],
  ko: ["ko"],
  "zh-CN": ["zh-Hans"],
  "zh-TW": ["zh-Hant"],
};

// Devolve o texto oficial da PokéAPI no idioma escolhido, se existir.
export function textoNativo(
  textos: Record<string, TextosIdioma>,
  idioma: string
): TextosIdioma | null {
  for (const codigo of NATIVOS[idioma] ?? []) {
    if (textos[codigo]?.descricao) return textos[codigo];
  }
  return null;
}

// Troca entidades HTML (&amp;, &quot;...) pelos caracteres reais.
function decodificar(texto: string): string {
  return texto
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

// Traduz um texto usando a API MyMemory.
async function viaMyMemory(texto: string, destino: string, origem: string): Promise<string> {
  const par = `${origem === "auto" ? "Autodetect" : origem}|${destino}`;
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(texto)}&langpair=${encodeURIComponent(par)}`;
  const resposta = await fetch(url);
  if (!resposta.ok) throw new Error("mymemory");
  const json = (await resposta.json()) as {
    responseStatus: number | string;
    responseData?: { translatedText?: string };
  };
  const traduzido = json.responseData?.translatedText;
  if (Number(json.responseStatus) !== 200 || !traduzido || /MYMEMORY WARNING|INVALID/i.test(traduzido))
    throw new Error("mymemory");
  return decodificar(traduzido);
}

// Traduz um texto usando o Google Translate.
async function viaGoogle(texto: string, destino: string, origem: string): Promise<string> {
  const tl = destino === "pt-BR" ? "pt" : destino;
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${origem}&tl=${tl}&dt=t&q=${encodeURIComponent(texto)}`;
  const resposta = await fetch(url);
  if (!resposta.ok) throw new Error("google");
  const json = (await resposta.json()) as [string[][]];
  const traduzido = json[0].map((parte) => parte[0]).join("");
  if (!traduzido) throw new Error("google");
  return traduzido;
}

// Traduz um texto tentando um serviço e, se falhar, o outro.
async function traduzirUnico(
  texto: string,
  destino: string,
  origem: string,
  googlePrimeiro: boolean
): Promise<string> {
  const ordem = googlePrimeiro ? [viaGoogle, viaMyMemory] : [viaMyMemory, viaGoogle];
  try {
    return await ordem[0](texto, destino, origem);
  } catch {
    return await ordem[1](texto, destino, origem); // se falhar também, quem chamou trata o erro
  }
}

/* ---------- descrições (com cache por Pokémon) ---------- */

// Cache em memória das descrições já traduzidas.
const memoria = new Map<string, string>();

// Traduz a descrição/categoria de um Pokémon do inglês e guarda no cache do navegador.
export async function traduzir(chave: string, texto: string, destino: string): Promise<string> {
  if (!texto) return texto;
  const id = `pokedex:v1:trad:${destino}:${chave}`;

  const guardado = memoria.get(id) ?? localStorage.getItem(id);
  if (guardado) return guardado;

  const resultado = await traduzirUnico(texto, destino, "en", false);

  memoria.set(id, resultado);
  try {
    localStorage.setItem(id, resultado);
  } catch {
    // armazenamento cheio: segue sem cache
  }
  return resultado;
}

/* ---------- interface (em lotes) ---------- */

// Padrão dos marcadores {0}, {1}... das frases da interface.
const TOKEN = /\{\s*(\d+)\s*\}/g;

// Lista os marcadores de uma frase (para conferir se a tradução manteve todos).
function tokens(texto: string): string {
  return (texto.match(/\{\d+\}/g) ?? []).sort().join();
}

// Devolve só as frases traduzidas com sucesso; as demais ficam no texto original.
export async function traduzirLote(
  frases: string[],
  destino: string
): Promise<Record<string, string>> {
  const saida: Record<string, string> = {};
  const grupos: string[][] = [];
  let atual: string[] = [];
  let tamanho = 0;

  for (const frase of frases) {
    if (atual.length > 0 && (atual.length >= 20 || tamanho + frase.length > 1200)) {
      grupos.push(atual);
      atual = [];
      tamanho = 0;
    }
    atual.push(frase);
    tamanho += frase.length + 1;
  }
  if (atual.length > 0) grupos.push(atual);

  await Promise.all(
    grupos.map(async (grupo) => {
      let partes: string[] | null = null;
      try {
        const juntas = await viaGoogle(grupo.join("\n"), destino, "auto");
        const separadas = juntas.split("\n");
        if (separadas.length === grupo.length) partes = separadas;
      } catch {
        // cai para uma frase por vez
      }

      if (!partes) {
        partes = await Promise.all(
          grupo.map((f) => traduzirUnico(f, destino, "auto", true).catch(() => ""))
        );
      }

      grupo.forEach((frase, i) => {
        const traduzida = (partes[i] ?? "").replace(TOKEN, "{$1}").trim();
        if (traduzida && tokens(frase) === tokens(traduzida)) saida[frase] = traduzida;
      });
    })
  );

  return saida;
}
