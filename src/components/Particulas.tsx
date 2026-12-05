// Partículas temáticas por tipo (fogo = brasas e faíscas, água = bolhas, elétrico = raios...). Só CSS: cada <i> recebe variáveis (--x, --d, --a, --s, --w).
import type { CSSProperties } from "react";

// [animação, cor] de cada tipo.
const FX: Record<string, [string, string]> = {
  fire: ["brasa", "#ff7a1a"], dragon: ["brasa", "#8f6bff"], fighting: ["brasa", "#ff6b4a"],
  water: ["bolha", "#7fb2ff"], poison: ["bolha", "#c45ad0"],
  grass: ["folha", "#8be05a"], bug: ["folha", "#c4dc3a"], ice: ["neve", "#d6f5ff"],
  electric: ["raio", "#ffe45c"], ghost: ["alma", "#b79cff"], dark: ["alma", "#9b7a64"],
  psychic: ["onda", "#ff6fa0"], fairy: ["estrela", "#ffb3de"], steel: ["estrela", "#dfe3ff"],
  normal: ["estrela", "#fff3c0"], ground: ["po", "#d9b36a"], rock: ["po", "#cdbb6a"], flying: ["vento", "#cfe0ff"],
};

export default function Particulas({ tipo, n = 12 }: { tipo?: string; n?: number }) {
  const [kind, cor] = FX[tipo ?? ""] ?? ["estrela", "#ffd23f"];
  return (
    <span className={`particulas p-${kind}`} style={{ "--pc": cor } as CSSProperties} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <i
          key={i}
          style={{
            "--x": `${(i * 37 + 13) % 94}%`,
            "--d": `${(2.4 + ((i * 5) % 7) * 0.55).toFixed(2)}s`,
            "--a": `-${((i * 0.61) % 3).toFixed(2)}s`,
            "--s": 1 + (i % 3),
            "--w": `${((i % 5) - 2) * 14}px`,
          } as CSSProperties}
        />
      ))}
    </span>
  );
}
