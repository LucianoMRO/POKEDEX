import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { spriteUrl, fetchPokemonTypes } from "../services/pokeapi";
import { getTypeInfo, POKEMON_TYPES } from "../typeInfo";
import type { Pokemon, PokemonListItem } from "../types";
import FavoriteHeart from "./FavoriteHeart";
import PokemonCard from "./PokemonCard";

interface BackpackProps {
  favorites: PokemonListItem[];
  selectedPokemon: Pokemon | null;
  detailsActive: boolean;
  detailLoading: boolean;
  detailError: string;
  onOpen: (name: string) => void;
  onClosePokemon: () => void;
  onSelectEvolution: (name: string) => void;
  onRemove: (pokemon: PokemonListItem) => void;
  onToggleSelectedFavorite: () => void;
  isFavorite: (id: number) => boolean;
  onBack: () => void;
  onAddressChange?: (fragment: string, pageTitle: string) => void;
}

// Favoritos usam os mesmos cards do catálogo e permitem buscar/filtrar sem sair da página.
export default function Backpack({
  favorites,
  selectedPokemon,
  detailsActive,
  detailLoading,
  detailError,
  onOpen,
  onClosePokemon,
  onSelectEvolution,
  onRemove,
  onToggleSelectedFavorite,
  isFavorite,
  onBack,
  onAddressChange,
}: BackpackProps) {
  const [pokemonTypes, setPokemonTypes] = useState<Record<number, string[]>>({});
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState("");
  const [detailScrollRequest, setDetailScrollRequest] = useState(0);
  const [visibleFavorites, setVisibleFavorites] = useState(6);
  const total = favorites.length;
  const pageSize = 6;

  useEffect(() => {
    let active = true;
    fetchPokemonTypes(POKEMON_TYPES)
      .then((map) => { if (active) setPokemonTypes(map); })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  // Ao abrir um Pokémon pela grade de favoritos, leva o painel diretamente à área
  // visível. A rolagem é instantânea e não é repetida ao trocar de evolução.
  useEffect(() => {
    if (!detailsActive || detailScrollRequest === 0) return;

    const frame = window.requestAnimationFrame(() => {
      const panel = document.getElementById("favorites-details");
      if (!panel) return;
      const panelTop = window.scrollY + panel.getBoundingClientRect().top;
      const targetTop = Math.max(0, panelTop - 110);
      window.scrollTo(0, targetTop);
    });

    return () => window.cancelAnimationFrame(frame);
  }, [detailsActive, detailScrollRequest]);

  const filteredFavorites = useMemo(() => {
    const normalizedQuery = searchTerm.trim().toLocaleLowerCase("pt-BR");
    return favorites.filter(({ id, name }) => {
      const matchesSearch = !normalizedQuery
        || name.replace(/-/g, " ").toLocaleLowerCase("pt-BR").includes(normalizedQuery)
        || String(id).includes(normalizedQuery.replace(/^#/, ""));
      const matchesType = !selectedType || (pokemonTypes[id] ?? []).includes(selectedType);
      return matchesSearch && matchesType;
    });
  }, [favorites, pokemonTypes, searchTerm, selectedType]);

  function keepFavoritesFiltersVisible() {
    const controls = document.getElementById("favorites-controls");
    if (controls) {
      const targetTop = Math.max(0, window.scrollY + controls.getBoundingClientRect().top - 112);
      window.scrollTo(0, targetTop);
    }
  }

  function handleSearchChange(value: string) {
    setVisibleFavorites(pageSize);
    setSearchTerm(value);
    keepFavoritesFiltersVisible();
    onAddressChange?.(value.trim() ? "favoritos-busca" : "favoritos", value.trim() ? "Busca nos favoritos" : "Favoritos");
  }

  function handleTypeChange(value: string) {
    setVisibleFavorites(pageSize);
    setSelectedType(value);
    keepFavoritesFiltersVisible();
    const fragment = value ? `favoritos-elemento-${value}` : "favoritos";
    const title = value ? `Favoritos • ${getTypeInfo(value).label}` : "Favoritos";
    onAddressChange?.(fragment, title);
  }

  function clearFilters() {
    setVisibleFavorites(pageSize);
    setSearchTerm("");
    setSelectedType("");
    keepFavoritesFiltersVisible();
    onAddressChange?.("favoritos", "Favoritos");
  }

  return (
    <section className="favorites-page" id="favoritos" aria-labelledby="favorites-title">
      <header className="favorites-intro">
        <h1 className="favorites-title" id="favorites-title">Meus Favoritos</h1>
        <p className="muted">
          {total === 0
            ? "Seus Pokémon favoritos aparecerão aqui."
            : `${total} ${total === 1 ? "Pokémon favorito" : "Pokémon favoritos"}`}
        </p>
      </header>

      <div className="favorites-controls" id="favorites-controls" aria-label="Buscar e filtrar favoritos">
        <label className="favorites-search-wrap" htmlFor="favorites-search">
          <span>Buscar Pokémon</span>
          <input
            id="favorites-search"
            type="search"
            value={searchTerm}
            onChange={(event) => handleSearchChange(event.target.value)}
            placeholder="Nome ou número do Pokémon"
            autoComplete="off"
          />
        </label>
        <label className="favorites-type-wrap" htmlFor="favorites-type">
          <span>Filtrar por elemento</span>
          <select id="favorites-type" value={selectedType} onChange={(event) => handleTypeChange(event.target.value)}>
            <option value="">Todos os elementos</option>
            {POKEMON_TYPES.map((type) => (
              <option key={type} value={type}>{getTypeInfo(type).label}</option>
            ))}
          </select>
        </label>
        {(searchTerm || selectedType) && (
          <button type="button" className="favorites-clear" onClick={clearFilters}>Limpar filtros</button>
        )}
      </div>

      {total > 0 && (searchTerm || selectedType) && (
        <p className="favorites-result-count" role="status">
          {filteredFavorites.length} de {total} Pokémon encontrados.
        </p>
      )}

      {/* Painel em uma posição fixa da página: clicar em uma evolução atualiza os dados,
          mas não move o painel para outro card nem altera a posição da grade. */}
      {(selectedPokemon || detailsActive) && (
        <div className="favorites-details-panel" id="favorites-details">
          {selectedPokemon ? (
            <PokemonCard
              pokemon={selectedPokemon}
              loading={detailLoading}
              onPrevious={() => onSelectEvolution(String(selectedPokemon.id - 1))}
              onNext={() => onSelectEvolution(String(selectedPokemon.id + 1))}
              onSelect={onSelectEvolution}
              onClose={onClosePokemon}
              isFavorite={isFavorite(selectedPokemon.id)}
              onToggleFavorite={onToggleSelectedFavorite}
            />
          ) : detailLoading ? (
            <div className="favorites-detail-status" role="status">
              <span className="spinner" aria-hidden="true" /> Carregando informações do Pokémon...
            </div>
          ) : detailError ? (
            <div className="favorites-detail-status error" role="alert">{detailError}</div>
          ) : null}
        </div>
      )}

      {filteredFavorites.length > 0 || selectedPokemon !== null || detailsActive ? (
        <ul className="grid favorites-catalog-grid">
          {filteredFavorites.slice(0, visibleFavorites).map(({ id, name }) => {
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
            const label = name.replace(/-/g, " ");
            return (
                <li className="pokemon-list-entry" key={id}>
                  <button
                    type="button"
                    className={types.length > 1 ? "list-item dual-type" : "list-item"}
                    style={cardStyle}
                    onClick={() => {
                      setDetailScrollRequest((request) => request + 1);
                      onOpen(name);
                    }}
                    title={typeDescription ? `${label} — ${typeDescription}` : label}
                  >
                    <span className="list-art" aria-hidden="true">
                      <img src={spriteUrl(id)} alt="" loading="lazy" onError={(event) => (event.currentTarget.style.visibility = "hidden")} />
                    </span>
                    <span className="list-number">{id > 10000 ? "Forma" : `#${String(id).padStart(3, "0")}`}</span>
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
                    <span className="list-name">{label}</span>
                  </button>
                  <button
                    type="button"
                    className="favorite-toggle list-favorite is-favorite"
                    onClick={() => onRemove({ id, name })}
                    aria-pressed="true"
                    aria-label={`Remover ${label} dos favoritos`}
                    title="Remover dos favoritos"
                  >
                    <FavoriteHeart isFavorite size={24} />
                  </button>
                </li>
            );
          })}
        </ul>
      ) : (
        <div className="favorites-empty">
          <span className="favorites-empty-ball" aria-hidden="true" />
          {total === 0 ? (
            <>
              <p>Você ainda não tem Pokémon favoritos.</p>
              <p className="muted">Explore a Pokédex e toque no ícone de favorito para adicionar Pokémon aqui.</p>
              <button type="button" onClick={onBack}>Explorar a Pokédex</button>
            </>
          ) : (
            <>
              <p>Nenhum Pokémon encontrado com esses filtros.</p>
              <p className="muted">Tente outro nome, número ou elemento.</p>
              <button type="button" onClick={clearFilters}>Limpar filtros</button>
            </>
          )}
        </div>
      )}

      {filteredFavorites.length > visibleFavorites && (
        <button
          type="button"
          className="load-more-button favorites-load-more"
          onClick={() => setVisibleFavorites((current) => Math.min(current + pageSize, filteredFavorites.length))}
        >
          Carregar mais
        </button>
      )}
    </section>
  );
}
