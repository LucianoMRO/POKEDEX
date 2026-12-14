import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import type { Pokemon, PokemonListItem } from "../types";
import { fetchPokemon, spriteUrl } from "../services/pokeapi";
import { getTypeInfo } from "../typeInfo";

interface CompareViewProps {
  items: PokemonListItem[];
  onRemove: (item: PokemonListItem) => void;
  onOpen: (name: string) => void;
  onBack: () => void;
}

const STAT_LABELS: Record<string, string> = {
  hp: "HP", attack: "Ataque", defense: "Defesa", "special-attack": "Ataque especial",
  "special-defense": "Defesa especial", speed: "Velocidade",
};

export default function CompareView({ items, onRemove, onOpen, onBack }: CompareViewProps) {
  const [details, setDetails] = useState<Pokemon[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    if (!items.length) { setDetails([]); return; }
    setLoading(true);
    setError(false);
    Promise.all(items.map((item) => fetchPokemon(item.name)))
      .then((result) => { if (active) setDetails(result); })
      .catch(() => { if (active) setError(true); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [items]);

  const totals = useMemo(() => details.map((pokemon) => pokemon.stats.reduce((sum, stat) => sum + stat.base_stat, 0)), [details]);

  if (!items.length) {
    return (
      <section className="tool-page">
        <div className="tool-page-heading"><span className="section-kicker">FERRAMENTA DE ANÁLISE</span><h1>Comparar Pokémon</h1><p>Compare atributos lado a lado para entender as diferenças entre suas escolhas.</p></div>
        <div className="empty-state"><span className="empty-state-icon">⇄</span><h2>Sua comparação começa no catálogo.</h2><p>Use o botão “Comparar” nos cards para adicionar até três Pokémon nesta área.</p><button type="button" className="primary-button" onClick={onBack}>Explorar catálogo <span aria-hidden="true">↗</span></button></div>
      </section>
    );
  }

  return (
    <section className="tool-page compare-page">
      <div className="tool-page-heading"><span className="section-kicker">FERRAMENTA DE ANÁLISE</span><h1>Comparação</h1><p>Uma leitura direta de tipos, atributos e poder base. Adicione até três Pokémon.</p></div>
      <div className="compare-toolbar"><span>{items.length} de 3 selecionados</span><button type="button" className="text-button" onClick={onBack}>Adicionar mais Pokémon <span aria-hidden="true">↗</span></button></div>
      {loading && <p className="status"><span className="spinner" aria-hidden="true" /> Preparando comparação...</p>}
      {error && <p className="status error">Não foi possível carregar os dados dos Pokémon. Tente novamente.</p>}
      {!loading && details.length > 0 && (
        <>
          <div className="compare-cards" style={{ "--compare-columns": details.length } as CSSProperties}>
            {details.map((pokemon, index) => (
              <article className="compare-card" key={pokemon.id}>
                <button type="button" className="compare-remove" onClick={() => onRemove(items[index])} aria-label={`Remover ${pokemon.name} da comparação`}>×</button>
                <span className="compare-number">#{String(pokemon.id).padStart(3, "0")}</span>
                <button type="button" className="compare-identity" onClick={() => onOpen(pokemon.name)}>
                  <img src={pokemon.sprites.other?.["official-artwork"]?.front_default ?? spriteUrl(pokemon.id)} alt={pokemon.name} />
                  <strong>{pokemon.name.replace(/-/g, " ")}</strong>
                </button>
                <div className="compare-types">{pokemon.types.map(({ type }) => <span key={type.name} style={{ "--type-color": getTypeInfo(type.name).color } as CSSProperties}>{getTypeInfo(type.name).label}</span>)}</div>
                <div className="compare-total"><strong>{totals[index]}</strong><span>total de atributos</span></div>
              </article>
            ))}
          </div>
          <div className="comparison-table-wrap" style={{ "--compare-columns": details.length } as CSSProperties}>
            <div className="comparison-title"><h2>Atributos base</h2><span>O maior valor de cada linha recebe destaque.</span></div>
            <div className="comparison-table">
              {details[0].stats.map((stat, statIndex) => {
                const values = details.map((pokemon) => pokemon.stats[statIndex]?.base_stat ?? 0);
                const best = Math.max(...values);
                return (
                  <div className="comparison-row" key={stat.stat.name}>
                    <div className="comparison-stat-label">{STAT_LABELS[stat.stat.name] ?? stat.stat.name}</div>
                    {values.map((value, index) => (
                      <div className={`comparison-value${value === best ? " is-best" : ""}`} key={`${items[index].id}-${stat.stat.name}`}>
                        <strong>{value}</strong><span className="comparison-track"><i style={{ width: `${Math.min((value / 255) * 100, 100)}%` }} /></span>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
