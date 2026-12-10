interface SiteFooterProps {
  variant: "landing" | "app";
  onStart?: () => void;
  onHome?: () => void;
  onCredits: () => void;
}

// Rodapé compartilhado com navegação, aviso de independência e atribuições.
export default function SiteFooter({ variant, onStart, onHome, onCredits }: SiteFooterProps) {
  return (
    <footer className="site-footer" id="sobre-footer">
      <div className="footer-main">
        <div className="footer-brand-block">
          <button type="button" className="footer-brand" onClick={onHome} aria-label="Voltar à tela inicial da Pokédex">Pokédex</button>
          <p>Explore Pokémon, descubra seus elementos e conheça suas características.</p>
          <span className="independent-note">Projeto independente, sem vínculo oficial com Nintendo ou The Pokémon Company.</span>
        </div>

        <nav className="footer-nav" aria-label="Links do rodapé">
          {variant === "landing" ? (
            <>
              <a href="#inicio">Início</a>
              <button type="button" onClick={onStart}>Explorar Pokédex</button>
            </>
          ) : (
            <>
              <a href="#busca">Buscar Pokémon</a>
              <a href="#lista-pokemon">Lista de Pokémon</a>
              <a href="#elementos">Filtrar por elemento</a>
              <a href="#topo">Voltar ao topo ↑</a>
            </>
          )}
          <button type="button" onClick={onCredits}>Créditos e direitos autorais</button>
        </nav>
      </div>

      <div className="footer-bottom">
        <p>Dados consultados pela <a href="https://pokeapi.co/" target="_blank" rel="noreferrer">PokéAPI</a>.</p>
        <p>Pokémon © 2026 Pokémon. © 1995–2026 Nintendo/Creatures Inc./GAME FREAK inc.</p>
        <p>Código original da aplicação © 2026 Luciano (@LucianoMRO), exceto conteúdos de terceiros.</p>
      </div>
    </footer>
  );
}
