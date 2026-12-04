import type { CSSProperties } from "react";
import { corDoTipo, TIPO_PT } from "../constantes";
import { useT } from "../i18n";

interface Props {
  tipo: string;
  pequeno?: boolean;
}

export default function TipoBadge({ tipo, pequeno }: Props) {
  const t = useT();

  return (
    <span
      className={`tipo ${pequeno ? "tipo-pequeno" : ""}`}
      style={{ "--cor": corDoTipo(tipo) } as CSSProperties}
    >
      {t(TIPO_PT[tipo] ?? tipo)}
    </span>
  );
}
