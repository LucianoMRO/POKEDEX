// Ícone de tipo: medalhão colorido com brilho e um desenho vetorial branco (substitui os emojis).
import type { CSSProperties, ReactNode } from "react";
import { corDoTipo } from "../constantes";

// Desenho de cada tipo em uma grade 24×24 (usa a cor do texto = branco); "todos" é a Pokébola do filtro.
const GLIFOS: Record<string, ReactNode> = {
  todos: (
    <><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="2.6"/><path d="M3.5 12h5.2M15.3 12h5.2" fill="none" stroke="currentColor" strokeWidth="2.6"/><circle cx="12" cy="12" r="3"/></>
  ),
  normal: (
    <><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="3"/><circle cx="12" cy="12" r="2.6"/></>
  ),
  fire: (
    <><path d="M12.5 2c.6 3.6 5.2 6 5.2 11.2A5.7 5.7 0 0 1 12 19a5.7 5.7 0 0 1-5.7-5.8c0-2 .9-3.5 2.1-4.6.1 1.5.8 2.4 1.8 2.8C9.8 8 10.8 4.6 12.5 2z"/><path d="M12 19.2c-1.8 0-3-1-3-2.6 0-1.2.7-2 1.4-2.7.2.9.7 1.4 1.3 1.6.1-1 .6-1.8 1-2.3.5 1.1 1.8 1.9 1.8 3.4 0 1.7-1.2 2.6-2.5 2.6z" fill="#0000004d"/></>
  ),
  water: (
    <><path d="M12 2.5c3.6 4.5 6.2 7.8 6.2 11.2a6.2 6.2 0 0 1-12.4 0C5.8 10.3 8.4 7 12 2.5z"/><path d="M9 14.5a3 3 0 0 0 2.5 2.8" fill="none" stroke="#0000004d" strokeWidth="1.8" strokeLinecap="round"/></>
  ),
  electric: (
    <><path d="M13.8 2 5.5 13.2h5.3L9.6 22l8.9-12h-5.4z"/></>
  ),
  grass: (
    <><path d="M20.5 3.5C11 3.5 4 8.5 4 15.2c0 1.7.5 3.1 1.2 4.1 1.6-4.6 5-8 9.8-10-3.4 2.5-6.5 6.2-7.6 10.7 1 .5 2.2.8 3.4.8 6.4 0 9.7-6.8 9.7-17.3z"/></>
  ),
  ice: (
    <><g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8 20.2 7.2M9.3 4.2 12 6.5l2.7-2.3M9.3 19.8 12 17.5l2.7 2.3"/></g></>
  ),
  fighting: (
    <><path d="M5.5 10A2.5 2.5 0 0 1 8 7.5h8.2a3 3 0 0 1 3 3V15a5.5 5.5 0 0 1-5.5 5.5H11A5.5 5.5 0 0 1 5.5 15z"/><path d="M9.7 7.8v3.6M13 7.8v3.6M16.2 8.4v3" fill="none" stroke="#0000004d" strokeWidth="1.5" strokeLinecap="round"/><path d="M8 15.5h8" fill="none" stroke="#0000004d" strokeWidth="1.5" strokeLinecap="round"/></>
  ),
  poison: (
    <><path d="M12 3a8 8 0 0 0-8 8c0 2.6 1.2 4.2 3 5.3V20h2v-2h1v2h2v-2h1v2h2v-3.7c1.8-1.1 3-2.7 3-5.3a8 8 0 0 0-8-8z"/><circle cx="8.8" cy="11.4" r="2.1" fill="#0000004d"/><circle cx="15.2" cy="11.4" r="2.1" fill="#0000004d"/><path d="M12 13.5l-1 2h2z" fill="#0000004d"/></>
  ),
  ground: (
    <><path d="M1.5 20.5 9 6.5l4.2 7.5 2.8-4.2 6.5 10.7z"/><path d="M9 6.5l1.8 3.2-1.8 1-1.8-1z" fill="#0000004d"/></>
  ),
  flying: (
    <><g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9h10a3 3 0 1 0-3-3M3 14h14a3 3 0 1 1-3 3M3 19h7"/></g></>
  ),
  psychic: (
    <><path d="M12 5C6.5 5 3 9.5 2 12c1 2.5 4.5 7 10 7s9-4.5 10-7c-1-2.5-4.5-7-10-7z"/><circle cx="12" cy="12" r="3.8" fill="#0000004d"/><circle cx="12" cy="12" r="1.6"/></>
  ),
  bug: (
    <><ellipse cx="12" cy="14.2" rx="5" ry="6.3"/><circle cx="12" cy="6.2" r="3"/><path d="M9.5 4 8 2M14.5 4 16 2M7 12l-3.5-1.5M17 12l3.5-1.5M7.2 16.5 3.5 18M16.8 16.5l3.7 1.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/><path d="M12 9v11" fill="none" stroke="#0000004d" strokeWidth="1.6"/></>
  ),
  rock: (
    <><path d="M7 3h10l5 6-10 12L2 9z"/><path d="M2 9h20M9 3l3 6 3-6M12 9v12" fill="none" stroke="#0000004d" strokeWidth="1.3" strokeLinejoin="round"/></>
  ),
  ghost: (
    <><path d="M12 2.5A7.5 7.5 0 0 0 4.5 10v11l2.5-2.2 2.5 2.2 2.5-2.2 2.5 2.2 2.5-2.2 2.5 2.2V10A7.5 7.5 0 0 0 12 2.5z"/><circle cx="9" cy="10" r="1.8" fill="#0000004d"/><circle cx="15" cy="10" r="1.8" fill="#0000004d"/></>
  ),
  dragon: (
    <><path d="M2 6c4 0 7 2 10 6 3-4 6-6 10-6-1 3-1 6-3 8-1-1-2-1.5-3.5-1.5C14 15 13 17 12 20c-1-3-2-5-3.5-5.5-1.5 0-2.5.5-3.5 1.5C3 14 3 9 2 6z"/><path d="M12 12v6" fill="none" stroke="#0000004d" strokeWidth="1.5"/></>
  ),
  dark: (
    <><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/></>
  ),
  steel: (
    <><g transform="rotate(0 12 12)"><rect x="10.5" y="2" width="3" height="20" rx="1"/><rect x="10.5" y="2" width="3" height="20" rx="1" transform="rotate(45 12 12)"/><rect x="10.5" y="2" width="3" height="20" rx="1" transform="rotate(90 12 12)"/><rect x="10.5" y="2" width="3" height="20" rx="1" transform="rotate(135 12 12)"/></g><circle cx="12" cy="12" r="6.8"/><circle cx="12" cy="12" r="2.6" fill="#0000004d"/></>
  ),
  fairy: (
    <><path d="M11 3c1 6 3 8 9 9-6 1-8 3-9 9-1-6-3-8-9-9 6-1 8-3 9-9z"/><path d="M19.5 2l.7 2.3 2.3.7-2.3.7-.7 2.3-.7-2.3-2.3-.7 2.3-.7z"/></>
  ),
};

// tipo vazio = botão "Todos" (dourado); tamanho em px é opcional (o padrão vem do CSS).
export default function IconeTipo({ tipo, tamanho }: { tipo?: string; tamanho?: number }) {
  const estilo = { "--cor": tipo ? corDoTipo(tipo) : "#ffd23f", ...(tamanho ? { "--ic": `${tamanho}px` } : {}) } as CSSProperties;
  return (
    <span className="icone-tipo" style={estilo} aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="currentColor">{GLIFOS[tipo ?? "todos"]}</svg>
    </span>
  );
}
