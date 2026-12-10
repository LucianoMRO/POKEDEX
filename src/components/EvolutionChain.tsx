import { Fragment, useEffect, useState } from "react";
import { fetchEvolutions, spriteUrl } from "../services/pokeapi";
import type { PokemonListItem } from "../types";

interface EvolutionChainProps {
  // URL da espécie (vem no JSON do Pokémon); leva até a cadeia de evolução.
  speciesUrl: string;
  // Nome da espécie atual (não o nome de uma forma alternativa).
  currentName: string;
  // Chamada ao clicar em uma evolução.
  onSelect: (name: string) => void;
}

// Mostra a linha evolutiva sem desmontar a cadeia a cada troca de Pokémon.
export default function EvolutionChain({ speciesUrl, currentName, onSelect }: EvolutionChainProps) {
  const [stages, setStages] = useState<PokemonListItem[][] | null>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError(false);

    fetchEvolutions(speciesUrl)
      .then((data) => {
        if (ignore) return;
        setStages(data);
      })
      .catch(() => {
        if (!ignore) setError(true);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [speciesUrl]);

  // Se a troca é para outra etapa da mesma cadeia, mantemos os botões visíveis
  // e apenas movemos o destaque. Para outra família, evitamos mostrar dados antigos.
  const belongsToCurrentChain = stages?.some((stage) => stage.some((item) => item.name === currentName)) ?? false;

  if (!belongsToCurrentChain && loading) {
    return (
      <p className="muted evolution-loading" role="status">
        <span className="mini-spinner" aria-hidden="true" /> Atualizando evoluções...
      </p>
    );
  }
  if (!belongsToCurrentChain && error) return <p className="muted">Não foi possível carregar as evoluções.</p>;
  if (!stages || !belongsToCurrentChain) return <p className="muted">Carregando evoluções...</p>;
  if (stages.length < 2) return <p className="muted">Este Pokémon não evolui.</p>;

  return (
    <div className="evolution-chain" aria-busy={loading}>
      {stages.map((stage, index) => (
        <Fragment key={index}>
          {index > 0 && <span className="arrow">▶</span>}
          <div className="stage">
            {stage.map(({ id, name }) => (
              <button
                key={id}
                type="button"
                className={name === currentName ? "evo current" : "evo"}
                aria-current={name === currentName ? "step" : undefined}
                onClick={() => onSelect(name)}
              >
                <img src={spriteUrl(id)} alt="" loading="lazy" />
                <span>{name.replace(/-/g, " ")}</span>
              </button>
            ))}
          </div>
        </Fragment>
      ))}
    </div>
  );
}
