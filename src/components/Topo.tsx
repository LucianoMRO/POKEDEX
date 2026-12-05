// Cabeçalho do site (menu, idioma, Info) e o bloco de apresentação com logo, título e números do resumo.
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { useT } from "../i18n";
import Creditos from "./Creditos";
import SeletorIdioma from "./SeletorIdioma";

// Dados e ações que a página principal passa para o topo.
interface Props {
  total: number;
  favoritos: number;
  idioma: string;
  onIdioma: (codigo: string) => void;
  soFavoritos: boolean;
  onFavoritos: () => void;
  onAleatorio: () => void;
}

// Número que "sobe" até o valor final (respeita "reduzir movimento": vira instantâneo).
function Contador({ valor }: { valor: number }) {
  const [exibido, setExibido] = useState(0);
  const atual = useRef(0);

  useEffect(() => {
    const inicio = atual.current;
    const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duracao = reduzido ? 1 : 900;
    const t0 = performance.now();
    let quadro = 0;

    const passo = (agora: number) => {
      const p = Math.min((agora - t0) / duracao, 1);
      const suave = 1 - Math.pow(1 - p, 3);
      atual.current = Math.round(inicio + (valor - inicio) * suave);
      setExibido(atual.current);
      if (p < 1) quadro = requestAnimationFrame(passo);
    };

    quadro = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(quadro);
  }, [valor]);

  return <>{exibido}</>;
}

// Cor e posição (variáveis CSS) de cada número do resumo.
function estiloNumero(cor: string, indice: number): CSSProperties {
  return { "--c": cor, "--i": indice } as CSSProperties;
}

// Desenha o menu fixo, o bloco de apresentação e o modal de créditos (Info).
export default function Topo({ total, favoritos, idioma, onIdioma, soFavoritos, onFavoritos, onAleatorio }: Props) {
  const t = useT();
  const [infoAberta, setInfoAberta] = useState(false);
  const fecharInfo = useCallback(() => setInfoAberta(false), []);
  const irParaBusca = () => document.querySelector(".filtros")?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <>
      <header className="site-header">
        <div className="site-header-in">
          <button type="button" className="marca" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
            <img src="/pokedex.svg" alt="" width={34} height={34} />
            <span>Poké<b>Dex</b></span>
          </button>
          <nav className="site-nav" aria-label={t("Principal")}>
            <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>{t("Início")}</button>
            <button type="button" onClick={irParaBusca}>{t("Buscar")}</button>
            <button type="button" className={soFavoritos ? "ativo" : ""} aria-pressed={soFavoritos} onClick={() => { onFavoritos(); irParaBusca(); }}>
              ♥ {t("Favoritos")} <em>{favoritos}</em>
            </button>
            <button type="button" onClick={onAleatorio}>{t("Aleatório")}</button>
          </nav>
          <div className="site-acoes">
            <SeletorIdioma idioma={idioma} onIdioma={onIdioma} />
            <button type="button" className="btn btn-info" aria-haspopup="dialog" onClick={() => setInfoAberta(true)}>
              <span className="btn-info-i" aria-hidden="true">i</span>
              {t("Info")}
            </button>
          </div>
        </div>
      </header>
      <section className="topo">
      <div className="topo-fundo" aria-hidden="true">
        <i className="topo-faisca" />
        <i className="topo-faisca" />
        <i className="topo-faisca" />
        <i className="topo-faisca" />
        <i className="topo-faisca" />
      </div>
      {infoAberta && <Creditos onFechar={fecharInfo} />}

      <div className="topo-logo-caixa">
        <span className="topo-logo-anel" aria-hidden="true" />
        <img className="topo-logo" src="/pokedex.svg" alt="" width={88} height={88} />
        <span className="topo-logo-sombra" aria-hidden="true" />
      </div>

      <p className="topo-etiqueta">
        <span className="topo-etiqueta-pilula">
          <i className="led" aria-hidden="true" />
          POKÉDEX // FANMADE
        </span>
      </p>

      <h1>
        <span className="t-poke">Poké</span>
        <span className="t-dex">Dex</span>
      </h1>

      <p className="topo-subtitulo">
        {t("Explore todos os Pokémon, veja estatísticas, fraquezas e linhas de evolução.")}
      </p>

      <ul className="topo-numeros" aria-label={t("Resumo")}>
        <li style={estiloNumero("#22d3ee", 0)}>
          <strong>{total ? <Contador valor={total} /> : "—"}</strong>
          <span>{t("Pokémon")}</span>
        </li>
        <li style={estiloNumero("#a78bfa", 1)}>
          <strong>
            <Contador valor={9} />
          </strong>
          <span>{t("Gerações")}</span>
        </li>
        <li style={estiloNumero("#f472b6", 2)}>
          <strong>
            <Contador valor={18} />
          </strong>
          <span>{t("Tipos")}</span>
        </li>
        <li style={estiloNumero("#fb7185", 3)}>
          <strong>
            <Contador valor={favoritos} />
          </strong>
          <span>{t("Favoritos")}</span>
        </li>
      </ul>
      </section>
    </>
  );
}
