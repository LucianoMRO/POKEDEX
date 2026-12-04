import { useCallback, useState } from "react";
import { useT } from "../i18n";
import Creditos from "./Creditos";
import SeletorIdioma from "./SeletorIdioma";

interface Props {
  total: number;
  favoritos: number;
  idioma: string;
  onIdioma: (codigo: string) => void;
}

export default function Topo({ total, favoritos, idioma, onIdioma }: Props) {
  const t = useT();
  const [infoAberta, setInfoAberta] = useState(false);
  const fecharInfo = useCallback(() => setInfoAberta(false), []);

  return (
    <header className="topo">
      <div className="topo-barra">
        <SeletorIdioma idioma={idioma} onIdioma={onIdioma} />
        <button
          type="button"
          className="btn"
          aria-haspopup="dialog"
          onClick={() => setInfoAberta(true)}
        >
          ℹ {t("Info")}
        </button>
      </div>
      {infoAberta && <Creditos onFechar={fecharInfo} />}
      <img className="topo-logo" src="/pokedex.svg" alt="" width={64} height={64} />
      <p className="topo-etiqueta">POKÉDEX // NACIONAL</p>
      <h1>
        Poké<span>Dex</span>
      </h1>
      <p className="topo-subtitulo">
        {t("Explore todos os Pokémon, veja estatísticas, fraquezas e linhas de evolução.")}
      </p>

      <ul className="topo-numeros" aria-label={t("Resumo")}>
        <li>
          <strong>{total || "—"}</strong>
          <span>{t("Pokémon")}</span>
        </li>
        <li>
          <strong>9</strong>
          <span>{t("Gerações")}</span>
        </li>
        <li>
          <strong>18</strong>
          <span>{t("Tipos")}</span>
        </li>
        <li>
          <strong>{favoritos}</strong>
          <span>{t("Favoritos")}</span>
        </li>
      </ul>
    </header>
  );
}
