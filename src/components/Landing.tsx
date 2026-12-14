import { useRef, useState } from "react";
import type { CSSProperties } from "react";
import { spriteUrl } from "../services/pokeapi";
import CreditsModal from "./CreditsModal";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";

// Propriedades recebidas do App.
interface LandingProps {
  // Chamada quando a animação termina e o usuário deve entrar na Pokédex.
  onStart: () => void;
}

// Números de Pokémon exibidos no rodapé da tela inicial (são eles que entram na pokébola).
const SHOWCASE = [1, 4, 7, 25, 94, 133, 150];

// Tempo (ms) da animação de entrada na Pokédex.
const OPEN_TIME = 3350;

// Tela inicial: ao começar, os Pokémon do campo voam diretamente para a Pokébola central.
export default function Landing({ onStart }: LandingProps) {
  // true enquanto a animação de abertura está rodando.
  const [opening, setOpening] = useState(false);
  const [showCredits, setShowCredits] = useState(false);
  const ballRef = useRef<HTMLDivElement>(null);
  const showcaseRef = useRef<HTMLUListElement>(null);

  // Mede a distância dos Pokémon até a Pokébola central e inicia a animação.
  // Ao terminar, avisa o App para mostrar a Pokédex.
  function handleStart() {
    if (opening) return;

    const ball = ballRef.current?.getBoundingClientRect();
    const items = showcaseRef.current?.querySelectorAll<HTMLLIElement>("li");
    if (ball) {
      const centerX = ball.left + ball.width / 2;
      const centerY = ball.top + ball.height / 2;

      items?.forEach((item) => {
        const rect = item.getBoundingClientRect();
        item.style.setProperty("--dx", `${centerX - (rect.left + rect.width / 2)}px`);
        item.style.setProperty("--dy", `${centerY - (rect.top + rect.height / 2)}px`);
      });
    }

    setOpening(true);
    window.setTimeout(onStart, OPEN_TIME);
  }

  return (
    <main className={`landing${opening ? " opening" : ""}`} id="inicio">
      <SiteHeader variant="landing" onStart={handleStart} onHome={() => window.scrollTo({ top: 0, behavior: "smooth" })} onCredits={() => setShowCredits(true)} />
      <div className="landing-content">
        {/* Pokébola feita com CSS: a tampa gira para abrir e o brilho aparece quando os Pokémon entram. */}
        <div className="ball" ref={ballRef} aria-hidden="true">
          <span className="ball-glow" />
          <span className="ball-half ball-top" />
          <span className="ball-half ball-bottom" />
          <span className="ball-center" />
        </div>

        <h1 className="landing-title">Pokédex</h1>
        <p className="landing-text">Pesquise qualquer Pokémon e veja tipos, evoluções e estatísticas.</p>
        <button type="button" className="start" onClick={handleStart} autoFocus>
          Começar
        </button>
      </div>

      {/* Pokémon decoram o campo e voam para a Pokébola central ao começar. */}
      <ul className="showcase" ref={showcaseRef} aria-hidden="true">
        {SHOWCASE.map((id, index) => (
          <li key={id} style={{ "--i": index } as CSSProperties}>
            <img src={spriteUrl(id)} alt="" style={{ animationDelay: `${index * 0.25}s` }} />
          </li>
        ))}
      </ul>
      {/* Morros verdes bem no estilo do wallpaper Bliss: um mais ao fundo e um na frente, com as árvores em cima. */}
      <div className="ground" aria-hidden="true">
        <div className="hill-wrap">
          <span className="hill hill-back" />
          <span className="hill hill-front" />
        </div>
      </div>

      {/* Embaixo do morro fica a terra, com o rodapé dentro dela. */}
      <div className="underground">
        <SiteFooter variant="landing" onStart={handleStart} onHome={() => window.scrollTo({ top: 0, behavior: "smooth" })} onCredits={() => setShowCredits(true)} />
      </div>
      {showCredits && <CreditsModal onClose={() => setShowCredits(false)} />}
    </main>
  );
}
