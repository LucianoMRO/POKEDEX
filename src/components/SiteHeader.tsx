interface SiteHeaderProps {
  variant: "landing" | "app";
  // Qual página da Pokédex está aberta (só usado na variante "app").
  activeView?: "home" | "bag";
  // Quantos Pokémon estão favoritados (aparece ao lado de "Favoritos").
  favoritesCount?: number;
  onStart?: () => void;
  onHome?: () => void;
  onInfo?: () => void;
  onFavorites?: () => void;
  onPokedex?: () => void;
  onCredits?: () => void;
}

// Cabeçalho compartilhado pela tela inicial e pela Pokédex.
export default function SiteHeader({
  variant,
  activeView = "home",
  favoritesCount = 0,
  onStart,
  onHome,
  onInfo,
  onFavorites,
  onPokedex,
  onCredits,
}: SiteHeaderProps) {
  return (
    <header className="site-header" id="topo">
      <button type="button" className="site-brand" onClick={onHome} aria-label="Voltar à tela inicial da Pokédex">
        <span className="site-brand-ball" aria-hidden="true" />
        <span>Pokédex</span>
      </button>

      <nav className="site-nav" aria-label="Navegação principal">
        {variant === "landing" ? (
          <>
            <a href="#inicio">Início</a>
            <button type="button" className="site-nav-action" onClick={onStart}>Explorar Pokédex</button>
            {onCredits && <button type="button" className="site-nav-link" onClick={onCredits}>Créditos</button>}
          </>
        ) : (
          <>
            <button
              type="button"
              className={`site-nav-link${activeView === "home" ? " is-current" : ""}`}
              onClick={onPokedex}
              aria-current={activeView === "home" ? "page" : undefined}
            >
              Pokédex
            </button>
            <button
              type="button"
              className={`site-nav-link nav-favorites${activeView === "bag" ? " is-current" : ""}`}
              onClick={onFavorites}
              aria-current={activeView === "bag" ? "page" : undefined}
            >
              Favoritos
              <span className="nav-count" aria-label={`${favoritesCount} Pokémon favoritados`}>{favoritesCount}</span>
            </button>
          </>
        )}
      </nav>

      {variant === "app" && onInfo && (
        <button
          type="button"
          className="info-button"
          onClick={onInfo}
          aria-label="Informações sobre a Pokédex"
          title="Como usar a Pokédex?"
        >
          i
        </button>
      )}
    </header>
  );
}
