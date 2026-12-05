// Janela de detalhes de um Pokémon: arte (normal/shiny), grito, descrição, medidas, habilidades,
// estatísticas, fraquezas/resistências, linha de evolução e navegação anterior/próximo.
import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { imagens, precarregarDetalhe, TOTAL_POKEMON } from "../api";
import {
  estiloTipos,
  formatarNome,
  formatarNumero,
  geracaoDoId,
  STAT_PT,
} from "../constantes";
import { calcularEfetividade } from "../efetividade";
import { useDetalhe } from "../hooks/useDados";
import { useTextos } from "../hooks/useTextos";
import { useT } from "../i18n";
import type { Detalhe, NoEvolucao, TipoInfo } from "../types";
import ArvoreEvolucao from "./ArvoreEvolucao";
import Imagem from "./Imagem";
import TipoBadge from "./TipoBadge";

// Pokémon aberto, nomes para navegação, dados de tipos e funções de fechar/navegar/favoritar.
interface Props {
  id: number;
  nomes: Map<number, string>;
  tipos: TipoInfo[] | null;
  favorito: boolean;
  idioma: string;
  onFechar: () => void;
  onNavegar: (id: number) => void;
  onAlternarFavorito: (id: number) => void;
}

// Toca o grito do Pokémon.
function tocarGrito(url: string) {
  const audio = new Audio(url);
  audio.volume = 0.5;
  audio.play().catch(() => undefined);
}

// Diz se o Pokémon tem alguma evolução.
function temEvolucao(no: NoEvolucao): boolean {
  return no.filhos.length > 0;
}

// Bloco de fraquezas, resistências e imunidades do Pokémon.
function Efetividade({ detalhe, tipos }: { detalhe: Detalhe; tipos: TipoInfo[] | null }) {
  const t = useT();
  const ef = useMemo(
    () => (tipos ? calcularEfetividade(detalhe.types, tipos) : null),
    [detalhe.types, tipos]
  );

  if (!ef) return <p className="texto-suave">{t("Carregando tabela de tipos...")}</p>;

  const grupos: { rotulo: string; classe: string; itens: string[] }[] = [
    { rotulo: t("Fraco ×4"), classe: "x4", itens: ef.x4 },
    { rotulo: t("Fraco ×2"), classe: "x2", itens: ef.x2 },
    { rotulo: t("Resiste ×½"), classe: "x05", itens: ef.x05 },
    { rotulo: t("Resiste ×¼"), classe: "x025", itens: ef.x025 },
    { rotulo: t("Imune ×0"), classe: "x0", itens: ef.x0 },
  ];

  return (
    <div className="efet">
      {grupos
        .filter((g) => g.itens.length > 0)
        .map((g) => (
          <div className="efet-linha" key={g.rotulo}>
            <span className={`efet-rotulo ${g.classe}`}>{g.rotulo}</span>
            <div className="efet-tipos">
              {g.itens.map((t) => (
                <TipoBadge key={t} tipo={t} pequeno />
              ))}
            </div>
          </div>
        ))}
    </div>
  );
}

