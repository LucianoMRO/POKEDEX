import { useRef, useState } from "react";
import SearchBar from "./components/SearchBar";
import PokemonCard from "./components/PokemonCard";
import PokemonList from "./components/PokemonList";
import Landing from "./components/Landing";
import InfoModal from "./components/InfoModal";
import CreditsModal from "./components/CreditsModal";
import SiteHeader from "./components/SiteHeader";
import SiteFooter from "./components/SiteFooter";
import { useAllPokemon } from "./hooks/useAllPokemon";
import { useFavorites } from "./hooks/useFavorites";
import { fetchPokemon, PokemonNotFoundError } from "./services/pokeapi";
import type { Pokemon } from "./types";

// Componente principal: guarda o estado da busca e decide o que aparece na tela.
export default function App() {
  // Pokémon devolvido pela API (null enquanto não há resultado).
  const [pokemon, setPokemon] = useState<Pokemon | null>(null);
  // true enquanto a requisição está em andamento (mostra "Carregando...").
  const [loading, setLoading] = useState(false);
  // Mensagem de erro exibida ao usuário (vazia = sem erro).
  const [error, setError] = useState("");
  // Contador das buscas: impede que uma resposta antiga sobrescreva uma mais recente.
  const lastRequest = useRef(0);
  // Guarda o card da lista clicado e a posição dele na tela antes de abrir os detalhes.
  // Assim, mesmo que o card de detalhes empurre a lista para baixo, podemos restaurar
  // exatamente o ponto em que o usuário estava navegando.
  const listReturnTarget = useRef<{ element: HTMLButtonElement; viewportTop: number } | null>(null);
  const [showReturnToList, setShowReturnToList] = useState(false);
  // false = mostra a tela inicial; true = mostra a Pokédex.
  const [started, setStarted] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [showCredits, setShowCredits] = useState(false);
  // Lista de todos os Pokémon, carregada uma vez e usada na lista da página e no autocompletar.
  const { pokemons, loading: listLoading, error: listError } = useAllPokemon();
  const { favorites, toggleFavorite, isFavorite } = useFavorites();

  // Busca um Pokémon na API e atualiza os estados conforme o resultado.
  async function search(query: string) {
    const term = query.trim();
    if (!term) {
      setError("Digite o nome ou o número de um Pokémon.");
      return;
    }

    const requestId = ++lastRequest.current;
    setLoading(true);
    setError("");

    try {
      const data = await fetchPokemon(term);
      if (requestId === lastRequest.current) setPokemon(data);
    } catch (err) {
      if (requestId !== lastRequest.current) return;
      // Mantém o último card válido visível caso a nova busca falhe.
      setError(
        err instanceof PokemonNotFoundError
          ? `Nenhum Pokémon encontrado para "${term}". Confira o nome ou o número.`
          : "Não foi possível falar com a PokéAPI. Verifique sua conexão e tente novamente."
      );
    } finally {
      // O "finally" roda com sucesso ou erro: garante que o carregamento termina.
      if (requestId === lastRequest.current) setLoading(false);
    }
  }

  // Volta à tela de abertura, limpando o resultado e invalidando buscas em andamento.
  function handleHome() {
    lastRequest.current += 1;
    setPokemon(null);
    setLoading(false);
    setError("");
    setShowInfo(false);
    setShowCredits(false);
    listReturnTarget.current = null;
    setShowReturnToList(false);
    setStarted(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Ao selecionar um Pokémon na lista, guarda o ponto exato de retorno antes de abrir
  // os detalhes no topo. O elemento da lista continua montado enquanto os detalhes aparecem.
  function handleSelect(name: string, element: HTMLButtonElement) {
    listReturnTarget.current = {
      element,
      viewportTop: element.getBoundingClientRect().top,
    };
    setShowReturnToList(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
    search(name);
  }

  // Volta ao mesmo card e à mesma posição da lista, compensando a altura dos detalhes
  // que foram inseridos acima dela.
  function handleReturnToList() {
    const saved = listReturnTarget.current;

    if (saved?.element.isConnected) {
      const currentTop = saved.element.getBoundingClientRect().top;
      const scrollDelta = currentTop - saved.viewportTop;
      window.scrollTo({
        top: Math.max(0, window.scrollY + scrollDelta),
        behavior: "smooth",
      });
    } else {
      document.getElementById("lista-pokemon")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    setShowReturnToList(false);
  }

  // Dentro da cadeia evolutiva, não fazemos scroll: o usuário continua no mesmo ponto.
  function handleEvolutionSelect(name: string) {
    search(name);
  }

  // Enquanto o usuário não clicar em "Começar", mostra só a tela inicial
  // (a lista de Pokémon já é carregada por baixo, então a Pokédex abre pronta).
  if (!started) return <Landing onStart={() => setStarted(true)} />;

  return (
    <main className="app">
      <SiteHeader variant="app" onHome={handleHome} onInfo={() => setShowInfo(true)} onCredits={() => setShowCredits(true)} />

      {showInfo && <InfoModal onClose={() => setShowInfo(false)} />}
      {showCredits && <CreditsModal onClose={() => setShowCredits(false)} />}

      <div id="busca">
        <SearchBar onSearch={search} disabled={loading} pokemons={pokemons} />
      </div>

      {/* Só mostramos a tela grande de carregamento quando ainda não existe um Pokémon.
          Durante a troca de evolução, o card atual permanece montado até o novo chegar. */}
      {loading && !pokemon && (
        <p className="status" role="status">
          <span className="spinner" aria-hidden="true" /> Carregando Pokémon...
        </p>
      )}

      {!loading && error && (
        <p className="status error" role="alert">
          {error}
        </p>
      )}

      {pokemon && (
        <PokemonCard
          pokemon={pokemon}
          loading={loading}
          onPrevious={() => search(String(pokemon.id - 1))}
          onNext={() => search(String(pokemon.id + 1))}
          onSelect={handleEvolutionSelect}
          isFavorite={isFavorite(pokemon.id)}
          onToggleFavorite={() => toggleFavorite({ id: pokemon.id, name: pokemon.name })}
        />
      )}

      <PokemonList
        pokemons={pokemons}
        favorites={favorites}
        loading={listLoading}
        error={listError}
        onSelect={handleSelect}
        onToggleFavorite={toggleFavorite}
        isFavorite={isFavorite}
      />

      {showReturnToList && (
        <button
          type="button"
          className="return-to-list"
          onClick={handleReturnToList}
          aria-label="Voltar à posição anterior na lista de Pokémon"
          title="Voltar ao ponto em que você estava na lista"
        >
          <span aria-hidden="true">↓</span>
          <span>Voltar à lista</span>
        </button>
      )}

      <SiteFooter variant="app" onHome={handleHome} onCredits={() => setShowCredits(true)} />
    </main>
  );
}
