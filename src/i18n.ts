// Idioma do site inteiro. O texto-base está em português (pt-BR); nos demais idiomas
// cada frase é traduzida por API na primeira vez que aparece e fica em cache no navegador.
// Uso: t("Mostrando {0} de {1}", a, b)  — o próprio texto em português é a chave.

import { useSyncExternalStore } from "react";
import { traduzirLote } from "./traducao";

const BASE = "pt-BR";
const CHAVE_IDIOMA = "pokedex:idioma";
const RTL = new Set(["ar", "he", "fa", "ur", "yi", "ug", "ps", "sd", "ku"]);

function lerIdioma(): string {
  try {
    return localStorage.getItem(CHAVE_IDIOMA) || BASE;
  } catch {
    return BASE;
  }
}

function lerDicionario(codigo: string): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(`pokedex:v1:ui:${codigo}`) ?? "{}") as Record<
      string,
      string
    >;
  } catch {
    return {};
  }
}

let idioma = lerIdioma();
let dicionario = lerDicionario(idioma);
let versao = 0;
let agendado = false;
const ouvintes = new Set<() => void>();
const pendentes = new Set<string>();
const tentadas = new Set<string>();

function aplicarNoDocumento() {
  document.documentElement.lang = idioma;
  document.documentElement.dir = RTL.has(idioma.split("-")[0]) ? "rtl" : "ltr";
}
aplicarNoDocumento();

function notificar() {
  versao += 1;
  ouvintes.forEach((ouvinte) => ouvinte());
}

async function processar() {
  agendado = false;
  const alvo = idioma;
  const frases = [...pendentes];
  pendentes.clear();
  if (frases.length === 0) return;

  try {
    const traduzidas = await traduzirLote(frases, alvo);
    if (alvo !== idioma) return; // o idioma mudou no meio do caminho
    Object.assign(dicionario, traduzidas);
    try {
      localStorage.setItem(`pokedex:v1:ui:${alvo}`, JSON.stringify(dicionario));
    } catch {
      // sem cache
    }
    notificar();
  } catch {
    // sem rede: continua com o texto original
  }
}

function pedir(texto: string) {
  if (tentadas.has(texto)) return;
  tentadas.add(texto);
  pendentes.add(texto);
  if (!agendado) {
    agendado = true;
    setTimeout(processar, 60);
  }
}

export function t(texto: string, ...valores: (string | number)[]): string {
  let resultado = idioma === BASE ? texto : dicionario[texto];
  if (resultado === undefined) {
    resultado = texto;
    pedir(texto);
  }
  return valores.length > 0
    ? resultado.replace(/\{(\d+)\}/g, (_, i: string) => String(valores[Number(i)] ?? ""))
    : resultado;
}

export function trocarIdioma(codigo: string) {
  if (codigo === idioma) return;
  idioma = codigo;
  dicionario = lerDicionario(codigo);
  tentadas.clear();
  pendentes.clear();
  try {
    localStorage.setItem(CHAVE_IDIOMA, codigo);
  } catch {
    // vale só nesta sessão
  }
  aplicarNoDocumento();
  notificar();
}

function inscrever(ouvinte: () => void) {
  ouvintes.add(ouvinte);
  return () => {
    ouvintes.delete(ouvinte);
  };
}

// Faz o componente redesenhar quando o idioma muda ou chegam traduções novas.
export function useT() {
  useSyncExternalStore(inscrever, () => versao);
  return t;
}

export function useIdioma() {
  const atual = useSyncExternalStore(inscrever, () => idioma);
  return [atual, trocarIdioma] as const;
}
