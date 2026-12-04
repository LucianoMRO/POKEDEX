interface Props {
  total: number;
  favoritos: number;
}

export default function Topo({ total, favoritos }: Props) {
  return (
    <header className="topo">
      <img className="topo-logo" src="/pokedex.svg" alt="" width={64} height={64} />
      <p className="topo-etiqueta">POKÉDEX // NACIONAL</p>
      <h1>
        Poké<span>Dex</span>
      </h1>
      <p className="topo-subtitulo">
        Explore todos os Pokémon, veja estatísticas, fraquezas e linhas de evolução.
      </p>

      <ul className="topo-numeros" aria-label="Resumo">
        <li>
          <strong>{total || "—"}</strong>
          <span>Pokémon</span>
        </li>
        <li>
          <strong>9</strong>
          <span>Gerações</span>
        </li>
        <li>
          <strong>18</strong>
          <span>Tipos</span>
        </li>
        <li>
          <strong>{favoritos}</strong>
          <span>Favoritos</span>
        </li>
      </ul>
    </header>
  );
}
