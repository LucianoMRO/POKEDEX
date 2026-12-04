import { memo } from "react";
import { imagens } from "../api";
import { estiloTipos, formatarNome, formatarNumero } from "../constantes";
import { useT } from "../i18n";
import Imagem from "./Imagem";
import TipoBadge from "./TipoBadge";

interface Props {
  id: number;
  nome: string;
  tipos: string[] | undefined;
  favorito: boolean;
  onAbrir: (id: number) => void;
  onAlternar: (id: number) => void;
}

function PokemonCard({ id, nome, tipos, favorito, onAbrir, onAlternar }: Props) {
  const t = useT();
  const nomeFormatado = formatarNome(nome);

  return (
    <li className="card" style={estiloTipos(tipos)}>
      <button
        type="button"
        className="card-abrir"
        onClick={() => onAbrir(id)}
        aria-label={t("Ver detalhes de {0}, {1}", nomeFormatado, formatarNumero(id))}
      >
        <span className="card-numero">{formatarNumero(id)}</span>
        <Imagem className="card-imagem" src={imagens.arte(id)} alt="" />
        <span className="card-nome">{nomeFormatado}</span>
        <span className="card-tipos">
          {tipos ? (
            tipos.map((t) => <TipoBadge key={t} tipo={t} pequeno />)
          ) : (
            <span className="tipo-espaco" />
          )}
        </span>
      </button>

      <button
        type="button"
        className={`card-fav ${favorito ? "ativo" : ""}`}
        aria-pressed={favorito}
        aria-label={
          favorito
            ? t("Remover {0} dos favoritos", nomeFormatado)
            : t("Adicionar {0} aos favoritos", nomeFormatado)
        }
        onClick={() => onAlternar(id)}
      >
        {favorito ? "♥" : "♡"}
      </button>
    </li>
  );
}

export default memo(PokemonCard);
