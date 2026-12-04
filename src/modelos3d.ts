// Busca na Pokémon 3D API (projeto de fãs) a lista de modelos 3D (.glb) de cada Pokémon.
// Os endereços dos arquivos vêm do próprio JSON da API, nunca montados à mão, porque o
// projeto reorganiza os arquivos de tempos em tempos.

const API_3D = "https://pokemon-3d-api.onrender.com/v1/pokemon";
const JSON_3D =
  "https://raw.githubusercontent.com/Pokemon-3D-api/api-server/refs/heads/main/server/json/Merged.json";

export type Modelos = Record<number, { regular?: string; shiny?: string }>;

const UM_DIA = 1000 * 60 * 60 * 24;

function ehObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

// Percorre o JSON (aninhado ou plano) guardando o modelo normal e o shiny de cada id.
function coletar(no: unknown, idPai: number | undefined, saida: Modelos) {
  if (Array.isArray(no)) {
    no.forEach((item) => coletar(item, idPai, saida));
    return;
  }
  if (!ehObjeto(no)) return;

  const id = idPai ?? (typeof no.id === "number" ? no.id : undefined);
  const url = typeof no.model === "string" ? no.model : null;

  if (url && /\.glb(\?.*)?$/i.test(url)) {
    const pasta = /\/(regular|shiny)\/[^/]+\.glb/i.exec(url)?.[1]?.toLowerCase();
    const forma = String(no.formName ?? pasta ?? "").toLowerCase();
    const idFinal = id ?? Number(/(\d+)\.glb/i.exec(url)?.[1]);

    if ((forma === "regular" || forma === "shiny") && idFinal > 0) {
      const item = (saida[idFinal] ??= {});
      item[forma] ??= url;
    }
  }

  for (const valor of Object.values(no)) {
    if (typeof valor === "object" && valor !== null) coletar(valor, id, saida);
  }
}

async function pegarJson(url: string, limiteMs: number): Promise<unknown> {
  const controle = new AbortController();
  const tempo = setTimeout(() => controle.abort(), limiteMs);
  try {
    const resposta = await fetch(url, { signal: controle.signal });
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
    return await resposta.json();
  } finally {
    clearTimeout(tempo);
  }
}

async function buscar(): Promise<Modelos> {
  try {
    const bruto = localStorage.getItem("pokedex:v1:modelos3d");
    if (bruto) {
      const { ts, dados } = JSON.parse(bruto) as { ts: number; dados: Modelos };
      if (Date.now() - ts < UM_DIA && Object.keys(dados).length > 50) return dados;
    }
  } catch {
    // sem cache
  }

  // A API fica num servidor gratuito que pode demorar para acordar; o JSON no GitHub
  // responde rápido. Vale o primeiro que funcionar.
  const tentativas = [API_3D, JSON_3D].map(async (url) => {
    const modelos: Modelos = {};
    coletar(await pegarJson(url, 60000), undefined, modelos);
    if (Object.keys(modelos).length < 50) throw new Error("lista vazia");
    return modelos;
  });

  let modelos: Modelos;
  try {
    modelos = await Promise.any(tentativas);
  } catch (erro) {
    const motivos = erro instanceof AggregateError ? erro.errors.map(String).join("; ") : String(erro);
    throw new Error(motivos);
  }

  try {
    localStorage.setItem("pokedex:v1:modelos3d", JSON.stringify({ ts: Date.now(), dados: modelos }));
  } catch {
    // sem cache
  }
  return modelos;
}

let promessa: Promise<Modelos> | null = null;

export function carregarModelos(): Promise<Modelos> {
  if (!promessa) {
    promessa = buscar().catch((erro: unknown) => {
      promessa = null; // permite tentar de novo na próxima abertura
      throw erro;
    });
  }
  return promessa;
}
