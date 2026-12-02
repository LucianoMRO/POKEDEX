import { useEffect, useState } from "react";
import "./App.css";

interface Pokemon {
  id: number;
  name: string;
  height: number;
  weight: number;
  sprites: {
    front_default: string | null;
  };
  types: { type: { name: string } }[];
  abilities: { ability: { name: string } }[];
  stats: { base_stat: number; stat: { name: string } }[];
}

interface PokemonOption {
  name: string;
  url: string;
}

interface EvolutionNode {
  species: { name: string };
  evolves_to: EvolutionNode[];
}

interface EvolutionPokemon {
  name: string;
  image: string | null;
  types: string[];
  height: number;
  weight: number;
  abilities: string[];
}

function App() {
  const [listaPokemon, setListaPokemon] = useState<PokemonOption[]>([]);
  const [filtro, setFiltro] = useState("");
  const [selecionado, setSelecionado] = useState("");
  const [pokemon, setPokemon] = useState<Pokemon | null>(null);
  const [evolucoes, setEvolucoes] = useState<EvolutionPokemon[]>([]);
  const [evolucaoSelecionada, setEvolucaoSelecionada] =
    useState<EvolutionPokemon | null>(null);
  const [carregandoLista, setCarregandoLista] = useState(true);
  const [carregandoPokemon, setCarregandoPokemon] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    async function carregarLista() {
      try {
        const resposta = await fetch(
          "https://pokeapi.co/api/v2/pokemon?limit=2000"
        );

        if (!resposta.ok) {
          throw new Error("Não foi possível carregar a lista de Pokémon.");
        }

        const dados = await resposta.json();
        setListaPokemon(dados.results);
      } catch {
        setErro("Erro ao carregar a lista. Verifique sua conexão.");
      } finally {
        setCarregandoLista(false);
      }
    }

    carregarLista();
  }, []);

  const pokemonFiltrados = listaPokemon.filter((item) => {
    const termo = filtro.toLowerCase().trim();
    const numero = item.url.split("/").filter(Boolean).pop();

    return (
      item.name.includes(termo) ||
      (numero !== undefined && numero.includes(termo))
    );
  });

  async function selecionarPokemon(nome: string) {
    setSelecionado(nome);
    setPokemon(null);
    setEvolucoes([]);
    setEvolucaoSelecionada(null);
    setErro("");

    if (!nome) return;

    setCarregandoPokemon(true);

    try {
      const respostaPokemon = await fetch(
        `https://pokeapi.co/api/v2/pokemon/${nome}`
      );

      if (!respostaPokemon.ok) {
        throw new Error("Não foi possível carregar esse Pokémon.");
      }

      const dadosPokemon: Pokemon = await respostaPokemon.json();
      setPokemon(dadosPokemon);

      const respostaEspecie = await fetch(
        `https://pokeapi.co/api/v2/pokemon-species/${dadosPokemon.id}`
      );

      if (!respostaEspecie.ok) {
        throw new Error("Não foi possível carregar a espécie.");
      }

      const dadosEspecie = await respostaEspecie.json();
      const respostaCadeia = await fetch(dadosEspecie.evolution_chain.url);

      if (!respostaCadeia.ok) {
        throw new Error("Não foi possível carregar as evoluções.");
      }

      const dadosCadeia = await respostaCadeia.json();
      const nomes: string[] = [];

      function percorrerCadeia(no: EvolutionNode) {
        nomes.push(no.species.name);
        no.evolves_to.forEach(percorrerCadeia);
      }

      percorrerCadeia(dadosCadeia.chain);

      const resultados: EvolutionPokemon[] = await Promise.all(
        nomes.map(async (nomeEvolucao) => {
          const resposta = await fetch(
            `https://pokeapi.co/api/v2/pokemon/${nomeEvolucao}`
          );

          if (!resposta.ok) {
            return {
              name: nomeEvolucao,
              image: null,
              types: [],
              height: 0,
              weight: 0,
              abilities: [],
            };
          }

          const dados: Pokemon = await resposta.json();

          return {
            name: dados.name,
            image: dados.sprites.front_default,
            types: dados.types.map((item) => item.type.name),
            height: dados.height,
            weight: dados.weight,
            abilities: dados.abilities.map((item) => item.ability.name),
          };
        })
      );

      setEvolucoes(resultados);
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Ocorreu um erro ao buscar o Pokémon."
      );
    } finally {
      setCarregandoPokemon(false);
    }
  }

  function pesquisarPokemon(valor: string) {
    setFiltro(valor);

    const termo = valor.trim().toLowerCase();

    if (!termo) {
      setSelecionado("");
      setPokemon(null);
      setEvolucoes([]);
      setEvolucaoSelecionada(null);
      setErro("");
      return;
    }

    const encontrado = listaPokemon.find((item) => {
      const numero = item.url.split("/").filter(Boolean).pop();
      return item.name === termo || numero === termo;
    });

    if (encontrado && encontrado.name !== selecionado) {
      selecionarPokemon(encontrado.name);
    }
  }

  return (
    <main className="pagina">
      <header className="cabecalho">
        <p className="etiqueta">POKÉDEX // 8-BIT</p>

        <h1>
          Poké<span>Dex</span>
        </h1>

        <p className="subtitulo">Explore o mundo Pokémon</p>
      </header>

      <section className="menu-pokemon">
        <label htmlFor="pokemon-search">Pesquisar por nome ou número</label>

        <input
          id="pokemon-search"
          type="text"
          value={filtro}
          placeholder="Ex.: pikachu ou 25"
          onChange={(evento) => pesquisarPokemon(evento.target.value)}
        />

        <label htmlFor="pokemon-select">Ou escolha na lista</label>

        <select
          id="pokemon-select"
          value={selecionado}
          onChange={(evento) => selecionarPokemon(evento.target.value)}
          disabled={carregandoLista}
        >
          <option value="">
            {carregandoLista ? "Carregando Pokémon..." : "Selecione na lista"}
          </option>

          {pokemonFiltrados.map((item) => (
            <option key={item.name} value={item.name}>
              {item.name}
            </option>
          ))}
        </select>

        {!carregandoLista && pokemonFiltrados.length === 0 && (
          <p className="mensagem">Nenhum Pokémon encontrado.</p>
        )}
      </section>

      {erro && <p className="mensagem erro">{erro}</p>}

      {carregandoPokemon && (
        <p className="mensagem">Carregando informações...</p>
      )}

      {pokemon && (
        <div className="pokemon-layout">
          <section className="cartao-pokemon">
            <p className="numero">
              Nº {String(pokemon.id).padStart(3, "0")}
            </p>

            {pokemon.sprites.front_default ? (
              <img
                className="pokemon-imagem"
                src={pokemon.sprites.front_default}
                alt={pokemon.name}
              />
            ) : (
              <p>Imagem não disponível</p>
            )}

            <h2>{pokemon.name}</h2>

            <div className="tipos">
              {pokemon.types.map((item) => (
                <span className="tipo" key={item.type.name}>
                  {item.type.name}
                </span>
              ))}
            </div>

            <div className="detalhes">
              <p>
                Altura: <strong>{pokemon.height / 10} m</strong>
              </p>

              <p>
                Peso: <strong>{pokemon.weight / 10} kg</strong>
              </p>

              <p>
                Habilidades:{" "}
                <strong>
                  {pokemon.abilities
                    .map((item) => item.ability.name)
                    .join(", ")}
                </strong>
              </p>
            </div>

            <div className="estatisticas">
              <h3>ESTATÍSTICAS BASE</h3>

              {pokemon.stats.map((item) => (
                <div className="stat-linha" key={item.stat.name}>
                  <span className="stat-nome">
                    {item.stat.name.replace("-", " ")}
                  </span>

                  <strong className="stat-valor">{item.base_stat}</strong>

                  <div className="stat-barra">
                    <div
                      className="stat-progresso"
                      style={{
                        width: `${Math.min(
                          (item.base_stat / 255) * 100,
                          100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="secao-evolucoes">
            <h2>LINHA DE EVOLUÇÃO</h2>

            <div className="lista-evolucoes">
              {evolucoes.map((evolucao, index) => (
                <div className="evolucao" key={evolucao.name}>
                  {index > 0 && <span className="seta-evolucao">➜</span>}

                  <button
                    className="cartao-evolucao"
                    type="button"
                    onClick={() => setEvolucaoSelecionada(evolucao)}
                    aria-label={`Ver detalhes de ${evolucao.name}`}
                  >
                    {evolucao.image ? (
                      <img src={evolucao.image} alt={evolucao.name} />
                    ) : (
                      <div className="imagem-indisponivel">?</div>
                    )}

                    <h3>{evolucao.name}</h3>
                    <span className="etapa-evolucao">
                      {index === 0
                        ? "Inicial"
                        : index === evolucoes.length - 1
                        ? "Final"
                        : `Estágio ${index + 1}`}
                    </span>
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {evolucaoSelecionada && (
        <div
          className="modal-fundo"
          onClick={() => setEvolucaoSelecionada(null)}
        >
          <section
            className="modal-evolucao"
            role="dialog"
            aria-modal="true"
            aria-label={`Informações de ${evolucaoSelecionada.name}`}
            onClick={(evento) => evento.stopPropagation()}
          >
            <button
              className="modal-fechar"
              type="button"
              aria-label="Fechar"
              onClick={() => setEvolucaoSelecionada(null)}
            >
              ×
            </button>

            {evolucaoSelecionada.image ? (
              <img
                className="modal-pokemon-imagem"
                src={evolucaoSelecionada.image}
                alt={evolucaoSelecionada.name}
              />
            ) : (
              <div className="modal-imagem-indisponivel">?</div>
            )}

            <h2>{evolucaoSelecionada.name}</h2>

            <div className="evolucao-tipos">
              {evolucaoSelecionada.types.map((tipo) => (
                <span key={tipo}>{tipo}</span>
              ))}
            </div>

            <div className="modal-detalhes">
              <p>
                <span>Altura</span>
                <strong>
                  {evolucaoSelecionada.height > 0
                    ? `${evolucaoSelecionada.height / 10} m`
                    : "—"}
                </strong>
              </p>

              <p>
                <span>Peso</span>
                <strong>
                  {evolucaoSelecionada.weight > 0
                    ? `${evolucaoSelecionada.weight / 10} kg`
                    : "—"}
                </strong>
              </p>

              <p>
                <span>Habilidades</span>
                <strong>
                  {evolucaoSelecionada.abilities.join(", ") || "—"}
                </strong>
              </p>
            </div>
          </section>
        </div>
      )}

      <footer>POKÉDEX DIGITAL • API: POKEAPI</footer>
    </main>
  );
}

export default App;