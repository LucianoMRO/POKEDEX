// Idioma do site inteiro. O texto-base está em português (pt-BR); nos demais idiomas
// cada frase é traduzida por API na primeira vez que aparece e fica em cache no navegador.
// Uso: t("Mostrando {0} de {1}", a, b)  — o próprio texto em português é a chave.

import { useSyncExternalStore } from "react";
import { traduzirLote } from "./traducao";

// Idioma original do texto escrito no código.
const BASE = "pt-BR";
// Chave do localStorage onde o idioma escolhido fica salvo.
const CHAVE_IDIOMA = "pokedex:idioma";
// Idiomas escritos da direita para a esquerda.
const RTL = new Set(["ar", "he", "fa", "ur", "yi", "ug", "ps", "sd", "ku"]);

// Lê o idioma salvo no navegador (ou usa o padrão).
function lerIdioma(): string {
  try {
    return localStorage.getItem(CHAVE_IDIOMA) || BASE;
  } catch {
    return BASE;
  }
}

// Lê as traduções já guardadas de um idioma.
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

// Estado do módulo: idioma atual, traduções dele, versão (para redesenhar), controle de lote e ouvintes.
let idioma = lerIdioma();
let dicionario = lerDicionario(idioma);
let versao = 0;
let agendado = false;
const ouvintes = new Set<() => void>();
const pendentes = new Set<string>();
const tentadas = new Set<string>();

// Ajusta lang e dir (ltr/rtl) da página conforme o idioma.
function aplicarNoDocumento() {
  document.documentElement.lang = idioma;
  document.documentElement.dir = RTL.has(idioma.split("-")[0]) ? "rtl" : "ltr";
}
aplicarNoDocumento();

// Avisa os componentes para redesenharem (idioma mudou ou chegaram traduções).
function notificar() {
  versao += 1;
  ouvintes.forEach((ouvinte) => ouvinte());
}

// Traduz em lote as frases pendentes, guarda no cache e redesenha a tela.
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

// Marca uma frase para tradução (agrupa vários pedidos em um só lote).
function pedir(texto: string) {
  if (tentadas.has(texto)) return;
  tentadas.add(texto);
  pendentes.add(texto);
  if (!agendado) {
    agendado = true;
    setTimeout(processar, 60);
  }
}

// Devolve o texto no idioma atual; sem tradução ainda, mostra o original e pede a tradução. {0}, {1}... são substituídos pelos valores.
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

// Troca o idioma do site, salva a escolha e redesenha a tela.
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

// Registra um componente para ser avisado das mudanças.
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

// Hook que devolve [idiomaAtual, trocarIdioma].
export function useIdioma() {
  const atual = useSyncExternalStore(inscrever, () => idioma);
  return [atual, trocarIdioma] as const;
}
