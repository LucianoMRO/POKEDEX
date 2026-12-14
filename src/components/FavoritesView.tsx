import { useRef } from "react";
import type { PokemonListItem } from "../types";
import PokemonGrid from "./PokemonGrid";

interface FavoritesViewProps {
  favorites: PokemonListItem[];
  typesById: Record<number, string[]>;
  onOpen: (name: string, element?: HTMLButtonElement) => void;
  onRemove: (pokemon: PokemonListItem) => void;
  onCompare: (pokemon: PokemonListItem) => void;
  isCompared: (id: number) => boolean;
  onAddTeam: (pokemon: PokemonListItem) => void;
  isInTeam: (id: number) => boolean;
  isFavorite: (id: number) => boolean;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
  backupNotice: string;
}

export default function FavoritesView({
  favorites, typesById, onOpen, onRemove, onCompare, isCompared, onAddTeam, isInTeam, isFavorite,
  onExportBackup, onImportBackup, backupNotice,
}: FavoritesViewProps) {
  const fileInput = useRef<HTMLInputElement>(null);

  return (
    <section className="list collection-page" aria-labelledby="bag-title">
      <div className="collection-hero">
        <div>
          <span className="section-kicker">SUA BIBLIOTECA PESSOAL</span>
          <h1 className="list-title" id="bag-title">Pokémon salvos</h1>
          <p className="list-description">Uma coleção feita por você. Seus favoritos ficam salvos neste dispositivo.</p>
        </div>
        <div className="collection-actions">
          <button type="button" className="backup-button" onClick={onExportBackup}>↓ Exportar backup</button>
          <button type="button" className="backup-button backup-import-button" onClick={() => fileInput.current?.click()}>↑ Importar backup</button>
          <input
            ref={fileInput}
            className="backup-file-input"
            type="file"
            accept="application/json,.json"
            aria-label="Selecionar arquivo de backup da Pokédex"
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              if (file) onImportBackup(file);
              event.currentTarget.value = "";
            }}
          />
        </div>
        <div className="collection-total"><strong>{favorites.length.toString().padStart(2, "0")}</strong><span>favoritos</span></div>
      </div>
      {backupNotice && <p className="action-notice" role="status">{backupNotice}</p>}

      {favorites.length > 0 ? (
        <PokemonGrid
          items={favorites}
          typesById={typesById}
          onOpen={onOpen}
          onToggleFavorite={onRemove}
          isFavorite={isFavorite}
          onToggleCompare={onCompare}
          isCompared={isCompared}
          onToggleTeam={onAddTeam}
          isInTeam={isInTeam}
        />
      ) : (
        <div className="empty-state collection-empty">
          <span className="empty-state-ball" aria-hidden="true"><i /></span>
          <span className="section-kicker">COMECE SUA COLEÇÃO</span>
          <h2>Seu espaço está esperando.</h2>
          <p>Guarde seus Pokémon preferidos e encontre todos aqui, sempre que voltar.</p>
          <button type="button" className="primary-button" onClick={() => onOpen("pikachu")}>Conhecer Pikachu <span aria-hidden="true">↗</span></button>
        </div>
      )}
    </section>
  );
}
