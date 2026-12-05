// Cabeçalho do site (menu, idioma, Info) e o bloco de apresentação com logo, título e números do resumo.
import { useCallback, useEffect, useRef, useState } from "react";
import { useT } from "../i18n";
import Creditos from "./Creditos";
import Particulas from "./Particulas";
import SeletorIdioma from "./SeletorIdioma";

// Dados e ações que a página principal passa para o topo.
interface Props {
  total: number;
  favoritos: number;
  vistos: number;
  idioma: string;
  onIdioma: (codigo: string) => void;
  soFavoritos: boolean;
  onFavoritos: () => void;
  onAleatorio: () => void;
}

// XP necessário para subir de nível.
const XP_POR_NIVEL = 20;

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

// Desenha o menu fixo, o bloco de apresentação e o modal de créditos (Info).
export default function Topo({ total, favoritos, vistos, idioma, onIdioma, soFavoritos, onFavoritos, onAleatorio }: Props) {
  const t = useT();
  const [infoAberta, setInfoAberta] = useState(false);
  const fecharInfo = useCallback(() => setInfoAberta(false), []);
  const xp = vistos + favoritos * 3;
  const nivel = Math.floor(xp / XP_POR_NIVEL) + 1;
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
      {infoAberta && <Creditos onFechar={fecharInfo} />}

      {/* Painel do treinador: nível sobe com Pokémon descobertos (1 XP) e favoritos (3 XP) */}
      <section className="painel" aria-label={t("Seu progresso")}>
        <Particulas n={20} />
        <div className="painel-nivel">
          <span>{t("Nível")}</span>
          <strong>{nivel}</strong>
        </div>
        <div className="painel-meio">
          <h1>Poké<b>Dex</b></h1>
          <div className="barra" role="progressbar" aria-valuemin={0} aria-valuemax={XP_POR_NIVEL} aria-valuenow={xp % XP_POR_NIVEL}>
            <i style={{ width: `${((xp % XP_POR_NIVEL) / XP_POR_NIVEL) * 100}%` }} />
          </div>
          <p>{t("Toque nos Pokémon para descobrir e favorite para subir de nível")}</p>
        </div>
        <ul className="painel-nums">
          <li><b>👁 <Contador valor={vistos} /></b><span>{t("de {0} descobertos", total)}</span></li>
          <li><b>♥ <Contador valor={favoritos} /></b><span>{t("Favoritos")}</span></li>
        </ul>
      </section>
    </>
  );
}
