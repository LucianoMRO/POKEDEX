import { useState } from "react";

interface Props {
  src: string;
  alt: string;
  className?: string;
  pixel?: boolean;
}

export default function Imagem({ src, alt, className, pixel }: Props) {
  const [falhou, setFalhou] = useState<string | null>(null);

  if (falhou === src) {
    return (
      <div className={`img-indisponivel ${className ?? ""}`} role="img" aria-label={alt}>
        ?
      </div>
    );
  }

  return (
    <img
      className={`${className ?? ""} ${pixel ? "pixel" : ""}`}
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFalhou(src)}
    />
  );
}
