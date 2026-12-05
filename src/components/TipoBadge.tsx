// Etiqueta colorida com o nome de um tipo (Fogo, Água...).
import type { CSSProperties } from "react";
import { corDoTipo, TIPO_PT } from "../constantes";
import { useT } from "../i18n";
import IconeTipo from "./IconeTipo";

// Tipo a mostrar e se a etiqueta deve ser pequena.
interface Props {
  tipo: string;
  pequeno?: boolean;
}

// Desenha a etiqueta do tipo com a cor e o nome traduzido.
export default function TipoBadge({ tipo, pequeno }: Props) {
  const t = useT();

  return (
    <span
      className={`tipo ${pequeno ? "tipo-pequeno" : ""}`}
      style={{ "--cor": corDoTipo(tipo) } as CSSProperties}
    >
      {!pequeno && <IconeTipo tipo={tipo} tamanho={20} />}
      {t(TIPO_PT[tipo] ?? tipo)}
    </span>
  );
}
