interface SiteHeaderProps {
  variant: "landing" | "app";
  onStart?: () => void;
  onHome?: () => void;
  onInfo?: () => void;
  onCredits: () => void;
}

// Cabeçalho compartilhado pela tela inicial e pela Pokédex.
export default function SiteHeader({ variant, onStart, onHome, onInfo, onCredits }: SiteHeaderProps) {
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
            <button type="button" className="site-nav-link" onClick={onCredits}>Créditos</button>
          </>
        ) : (
          <>
            <a href="#busca">Buscar</a>
            <a href="#lista-pokemon">Pokémon</a>
            <a href="#elementos">Elementos</a>
            <button type="button" className="site-nav-link" onClick={onCredits}>Créditos</button>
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
