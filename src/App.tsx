import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "./App.css";
import { TOTAL_POKEMON } from "./api";
import Creditos from "./components/Creditos";
import Filtros from "./components/Filtros";
import PokemonCard from "./components/PokemonCard";
import PokemonModal from "./components/PokemonModal";
import Topo from "./components/Topo";
import { geracaoDoId, normalizarBusca } from "./constantes";
import { useLista, useTipos } from "./hooks/useDados";
import { useFavoritos } from "./hooks/useFavoritos";
import { useIdioma, useT } from "./i18n";
import { abrirPokemon, fecharPokemon, usePokemonDaUrl } from "./router";
import type { Ordem } from "./types";

const PAGINA = 48;

function navegarNoModal(id: number) {
  abrirPokemon(id, true);
}

function App() {
  const { lista, carregando, erro, recarregar } = useLista();
  const dadosTipos = useTipos();
  const { favoritos, alternar } = useFavoritos();
  const idAberto = usePokemonDaUrl();

  const [idioma, trocarIdioma] = useIdioma();
  const t = useT();
  const [busca, setBusca] = useState("");
  const [tipo, setTipo] = useState("");
  const [geracao, setGeracao] = useState(0);
  const [ordem, setOrdem] = useState<Ordem>("numero");
  const [soFavoritos, setSoFavoritos] = useState(false);
  const [visiveis, setVisiveis] = useState(PAGINA);
  const [mostrarTopo, setMostrarTopo] = useState(false);
  const sentinela = useRef<HTMLDivElement>(null);

  const nomes = useMemo(() => new Map(lista.map((p) => [p.id, p.name])), [lista]);

  const filtrados = useMemo(() => {
    const termo = normalizarBusca(busca);
    const somenteNumero = /^\d+$/.test(termo);

    const resultado = lista.filter((p) => {
      if (geracao && geracaoDoId(p.id)?.numero !== geracao) return false;
      if (tipo && !dadosTipos?.porPokemon[p.id]?.includes(tipo)) return false;
      if (soFavoritos && !favoritos.has(p.id)) return false;
      if (!termo) return true;
      if (somenteNumero) return String(p.id).startsWith(termo.replace(/^0+/, ""));
      return p.name.replace(/-/g, " ").includes(termo.replace(/-/g, " "));
    });

    resultado.sort((a, b) => {
      switch (ordem) {
        case "numero-desc":
          return b.id - a.id;
        case "nome":
          return a.name.localeCompare(b.name);
        case "nome-desc":
          return b.name.localeCompare(a.name);
        default:
          return a.id - b.id;
      }
    });

    return resultado;
  }, [lista, busca, tipo, geracao, ordem, soFavoritos, favoritos, dadosTipos]);

  const mostrados = filtrados.slice(0, visiveis);
  const temMais = visiveis < filtrados.length;
  const temFiltros = Boolean(busca || tipo || geracao || soFavoritos);

  // rolagem infinita
  useEffect(() => {
    const alvo = sentinela.current;
    if (!alvo || !temMais) return;

    const observador = new IntersectionObserver(
      (entradas) => {
        if (entradas[0]?.isIntersecting) setVisiveis((v) => v + PAGINA);
      },
      { rootMargin: "600px" }
    );

    observador.observe(alvo);
    return () => observador.disconnect();
  }, [temMais, visiveis]);

  // botão "voltar ao topo"
  useEffect(() => {
    function aoRolar() {
      setMostrarTopo(window.scrollY > 700);
    }
    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => window.removeEventListener("scroll", aoRolar);
  }, []);

  function filtrar(aplicar: () => void) {
    aplicar();
    setVisiveis(PAGINA);
  }

  function limparFiltros() {
    filtrar(() => {
      setBusca("");
      setTipo("");
      setGeracao(0);
      setSoFavoritos(false);
    });
  }

  function aleatorio() {
    if (lista.length === 0) return;
    abrirPokemon(lista[Math.floor(Math.random() * lista.length)].id);
  }

  const abrir = useCallback((id: number) => abrirPokemon(id), []);
  const fechar = useCallback(() => fecharPokemon(), []);

  return (
    <>
      <main className="pagina">
        <Topo
          total={lista.length}
          favoritos={favoritos.size}
          idioma={idioma}
          onIdioma={trocarIdioma}
        />

        <Filtros
          busca={busca}
          tipo={tipo}
          geracao={geracao}
          ordem={ordem}
          soFavoritos={soFavoritos}
          totalFavoritos={favoritos.size}
          tiposProntos={dadosTipos !== null}
          temFiltros={temFiltros}
          onBusca={(v) => filtrar(() => setBusca(v))}
          onTipo={(v) => filtrar(() => setTipo(v))}
          onGeracao={(v) => filtrar(() => setGeracao(v))}
          onOrdem={(v) => filtrar(() => setOrdem(v))}
          onSoFavoritos={(v) => filtrar(() => setSoFavoritos(v))}
          onAleatorio={aleatorio}
          onLimpar={limparFiltros}
        />

        {erro && (
          <div className="estado estado-erro" role="alert">
            <p>{t(erro)}</p>
            <button type="button" className="btn btn-primario" onClick={recarregar}>
              {t("Tentar novamente")}
            </button>
          </div>
        )}

        {!erro && !carregando && (
          <p className="contador" aria-live="polite">
            {t("Mostrando {0} de {1} Pokémon", mostrados.length, filtrados.length)}
          </p>
        )}

        {carregando && (
          <>
            <p className="contador contador-carregando" role="status">
              {t("Carregando Pokémon...")}
            </p>
            <ul className="grade" aria-busy="true" aria-label={t("Carregando Pokémon")}>
              {Array.from({ length: 12 }, (_, i) => (
                <li className="card card-esqueleto" key={i} />
              ))}
            </ul>
          </>
        )}

        {!carregando && !erro && filtrados.length === 0 && (
          <div className="estado">
            <p className="estado-titulo">{t("Nenhum Pokémon encontrado")}</p>
            <p>
              {soFavoritos && favoritos.size === 0
                ? t("Você ainda não favoritou nenhum Pokémon. Use o ♡ nos cartões.")
                : t("Tente outro termo ou remova alguns filtros.")}
            </p>
            <button type="button" className="btn btn-primario" onClick={limparFiltros}>
              {t("Limpar filtros")}
            </button>
          </div>
        )}

        {mostrados.length > 0 && (
          <ul className="grade">
            {mostrados.map((p) => (
              <PokemonCard
                key={p.id}
                id={p.id}
                nome={p.name}
                tipos={dadosTipos?.porPokemon[p.id]}
                favorito={favoritos.has(p.id)}
                onAbrir={abrir}
                onAlternar={alternar}
              />
            ))}
          </ul>
        )}

        {temMais && (
          <div className="mais" ref={sentinela}>
            <button
              type="button"
              className="btn"
              onClick={() => setVisiveis((v) => v + PAGINA)}
            >
              {t("Carregar mais")}
            </button>
          </div>
        )}

        <Creditos />

        <footer className="rodape">
          <p>
            {t("Dados da")}{" "}
            <a href="https://pokeapi.co" target="_blank" rel="noreferrer">
              PokéAPI
            </a>{" "}
            {t(
              "· {0} Pokémon · Pokémon e seus personagens são marcas da Nintendo, Game Freak e The Pokémon Company.",
              TOTAL_POKEMON
            )}
          </p>
        </footer>
      </main>

      {mostrarTopo && (
        <button
          type="button"
          className="topo-btn"
          aria-label={t("Voltar ao topo")}
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          ↑
        </button>
      )}

      {idAberto !== null && (
        <PokemonModal
          key="modal"
          id={idAberto}
          nomes={nomes}
          tipos={dadosTipos?.tipos ?? null}
          favorito={favoritos.has(idAberto)}
          idioma={idioma}
          onFechar={fechar}
          onNavegar={navegarNoModal}
          onAlternarFavorito={alternar}
        />
      )}
    </>
  );
}

export default App;
