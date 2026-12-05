// Cartão de um Pokémon na grade: arte, número, nome, tipos e botão de favorito, com efeitos ao passar o mouse.
import { memo, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { imagens } from "../api";
import { origemCard } from "../router";
import { estiloTipos, formatarNome, formatarNumero } from "../constantes";
import { useT } from "../i18n";
import Imagem from "./Imagem";
import Particulas from "./Particulas";
import TipoBadge from "./TipoBadge";

// Dados do Pokémon e funções de abrir o modal e favoritar.
interface Props {
  id: number;
  indice: number;
  nome: string;
  tipos: string[] | undefined;
  favorito: boolean;
  visto: boolean;
  onAbrir: (id: number) => void;
  onAlternar: (id: number) => void;
}

// Variáveis CSS que seguem o mouse (inclinação, brilho e paralaxe).
const VARIAVEIS_MOUSE = ["--mx", "--my", "--px", "--py", "--rx", "--ry"];
// Inclinação 3D máxima do cartão, em graus.
const INCLINACAO = 14; // graus máximos de inclinação 3D

// Desenha o cartão; o efeito do mouse muda variáveis CSS direto no elemento (sem re-render).
function PokemonCard({ id, indice, nome, tipos, favorito, visto, onAbrir, onAlternar }: Props) {
  const t = useT();
  const nomeFormatado = formatarNome(nome);
  const ref = useRef<HTMLLIElement>(null);
  const quadro = useRef<number | null>(null);
  const ponto = useRef({ x: 0, y: 0 });
  const [ativo, setAtivo] = useState(false); // faíscas só existem enquanto o mouse está em cima

  useEffect(
    () => () => {
      if (quadro.current !== null) cancelAnimationFrame(quadro.current);
    },
    []
  );

  // Segue o mouse: inclinação 3D, brilho e paralaxe (no máximo 1 atualização por quadro, sem re-render).
  function aplicar() {
    quadro.current = null;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (ponto.current.x - r.left) / r.width;
    const y = (ponto.current.y - r.top) / r.height;
    el.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
    el.style.setProperty("--px", ((x - 0.5) * 2).toFixed(3));
    el.style.setProperty("--py", ((y - 0.5) * 2).toFixed(3));
    el.style.setProperty("--rx", `${((0.5 - y) * INCLINACAO).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${((x - 0.5) * INCLINACAO).toFixed(2)}deg`);
  }

  function entrar(e: PointerEvent<HTMLLIElement>) {
    if (e.pointerType === "mouse") setAtivo(true);
  }

  function mover(e: PointerEvent<HTMLLIElement>) {
    if (e.pointerType !== "mouse") return;
    ponto.current = { x: e.clientX, y: e.clientY };
    if (quadro.current === null) quadro.current = requestAnimationFrame(aplicar);
  }

  function sair() {
    if (quadro.current !== null) {
      cancelAnimationFrame(quadro.current);
      quadro.current = null;
    }
    setAtivo(false);
    const el = ref.current;
    if (!el) return;
    VARIAVEIS_MOUSE.forEach((v) => el.style.removeProperty(v));
  }

  // Clique: o Pokémon "fala" (grito), guarda de onde o card saiu e abre o modal.
  function abrirCard() {
    const voz = new Audio(imagens.grito(id));
    voz.volume = 0.6;
    voz.play().catch(() => undefined);
    origemCard.rect = ref.current?.getBoundingClientRect() ?? null;
    onAbrir(id);
  }

  const estilo = {
    ...estiloTipos(tipos),
    "--atraso": `${(indice % 12) * 45}ms`,
  } as CSSProperties;

  return (
    <li
      ref={ref}
      className="card"
      style={estilo}
      onPointerEnter={entrar}
      onPointerMove={mover}
      onPointerLeave={sair}
    >
      <button
        type="button"
        className="card-abrir"
        onClick={abrirCard}
        aria-label={t("Ver detalhes de {0}, {1}", nomeFormatado, formatarNumero(id))}
      >
        <span className="card-numero">{formatarNumero(id)}</span>
        <span className={visto ? "card-visto" : "card-novo"} aria-hidden="true">{visto ? "●" : "✦"}</span>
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

      {ativo && <Particulas tipo={tipos?.[0]} n={14} />}
    </li>
  );
}

// Memoizado: o cartão só redesenha se seus dados mudarem.
export default memo(PokemonCard);
