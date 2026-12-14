import { useState } from "react";
import type { CSSProperties } from "react";
import type { Pokemon } from "../types";
import { getTypeInfo } from "../typeInfo";
import { isAlternateForm } from "../services/pokeapi";
import EvolutionChain from "./EvolutionChain";
import FavoriteHeart from "./FavoriteHeart";

// Propriedades recebidas do App.
interface PokemonCardProps {
  pokemon: Pokemon;
  // Indica uma troca em andamento sem desmontar o card atual.
  loading: boolean;
  // Buscam o Pokémon de número anterior / seguinte.
  onPrevious: () => void;
  onNext: () => void;
  // Abre outro Pokémon (usado ao clicar em uma evolução).
  onSelect: (name: string) => void;
  // Fecha o painel de detalhes e retorna ao fundo padrão.
  onClose: () => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

// Nomes das estatísticas da API traduzidos para exibição.
const STAT_LABELS: Record<string, string> = {
  hp: "HP",
  attack: "Ataque",
  defense: "Defesa",
  "special-attack": "Atq. Esp.",
  "special-defense": "Def. Esp.",
  speed: "Velocidade",
};

// Maior valor base possível de uma estatística; usado para calcular a largura das barras.
const MAX_STAT = 255;

// Converte medidas da API (decímetros/hectogramas) para metros/quilos no formato brasileiro.
const formatMeasure = (value: number) => (value / 10).toLocaleString("pt-BR");

// Mostra todos os dados de um Pokémon: imagem, nome, número, tipos, medidas, habilidades e estatísticas.
export default function PokemonCard({ pokemon, loading, onPrevious, onNext, onSelect, onClose, isFavorite, onToggleFavorite }: PokemonCardProps) {
  // Controla se a imagem exibida é a versão Shiny.
  const [shiny, setShiny] = useState(false);

  // Imagem oficial (com alternativa para o sprite simples caso não exista).
  const artwork = pokemon.sprites.other?.["official-artwork"];
  const normalImage = artwork?.front_default ?? pokemon.sprites.front_default;
  const shinyImage = artwork?.front_shiny ?? pokemon.sprites.front_shiny;
  const image = shiny && shinyImage ? shinyImage : normalImage;

  // Formas alternativas (mega, Gmax, bonés...) são identificadas como tal.
  const isForm = isAlternateForm(pokemon.id);

  // A cor de destaque da interface é a cor do primeiro tipo do Pokémon.
  const accent = getTypeInfo(pokemon.types[0]?.type.name ?? "").color;
  const accentSecondary = getTypeInfo(pokemon.types[1]?.type.name ?? pokemon.types[0]?.type.name ?? "").color;

  return (
    <article
      className="card"
      aria-busy={loading}
      style={{ "--accent": accent, "--accent-secondary": accentSecondary } as CSSProperties}
    >
      <div className="card-top">
        <span className={isForm ? "number form" : "number"}>
          {isForm ? "Forma alternativa" : `#${String(pokemon.id).padStart(3, "0")}`}
        </span>
        <span className={`card-updating${loading ? " is-active" : ""}`} role="status" aria-live="polite">
          {loading && <><span className="mini-spinner" aria-hidden="true" /> Atualizando...</>}
        </span>
        <div className="card-actions">
          <button
            type="button"
            className={`favorite-toggle detail-favorite${isFavorite ? " is-favorite" : ""}`}
            onClick={onToggleFavorite}
            aria-pressed={isFavorite}
            aria-label={isFavorite ? `Remover ${pokemon.name} dos favoritos` : `Favoritar ${pokemon.name}`}
            title={isFavorite ? "Remover dos favoritos" : "Favoritar"}
          >
            <FavoriteHeart isFavorite={isFavorite} size={26} />
          </button>
          <button type="button" className="shiny-button" onClick={() => setShiny(!shiny)} disabled={!shinyImage}>
            {shiny ? "Ver normal" : "Ver Shiny"}
          </button>
          <button
            type="button"
            className="detail-close"
            onClick={onClose}
            aria-label={`Fechar detalhes de ${pokemon.name}`}
            title="Fechar detalhes"
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
      </div>

      <section className="pokemon-identity" aria-label="Identificação do Pokémon">
        <div className="screen">
          {image ? <img src={image} alt={`Imagem de ${pokemon.name}`} /> : <p>Sem imagem</p>}
        </div>
        <h2 className="name">{pokemon.name}</h2>
        {isForm && (
          <p className="form-note">
            Variação de <strong>{pokemon.species.name.replace(/-/g, " ")}</strong>
          </p>
        )}
        <ul className="types">
          {pokemon.types.map(({ type }) => {
            const info = getTypeInfo(type.name);
            return (
              <li key={type.name} className="type" style={{ background: info.color }}>
                {info.label}
              </li>
            );
          })}
        </ul>
      </section>

      <section className="pokemon-meta" aria-label="Informações e habilidades">
        <dl className="info">
          <div>
            <dt>Altura</dt>
            <dd>{formatMeasure(pokemon.height)} m</dd>
          </div>
          <div>
            <dt>Peso</dt>
            <dd>{formatMeasure(pokemon.weight)} kg</dd>
          </div>
        </dl>

        <h3 className="section-title">Habilidades</h3>
        <ul className="abilities">
          {pokemon.abilities.map(({ ability, is_hidden }) => (
            <li key={ability.name} className="ability">
              {ability.name.replace(/-/g, " ")}
              {is_hidden && " (oculta)"}
            </li>
          ))}
        </ul>
      </section>

      <section className="pokemon-stats" aria-label="Estatísticas do Pokémon">
        <h3 className="section-title">Estatísticas</h3>
        <div className="stats-panel">
          <ul className="stats">
            {pokemon.stats.map(({ stat, base_stat }) => (
              <li key={stat.name} className="stat">
                <span>{STAT_LABELS[stat.name] ?? stat.name}</span>
                <strong>{base_stat}</strong>
                <div className="bar">
                  <div className="bar-fill" style={{ width: `${Math.min((base_stat / MAX_STAT) * 100, 100)}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="evolutions">
        <h3 className="section-title">Evoluções</h3>
        <EvolutionChain speciesUrl={pokemon.species.url} currentName={pokemon.species.name} onSelect={onSelect} />
      </section>

      <nav className="pager">
        <button type="button" onClick={onPrevious} disabled={pokemon.id <= 1}>
          Anterior
        </button>
        <button type="button" onClick={onNext}>
          Próximo
        </button>
      </nav>
    </article>
  );
}
