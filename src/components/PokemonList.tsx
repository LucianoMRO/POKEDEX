import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { isAlternateForm, spriteUrl, fetchPokemonByType, fetchPokemonTypes } from "../services/pokeapi";
import { getTypeInfo, POKEMON_TYPES } from "../typeInfo";
import type { PokemonListItem } from "../types";
import FavoriteHeart from "./FavoriteHeart";

// Propriedades recebidas do App.
interface PokemonListProps {
  pokemons: PokemonListItem[];
  loading: boolean;
  error: boolean;
  onSelect: (name: string, element: HTMLButtonElement) => void;
  onToggleFavorite: (pokemon: PokemonListItem) => void;
  isFavorite: (id: number) => boolean;
  onTypeChange?: (type: string) => void;
  onTabChange?: (mode: "officials" | "forms") => void;
}

// Quantos Pokémon aparecem por vez.
const PAGE_SIZE = 6;

// Lista de Pokémon com abas para entradas oficiais/formas e filtro por elemento.
export default function PokemonList({ pokemons, loading, error, onSelect, onToggleFavorite, isFavorite, onTypeChange, onTabChange }: PokemonListProps) {
  const [listMode, setListMode] = useState<"officials" | "forms">("officials");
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
  const baseList = listMode === "forms" ? forms : officials;
  const typeIds = typePokemons ? new Set(typePokemons.map((pokemon) => pokemon.id)) : null;
  const shown = selectedType && typeIds ? baseList.filter((pokemon) => typeIds.has(pokemon.id)) : baseList;

  function selectTab(mode: "officials" | "forms") {
    setListMode(mode);
    setVisible(PAGE_SIZE);
    onTabChange?.(mode);
  }

  async function selectType(type: string) {
    const requestId = ++typeRequest.current;
    setSelectedType(type);
    onTypeChange?.(type);

    // Quando o filtro reduz muito a lista, não mantenha uma rolagem antiga perto do rodapé.
    // Deixa o seletor visível e o catálogo/rodapé seguem abaixo dele.
    const filterPanel = document.getElementById("elementos");
    if (filterPanel) {
      const targetTop = Math.max(0, window.scrollY + filterPanel.getBoundingClientRect().top - 112);
      window.scrollTo(0, targetTop);
    }
    setVisible(PAGE_SIZE);
    setTypeError(false);

    if (!type) {
      setTypePokemons(null);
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
      <div className="list-heading">
        <div className="list-heading-copy">
          <span className="catalog-kicker">POKÉDEX · EXPLORAÇÃO</span>
          <h2 className="list-title">Todos os Pokémon</h2>
          <p className="catalog-description">Encontre sua próxima descoberta. Explore espécies, compare tipos e abra cada card para ver os detalhes.</p>
        </div>
      </div>

      <div className="catalog-controls">
        <div className="tabs" aria-label="Categorias do catálogo">
          <button type="button" className="tab" aria-pressed={listMode === "officials"} onClick={() => selectTab("officials")}>
            Oficiais <span>{officials.length.toLocaleString("pt-BR")}</span>
          </button>
          <button type="button" className="tab" aria-pressed={listMode === "forms"} onClick={() => selectTab("forms")}>
            Formas alternativas <span>{forms.length.toLocaleString("pt-BR")}</span>
          </button>
        </div>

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
      </div>

      {listMode === "forms" && (
        <p className="muted forms-note">
          Variações de Pokémon oficiais, como megas, formas regionais, Gigantamax (Gmax), bonés e cosplays. A PokéAPI as
          trata como Pokémon à parte, com números a partir de 10001.
        </p>
      )}

      {loading && <p className="muted loading-message" aria-hidden="true">Carregando lista...</p>}
      {error && <p className="muted">Não foi possível carregar a lista de Pokémon.</p>}
      {typeLoading && <p className="muted filter-status" role="status">Buscando Pokémon do elemento {selectedTypeLabel}...</p>}
      {typeError && <p className="muted filter-status" role="alert">Não foi possível carregar esse elemento. Tente novamente.</p>}

      {!loading && !error && (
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
                        aria-label={isFavorite(id) ? `Remover ${name.replace(/-/g, " ")} dos favoritos` : `Favoritar ${name.replace(/-/g, " ")}`}
                        title={isFavorite(id) ? "Remover dos favoritos" : "Favoritar"}
                      >
                        <FavoriteHeart isFavorite={isFavorite(id)} size={24} />
                      </button>
                      </>
                    );
                  })()}
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted empty-filter">Nenhum Pokémon encontrado para esse elemento nesta aba.</p>
          )}

          {visible < shown.length && (
            <button
              type="button"
              className="load-more-button"
              onClick={() => setVisible((current) => Math.min(current + PAGE_SIZE, shown.length))}
            >
              Carregar mais
            </button>
          )}
        </>
      )}
    </section>
  );
}
