import { useState } from "react";
import { spriteUrl } from "../services/pokeapi";
import CreditsModal from "./CreditsModal";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";

// Propriedades recebidas do App.
interface LandingProps {
  // Chamada quando a animação termina e o usuário deve entrar na Pokédex.
  onStart: () => void;
}

// Números de Pokémon exibidos como enfeite no rodapé da tela inicial.
const SHOWCASE = [1, 4, 7, 25, 94, 133, 150];

// Tempo (ms) da animação da pokébola abrindo antes de entrar na Pokédex.
const OPEN_TIME = 1700;

// Tela inicial: título, pokébola animada e botão "Começar". Ao clicar, a pokébola abre e a Pokédex aparece.
export default function Landing({ onStart }: LandingProps) {
  // true enquanto a animação de abertura está rodando.
  const [opening, setOpening] = useState(false);
  const [showCredits, setShowCredits] = useState(false);

  // Inicia a animação e, ao final dela, avisa o App para mostrar a Pokédex.
  function handleStart() {
    if (opening) return;
    setOpening(true);
    setTimeout(onStart, OPEN_TIME);
  }

  return (
    <main className={opening ? "landing opening" : "landing"} id="inicio">
      <SiteHeader variant="landing" onStart={handleStart} onHome={() => window.scrollTo({ top: 0, behavior: "smooth" })} onCredits={() => setShowCredits(true)} />
      <div className="landing-content">
        {/* Pokébola feita com CSS: duas metades que se separam ao abrir. */}
        <div className="ball" aria-hidden="true">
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

      {/* Pokémon "em pé" sobre o chão pixelado; cada um começa a flutuar em um momento diferente. */}
      <ul className="showcase" aria-hidden="true">
        {SHOWCASE.map((id, index) => (
          <li key={id}>
            <img src={spriteUrl(id)} alt="" style={{ animationDelay: `${index * 0.25}s` }} />
          </li>
        ))}
      </ul>
      <div className="ground" aria-hidden="true" />
      <SiteFooter variant="landing" onStart={handleStart} onHome={() => window.scrollTo({ top: 0, behavior: "smooth" })} onCredits={() => setShowCredits(true)} />
      {showCredits && <CreditsModal onClose={() => setShowCredits(false)} />}
    </main>
  );
}
