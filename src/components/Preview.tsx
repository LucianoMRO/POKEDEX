import { useState, type CSSProperties } from "react";
import { imagens } from "../api";
import { useT } from "../i18n";

interface Props {
  id: number;
  tipos: string[];
  velocidade: number;
  grito: string | null;
  shiny: boolean;
  nome: string;
}

type Acao = "parado" | "atacar" | "dano" | "feliz" | "cair" | "grito";

const ACOES: { chave: Acao; rotulo: string; icone: string }[] = [
  { chave: "parado", rotulo: "Parado", icone: "◉" },
  { chave: "atacar", rotulo: "Atacar", icone: "⚔" },
  { chave: "dano", rotulo: "Levar dano", icone: "✸" },
  { chave: "feliz", rotulo: "Feliz", icone: "♥" },
  { chave: "cair", rotulo: "Desmaiar", icone: "✖" },
  { chave: "grito", rotulo: "Grito", icone: "♪" },
];

// Como cada tipo "fica parado": voando/flutuando, nadando ou respirando.
function estiloParado(tipos: string[]): string {
  if (tipos.some((t) => ["flying", "ghost", "psychic"].includes(t))) return "flutuar";
  if (tipos.includes("water")) return "nadar";
  return "respirar";
}

export default function Preview({ id, tipos, velocidade, grito, shiny, nome }: Props) {
  const t = useT();
  const [acao, setAcao] = useState<Acao>("parado");
  const [costas, setCostas] = useState(false);
  const [falhou, setFalhou] = useState<string | null>(null);

  const animado = imagens.animado(id, shiny, costas);
  const usarEstatico = falhou === animado;
  const src = usarEstatico
    ? costas
      ? imagens.costas(id, shiny)
      : imagens.frente(id, shiny)
    : animado;

  // Pokémon mais rápidos se mexem mais depressa
  const rapidez = Math.min(Math.max(velocidade, 5), 150);
  const estilo = {
    "--dur": `${(2.7 - rapidez / 100).toFixed(2)}s`,
    "--atq": `${(0.95 - rapidez / 300).toFixed(2)}s`,
  } as CSSProperties;

  function executar(proxima: Acao) {
    setAcao(proxima);
    if (proxima === "grito" && grito) {
      const audio = new Audio(grito);
      audio.volume = 0.5;
      audio.play().catch(() => undefined);
    }
  }

  const classe = acao === "parado" ? estiloParado(tipos) : acao;

  return (
    <div className="preview">
      <div className={`preview-cena ${costas ? "costas" : ""}`} style={estilo}>
        <div className="preview-chao" aria-hidden="true" />
        <img
          key={`${src}:${acao}`}
          className={`preview-sprite pv-${classe} ${usarEstatico ? "pixel" : ""}`}
          src={src}
          alt={t("Animação de {0}", nome)}
          onError={() => setFalhou(animado)}
          onAnimationEnd={() => {
            if (acao !== "parado" && acao !== "cair") setAcao("parado");
          }}
        />
      </div>

      <div className="preview-acoes" role="group" aria-label={t("Comportamentos")}>
        {ACOES.map((a) => (
          <button
            key={a.chave}
            type="button"
            className={`btn ${acao === a.chave ? "btn-ativo" : ""}`}
            aria-pressed={acao === a.chave}
            disabled={a.chave === "grito" && !grito}
            onClick={() => executar(a.chave)}
          >
            {a.icone} {t(a.rotulo)}
          </button>
        ))}
        <button
          type="button"
          className={`btn ${costas ? "btn-ativo" : ""}`}
          aria-pressed={costas}
          onClick={() => setCostas(!costas)}
        >
          ⟲ {t("Costas")}
        </button>
      </div>

      {usarEstatico && (
        <p className="nota">{t("Animação indisponível para este Pokémon; mostrando o sprite parado.")}</p>
      )}
    </div>
  );
}
