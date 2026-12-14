import { useEffect } from "react";

interface CreditsModalProps {
  onClose: () => void;
}

// Explica a origem dos dados e ativos externos e separa esses direitos do código original.
export default function CreditsModal({ onClose }: CreditsModalProps) {
  useEffect(() => {
    // Trava a página de fundo e deixa a rolagem somente dentro do painel de créditos.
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
        className="info-modal credits-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="credits-title"
      >
        <div className="modal-heading">
          <div>
            <span className="eyebrow">CRÉDITOS E LICENÇAS</span>
            <h2 id="credits-title">Direitos autorais</h2>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Fechar créditos">
            ×
          </button>
        </div>

        <div className="credits-content">
          <p className="credits-intro">
            Esta é uma Pokédex independente, desenvolvida como projeto demonstrativo. Ela não é afiliada,
            patrocinada, aprovada ou oficialmente vinculada à Nintendo, à The Pokémon Company, à Game Freak
            ou à Creatures Inc.
          </p>

          <article>
            <h3>Pokémon e propriedade intelectual</h3>
            <p>
              Pokémon, os nomes dos personagens, os personagens, as imagens, os logotipos e os demais elementos
              relacionados pertencem aos seus respectivos titulares. Aviso de direitos autorais publicado no
              site oficial: <strong>© 2026 Pokémon. © 1995–2026 Nintendo/Creatures Inc./GAME FREAK inc.</strong>
              Pokémon e os nomes dos personagens Pokémon são marcas registradas da Nintendo.
            </p>
            <a href="https://www.pokemon.com/br/legal/" target="_blank" rel="noreferrer">
              Informações legais oficiais de Pokémon
            </a>
          </article>

          <article>
            <h3>Dados — PokéAPI</h3>
            <p>
              Os dados dos Pokémon são consultados em tempo real pela <strong>PokéAPI</strong>. Aviso do
              software da API: <strong>Copyright (c) © 2013–2023 Paul Hallett and PokéAPI contributors.</strong>
              O repositório de dados publica o aviso <strong>Copyright 2018–2019 PokéAPI contributors.</strong>
              Os respectivos repositórios usam condições BSD de 3 cláusulas. Essas licenças se referem ao
              software e ao conjunto de dados da PokéAPI; não transferem os direitos das marcas ou personagens Pokémon.
            </p>
            <a href="https://pokeapi.co/" target="_blank" rel="noreferrer">Site da PokéAPI</a>
            <span className="credits-separator">·</span>
            <a href="https://github.com/PokeAPI/pokeapi/blob/master/LICENSE.md" target="_blank" rel="noreferrer">
              Licença do software da PokéAPI
            </a>
            <span className="credits-separator">·</span>
            <a href="https://github.com/PokeAPI/api-data/blob/master/LICENSE.txt" target="_blank" rel="noreferrer">
              Aviso de licença dos dados
            </a>
          </article>

          <article>
            <h3>Sprites e imagens</h3>
            <p>
              Os sprites exibidos na lista, nas sugestões e nas evoluções são carregados do repositório
              <strong> PokeAPI/sprites</strong>. O repositório reúne imagens de diferentes jogos e também registra
              contribuições de artistas e comunidades em alguns conjuntos. A hospedagem ou atribuição da fonte
              não significa que os direitos sobre cada imagem tenham sido transferidos para este projeto.
              Este projeto não declara que todos os sprites sejam de domínio público ou estejam sob uma licença
              única; os direitos permanecem com os respectivos titulares.
            </p>
            <a href="https://github.com/PokeAPI/sprites" target="_blank" rel="noreferrer">
              Repositório de sprites da PokéAPI e créditos de contribuição
            </a>
          </article>

          <article>
            <h3>Fonte tipográfica</h3>
            <p>
              A interface utiliza <strong>Press Start 2P</strong>, criada pelo The Press Start 2P Project Authors.
              <strong> Copyright 2012 The Press Start 2P Project Authors (cody@zone38.net), com o nome reservado
              “Press Start 2P”.</strong> A fonte é distribuída sob a SIL Open Font License 1.1.
            </p>
            <a href="https://fonts.google.com/specimen/Press+Start+2P" target="_blank" rel="noreferrer">
              Press Start 2P no Google Fonts
            </a>
            <span className="credits-separator">·</span>
            <a href="https://raw.githubusercontent.com/google/fonts/main/ofl/pressstart2p/OFL.txt" target="_blank" rel="noreferrer">
              Texto da licença OFL 1.1
            </a>
          </article>

          <article>
            <h3>Bibliotecas e ferramentas</h3>
            <p>
              <strong>React</strong> e <strong>React DOM</strong> — Meta Platforms, Inc. e afiliadas (MIT);
              <strong>Vite</strong> — VoidZero Inc. e colaboradores (MIT);
              <strong>@vitejs/plugin-react</strong> — Yuxi (Evan) You e colaboradores do Vite (MIT);
              e <strong>TypeScript</strong> (Apache License 2.0). Os direitos autorais dessas ferramentas pertencem
              aos seus respectivos autores e mantenedores.
            </p>
            <a href="https://github.com/facebook/react/blob/main/LICENSE" target="_blank" rel="noreferrer">Licença do React</a>
            <span className="credits-separator">·</span>
            <a href="https://github.com/vitejs/vite/blob/main/LICENSE.md" target="_blank" rel="noreferrer">Licença do Vite</a>
            <span className="credits-separator">·</span>
            <a href="https://github.com/vitejs/vite-plugin-react/blob/main/LICENSE" target="_blank" rel="noreferrer">Licença do plugin React</a>
            <span className="credits-separator">·</span>
            <a href="https://github.com/microsoft/TypeScript/blob/main/LICENSE.txt" target="_blank" rel="noreferrer">Licença do TypeScript</a>
          </article>

          <article>
            <h3>Desenvolvimento da Pokédex</h3>
            <p>
              Código original da interface e integração: <strong>© 2026 Luciano (@LucianoMRO)</strong> · Avança Tech / Desenvolvimento Full Stack.
              Este aviso identifica apenas o código original da aplicação e não abrange bibliotecas, fontes,
              marcas, dados ou imagens de terceiros.
            </p>
            <a href="https://github.com/LucianoMRO" target="_blank" rel="noreferrer">GitHub de Luciano</a>
          </article>
        </div>

        <p className="credits-note">
          As marcas e os materiais de terceiros são identificados apenas para fins de atribuição. Nenhuma parte
          deste aviso concede ao projeto direitos de propriedade sobre esses materiais.
        </p>
        <button type="button" className="modal-done" onClick={onClose}>Fechar</button>
      </section>
    </div>
  );
}
