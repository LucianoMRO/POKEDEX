import type { CSSProperties } from "react";
import { corDoTipo, TIPO_PT } from "../constantes";

interface Props {
  tipo: string;
  pequeno?: boolean;
}

export default function TipoBadge({ tipo, pequeno }: Props) {
  return (
    <span
      className={`tipo ${pequeno ? "tipo-pequeno" : ""}`}
      style={{ "--cor": corDoTipo(tipo) } as CSSProperties}
    >
      {TIPO_PT[tipo] ?? tipo}
    </span>
  );
}
