// Janela "Info": aviso de projeto de fã, não oficial, com os créditos à Nintendo, Game Freak e PokéAPI.
import { useEffect, useRef } from "react";
import { useT } from "../i18n";

// Função chamada para fechar a janela.
interface Props {
  onFechar: () => void;
}

// Janela de créditos; fecha com Esc ou clicando fora, e devolve o foco ao botão que a abriu.
export default function Creditos({ onFechar }: Props) {
  const t = useT();
  const painelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const focoAnterior = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    painelRef.current?.focus();

    function aoTeclar(evento: KeyboardEvent) {
      if (evento.key === "Escape") onFechar();
    }
    window.addEventListener("keydown", aoTeclar);

    return () => {
      window.removeEventListener("keydown", aoTeclar);
      document.body.style.overflow = overflow;
      focoAnterior?.focus?.();
    };
  }, [onFechar]);

  return (
    <div className="modal-fundo" onClick={onFechar}>
      <section
        ref={painelRef}
        className="info-painel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="info-titulo"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="icone-btn info-fechar"
          aria-label={t("Fechar")}
          onClick={onFechar}
        >
          ×
        </button>

        <h2 id="info-titulo">{t("Feito por fãs, para fãs")}</h2>
        <p>
          {t(
            "Este é um projeto de fã, sem fins lucrativos e não oficial. Ele não é afiliado, patrocinado nem aprovado pela Nintendo, Game Freak, Creatures Inc. ou The Pokémon Company."
          )}
        </p>
        <p>
          {t(
            "Pokémon e os nomes dos personagens são marcas registradas da Nintendo, Creatures Inc. e Game Freak. Todos os direitos sobre Pokémon, seus nomes e suas imagens pertencem aos seus respectivos donos."
          )}
        </p>
        <p>
          {t("Obrigado a todos que criaram e mantêm esse universo, e à")}{" "}
          <a href="https://pokeapi.co" target="_blank" rel="noreferrer">
            PokéAPI
          </a>{" "}
          {t("pelos dados e imagens que tornam este projeto possível.")}
        </p>
      </section>
    </div>
  );
}
