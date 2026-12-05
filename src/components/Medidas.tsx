// Medidas em forma visual: peso em régua colorida, dificuldade de captura em Pokébolas e selos de altura, geração e experiência.
import { geracaoDoId } from "../constantes";
import { useT } from "../i18n";
import type { Detalhe } from "../types";

interface Props {
  detalhe: Detalhe;
  idioma: string;
}

export default function Medidas({ detalhe, idioma }: Props) {
  const t = useT();
  const kg = detalhe.weight / 10;
  const posicao = Math.min(Math.log10(kg + 1) / Math.log10(1001), 1) * 100; // régua logarítmica de 0 a 1000 kg
  const bolas = Math.max(1, Math.ceil(((255 - detalhe.taxaCaptura) / 255) * 5)); // 5 = muito difícil
  const geracao = geracaoDoId(detalhe.id);
  const fmt = (n: number) => n.toLocaleString(idioma);

  return (
    <div className="medidas">
      <ul className="med-selos">
        <li>📏 {fmt(detalhe.height / 10)} m</li>
        <li>⭐ {t("Exp. base")}: {detalhe.experienciaBase ?? "—"}</li>
        <li>🌍 {geracao ? `${t("Geração")} ${geracao.numero} · ${t(geracao.regiao)}` : "—"}</li>
      </ul>

      <div className="med-peso">
        <p>{t("Peso")}: <strong>{fmt(kg)} kg</strong></p>
        <div className="regua" role="img" aria-label={`${fmt(kg)} kg`}>
          <i className="regua-marca" style={{ left: `${posicao}%` }} />
        </div>
        <div className="regua-escala"><span>0</span><span>10</span><span>100</span><span>1000 kg</span></div>
      </div>

      <div className="med-captura">
        <p>{t("Dificuldade de captura")}</p>
        <div className="bolas" role="img" aria-label={`${bolas} / 5`}>
          {[1, 2, 3, 4, 5].map((n) => <i key={n} className={n <= bolas ? "bola on" : "bola"} />)}
        </div>
      </div>
    </div>
  );
}
