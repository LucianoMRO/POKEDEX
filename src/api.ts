import { formatarNome, TIPOS } from "./constantes";
import type {
  DadosTipos,
  Detalhe,
  NoEvolucao,
  PokemonResumo,
  TipoInfo,
} from "./types";

const API = "https://pokeapi.co/api/v2";
const SPRITES =
  "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon";

export const TOTAL_POKEMON = 1025;

export const imagens = {
  arte: (id: number, shiny = false) =>
    `${SPRITES}/other/official-artwork/${shiny ? "shiny/" : ""}${id}.png`,
  frente: (id: number, shiny = false) =>
    `${SPRITES}/${shiny ? "shiny/" : ""}${id}.png`,
  costas: (id: number, shiny = false) =>
    `${SPRITES}/back/${shiny ? "shiny/" : ""}${id}.png`,
};

/* ---------- utilidades ---------- */

async function pegarJson<T>(url: string): Promise<T> {
  const resposta = await fetch(url);
  if (!resposta.ok) throw new Error(`Falha ao carregar (${resposta.status}).`);
  return (await resposta.json()) as T;
}

function idDaUrl(url: string): number {
  return Number(url.split("/").filter(Boolean).pop());
}

const SETE_DIAS = 1000 * 60 * 60 * 24 * 7;

function lerCache<T>(chave: string): T | null {
  try {
    const bruto = localStorage.getItem(chave);
    if (!bruto) return null;
    const { ts, dados } = JSON.parse(bruto) as { ts: number; dados: T };
    return Date.now() - ts > SETE_DIAS ? null : dados;
  } catch {
    return null;
  }
}

function salvarCache(chave: string, dados: unknown) {
  try {
    localStorage.setItem(chave, JSON.stringify({ ts: Date.now(), dados }));
  } catch {
    // armazenamento cheio ou indisponível: segue sem cache
  }
}

/* ---------- lista e tipos ---------- */

export async function carregarLista(): Promise<PokemonResumo[]> {
  const cache = lerCache<PokemonResumo[]>("pokedex:v1:lista");
  if (cache && cache.length > 0) return cache;

  const dados = await pegarJson<{ results: { name: string; url: string }[] }>(
    `${API}/pokemon?limit=${TOTAL_POKEMON}`
  );

  const lista = dados.results
    .map((item) => ({ id: idDaUrl(item.url), name: item.name }))
    .filter((item) => item.id >= 1 && item.id <= TOTAL_POKEMON);

  salvarCache("pokedex:v1:lista", lista);
  return lista;
}

interface TipoBruto {
  name: string;
  pokemon: { slot: number; pokemon: { url: string } }[];
  damage_relations: {
    double_damage_from: { name: string }[];
    half_damage_from: { name: string }[];
    no_damage_from: { name: string }[];
  };
}

export async function carregarTipos(): Promise<DadosTipos> {
  const cache = lerCache<DadosTipos>("pokedex:v1:tipos");
  if (cache) return cache;

  const brutos = await Promise.all(
    TIPOS.map((tipo) => pegarJson<TipoBruto>(`${API}/type/${tipo}`))
  );

  const tipos: TipoInfo[] = brutos.map((b) => ({
    name: b.name,
    doubleFrom: b.damage_relations.double_damage_from.map((t) => t.name),
    halfFrom: b.damage_relations.half_damage_from.map((t) => t.name),
    noFrom: b.damage_relations.no_damage_from.map((t) => t.name),
  }));

  const acumulado: Record<number, { tipo: string; slot: number }[]> = {};

  for (const bruto of brutos) {
    for (const item of bruto.pokemon) {
      const id = idDaUrl(item.pokemon.url);
      if (id > TOTAL_POKEMON) continue;
      (acumulado[id] ??= []).push({ tipo: bruto.name, slot: item.slot });
    }
  }

  const porPokemon: Record<number, string[]> = {};
  for (const [id, itens] of Object.entries(acumulado)) {
    porPokemon[Number(id)] = itens
      .sort((a, b) => a.slot - b.slot)
      .map((item) => item.tipo);
  }

  const dados = { tipos, porPokemon };
  salvarCache("pokedex:v1:tipos", dados);
  return dados;
}

/* ---------- detalhes ---------- */

interface PokemonBruto {
  id: number;
  name: string;
  height: number;
  weight: number;
  base_experience: number | null;
  types: { slot: number; type: { name: string } }[];
  abilities: { is_hidden: boolean; slot: number; ability: { name: string } }[];
  stats: { base_stat: number; stat: { name: string } }[];
  cries?: { latest?: string | null };
}

interface EspecieBruta {
  flavor_text_entries: { flavor_text: string; language: { name: string } }[];
  genera: { genus: string; language: { name: string } }[];
  evolution_chain: { url: string } | null;
  is_legendary: boolean;
  is_mythical: boolean;
  is_baby: boolean;
  capture_rate: number;
}

interface DetalheEvolucaoBruto {
  min_level: number | null;
  item: { name: string } | null;
  trigger: { name: string } | null;
  min_happiness: number | null;
  min_affection: number | null;
  time_of_day: string;
  known_move: { name: string } | null;
  held_item: { name: string } | null;
  location: { name: string } | null;
}

