import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { isAlternateForm, spriteUrl, fetchPokemonByType, fetchPokemonTypes } from "../services/pokeapi";
import { getTypeInfo, POKEMON_TYPES } from "../typeInfo";
import type { PokemonListItem } from "../types";
import FavoritePokeball from "./FavoritePokeball";

// Propriedades recebidas do App.
interface PokemonListProps {
  pokemons: PokemonListItem[];
  favorites: PokemonListItem[];
  loading: boolean;
  error: boolean;
  onSelect: (name: string, element: HTMLButtonElement) => void;
  onToggleFavorite: (pokemon: PokemonListItem) => void;
  isFavorite: (id: number) => boolean;
}

// Quantos Pokémon aparecem por vez.
const PAGE_SIZE = 30;

// Lista de Pokémon com abas para entradas oficiais/formas e filtro por elemento.
export default function PokemonList({ pokemons, favorites, loading, error, onSelect, onToggleFavorite, isFavorite }: PokemonListProps) {
  const [listMode, setListMode] = useState<"officials" | "forms" | "favorites">("officials");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [selectedType, setSelectedType] = useState("");
  const [typePokemons, setTypePokemons] = useState<PokemonListItem[] | null>(null);
  const [typeLoading, setTypeLoading] = useState(false);
  const [typeError, setTypeError] = useState(false);
  const [pokemonTypes, setPokemonTypes] = useState<Record<number, string[]>>({});
  // Evita que uma resposta atrasada de um filtro anterior substitua o filtro atual.
  const typeRequest = useRef(0);

  // Carrega os tipos principais e secundários uma única vez e os reutiliza ao voltar da tela inicial.
  useEffect(() => {
    let active = true;
    fetchPokemonTypes(POKEMON_TYPES)
      .then((map) => {
        if (active) setPokemonTypes(map);
      })
      .catch(() => {
        // A lista continua utilizável mesmo se o serviço de tipos estiver indisponível.
      });
    return () => {
      active = false;
    };
  }, []);

  const officials = pokemons.filter((p) => !isAlternateForm(p.id));
  const forms = pokemons.filter((p) => isAlternateForm(p.id));
  const baseList = listMode === "favorites" ? favorites : listMode === "forms" ? forms : officials;
  const typeIds = typePokemons ? new Set(typePokemons.map((pokemon) => pokemon.id)) : null;
  const shown = selectedType && typeIds ? baseList.filter((pokemon) => typeIds.has(pokemon.id)) : baseList;

  function selectTab(mode: "officials" | "forms" | "favorites") {
    setListMode(mode);
    setVisible(PAGE_SIZE);
  }

  async function selectType(type: string) {
    const requestId = ++typeRequest.current;
    setSelectedType(type);
    setVisible(PAGE_SIZE);
    setTypePokemons(null);
    setTypeError(false);

    if (!type) {
      setTypeLoading(false);
      return;
    }

    setTypeLoading(true);
    try {
      const results = await fetchPokemonByType(type);
      if (requestId === typeRequest.current) setTypePokemons(results);
    } catch {
      if (requestId === typeRequest.current) setTypeError(true);
    } finally {
      if (requestId === typeRequest.current) setTypeLoading(false);
    }
  }

  const isFiltering = selectedType !== "";
  const selectedTypeLabel = selectedType ? getTypeInfo(selectedType).label : "";

  return (
    <section className="list" id="lista-pokemon">
      <h2 className="list-title">{listMode === "favorites" ? "Meus favoritos" : "Todos os Pokémon"}</h2>
      <div className="tabs">
        <button type="button" className="tab" aria-pressed={listMode === "officials"} onClick={() => selectTab("officials")}>
          Oficiais ({officials.length})
        </button>
        <button type="button" className="tab" aria-pressed={listMode === "forms"} onClick={() => selectTab("forms")}>
          Formas alternativas ({forms.length})
        </button>
        <button type="button" className="tab favorites-tab" aria-pressed={listMode === "favorites"} onClick={() => selectTab("favorites")}>
          <span aria-hidden="true">♥</span> Favoritos ({favorites.length})
        </button>
      </div>

      {listMode === "forms" && (
        <p className="muted forms-note">
          Variações de Pokémon oficiais, como megas, formas regionais, Gigantamax (Gmax), bonés e cosplays. A PokéAPI as
          trata como Pokémon à parte, com números a partir de 10001.
        </p>
      )}

      <div className="type-filter" id="elementos">
        <label htmlFor="pokemon-type">Filtrar por elemento</label>
        <div className="type-filter-controls">
          <select
            id="pokemon-type"
            value={selectedType}
            onChange={(event) => void selectType(event.target.value)}
            aria-label="Filtrar Pokémon por elemento"
          >
            <option value="">Todos os elementos</option>
            {POKEMON_TYPES.map((type) => (
              <option key={type} value={type}>{getTypeInfo(type).label}</option>
            ))}
          </select>
          {isFiltering && (
            <button type="button" className="clear-filter" onClick={() => void selectType("")}>Limpar</button>
          )}
        </div>
        {isFiltering && !typeLoading && !typeError && (
          <p className="filter-caption">Exibindo Pokémon do elemento <strong>{selectedTypeLabel}</strong>, inclusive combinações com outros tipos. Cards com duas cores indicam Pokémon de tipo duplo.</p>
        )}
      </div>

      {loading && <p className="muted">Carregando lista...</p>}
      {error && <p className="muted">Não foi possível carregar a lista de Pokémon.</p>}
      {typeLoading && <p className="muted filter-status" role="status">Buscando Pokémon do elemento {selectedTypeLabel}...</p>}
      {typeError && <p className="muted filter-status" role="alert">Não foi possível carregar esse elemento. Tente novamente.</p>}

      {!loading && !error && !typeLoading && !typeError && (
        <>
          {isFiltering && <p className="muted result-count">{shown.length} Pokémon encontrados nesta aba.</p>}
          {shown.length > 0 ? (
            <ul className="grid">
              {shown.slice(0, visible).map(({ id, name }) => (
                <li key={id} className="pokemon-list-entry">
                  {(() => {
                    const types = pokemonTypes[id] ?? [];
                    const typeInfos = types.map((type) => getTypeInfo(type));
                    const primaryInfo = typeInfos[0];
                    const secondaryInfo = typeInfos[1];
                    const cardStyle = primaryInfo
                      ? ({
                          "--pokemon-type": primaryInfo.color,
                          "--pokemon-type-secondary": secondaryInfo?.color ?? primaryInfo.color,
                        } as CSSProperties)
                      : undefined;
                    const typeDescription = typeInfos.map((info) => info.label).join(" + ");
                    return (
                      <>
                      <button
                        type="button"
                        className={types.length > 1 ? "list-item dual-type" : "list-item"}
                        style={cardStyle}
                        onClick={(event) => onSelect(name, event.currentTarget)}
                        title={typeDescription ? `${name.replace(/-/g, " ")} — ${typeDescription}` : name.replace(/-/g, " ")}
                      >
                        <span className="list-art" aria-hidden="true">
                          <img
                            src={spriteUrl(id)}
                            alt=""
                            loading="lazy"
                            onError={(event) => (event.currentTarget.style.visibility = "hidden")}
                          />
                        </span>
                        <span className="list-number">{isAlternateForm(id) ? "Forma" : `#${String(id).padStart(3, "0")}`}</span>
                        {typeInfos.length > 0 && (
                          <span className="list-type-group" aria-label={`Tipos: ${typeDescription}`}>
                            {typeInfos.map((info) => (
                              <span key={info.label} className="list-type" style={{ "--type-color": info.color } as CSSProperties}>
                                {info.label}
                              </span>
                            ))}
                          </span>
                        )}
                        {types.length > 1 && <span className="list-type-count">TIPO DUPLO</span>}
                        <span className="list-name">{name.replace(/-/g, " ")}</span>
                      </button>
                      <button
                        type="button"
                        className={`favorite-toggle list-favorite${isFavorite(id) ? " is-favorite" : ""}`}
                        onClick={() => onToggleFavorite({ id, name })}
                        aria-pressed={isFavorite(id)}
                        aria-label={isFavorite(id)
                          ? `Poké Bola fechada. Clique para abrir e remover ${name.replace(/-/g, " ")} dos favoritos.`
                          : `Poké Bola aberta. Clique para fechar e favoritar ${name.replace(/-/g, " ")}.`}
                        title={isFavorite(id) ? "Poké Bola fechada — clique para desfavoritar" : "Poké Bola aberta — clique para favoritar"}
                      >
                        <FavoritePokeball isFavorite={isFavorite(id)} size={31} />
                      </button>
                      </>
                    );
                  })()}
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted empty-filter">{listMode === "favorites" ? "Você ainda não favoritou nenhum Pokémon. Use o coração nos cards ou nos detalhes para salvar seus preferidos." : "Nenhum Pokémon encontrado para esse elemento nesta aba."}</p>
          )}

          {visible < shown.length && (
            <button type="button" onClick={() => setVisible(visible + PAGE_SIZE)}>
              Mostrar mais
            </button>
          )}
        </>
      )}
    </section>
  );
}
