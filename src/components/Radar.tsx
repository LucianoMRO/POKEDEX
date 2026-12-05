// Gráfico de radar (hexágono) das 6 estatísticas base + frase que resume o "estilo de luta" do Pokémon.
import { STAT_PT } from "../constantes";
import { useT } from "../i18n";

interface Props {
  stats: { name: string; value: number }[];
}

// Frase simples para cada estatística mais alta.
const PERFIL: Record<string, string> = {
  hp: "🛡 Tanque: aguenta muito dano",
  attack: "⚔ Atacante físico: bate forte de perto",
  defense: "🧱 Muralha: quase não leva dano físico",
  "special-attack": "✨ Mago: poder em golpes especiais",
  "special-defense": "🔮 Escudo mágico: resiste a golpes especiais",
  speed: "⚡ Velocista: ataca antes de todo mundo",
};

const CENTRO = 110;
const RAIO = 78;
const MAXIMO = 160; // valor que enche o gráfico (acima disso fica na borda)

// Ponto do hexágono para o eixo i, na fração f do raio (0 a 1).
function ponto(i: number, f: number, extra = 0): [number, number] {
  const ang = (Math.PI * 2 * i) / 6 - Math.PI / 2;
  const r = RAIO * f + extra;
  return [CENTRO + Math.cos(ang) * r, CENTRO + Math.sin(ang) * r];
}

const juntar = (pts: [number, number][]) => pts.map((p) => p.map((n) => n.toFixed(1)).join(",")).join(" ");

export default function Radar({ stats }: Props) {
  const t = useT();
  const total = stats.reduce((soma, s) => soma + s.value, 0);
  const topo = [...stats].sort((a, b) => b.value - a.value)[0];
  const dados = stats.map((s, i) => ponto(i, Math.min(s.value / MAXIMO, 1)));

  return (
    <figure className="radar">
      <svg viewBox="0 0 220 220" role="img" aria-label={t("Gráfico das estatísticas base")}>
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <polygon key={f} className="radar-anel" points={juntar(stats.map((_, i) => ponto(i, f)))} />
        ))}
        {stats.map((_, i) => (
          <line key={i} className="radar-eixo" x1={CENTRO} y1={CENTRO} x2={ponto(i, 1)[0]} y2={ponto(i, 1)[1]} />
        ))}
        <polygon className="radar-dado" points={juntar(dados)} />
        {stats.map((s, i) => {
          const [x, y] = ponto(i, 1, 16);
          return (
            <text key={s.name} className="radar-rotulo" x={x} y={y} textAnchor="middle">
              <tspan x={x}>{t(STAT_PT[s.name] ?? s.name)}</tspan>
              <tspan x={x} dy="12" className="radar-valor">{s.value}</tspan>
            </text>
          );
        })}
      </svg>
      <figcaption>
        <strong>{topo ? t(PERFIL[topo.name] ?? "") : ""}</strong>
        <span>{t("Total")}: {total}</span>
      </figcaption>
    </figure>
  );
}
