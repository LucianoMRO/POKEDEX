import { useState } from "react";

interface Props {
  src: string;
  alt: string;
  className?: string;
  pixel?: boolean;
}

export default function Imagem({ src, alt, className, pixel }: Props) {
  const [falhou, setFalhou] = useState<string | null>(null);
  const [carregada, setCarregada] = useState(false);

  if (falhou === src) {
    return (
      <div className={`img-indisponivel ${className ?? ""}`} role="img" aria-label={alt}>
        ?
      </div>
    );
  }

  return (
    <img
      className={`${className ?? ""} ${pixel ? "pixel" : ""} ${carregada ? "carregada" : ""}`}
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      ref={(el) => {
        if (el?.complete && el.naturalWidth > 0 && !carregada) setCarregada(true);
      }}
      onLoad={() => setCarregada(true)}
      onError={() => setFalhou(src)}
    />
  );
}
