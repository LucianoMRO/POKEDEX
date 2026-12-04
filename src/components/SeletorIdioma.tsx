import { useEffect, useMemo, useState } from "react";
import { useT } from "../i18n";
import { carregarIdiomas, idiomasReserva, rotuloIdioma, type Idioma } from "../idiomas";

interface Props {
  idioma: string;
  onIdioma: (codigo: string) => void;
}

export default function SeletorIdioma({ idioma, onIdioma }: Props) {
  const t = useT();
  const [idiomas, setIdiomas] = useState<Idioma[]>(() => idiomasReserva());

  useEffect(() => {
    let cancelado = false;
    carregarIdiomas().then((lista) => {
      if (!cancelado) setIdiomas(lista);
    });
    return () => {
      cancelado = true;
    };
  }, []);

  const opcoes = useMemo(() => {
    const ordem = new Intl.Collator(idioma);
    return idiomas
      .map((i) => ({ codigo: i.codigo, rotulo: rotuloIdioma(i, idioma) }))
      .sort((a, b) => ordem.compare(a.rotulo, b.rotulo));
  }, [idiomas, idioma]);

  return (
    <label className="seletor-idioma">
      <span>🌐 {t("Idioma")}</span>
      <select value={idioma} onChange={(e) => onIdioma(e.target.value)}>
        {opcoes.map((o) => (
          <option key={o.codigo} value={o.codigo}>
            {o.rotulo}
          </option>
        ))}
      </select>
    </label>
  );
}
