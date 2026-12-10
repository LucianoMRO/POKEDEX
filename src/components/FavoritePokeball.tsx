interface FavoritePokeballProps {
  /** Fechada significa que o Pokémon está salvo; aberta significa que ainda não foi favoritado. */
  isFavorite: boolean;
  size?: number;
}

/** Ícone animado de Poké Bola para representar o estado do favorito. */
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
      {isFavorite ? (
        <g className="pokeball-closed">
          <circle cx="24" cy="24" r="18.5" fill="#f8fafc" stroke="#171321" strokeWidth="3" />
          <path d="M5.5 24a18.5 18.5 0 0 1 37 0H5.5Z" fill="#ef4444" />
          <path d="M5.5 24h37" fill="none" stroke="#171321" strokeWidth="5" />
          <circle cx="24" cy="24" r="7" fill="#f8fafc" stroke="#171321" strokeWidth="3" />
          <circle cx="24" cy="24" r="2.5" fill="#dbe4ee" />
        </g>
      ) : (
        <g className="pokeball-open">
          {/* Metade inferior: a concha branca continua aberta. */}
          <path
            d="M5.8 24a18.2 18.2 0 0 0 36.4 0v2.8c0 8.5-8.2 15.4-18.2 15.4S5.8 35.3 5.8 26.8V24Z"
            fill="#f8fafc"
            stroke="#171321"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path d="M6.2 24h35.6" stroke="#171321" strokeWidth="4.4" strokeLinecap="round" />
          <circle cx="24" cy="27.5" r="6.1" fill="#f8fafc" stroke="#171321" strokeWidth="2.8" />
          <circle cx="24" cy="27.5" r="2.1" fill="#cbd5e1" />
          {/* Tampa vermelha levantada: indica que a Poké Bola ainda está aberta. */}
          <g className="pokeball-lid" transform="rotate(-13 24 18)">
            <path
              d="M6.2 19a17.8 17.8 0 0 1 35.6 0v2.2H6.2V19Z"
              fill="#ef4444"
              stroke="#171321"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path d="M8 20.5h32" stroke="#171321" strokeWidth="2.2" strokeLinecap="round" />
          </g>
          <path d="M8.2 22.2 5.2 19.5M39.8 22.2l3-2.7" stroke="#171321" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}
