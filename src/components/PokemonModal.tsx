import { useEffect, useMemo, useRef, useState } from "react";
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
import type { Detalhe, NoEvolucao, TipoInfo } from "../types";
import ArvoreEvolucao from "./ArvoreEvolucao";
import Imagem from "./Imagem";
import TipoBadge from "./TipoBadge";

interface Props {
  id: number;
  nomes: Map<number, string>;
  tipos: TipoInfo[] | null;
  favorito: boolean;
  onFechar: () => void;
  onNavegar: (id: number) => void;
  onAlternarFavorito: (id: number) => void;
}

function tocarGrito(url: string) {
  const audio = new Audio(url);
  audio.volume = 0.5;
  audio.play().catch(() => undefined);
}

function temEvolucao(no: NoEvolucao): boolean {
  return no.filhos.length > 0;
}

function Efetividade({ detalhe, tipos }: { detalhe: Detalhe; tipos: TipoInfo[] | null }) {
  const ef = useMemo(
    () => (tipos ? calcularEfetividade(detalhe.types, tipos) : null),
    [detalhe.types, tipos]
  );

  if (!ef) return <p className="texto-suave">Carregando tabela de tipos...</p>;

  const grupos: { rotulo: string; classe: string; itens: string[] }[] = [
    { rotulo: "Fraco ×4", classe: "x4", itens: ef.x4 },
    { rotulo: "Fraco ×2", classe: "x2", itens: ef.x2 },
    { rotulo: "Resiste ×½", classe: "x05", itens: ef.x05 },
    { rotulo: "Resiste ×¼", classe: "x025", itens: ef.x025 },
    { rotulo: "Imune ×0", classe: "x0", itens: ef.x0 },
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

export default function PokemonModal({
  id,
  nomes,
  tipos,
  favorito,
  onFechar,
  onNavegar,
  onAlternarFavorito,
}: Props) {
  const { detalhe, erro, carregando, tentarNovamente } = useDetalhe(id);
  const [modo, setModo] = useState<"arte" | "sprite">("arte");
  const [shiny, setShiny] = useState(false);
  const painelRef = useRef<HTMLElement>(null);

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
  const unidade = (valor: number) => (valor / 10).toLocaleString("pt-BR");
  const totalStats = detalhe?.stats.reduce((soma, s) => soma + s.value, 0) ?? 0;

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
          <div>
            <p className="modal-numero">{formatarNumero(id)}</p>
            <h2 id="modal-titulo">{nomeAtual || "Carregando..."}</h2>
            {detalhe?.categoria && <p className="modal-categoria">{detalhe.categoria}</p>}

            {detalhe && (
              <div className="modal-tags">
                {detalhe.types.map((t) => (
                  <TipoBadge key={t} tipo={t} />
                ))}
                {detalhe.lendario && <span className="selo">Lendário</span>}
                {detalhe.mitico && <span className="selo">Mítico</span>}
                {detalhe.bebe && <span className="selo">Bebê</span>}
              </div>
            )}
          </div>

          <div className="modal-acoes">
            <button
              type="button"
              className={`icone-btn ${favorito ? "ativo" : ""}`}
              aria-pressed={favorito}
              aria-label={favorito ? "Remover dos favoritos" : "Adicionar aos favoritos"}
              onClick={() => onAlternarFavorito(id)}
            >
              {favorito ? "♥" : "♡"}
            </button>
            <button type="button" className="icone-btn" aria-label="Fechar" onClick={onFechar}>
              ×
            </button>
          </div>
        </header>

        {erro && (
          <div className="modal-estado">
            <p>{erro}</p>
            <button type="button" className="btn btn-primario" onClick={tentarNovamente}>
              Tentar novamente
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
          <div className="modal-corpo">
            <div className="coluna">
              <div className="palco">
                {modo === "arte" ? (
                  <Imagem
                    className="palco-arte"
                    src={imagens.arte(id, shiny)}
                    alt={`Arte oficial de ${nomeAtual}${shiny ? " (shiny)" : ""}`}
                  />
                ) : (
                  <div className="palco-sprites">
                    <Imagem
                      pixel
                      className="palco-sprite"
                      src={imagens.frente(id, shiny)}
                      alt={`Sprite frontal de ${nomeAtual}`}
                    />
                    <Imagem
                      pixel
                      className="palco-sprite"
                      src={imagens.costas(id, shiny)}
                      alt={`Sprite traseiro de ${nomeAtual}`}
                    />
                  </div>
                )}
              </div>

              <div className="controles">
                <div className="segmentado" role="group" aria-label="Tipo de imagem">
                  <button
                    type="button"
                    aria-pressed={modo === "arte"}
                    className={modo === "arte" ? "ativo" : ""}
                    onClick={() => setModo("arte")}
                  >
                    Arte oficial
                  </button>
                  <button
                    type="button"
                    aria-pressed={modo === "sprite"}
                    className={modo === "sprite" ? "ativo" : ""}
                    onClick={() => setModo("sprite")}
                  >
                    Sprite 8-bit
                  </button>
                </div>

                <button
                  type="button"
                  className={`btn ${shiny ? "btn-ativo" : ""}`}
                  aria-pressed={shiny}
                  onClick={() => setShiny(!shiny)}
                >
                  ✦ Shiny
                </button>

                {detalhe.grito && (
                  <button
                    type="button"
                    className="btn"
                    onClick={() => tocarGrito(detalhe.grito as string)}
                  >
                    ♪ Grito
                  </button>
                )}
              </div>

              <p className="descricao">{detalhe.descricao}</p>
              {detalhe.descricaoEmIngles && (
                <p className="nota">Descrição disponível apenas em inglês (fonte: PokéAPI).</p>
              )}
            </div>

            <div className="coluna">
              <h3 className="secao-titulo">Informações</h3>
              <dl className="info-grade">
                <div>
                  <dt>Altura</dt>
                  <dd>{unidade(detalhe.height)} m</dd>
                </div>
                <div>
                  <dt>Peso</dt>
                  <dd>{unidade(detalhe.weight)} kg</dd>
                </div>
                <div>
                  <dt>Geração</dt>
                  <dd>
                    {geracao ? `${geracao.numero} · ${geracao.regiao}` : "—"}
                  </dd>
                </div>
                <div>
                  <dt>Exp. base</dt>
                  <dd>{detalhe.experienciaBase ?? "—"}</dd>
                </div>
                <div>
                  <dt>Captura</dt>
                  <dd>{detalhe.taxaCaptura} / 255</dd>
                </div>
              </dl>

              <h3 className="secao-titulo">Habilidades</h3>
              <ul className="habilidades">
                {detalhe.habilidades.map((h) => (
                  <li key={h.name}>
                    {formatarNome(h.name)}
                    {h.oculta && <em>Oculta</em>}
                  </li>
                ))}
              </ul>

              <h3 className="secao-titulo">Estatísticas base</h3>
              <div className="stats">
                {detalhe.stats.map((s) => (
                  <div className="stat" key={s.name}>
                    <span className="stat-nome">{STAT_PT[s.name] ?? s.name}</span>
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
                  <span className="stat-nome">Total</span>
                  <strong className="stat-valor">{totalStats}</strong>
                </div>
              </div>

              <h3 className="secao-titulo">Fraquezas e resistências</h3>
              <Efetividade detalhe={detalhe} tipos={tipos} />
            </div>

            <div className="coluna-larga">
              <h3 className="secao-titulo">Linha de evolução</h3>
              {temEvolucao(detalhe.evolucao) ? (
                <div className="evo-rolagem">
                  <ArvoreEvolucao no={detalhe.evolucao} atualId={id} onAbrir={onNavegar} />
                </div>
              ) : (
                <p className="texto-suave">Este Pokémon não possui evolução.</p>
              )}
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
            ← {anterior ? `${formatarNumero(anterior)} ${formatarNome(nomes.get(anterior) ?? "")}` : "Início"}
          </button>
          <span className="dica">← → navegam · Esc fecha</span>
          <button
            type="button"
            className="btn"
            disabled={!proximo}
            onClick={() => proximo && onNavegar(proximo)}
          >
            {proximo ? `${formatarNumero(proximo)} ${formatarNome(nomes.get(proximo) ?? "")}` : "Fim"} →
          </button>
        </footer>
      </section>
    </div>
  );
}
