import { imagens } from "../api";
import { formatarNome, formatarNumero } from "../constantes";
import type { NoEvolucao } from "../types";
import Imagem from "./Imagem";

interface Props {
  no: NoEvolucao;
  atualId: number;
  onAbrir: (id: number) => void;
}

export default function ArvoreEvolucao({ no, atualId, onAbrir }: Props) {
  return (
    <div className="evo-no">
      <button
        type="button"
        className={`evo-card ${no.id === atualId ? "ativo" : ""}`}
        onClick={() => onAbrir(no.id)}
        aria-label={`Ver ${formatarNome(no.name)}`}
        aria-current={no.id === atualId ? "true" : undefined}
      >
        <Imagem src={imagens.frente(no.id)} alt="" pixel />
        <strong>{formatarNome(no.name)}</strong>
        <small>{formatarNumero(no.id)}</small>
      </button>

      {no.filhos.length > 0 && (
        <div className="evo-filhos">
          {no.filhos.map((filho) => (
            <div className="evo-ramo" key={filho.id}>
              <div className="evo-seta">
                <span aria-hidden="true">➜</span>
                {filho.requisito && <small>{filho.requisito}</small>}
              </div>
              <ArvoreEvolucao no={filho} atualId={atualId} onAbrir={onAbrir} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
