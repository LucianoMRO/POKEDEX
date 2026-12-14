interface FavoriteBallProps {
  /** Pokébola fechada representa um Pokémon salvo; aberta representa um Pokémon ainda não salvo. */
  isFavorite: boolean;
  size?: number;
}

/** Ícone de Pokébola em CSS, sem depender de imagem externa. */
export default function FavoriteBall({ isFavorite, size = 26 }: FavoriteBallProps) {
  return (
    <span
      className={`favorite-ball${isFavorite ? " is-closed" : " is-open"}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <span className="favorite-ball-top" />
      <span className="favorite-ball-bottom" />
      <span className="favorite-ball-band" />
      <span className="favorite-ball-center" />
    </span>
  );
}