// Desenha o modal completo e cuida de foco, teclado (← → Esc) e título da aba.
export default function PokemonModal({
  id,
  nomes,
  tipos,
  favorito,
  idioma,
  onFechar,
  onNavegar,
  onAlternarFavorito,
}: Props) {
  const { detalhe, erro, carregando, tentarNovamente } = useDetalhe(id);
  const textos = useTextos(detalhe, idioma);
  const t = useT();
  const [shiny, setShiny] = useState(false);
  const painelRef = useRef<HTMLElement>(null);
  const palcoRef = useRef<HTMLDivElement>(null);

  const anterior = id > 1 ? id - 1 : null;
  const proximo = id < TOTAL_POKEMON ? id + 1 : null;

  // foco, scroll e restauração do foco
  useEffect(() => {
    const focoAnterior = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    painelRef.current?.focus();

    return () => {
      document.body.style.overflow = overflow;
      focoAnterior?.focus?.();
    };
  }, []);

  // atalhos de teclado
  useEffect(() => {
    function aoTeclar(evento: KeyboardEvent) {
      if (evento.key === "Escape") onFechar();
      else if (evento.key === "ArrowLeft" && anterior) onNavegar(anterior);
      else if (evento.key === "ArrowRight" && proximo) onNavegar(proximo);
    }

    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [anterior, proximo, onFechar, onNavegar]);

  // título da aba + pré-carregar vizinhos
  const nomeAtual = formatarNome(detalhe?.name ?? nomes.get(id) ?? "");

  useEffect(() => {
    const titulo = document.title;
    if (nomeAtual) document.title = `${nomeAtual} | Pokédex`;
    return () => {
      document.title = titulo;
    };
  }, [nomeAtual]);

  useEffect(() => {
    if (!detalhe) return;
    if (anterior) precarregarDetalhe(anterior);
    if (proximo) precarregarDetalhe(proximo);
  }, [detalhe, anterior, proximo]);

  const geracao = geracaoDoId(id);
  const unidade = (valor: number) => (valor / 10).toLocaleString(idioma);
  const totalStats = detalhe?.stats.reduce((soma, s) => soma + s.value, 0) ?? 0;

  // Paralaxe e brilho do palco seguindo o mouse (sem re-render).
  function moverPalco(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse") return;
    const el = palcoRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
    el.style.setProperty("--px", ((x - 0.5) * 2).toFixed(3));
    el.style.setProperty("--py", ((y - 0.5) * 2).toFixed(3));
  }

  function sairPalco() {
    const el = palcoRef.current;
    if (!el) return;
    ["--mx", "--my", "--px", "--py"].forEach((v) => el.style.removeProperty(v));
  }

  return (
    <div className="modal-fundo" onClick={onFechar}>
      <section
        ref={painelRef}
        className="modal"
        style={estiloTipos(detalhe?.types)}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-titulo"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="modal-topo">
          <div key={id}>
            <p className="modal-numero">{formatarNumero(id)}</p>
            <h2 id="modal-titulo">{nomeAtual || t("Carregando...")}</h2>
            {textos.categoria && detalhe && <p className="modal-categoria">{textos.categoria}</p>}

            {detalhe && (
              <div className="modal-tags">
                {detalhe.types.map((t) => (
                  <TipoBadge key={t} tipo={t} />
                ))}
                {detalhe.lendario && <span className="selo">{t("Lendário")}</span>}
                {detalhe.mitico && <span className="selo">{t("Mítico")}</span>}
                {detalhe.bebe && <span className="selo">{t("Bebê")}</span>}
              </div>
            )}
          </div>

          <div className="modal-acoes">
            <button
              type="button"
              className={`icone-btn ${favorito ? "ativo" : ""}`}
              aria-pressed={favorito}
              aria-label={favorito ? t("Remover dos favoritos") : t("Adicionar aos favoritos")}
              onClick={() => onAlternarFavorito(id)}
            >
              {favorito ? "♥" : "♡"}
            </button>
            <button type="button" className="icone-btn icone-fechar" aria-label={t("Fechar")} onClick={onFechar}>
              ×
            </button>
          </div>
        </header>

        {erro && (
          <div className="modal-estado">
            <p>{t(erro)}</p>
            <button type="button" className="btn btn-primario" onClick={tentarNovamente}>
              {t("Tentar novamente")}
            </button>
          </div>
        )}

        {carregando && (
          <div className="modal-corpo" aria-busy="true">
            <div className="esq-bloco esq-palco" />
            <div className="esq-coluna">
              <div className="esq-bloco" />
              <div className="esq-bloco" />
              <div className="esq-bloco esq-alto" />
            </div>
          </div>
        )}

        {detalhe && (
          <div className="modal-evo" key={`evo-${id}`}>
            <h3 className="secao-titulo">{t("Linha de evolução")}</h3>
            {temEvolucao(detalhe.evolucao) ? (
              <div className="evo-rolagem">
                <ArvoreEvolucao no={detalhe.evolucao} atualId={id} onAbrir={onNavegar} />
              </div>
            ) : (
              <p className="texto-suave">{t("Este Pokémon não possui evolução.")}</p>
            )}
          </div>
        )}

        {detalhe && (
          <div className="modal-corpo" key={id}>
            <div className="coluna">
              <div
                ref={palcoRef}
                className={`palco ${shiny ? "shiny" : ""}`}
                onPointerMove={moverPalco}
                onPointerLeave={sairPalco}
              >
                <div className="palco-fx" aria-hidden="true">
                  <span className="palco-anel" />
                  <span className="palco-anel dois" />
                  <i className="faisca" />
                  <i className="faisca" />
                  <i className="faisca" />
                  <i className="faisca" />
                  <i className="faisca" />
                </div>
                <Imagem
                  key={`${id}-${shiny}`}
                  className="palco-arte"
                  src={imagens.arte(id, shiny)}
                  alt={
                    shiny
                      ? t("Arte oficial de {0} (shiny)", nomeAtual)
                      : t("Arte oficial de {0}", nomeAtual)
                  }
                />
              </div>

              <div className="controles">
                <button
                  type="button"
                  className={`btn ${shiny ? "btn-ativo" : ""}`}
                  aria-pressed={shiny}
                  onClick={() => setShiny(!shiny)}
                >
                  ✦ {t("Shiny")}
                </button>

                {detalhe.grito && (
                  <button
                    type="button"
                    className="btn"
                    onClick={() => tocarGrito(detalhe.grito as string)}
                  >
                    ♪ {t("Grito")}
                  </button>
                )}
              </div>

              <p className="descricao" lang={idioma}>
                {textos.descricao || t("Sem descrição disponível.")}
              </p>
              {textos.status === "traduzindo" && (
                <p className="nota" role="status">{t("Traduzindo descrição...")}</p>
              )}
              {textos.status === "traduzido" && (
                <p className="nota">{t("Tradução automática a partir do inglês (fonte: PokéAPI).")}</p>
              )}
              {textos.status === "erro" && (
                <p className="nota">{t("Não foi possível traduzir agora; mostrando o original em inglês.")}</p>
              )}
            </div>

            <div className="coluna">
              <h3 className="secao-titulo">{t("Informações")}</h3>
              <dl className="info-grade">
                <div>
                  <dt>{t("Altura")}</dt>
                  <dd>{unidade(detalhe.height)} m</dd>
                </div>
                <div>
                  <dt>{t("Peso")}</dt>
                  <dd>{unidade(detalhe.weight)} kg</dd>
                </div>
                <div>
                  <dt>{t("Geração")}</dt>
                  <dd>
                    {geracao ? `${geracao.numero} · ${t(geracao.regiao)}` : "—"}
                  </dd>
                </div>
                <div>
                  <dt>{t("Exp. base")}</dt>
                  <dd>{detalhe.experienciaBase ?? "—"}</dd>
                </div>
                <div>
                  <dt>{t("Captura")}</dt>
                  <dd>{detalhe.taxaCaptura} / 255</dd>
                </div>
              </dl>

              <h3 className="secao-titulo">{t("Habilidades")}</h3>
              <ul className="habilidades">
                {detalhe.habilidades.map((h) => (
                  <li key={h.name}>
                    {t(formatarNome(h.name))}
                    {h.oculta && <em>{t("Oculta")}</em>}
                  </li>
                ))}
              </ul>

              <h3 className="secao-titulo">{t("Estatísticas base")}</h3>
              <div className="stats">
                {detalhe.stats.map((s) => (
                  <div className="stat" key={s.name}>
                    <span className="stat-nome">{t(STAT_PT[s.name] ?? s.name)}</span>
                    <strong className="stat-valor">{s.value}</strong>
                    <div className="stat-barra">
                      <div
                        className="stat-progresso"
                        style={{
                          width: `${Math.min((s.value / 200) * 100, 100)}%`,
                          background: `hsl(${Math.min(s.value, 150) / 150 * 130} 80% 55%)`,
                        }}
                      />
                    </div>
                  </div>
                ))}
                <div className="stat stat-total">
                  <span className="stat-nome">{t("Total")}</span>
                  <strong className="stat-valor">{totalStats}</strong>
                </div>
              </div>

              <h3 className="secao-titulo">{t("Fraquezas e resistências")}</h3>
              <Efetividade detalhe={detalhe} tipos={tipos} />
            </div>
          </div>
        )}

        <footer className="modal-nav">
          <button
            type="button"
            className="btn"
            disabled={!anterior}
            onClick={() => anterior && onNavegar(anterior)}
          >
            ← {anterior ? `${formatarNumero(anterior)} ${formatarNome(nomes.get(anterior) ?? "")}` : t("Início")}
          </button>
          <span className="dica">{t("← → navegam · Esc fecha")}</span>
          <button
            type="button"
            className="btn"
            disabled={!proximo}
            onClick={() => proximo && onNavegar(proximo)}
          >
            {proximo ? `${formatarNumero(proximo)} ${formatarNome(nomes.get(proximo) ?? "")}` : t("Fim")} →
          </button>
        </footer>
      </section>
    </div>
  );
}
