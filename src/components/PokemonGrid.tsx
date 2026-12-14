import type { CSSProperties } from "react";
import { isAlternateForm, spriteUrl } from "../services/pokeapi";
import { getTypeInfo } from "../typeInfo";
import type { PokemonListItem } from "../types";
import FavoriteBall from "./FavoriteBall";

interface PokemonGridProps {
  items: PokemonListItem[];
  typesById: Record<number, string[]>;
  onOpen: (name: string, element: HTMLButtonElement) => void;
  onToggleFavorite: (pokemon: PokemonListItem) => void;
  isFavorite: (id: number) => boolean;
  onToggleCompare?: (pokemon: PokemonListItem) => void;
  isCompared?: (id: number) => boolean;
  onToggleTeam?: (pokemon: PokemonListItem) => void;
  isInTeam?: (id: number) => boolean;
  showTools?: boolean;
}

/** Shared card grid used by the catalogue, favorites, comparison and team entry points. */
export default function PokemonGrid({
  items,
  typesById,
  onOpen,
  onToggleFavorite,
  isFavorite,
  onToggleCompare,
  isCompared = () => false,
  onToggleTeam,
  isInTeam = () => false,
  showTools = true,
}: PokemonGridProps) {
  return (
    <ul className="grid">
      {items.map(({ id, name }) => {
        const label = name.replace(/-/g, " ");
        const types = typesById[id] ?? [];
        const infos = types.map(getTypeInfo);
        const primary = infos[0];
        const secondary = infos[1];
        const style = primary
          ? ({ "--pokemon-type": primary.color, "--pokemon-type-secondary": secondary?.color ?? primary.color } as CSSProperties)
          : undefined;
        const typeLabel = infos.map((item) => item.label).join(" + ");
        const favorite = isFavorite(id);
        const compared = isCompared(id);
        const inTeam = isInTeam(id);

        return (
          <li key={id} className="pokemon-list-entry">
            <button
              type="button"
              className={`list-item${types.length > 1 ? " dual-type" : ""}`}
              style={style}
              onClick={(event) => onOpen(name, event.currentTarget)}
              title={typeLabel ? `${label} — ${typeLabel}` : label}
            >
              <span className="list-number">{isAlternateForm(id) ? "FORMA" : `#${String(id).padStart(3, "0")}`}</span>
              <span className="list-art" aria-hidden="true">
                <img
                  src={spriteUrl(id)}
                  alt=""
                  loading="lazy"
                  onError={(event) => { event.currentTarget.style.visibility = "hidden"; }}
                />
              </span>
              <span className="list-name">{label}</span>
              <span className="list-type-group" aria-label={typeLabel ? `Tipos: ${typeLabel}` : "Tipos indisponíveis"}>
                {infos.length ? infos.map((info) => (
                  <span key={info.label} className="list-type" style={{ "--type-color": info.color } as CSSProperties}>{info.label}</span>
                )) : <span className="list-type type-loading">Tipo</span>}
              </span>
              {types.length > 1 && <span className="list-type-count">TIPO DUPLO</span>}
              <span className="card-open-cue">Ver ficha <span aria-hidden="true">↗</span></span>
            </button>

            <button
              type="button"
              className={`favorite-toggle list-favorite${favorite ? " is-favorite" : ""}`}
              onClick={() => onToggleFavorite({ id, name })}
              aria-pressed={favorite}
              aria-label={favorite ? `Remover ${label} dos favoritos` : `Favoritar ${label}`}
              title={favorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}
            >
              <FavoriteBall isFavorite={favorite} size={23} />
            </button>

            {showTools && (onToggleCompare || onToggleTeam) && (
              <div className="tile-tools" aria-label={`Ações para ${label}`}>
                {onToggleCompare && (
                  <button
                    type="button"
                    className={`tile-tool${compared ? " is-selected" : ""}`}
                    onClick={() => onToggleCompare({ id, name })}
                    aria-pressed={compared}
                    title={compared ? "Remover da comparação" : "Adicionar à comparação"}
                  >
                    <span aria-hidden="true">⇄</span><span>{compared ? "Comparando" : "Comparar"}</span>
                  </button>
                )}
                {onToggleTeam && (
                  <button
                    type="button"
                    className={`tile-tool${inTeam ? " is-selected" : ""}`}
                    onClick={() => onToggleTeam({ id, name })}
                    aria-pressed={inTeam}
                    title={inTeam ? "Remover do time" : "Adicionar ao time"}
                  >
                    <span aria-hidden="true">{inTeam ? "✓" : "+"}</span><span>{inTeam ? "No time" : "Meu time"}</span>
                  </button>
                )}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
