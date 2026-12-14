interface FavoritePokeballProps {
  /** Fechada significa que o Pokémon está salvo; aberta significa que ainda não foi favoritado. */
  isFavorite: boolean;
  size?: number;
}

/**
 * Ícone animado de Poké Bola para representar o estado do favorito.
 * É sempre o mesmo desenho: a casca branca nunca some e nunca muda de cor.
 * Só a tampa vermelha se move — gira numa dobradiça na borda esquerda, feito
 * uma tampa de verdade abrindo — e a luz do centro pisca pelas cores dos tipos
 * elementais no instante da troca, como a Poké Bola abrindo/fechando no anime.
 */
export default function FavoritePokeball({ isFavorite, size = 34 }: FavoritePokeballProps) {
  return (
    <svg
      className={`favorite-pokeball ${isFavorite ? "is-closed" : "is-open"}`}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      role="img"
      aria-hidden="true"
      focusable="false"
    >
      {/* Casca branca: círculo inteiro, sempre visível e sempre branco. */}
      <circle cx="24" cy="24" r="18.5" fill="#f8fafc" stroke="#171321" strokeWidth="3" />

      {/* Tampa vermelha: a única parte que se mexe, girando pela própria borda esquerda. */}
      <path
        className="pokeball-lid"
        d="M5.5 24a18.5 18.5 0 0 1 37 0H5.5Z"
        fill="#ef4444"
        stroke="#171321"
        strokeWidth="3"
        strokeLinejoin="round"
      />

      {/* Faixa preta central, sempre no mesmo lugar por baixo da tampa. */}
      <path d="M5.5 24h37" stroke="#171321" strokeWidth="4.4" strokeLinecap="round" />

      {/* Botão do centro: aro fixo + luz interna que pisca pelas cores elementais ao trocar de estado. */}
      <circle cx="24" cy="24" r="7" fill="#f8fafc" stroke="#171321" strokeWidth="3" />
      <circle className="pokeball-light" cx="24" cy="24" r="2.6" fill="#dbe4ee" />
    </svg>
  );
}
