import type { Pokemon, PokemonListItem } from "../types";

// Endereço base da PokéAPI.
const API_URL = "https://pokeapi.co/api/v2";

// Erro lançado quando a API responde 404 (o Pokémon não existe).
export class PokemonNotFoundError extends Error {}

// Partes do JSON da API usadas na lista e nas evoluções.
interface ListResponse {
  results: { name: string; url: string }[];
}
interface TypeResponse {
  pokemon: { pokemon: { name: string; url: string }; slot: number }[];
}
interface SpeciesResponse {
  evolution_chain: { url: string } | null;
}
interface ChainLink {
  species: { name: string; url: string };
  evolves_to: ChainLink[];
}
interface ChainResponse {
  chain: ChainLink;
}

// Faz um GET, confere o status HTTP e devolve o JSON convertido em objeto.
async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  // 404 = não existe; qualquer outro status fora de 200-299 = falha na API.
  if (response.status === 404) throw new PokemonNotFoundError();
  if (!response.ok) throw new Error(`Erro HTTP ${response.status}`);
  return (await response.json()) as T;
}

// O número do Pokémon é o último trecho da URL (".../pokemon-species/25/" -> 25).
function idFromUrl(url: string): number {
  return Number(url.split("/").filter(Boolean).pop());
}

// Imagem pequena (sprite) de um Pokémon a partir do número; usada na lista e nas evoluções.
export function spriteUrl(id: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
}

// A API numera as formas alternativas (mega, regional, Gmax, bonés...) a partir de 10001.
export function isAlternateForm(id: number): boolean {
  return id > 10000;
}

// Busca um Pokémon pelo nome (pikachu) ou número (25).
export function fetchPokemon(query: string): Promise<Pokemon> {
  // Padroniza o texto: minúsculas e hífen no lugar de espaços ("mr mime" -> "mr-mime").
  const term = query.trim().toLowerCase().replace(/\s+/g, "-");
  return getJson<Pokemon>(`${API_URL}/pokemon/${encodeURIComponent(term)}`);
}

// Busca todos os Pokémon de uma vez (a API devolve só nome e URL; o número sai da URL).
export async function fetchAllPokemon(): Promise<PokemonListItem[]> {
  const data = await getJson<ListResponse>(`${API_URL}/pokemon?limit=100000`);
  return data.results.map(({ name, url }) => ({ name, id: idFromUrl(url) }));
}

// Busca os Pokémon associados a um tipo (elemento), incluindo suas formas alternativas.
export async function fetchPokemonByType(type: string): Promise<PokemonListItem[]> {
  const data = await getJson<TypeResponse>(`${API_URL}/type/${encodeURIComponent(type)}`);
  return data.pokemon.map(({ pokemon }) => ({ name: pokemon.name, id: idFromUrl(pokemon.url) }));
}

// Cache compartilhado: espécies da mesma família apontam para a mesma cadeia.
// Assim, ao clicar em Charmander, Charmeleon e Charizard, não baixamos a cadeia de novo.
const speciesChainCache = new Map<string, Promise<string | null>>();
const evolutionStagesCache = new Map<string, Promise<PokemonListItem[][]>>();

function cacheSpeciesInChain(link: ChainLink, chainUrl: string) {
  speciesChainCache.set(link.species.url, Promise.resolve(chainUrl));
  link.evolves_to.forEach((next) => cacheSpeciesInChain(next, chainUrl));
}

function buildEvolutionStages(chain: ChainLink): PokemonListItem[][] {
  const stages: PokemonListItem[][] = [];
  let level: ChainLink[] = [chain];
  while (level.length > 0) {
    stages.push(level.map((link) => ({ name: link.species.name, id: idFromUrl(link.species.url) })));
    level = level.flatMap((link) => link.evolves_to);
  }
  return stages;
}

// Devolve etapas, ex.: [[charmander], [charmeleon], [charizard]]. Ramificações (eevee) ficam na mesma etapa.
export async function fetchEvolutions(speciesUrl: string): Promise<PokemonListItem[][]> {
  let chainUrlRequest = speciesChainCache.get(speciesUrl);
  if (!chainUrlRequest) {
    chainUrlRequest = getJson<SpeciesResponse>(speciesUrl).then((species) => species.evolution_chain?.url ?? null);
    speciesChainCache.set(speciesUrl, chainUrlRequest);
    chainUrlRequest.catch(() => speciesChainCache.delete(speciesUrl));
  }

  const chainUrl = await chainUrlRequest;
  if (!chainUrl) return [];

  let stagesRequest = evolutionStagesCache.get(chainUrl);
  if (!stagesRequest) {
    stagesRequest = getJson<ChainResponse>(chainUrl).then(({ chain }) => {
      // Indexa todas as espécies encontradas para que as próximas evoluções usem o cache.
      cacheSpeciesInChain(chain, chainUrl);
      return buildEvolutionStages(chain);
    });
    evolutionStagesCache.set(chainUrl, stagesRequest);
    stagesRequest.catch(() => evolutionStagesCache.delete(chainUrl));
  }

  return stagesRequest;
}


// Descobre todos os tipos (principal e secundário) de cada Pokémon sem
// consultar individualmente cada ficha. Isso permite distinguir visualmente
// os Pokémon de tipo duplo na grade, inclusive durante a filtragem por elemento.
let pokemonTypeMapPromise: Promise<Record<number, string[]>> | null = null;
export function fetchPokemonTypes(types: string[]): Promise<Record<number, string[]>> {
  if (!pokemonTypeMapPromise) {
    pokemonTypeMapPromise = Promise.all(
      types.map(async (type) => {
        try {
          const data = await getJson<TypeResponse>(`${API_URL}/type/${encodeURIComponent(type)}`);
          return data.pokemon.map(({ pokemon, slot }) => ({
            id: idFromUrl(pokemon.url),
            type,
            slot,
          }));
        } catch {
          // Uma falha isolada não impede que os demais tipos pintem os cards.
          return [];
        }
      })
    ).then((results) => {
      const grouped: Record<number, { type: string; slot: number }[]> = {};
      for (const entries of results) {
        for (const entry of entries) {
          const current = grouped[entry.id] ?? (grouped[entry.id] = []);
          if (!current.some((item) => item.type === entry.type)) {
            current.push({ type: entry.type, slot: entry.slot });
          }
        }
      }

      const map: Record<number, string[]> = {};
      for (const [id, entries] of Object.entries(grouped)) {
        map[Number(id)] = entries
          .sort((a, b) => a.slot - b.slot)
          .map((entry) => entry.type);
      }
      return map;
    }).catch((error) => {
      pokemonTypeMapPromise = null;
      throw error;
    });
  }
  return pokemonTypeMapPromise;
}
