// Tela principal do app: junta topo, filtros, grade de cartões, modal de detalhes e rodapé.
// Aqui ficam o estado dos filtros (busca, tipo, geração, ordem, favoritos) e o carregamento por lotes.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "./App.css";
import { TOTAL_POKEMON } from "./api";
import Filtros from "./components/Filtros";
import PokemonCard from "./components/PokemonCard";
import PokemonModal from "./components/PokemonModal";
import Topo from "./components/Topo";
import { geracaoDoId, normalizarBusca } from "./constantes";
import { useLista, useTipos } from "./hooks/useDados";
import { useFavoritos } from "./hooks/useFavoritos";
import { useVistos } from "./hooks/useVistos";
import { useIdioma, useT } from "./i18n";
import { abrirPokemon, fecharPokemon, usePokemonDaUrl } from "./router";
import type { Ordem } from "./types";

// Quantidade de Pokémon que cabe em uma tela (colunas × linhas), calculada pelo tamanho da janela.
function porTela(): number {
  const celular = window.innerWidth <= 760;
  const largura = Math.min(1200, window.innerWidth * 0.94);
  const minimo = celular ? 150 : 190;
  const espaco = celular ? 12 : 16;
  const altura = celular ? 235 : 270;
  const colunas = Math.max(1, Math.floor((largura + espaco) / (minimo + espaco)));
  const linhas = Math.max(2, Math.floor(window.innerHeight / (altura + espaco)));
  return colunas * linhas;
}

// Quantos cards são montados por quadro ao clicar em "Carregar todos".
// Marcos de favoritos que liberam uma conquista (aviso comemorativo).
const CONQUISTAS: Record<number, { icone: string; titulo: string }> = {
  1: { icone: "🎒", titulo: "Primeiro favorito! Sua jornada começou" },
  5: { icone: "🔥", titulo: "5 favoritos: treinador iniciante" },
  10: { icone: "🏅", titulo: "10 favoritos: colecionador" },
  25: { icone: "🏆", titulo: "25 favoritos: mestre da coleção" },
  50: { icone: "👑", titulo: "50 favoritos: lenda da Pokédex" },
};

const LOTE = 48; // cards montados por quadro ao carregar todos

// Troca o Pokémon aberto no modal sem criar nova entrada no histórico.
// Componente raiz: busca os dados, aplica filtros/ordenação e desenha a página.
function App() {
  const { lista, carregando, erro, recarregar } = useLista();
  const dadosTipos = useTipos();
  const { favoritos, alternar } = useFavoritos();
  const { vistos, marcar } = useVistos();
  const idAberto = usePokemonDaUrl();

  const [idioma, trocarIdioma] = useIdioma();
  const t = useT();
  const [busca, setBusca] = useState("");
  const [tipo, setTipo] = useState("");
  const [geracao, setGeracao] = useState(0);
  const [ordem, setOrdem] = useState<Ordem>("numero");
  const [soFavoritos, setSoFavoritos] = useState(false);
  const [tela] = useState(porTela);
  const [visiveis, setVisiveis] = useState(tela);
  const [mostrarTopo, setMostrarTopo] = useState(false);
  const [carregandoTodos, setCarregandoTodos] = useState(false);
  const quadroCarga = useRef<number | null>(null);
  const [conquista, setConquista] = useState<{ icone: string; titulo: string } | null>(null);
  const tempoConquista = useRef<number | undefined>(undefined);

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

  // botão "voltar ao topo"
  useEffect(() => {
    function aoRolar() {
      setMostrarTopo(window.scrollY > 700);
    }
    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => window.removeEventListener("scroll", aoRolar);
  }, []);

  const pararCarga = useCallback(() => {
    if (quadroCarga.current !== null) cancelAnimationFrame(quadroCarga.current);
    quadroCarga.current = null;
    setCarregandoTodos(false);
  }, []);

  useEffect(() => pararCarga, [pararCarga]);

  // Monta os Pokémon em lotes por quadro, em vez de milhares de cards de uma vez (evita travar).
  function carregarTodos() {
    pararCarga();
    const total = filtrados.length;
    let atual = visiveis;
    setCarregandoTodos(true);

    const passo = () => {
      atual = Math.min(atual + LOTE, total);
      setVisiveis(atual);
      if (atual < total) {
        quadroCarga.current = requestAnimationFrame(passo);
      } else {
        quadroCarga.current = null;
        setCarregandoTodos(false);
      }
    };
    quadroCarga.current = requestAnimationFrame(passo);
  }

  function filtrar(aplicar: () => void) {
    pararCarga();
    aplicar();
    setVisiveis(tela);
  }

  function limparFiltros() {
    filtrar(() => {
      setBusca("");
      setTipo("");
      setGeracao(0);
      setSoFavoritos(false);
    });
  }

  // Abre um Pokémon aleatório e registra como descoberto.
  function aleatorio() {
    if (lista.length === 0) return;
    const id = lista[Math.floor(Math.random() * lista.length)].id;
    marcar(id);
    abrirPokemon(id);
  }

  // Troca o Pokémon aberto dentro do modal (setas, evolução) sem nova entrada no histórico.
  const navegarNoModal = useCallback((id: number) => {
    marcar(id);
    abrirPokemon(id, true);
  }, [marcar]);

  // Favorita/desfavorita e, se chegou num marco, mostra a conquista por 3,5 segundos.
  function favoritar(id: number) {
    alternar(id);
    const marco = CONQUISTAS[favoritos.size + 1];
    if (!favoritos.has(id) && marco) {
      setConquista(marco);
      window.clearTimeout(tempoConquista.current);
      tempoConquista.current = window.setTimeout(() => setConquista(null), 3500);
    }
  }

  const abrir = useCallback((id: number) => { marcar(id); abrirPokemon(id); }, [marcar]);
  const fechar = useCallback(() => fecharPokemon(), []);

  return (
    <>
      <main className="pagina">
        <Topo
          soFavoritos={soFavoritos}
          onFavoritos={() => filtrar(() => setSoFavoritos(!soFavoritos))}
          onAleatorio={aleatorio}
          total={lista.length}
          favoritos={favoritos.size}
          vistos={vistos.size}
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
            {mostrados.map((p, i) => (
              <PokemonCard
                key={p.id}
                indice={i}
                id={p.id}
                nome={p.name}
                tipos={dadosTipos?.porPokemon[p.id]}
                favorito={favoritos.has(p.id)}
                visto={vistos.has(p.id)}
                onAbrir={abrir}
                onAlternar={favoritar}
              />
            ))}
          </ul>
        )}

        {temMais && (
          <div className="mais">
            <button
              type="button"
              className="btn btn-primario"
              disabled={carregandoTodos}
              onClick={carregarTodos}
            >
              {t("Carregar todos os Pokémon")}
            </button>
          </div>
        )}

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

      {conquista && (
        <div className="conquista" role="status">
          <span aria-hidden="true">{conquista.icone}</span>
          <b>{t(conquista.titulo)}</b>
        </div>
      )}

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
          onAlternarFavorito={favoritar}
        />
      )}
    </>
  );
}

export default App;
