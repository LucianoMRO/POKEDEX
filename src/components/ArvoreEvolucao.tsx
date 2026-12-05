// Árvore da linha de evolução (inclui evoluções ramificadas), clicável para trocar de Pokémon.
import { imagens } from "../api";
import { formatarNome, formatarNumero } from "../constantes";
import type { NoEvolucao } from "../types";
import { useT } from "../i18n";
import Imagem from "./Imagem";
import Particulas from "./Particulas";

// "Nv. 16 · de dia" -> cada parte é traduzida separadamente
function requisitoTraduzido(requisito: string, t: ReturnType<typeof useT>): string {
  return requisito
    .split(" · ")
    .map((parte) => {
      const nivel = /^Nv\. (\d+)$/.exec(parte);
      return nivel ? t("Nv. {0}", nivel[1]) : t(parte);
    })
    .join(" · ");
}

// Nó da árvore, Pokémon aberto agora e função de abrir outro.
interface Props {
  no: NoEvolucao;
  atualId: number;
  tipo?: string;
  onAbrir: (id: number) => void;
}

// Desenha o Pokémon do nó e, de forma recursiva, as evoluções dele.
export default function ArvoreEvolucao({ no, atualId, tipo, onAbrir }: Props) {
  const t = useT();

  return (
    <div className="evo-no">
      <button
        type="button"
        className={`evo-card ${no.id === atualId ? "ativo" : ""}`}
        onClick={() => onAbrir(no.id)}
        aria-label={t("Ver {0}", formatarNome(no.name))}
        aria-current={no.id === atualId ? "true" : undefined}
      >
        {no.id === atualId && <Particulas tipo={tipo} n={8} />}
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
                {filho.requisito && <small>{requisitoTraduzido(filho.requisito, t)}</small>}
              </div>
              <ArvoreEvolucao no={filho} atualId={atualId} tipo={tipo} onAbrir={onAbrir} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
