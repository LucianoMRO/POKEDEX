
import type { Pokemon, PokemonListItem } from "../types";

// Endereço base da PokéAPI.
const API_URL = "https://pokeapi.co/api/v2";

// Erro lançado quando a API responde 404.
export class PokemonNotFoundError extends Error {}

// Partes do JSON utilizadas nas consultas.
interface ListResponse {
  results: { name: string; url: string }[];
}

interface TypeResponse {
  pokemon: {
    pokemon: { name: string; url: string };
    slot: number;
  }[];
}

interface TypeDamageResponse {
  damage_relations: {
    double_damage_from: { name: string }[];
    half_damage_from: { name: string }[];
    no_damage_from: { name: string }[];
  };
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

// Relações defensivas de um tipo.
export interface TypeDamageRelations {
  doubleDamageFrom: string[];
  halfDamageFrom: string[];
  noDamageFrom: string[];
}

// Faz um GET e verifica o status HTTP.
async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url);

  if (response.status === 404) {
    throw new PokemonNotFoundError();
  }

  if (!response.ok) {
    throw new Error(`Erro HTTP ${response.status}`);
  }

  return (await response.json()) as T;
}

// Extrai o número do Pokémon pela URL.
function idFromUrl(url: string): number {
  return Number(url.split("/").filter(Boolean).pop());
}

// Retorna a imagem pequena do Pokémon.
export function spriteUrl(id: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
}

// Identifica formas alternativas.
export function isAlternateForm(id: number): boolean {
  return id > 10000;
}

// Busca um Pokémon pelo nome ou número.
export function fetchPokemon(query: string): Promise<Pokemon> {
  const term = query.trim().toLowerCase().replace(/\s+/g, "-");

  return getJson<Pokemon>(
    `${API_URL}/pokemon/${encodeURIComponent(term)}`
  );
}

// Busca todos os Pokémon disponíveis.
export async function fetchAllPokemon(): Promise<PokemonListItem[]> {
  const data = await getJson<ListResponse>(
    `${API_URL}/pokemon?limit=100000`
  );

  return data.results.map(({ name, url }) => ({
    name,
    id: idFromUrl(url),
  }));
}

// Busca os Pokémon associados a determinado tipo.
export async function fetchPokemonByType(
  type: string
): Promise<PokemonListItem[]> {
  const data = await getJson<TypeResponse>(
    `${API_URL}/type/${encodeURIComponent(type)}`
  );

  return data.pokemon.map(({ pokemon }) => ({
    name: pokemon.name,
    id: idFromUrl(pokemon.url),
  }));
}

// Cache das cadeias evolutivas.
const speciesChainCache = new Map<string, Promise<string | null>>();

const evolutionStagesCache = new Map<
  string,
  Promise<PokemonListItem[][]>
>();

function cacheSpeciesInChain(link: ChainLink, chainUrl: string) {
  speciesChainCache.set(
    link.species.url,
    Promise.resolve(chainUrl)
  );

  link.evolves_to.forEach((next) => {
    cacheSpeciesInChain(next, chainUrl);
  });
}

// Organiza as etapas de evolução.
function buildEvolutionStages(
  chain: ChainLink
): PokemonListItem[][] {
  const stages: PokemonListItem[][] = [];

  let level: ChainLink[] = [chain];

  while (level.length > 0) {
    stages.push(
      level.map((link) => ({
        name: link.species.name,
        id: idFromUrl(link.species.url),
      }))
    );

    level = level.flatMap((link) => link.evolves_to);
  }

  return stages;
}

// Busca as evoluções de um Pokémon.
export async function fetchEvolutions(
  speciesUrl: string
): Promise<PokemonListItem[][]> {
  let chainUrlRequest = speciesChainCache.get(speciesUrl);

  if (!chainUrlRequest) {
    chainUrlRequest = getJson<SpeciesResponse>(speciesUrl).then(
      (species) => species.evolution_chain?.url ?? null
    );

    speciesChainCache.set(speciesUrl, chainUrlRequest);

    chainUrlRequest.catch(() => {
      speciesChainCache.delete(speciesUrl);
    });
  }

  const chainUrl = await chainUrlRequest;

  if (!chainUrl) {
    return [];
  }

  let stagesRequest = evolutionStagesCache.get(chainUrl);

  if (!stagesRequest) {
    stagesRequest = getJson<ChainResponse>(chainUrl).then(
      ({ chain }) => {
        cacheSpeciesInChain(chain, chainUrl);

        return buildEvolutionStages(chain);
      }
    );

    evolutionStagesCache.set(chainUrl, stagesRequest);

    stagesRequest.catch(() => {
      evolutionStagesCache.delete(chainUrl);
    });
  }

  return stagesRequest;
}

// Cache dos tipos de cada Pokémon.
let pokemonTypeMapPromise: Promise<Record<number, string[]>> | null =
  null;

// Busca os tipos de todos os Pokémon.
export function fetchPokemonTypes(
  types: string[]
): Promise<Record<number, string[]>> {
  if (!pokemonTypeMapPromise) {
    pokemonTypeMapPromise = Promise.all(
      types.map(async (type) => {
        try {
          const data = await getJson<TypeResponse>(
            `${API_URL}/type/${encodeURIComponent(type)}`
          );

          return data.pokemon.map(({ pokemon, slot }) => ({
            id: idFromUrl(pokemon.url),
            type,
            slot,
          }));
        } catch {
          return [];
        }
      })
    )
      .then((results) => {
        const grouped: Record<
          number,
          { type: string; slot: number }[]
        > = {};

        for (const entries of results) {
          for (const entry of entries) {
            const current =
              grouped[entry.id] ?? (grouped[entry.id] = []);

            if (!current.some((item) => item.type === entry.type)) {
              current.push({
                type: entry.type,
                slot: entry.slot,
              });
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
      })
      .catch((error) => {
        pokemonTypeMapPromise = null;
        throw error;
      });
  }

  return pokemonTypeMapPromise;
}

// Busca as relações defensivas de um tipo.
// Utilizada pelo TeamView para calcular fraquezas,
// resistências e imunidades da equipe.
export async function fetchTypeDamageRelations(
  type: string
): Promise<TypeDamageRelations> {
  const data = await getJson<TypeDamageResponse>(
    `${API_URL}/type/${encodeURIComponent(type)}`
  );

  return {
    doubleDamageFrom:
      data.damage_relations.double_damage_from.map(
        (item) => item.name
      ),

    halfDamageFrom:
      data.damage_relations.half_damage_from.map(
        (item) => item.name
      ),

    noDamageFrom:
      data.damage_relations.no_damage_from.map(
        (item) => item.name
      ),
  };
}