interface CadeiaBruta {
  species: { name: string; url: string };
  evolution_details: DetalheEvolucaoBruto[];
  evolves_to: CadeiaBruta[];
}

function escolherTexto<T extends { language: { name: string } }>(
  itens: T[],
  idiomas: string[]
): { item: T; idioma: string } | null {
  for (const idioma of idiomas) {
    const achados = itens.filter((i) => i.language.name === idioma);
    if (achados.length > 0) return { item: achados[achados.length - 1], idioma };
  }
  return null;
}

function descreverRequisito(detalhes: DetalheEvolucaoBruto[]): string {
  const d = detalhes[0];
  if (!d) return "";

  const partes: string[] = [];
  const gatilho = d.trigger?.name;

  if (gatilho === "use-item" && d.item) partes.push(formatarNome(d.item.name));
  else if (gatilho === "trade")
    partes.push(
      d.held_item ? `Troca com ${formatarNome(d.held_item.name)}` : "Troca"
    );
  else if (d.min_level) partes.push(`Nv. ${d.min_level}`);
  else if (d.min_happiness) partes.push("Amizade");
  else if (d.min_affection) partes.push("Afeição");
  else if (gatilho === "level-up") partes.push("Subir de nível");
  else if (gatilho) partes.push(formatarNome(gatilho));

  if (d.known_move) partes.push(`conhecendo ${formatarNome(d.known_move.name)}`);
  if (d.held_item && gatilho !== "trade")
    partes.push(`segurando ${formatarNome(d.held_item.name)}`);
  if (d.time_of_day)
    partes.push(
      d.time_of_day === "day"
        ? "de dia"
        : d.time_of_day === "night"
          ? "à noite"
          : d.time_of_day
    );
  if (d.location) partes.push("em local especial");

  return partes.join(" · ");
}

function montarEvolucao(cadeia: CadeiaBruta): NoEvolucao {
  return {
    id: idDaUrl(cadeia.species.url),
    name: cadeia.species.name,
    requisito: descreverRequisito(cadeia.evolution_details),
    filhos: cadeia.evolves_to.map(montarEvolucao),
  };
}

const cacheDetalhes = new Map<number, Detalhe>();

export function detalheEmCache(id: number): Detalhe | undefined {
  return cacheDetalhes.get(id);
}

export async function carregarDetalhe(id: number): Promise<Detalhe> {
  const guardado = cacheDetalhes.get(id);
  if (guardado) return guardado;

  const [pokemon, especie] = await Promise.all([
    pegarJson<PokemonBruto>(`${API}/pokemon/${id}`),
    pegarJson<EspecieBruta>(`${API}/pokemon-species/${id}`),
  ]);

  const cadeia = especie.evolution_chain
    ? await pegarJson<{ chain: CadeiaBruta }>(especie.evolution_chain.url)
    : null;

  const idiomas = ["pt-BR", "pt-br", "pt", "en"];
  const descricao = escolherTexto(especie.flavor_text_entries, idiomas);
  const categoria = escolherTexto(especie.genera, idiomas);

  const textos: Record<string, { descricao: string; categoria: string }> = {};
  for (const e of especie.flavor_text_entries) {
    (textos[e.language.name] ??= { descricao: "", categoria: "" }).descricao = e.flavor_text
      .replace(/[\n\f\r]+/g, " ")
      .replace(/\u00ad/g, "")
      .trim();
  }
  for (const g of especie.genera) {
    (textos[g.language.name] ??= { descricao: "", categoria: "" }).categoria = g.genus;
  }

  const detalhe: Detalhe = {
    id: pokemon.id,
    name: pokemon.name,
    height: pokemon.height,
    weight: pokemon.weight,
    experienciaBase: pokemon.base_experience,
    taxaCaptura: especie.capture_rate,
    types: [...pokemon.types]
      .sort((a, b) => a.slot - b.slot)
      .map((t) => t.type.name),
    habilidades: [...pokemon.abilities]
      .sort((a, b) => a.slot - b.slot)
      .map((a) => ({ name: a.ability.name, oculta: a.is_hidden })),
    stats: pokemon.stats.map((s) => ({ name: s.stat.name, value: s.base_stat })),
    grito: pokemon.cries?.latest ?? null,
    descricao: descricao
      ? descricao.item.flavor_text
          .replace(/[\n\f\r]+/g, " ")
          .replace(/\u00ad/g, "")
          .trim()
      : "Sem descrição disponível.",
    descricaoEmIngles: descricao?.idioma === "en",
    categoria: categoria?.item.genus ?? "",
    textos,
    lendario: especie.is_legendary,
    mitico: especie.is_mythical,
    bebe: especie.is_baby,
    evolucao: cadeia
      ? montarEvolucao(cadeia.chain)
      : { id: pokemon.id, name: pokemon.name, requisito: "", filhos: [] },
  };

  cacheDetalhes.set(id, detalhe);
  return detalhe;
}

export function precarregarDetalhe(id: number) {
  if (id < 1 || id > TOTAL_POKEMON || cacheDetalhes.has(id)) return;
  carregarDetalhe(id).catch(() => undefined);
}
