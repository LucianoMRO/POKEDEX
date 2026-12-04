import { useT } from "../i18n";

export default function Creditos() {
  const t = useT();

  return (
    <section className="creditos" aria-labelledby="creditos-titulo">
      <h2 id="creditos-titulo">{t("Feito por fãs, para fãs")}</h2>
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
  );
}
