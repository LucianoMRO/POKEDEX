import { useEffect } from "react";

interface InfoModalProps {
  onClose: () => void;
}

// Explica os principais dados e controles exibidos na Pokédex.
export default function InfoModal({ onClose }: InfoModalProps) {
  useEffect(() => {
    // Impede que a página por trás do guia role enquanto a janela estiver aberta.
    const previousBodyOverflow = document.body.style.overflow;
    const previousDocumentOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousDocumentOverflow;
    };
  }, [onClose]);

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section
        className="info-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="info-title"
      >
        <div className="modal-heading">
          <div>
            <span className="eyebrow">GUIA RÁPIDO</span>
            <h2 id="info-title">Como usar a Pokédex?</h2>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Fechar informações">
            ×
          </button>
        </div>

        <div className="info-content">
          <article>
            <h3>Elementos / tipos</h3>
            <p>
              Indicam a categoria de um Pokémon, como Fogo, Água ou Planta. Um Pokémon pode ter um ou dois tipos.
              Eles influenciam as vantagens e desvantagens nas batalhas. Use o filtro por elemento para encontrar
              todos os Pokémon que possuem o tipo escolhido.
            </p>
          </article>
          <article>
            <h3>Habilidades</h3>
            <p>
              São características especiais que podem produzir efeitos durante as batalhas ou em outras situações
              do jogo. Algumas espécies podem ter mais de uma habilidade possível.
            </p>
          </article>
          <article>
            <h3>Altura e peso</h3>
            <p>Mostram as medidas registradas para cada Pokémon: altura em metros e peso em quilogramas.</p>
          </article>
          <article>
            <h3>Estatísticas</h3>
            <p>
              <strong>HP</strong> representa os pontos de vida; <strong>Ataque</strong> e <strong>Ataque especial</strong>
              indicam o poder ofensivo; <strong>Defesa</strong> e <strong>Defesa especial</strong> ajudam a resistir
              a golpes; e <strong>Velocidade</strong> influencia a ordem dos turnos. As barras permitem comparar
              os valores base.
            </p>
          </article>
          <article>
            <h3>Oficiais e formas alternativas</h3>
            <p>
              A aba <strong>Oficiais</strong> reúne as entradas principais. <strong>Formas alternativas</strong>
              mostra variações como formas regionais, Mega Evoluções e Gigantamax. Um Pokémon pode aparecer em
              mais de um filtro de elemento quando possui dois tipos.
            </p>
          </article>
          <article>
            <h3>Busca e evoluções</h3>
            <p>
              Pesquise pelo nome ou número, ou selecione um Pokémon na lista. No cartão, use os botões anterior e
              próximo e selecione uma evolução para consultar seus dados.
            </p>
          </article>
        </div>
        <button type="button" className="modal-done" onClick={onClose}>Entendi</button>
      </section>
    </div>
  );
}
