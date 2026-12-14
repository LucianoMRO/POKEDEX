import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import type { Pokemon, PokemonListItem } from "../types";
import { fetchPokemon, fetchTypeDamageRelations, spriteUrl } from "../services/pokeapi";
import { getTypeInfo, POKEMON_TYPES } from "../typeInfo";

interface TeamViewProps {
  items: PokemonListItem[];
  onRemove: (item: PokemonListItem) => void;
  onOpen: (name: string) => void;
  onBack: () => void;
}

interface TeamThreat {
  type: string;
  weak: string[];
  resistant: string[];
  immune: string[];
  strongestMultiplier: number;
}

function damageMultiplier(attackType: string, defendingTypes: string[], relations: Map<string, Awaited<ReturnType<typeof fetchTypeDamageRelations>>>): number {
  return defendingTypes.reduce((multiplier, defendingType) => {
    const relation = relations.get(defendingType);
    if (!relation) return multiplier;
    if (relation.noDamageFrom.includes(attackType)) return 0;
    if (relation.doubleDamageFrom.includes(attackType)) return multiplier * 2;
    if (relation.halfDamageFrom.includes(attackType)) return multiplier * 0.5;
    return multiplier;
  }, 1);
}

export default function TeamView({ items, onRemove, onOpen, onBack }: TeamViewProps) {
  const [details, setDetails] = useState<Pokemon[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [threats, setThreats] = useState<TeamThreat[]>([]);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisError, setAnalysisError] = useState(false);

  useEffect(() => {
    let active = true;
    if (!items.length) { setDetails([]); setLoading(false); setError(false); return; }
    setLoading(true);
    setError(false);
    Promise.all(items.map((item) => fetchPokemon(item.name)))
      .then((result) => { if (active) setDetails(result); })
      .catch(() => { if (active) setError(true); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [items]);

  useEffect(() => {
    let active = true;
    if (!details.length) { setThreats([]); setAnalysisLoading(false); setAnalysisError(false); return; }
    const defendingTypes = Array.from(new Set(details.flatMap((pokemon) => pokemon.types.map(({ type }) => type.name))));
    setAnalysisLoading(true);
    setAnalysisError(false);
    Promise.all(defendingTypes.map(async (type) => [type, await fetchTypeDamageRelations(type)] as const))
      .then((entries) => {
        const relations = new Map(entries);
        const result = POKEMON_TYPES.map((attackType): TeamThreat => {
          const weak: string[] = [];
          const resistant: string[] = [];
          const immune: string[] = [];
          let strongestMultiplier = 1;
          details.forEach((pokemon) => {
            const multiplier = damageMultiplier(attackType, pokemon.types.map(({ type }) => type.name), relations);
            strongestMultiplier = Math.max(strongestMultiplier, multiplier);
            if (multiplier > 1) weak.push(pokemon.name);
            else if (multiplier === 0) immune.push(pokemon.name);
            else if (multiplier < 1) resistant.push(pokemon.name);
          });
          return { type: attackType, weak, resistant, immune, strongestMultiplier };
        });
        result.sort((a, b) => b.weak.length - a.weak.length || b.strongestMultiplier - a.strongestMultiplier);
        if (active) setThreats(result.filter((item) => item.weak.length > 0));
      })
      .catch(() => { if (active) { setThreats([]); setAnalysisError(true); } })
      .finally(() => { if (active) setAnalysisLoading(false); });
    return () => { active = false; };
  }, [details]);

  const typeSummary = useMemo(() => {
    const counts: Record<string, number> = {};
    details.forEach((pokemon) => pokemon.types.forEach(({ type }) => { counts[type.name] = (counts[type.name] ?? 0) + 1; }));
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [details]);

  const criticalThreats = threats.filter((threat) => threat.weak.length >= 2).slice(0, 6);

  return (
    <section className="tool-page team-page">
      <div className="tool-page-heading"><span className="section-kicker">PLANEJADOR DE EQUIPE</span><h1>Monte seu time</h1><p>Crie uma equipe de até seis Pokémon. Sua seleção fica salva neste dispositivo.</p></div>
      <div className="team-overview">
        <div className="team-count"><strong>{String(items.length).padStart(2, "0")}</strong><span>/ 06 Pokémon</span></div>
        <div className="team-overview-copy"><strong>{items.length === 6 ? "Equipe completa" : `${6 - items.length} espaço(s) disponível(is)`}</strong><span>Combine funções e tipos para criar uma equipe mais versátil.</span></div>
        <button type="button" className="text-button" onClick={onBack}>Adicionar Pokémon <span aria-hidden="true">↗</span></button>
      </div>
      {loading && <p className="status"><span className="spinner" aria-hidden="true" /> Carregando sua equipe...</p>}
      {error && <p className="status error">Alguns dados não puderam ser carregados. Tente novamente.</p>}
      <div className="team-grid">
        {details.map((pokemon) => (
          <article className="team-member" key={pokemon.id}>
            <button type="button" className="team-remove" onClick={() => onRemove({ id: pokemon.id, name: pokemon.name })} aria-label={`Remover ${pokemon.name} da equipe`}>×</button>
            <span className="compare-number">#{String(pokemon.id).padStart(3, "0")}</span>
            <button type="button" className="team-member-open" onClick={() => onOpen(pokemon.name)}>
              <img src={pokemon.sprites.other?.["official-artwork"]?.front_default ?? spriteUrl(pokemon.id)} alt={pokemon.name} loading="lazy" />
              <strong>{pokemon.name.replace(/-/g, " ")}</strong>
            </button>
            <div className="compare-types">{pokemon.types.map(({ type }) => <span key={type.name} style={{ "--type-color": getTypeInfo(type.name).color } as CSSProperties}>{getTypeInfo(type.name).label}</span>)}</div>
            <span className="team-power">{pokemon.stats.reduce((sum, stat) => sum + stat.base_stat, 0)} <small>BST</small></span>
          </article>
        ))}
        {Array.from({ length: Math.max(0, 6 - details.length) }, (_, index) => (
          <button type="button" className="team-slot" key={`empty-${index}`} onClick={onBack}>
            <span>＋</span><strong>Adicionar Pokémon</strong><small>Espaço {details.length + index + 1}</small>
          </button>
        ))}
      </div>
      {items.length > 0 && details.length > 0 && (
        <div className="team-analysis">
          <div className="comparison-title"><h2>Composição da equipe</h2><span>Distribuição dos tipos entre seus Pokémon.</span></div>
          <div className="team-type-list">
            {typeSummary.map(([type, count]) => (
              <div className="team-type-item" key={type}>
                <span style={{ color: getTypeInfo(type).color }}>{getTypeInfo(type).label}</span>
                <div><i style={{ width: `${(count / details.length) * 100}%`, background: getTypeInfo(type).color }} /></div>
                <strong>{count}</strong>
              </div>
            ))}
          </div>
          <div className="team-threat-section">
            <div className="comparison-title"><h3>Ameaças em comum</h3><span>Tipos que atingem mais de um integrante com dano super eficaz.</span></div>
            {analysisLoading && <p className="team-note">Analisando as relações defensivas dos tipos...</p>}
            {analysisError && <p className="team-note">Não foi possível calcular a cobertura defensiva agora.</p>}
            {!analysisLoading && !analysisError && criticalThreats.length > 0 && (
              <div className="team-threat-list">
                {criticalThreats.map((threat) => (
                  <div className="team-threat-row" key={threat.type}>
                    <span className="team-threat-type" style={{ "--type-color": getTypeInfo(threat.type).color } as CSSProperties}>{getTypeInfo(threat.type).label}</span>
                    <div className="team-threat-members">{threat.weak.map((name) => <span key={name}>{name.replace(/-/g, " ")}</span>)}</div>
                    <strong>{threat.weak.length}/{details.length}</strong>
                  </div>
                ))}
              </div>
            )}
            {!analysisLoading && !analysisError && criticalThreats.length === 0 && (
              <p className="team-note">Nenhum tipo atinge dois ou mais integrantes com dano super eficaz. Isso não substitui uma análise de golpes e habilidades.</p>
            )}
          </div>
        </div>
      )}
      {!items.length && <div className="empty-state team-empty"><span className="empty-state-icon">✦</span><h2>Uma equipe começa com uma escolha.</h2><p>Adicione Pokémon pelo botão “Meu time” nos cards do catálogo.</p><button type="button" className="primary-button" onClick={onBack}>Explorar Pokémon <span aria-hidden="true">↗</span></button></div>}
    </section>
  );
}
