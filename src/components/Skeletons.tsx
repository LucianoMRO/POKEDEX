// Esqueletinhos desenhados em SVG para enfeitar a terra, logo abaixo da grama da tela inicial.
// Todos são só decoração (aria-hidden), então leitores de tela passam direto por eles.

const BONE = "#f6edda";
const SHADE = "#d9c7a3";
const DARK = "#2b1a12";

interface SkeletonProps {
  className?: string;
}

// Caveira de frente, com dois brilhinhos nos olhos para ficar simpática.
function SkullShape({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  const k = r / 19;
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={BONE} stroke={SHADE} strokeWidth={1.5} />
      <rect x={cx - 11 * k} y={cy + 11 * k} width={22 * k} height={10 * k} rx={3 * k} fill={BONE} stroke={SHADE} strokeWidth={1.5} />
      <path d={`M${cx - 5 * k} ${cy + 13 * k}v${7 * k}M${cx} ${cy + 13 * k}v${7 * k}M${cx + 5 * k} ${cy + 13 * k}v${7 * k}`} stroke={SHADE} strokeWidth={1.4} />
      <circle cx={cx - 7 * k} cy={cy - 3 * k} r={5 * k} fill={DARK} />
      <circle cx={cx + 7 * k} cy={cy - 3 * k} r={5 * k} fill={DARK} />
      <circle cx={cx - 8.5 * k} cy={cy - 5 * k} r={1.4 * k} fill="#fff" />
      <circle cx={cx + 5.5 * k} cy={cy - 5 * k} r={1.4 * k} fill="#fff" />
      <path d={`M${cx} ${cy + 3 * k} l${-3 * k} ${6 * k} h${6 * k}z`} fill={DARK} />
    </g>
  );
}

// Esqueleto deitado de lado: caveira, costelas, coluna, bacia, um braço e duas pernas.
export function LyingSkeleton({ className = "" }: SkeletonProps) {
  return (
    <svg className={`bone-art ${className}`} viewBox="0 0 220 70" focusable="false" aria-hidden="true">
      <g fill="none" stroke={BONE} strokeLinecap="round" strokeLinejoin="round">
        <path d="M46 36H128" strokeWidth={6} />
        {[62, 74, 86, 98].map((x) => (
          <g key={x} strokeWidth={4}>
            <path d={`M${x} 36q4 -22 16 -20`} />
            <path d={`M${x} 36q4 22 16 20`} />
          </g>
        ))}
        <path d="M68 42L54 60L36 62" strokeWidth={4} />
        <path d="M140 32L172 24L204 34" strokeWidth={5} />
        <path d="M140 40L170 50L202 46" strokeWidth={5} />
      </g>
      <circle cx={172} cy={24} r={5} fill={BONE} />
      <circle cx={170} cy={50} r={5} fill={BONE} />
      <circle cx={54} cy={60} r={4} fill={BONE} />
      <ellipse cx={206} cy={35} rx={6} ry={4} fill={BONE} />
      <ellipse cx={204} cy={46} rx={6} ry={4} fill={BONE} />
      <ellipse cx={134} cy={36} rx={11} ry={15} fill={BONE} stroke={SHADE} strokeWidth={1.5} />
      <ellipse cx={134} cy={36} rx={4} ry={6} fill={DARK} opacity={0.75} />
      <SkullShape cx={26} cy={34} r={19} />
    </svg>
  );
}

// Dois ossos cruzados com uma caveirinha em cima.
export function SkullAndBones({ className = "" }: SkeletonProps) {
  return (
    <svg className={`bone-art ${className}`} viewBox="0 0 90 84" focusable="false" aria-hidden="true">
      <g stroke={BONE} strokeWidth={6} strokeLinecap="round">
        <path d="M14 76L76 50" />
        <path d="M14 50L76 76" />
      </g>
      {[[14, 76], [76, 50], [14, 50], [76, 76]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={5} fill={BONE} />
      ))}
      <SkullShape cx={45} cy={30} r={22} />
    </svg>
  );
}

// Caveirinha sozinha.
export function Skull({ className = "" }: SkeletonProps) {
  return (
    <svg className={`bone-art ${className}`} viewBox="0 0 50 50" focusable="false" aria-hidden="true">
      <SkullShape cx={25} cy={22} r={19} />
    </svg>
  );
}
