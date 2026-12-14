import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import SearchBar from "./components/SearchBar";
import PokemonCard from "./components/PokemonCard";
import PokemonList from "./components/PokemonList";
import Landing from "./components/Landing";
import InfoModal from "./components/InfoModal";
import CreditsModal from "./components/CreditsModal";
import SiteHeader from "./components/SiteHeader";
import SiteFooter from "./components/SiteFooter";
import Backpack from "./components/Backpack";
import { useAllPokemon } from "./hooks/useAllPokemon";
import { useFavorites } from "./hooks/useFavorites";
import { fetchPokemon, PokemonNotFoundError, spriteUrl } from "./services/pokeapi";
import type { Pokemon } from "./types";
import { getTypeInfo } from "./typeInfo";

const APP_SESSION_KEY = "pokedex:app-session:v1";

type AppSession = {
  started: boolean;
  view: "home" | "bag";
  pokemonName: string | null;
  favoritesDetailOpen: boolean;
  scrollY: number;
};

function readAppSession(): AppSession {
  const emptySession: AppSession = {
    started: false,
    view: "home",
    pokemonName: null,
    favoritesDetailOpen: false,
    scrollY: 0,
  };

  if (typeof window === "undefined") return emptySession;

  try {
    const stored = window.localStorage.getItem(APP_SESSION_KEY);
    if (!stored) return emptySession;

    const parsed: unknown = JSON.parse(stored);
    if (!parsed || typeof parsed !== "object") return emptySession;
    const session = parsed as Partial<AppSession>;

    return {
      started: session.started === true,
      view: session.view === "bag" ? "bag" : "home",
      pokemonName: typeof session.pokemonName === "string" ? session.pokemonName : null,
      favoritesDetailOpen: session.favoritesDetailOpen === true,
      scrollY: typeof session.scrollY === "number" && Number.isFinite(session.scrollY)
        ? Math.max(0, session.scrollY)
        : 0,
    };
  } catch {
    return emptySession;
  }
}

function saveAppSession(session: AppSession) {
  try {
    window.localStorage.setItem(APP_SESSION_KEY, JSON.stringify(session));
  } catch {
    // O site continua funcionando mesmo se o navegador bloquear o armazenamento.
  }
}

// Atualiza o endereço visível e o título conforme a seção aberta, sem recarregar o app.
function updatePageAddress(fragment: string, pageTitle: string) {
  if (typeof window === "undefined") return;
  const hash = `#${fragment}`;
  if (window.location.hash !== hash) {
    window.history.replaceState(window.history.state, "", hash);
  }
  document.title = `${pageTitle} | Pokédex`;
}

// Os Pokémon da tela inicial são fixos para a animação de abertura.
// No catálogo, os caminhantes são sorteados a cada entrada na página.
const LANDING_SHOWCASE_IDS = new Set([1, 4, 7, 25, 94, 133, 150]);

function chooseCatalogWalkers(): number[] {
  const available = Array.from({ length: 1025 }, (_, index) => index + 1)
    .filter((id) => !LANDING_SHOWCASE_IDS.has(id));
  const chosen: number[] = [];

  while (chosen.length < 6 && available.length > 0) {
    const randomIndex = Math.floor(Math.random() * available.length);
    chosen.push(available.splice(randomIndex, 1)[0]);
  }

  return chosen;
}

// Caminhantes decorativos exclusivos do catálogo: reaproveitam a animação da tela inicial,
// mas recebem uma seleção aleatória e não repetem o grupo fixo da abertura.
function CatalogWalkers() {
  const [pokemonIds] = useState<number[]>(chooseCatalogWalkers);

  return (
    <ul className="showcase catalog-showcase" aria-hidden="true">
      {pokemonIds.map((id, index) => (
        <li key={id} style={{ "--i": index } as CSSProperties}>
          <img src={spriteUrl(id)} alt="" loading="lazy" />
        </li>
      ))}
    </ul>
  );
}

// Símbolos visuais com silhuetas próprias para cada elemento.
// Em vez de partículas abstratas, cada tipo usa uma forma imediatamente reconhecível.
const ELEMENTAL_POSITIONS = [8, 92, 22, 78, 36, 64, 14, 86, 46, 54, 28, 72];
const ELEMENTAL_SYMBOLS = Array.from({ length: 12 }, (_, index) => ({
  // Distribui os símbolos pelos dois lados da tela, incluindo posições próximas às bordas.
  left: `${ELEMENTAL_POSITIONS[index]}%`,
  top: `${7 + ((index * 29) % 82)}%`,
  delay: `${-((index * 1.17) % 9)}s`,
  duration: `${7.5 + (index % 4) * 1.8}s`,
  drift: `${(index % 2 === 0 ? 1 : -1) * (20 + (index % 3) * 16)}px`,
  size: `${40 + (index % 3) * 11}px`,
  rotation: `${(index * 47) % 360}deg`,
}));

function ElementalShape({ type }: { type: string }) {
  const common = {
    viewBox: "0 0 100 100",
    className: "elemental-shape",
    "aria-hidden": true as const,
  };

  switch (type) {
    case "electric":
      return <svg {...common}><path d="M57 3 19 56h25l-8 41 47-61H56L57 3Z" fill="currentColor" stroke="#fff6bf" strokeWidth="3" strokeLinejoin="round" /></svg>;
    case "fire":
      return <svg {...common}><path d="M53 5c7 20-5 25 8 39 5-9 10-13 12-20 20 25 22 43 8 59-9 11-22 15-37 12C19 89 12 65 27 43c4 10 9 14 13 16C38 38 50 27 53 5Z" fill="currentColor" stroke="#ffe0a6" strokeWidth="3" strokeLinejoin="round"/><path d="M53 53c11 12 12 21 5 30-5 6-15 5-19-1-5-8 1-18 14-29Z" fill="#fff2bd" opacity=".82"/></svg>;
    case "water":
      return <svg {...common}><path d="M50 6C39 23 19 44 19 63a31 31 0 0 0 62 0C81 44 61 23 50 6Z" fill="currentColor" stroke="#d9f6ff" strokeWidth="4"/><path d="M34 65c2 10 8 15 17 17" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".8"/></svg>;
    case "grass":
      return <svg {...common}><path d="M13 78C15 31 48 10 88 13 86 54 61 86 13 78Z" fill="currentColor" stroke="#e4ffd0" strokeWidth="3" strokeLinejoin="round"/><path d="M15 83c23-27 43-43 68-60M43 57l-2-21M57 46l20 1" fill="none" stroke="#f1ffe4" strokeWidth="4" strokeLinecap="round"/></svg>;
    case "ice":
      return <svg {...common}><g fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"><path d="M50 8v84M14 29l72 42M14 71l72-42"/><path d="m50 8-9 12m9-12 9 12M50 92l-9-12m9 12 9-12M14 29l15 1m-15-1 5 14m67 28-15-1m15 1-5-14M14 71l5-14m-5 14 15-1m57-41-5 14m5-14-15 1"/></g></svg>;
    case "fighting":
      return <svg {...common}><path d="M18 54V35c0-7 11-8 13-1l3 13V24c0-9 13-9 13 0v20-27c0-9 13-9 13 0v28-21c0-9 13-9 13 0v27l4-10c4-9 16-3 12 6L80 75c-4 11-13 17-26 17H42C27 92 18 78 18 64V54Z" fill="currentColor" stroke="#ffe1dc" strokeWidth="3" strokeLinejoin="round"/></svg>;
    case "poison":
      return <svg {...common}><path d="M35 17h30M43 17v20L23 70c-6 11 2 19 14 19h26c12 0 20-8 14-19L57 37V17" fill="currentColor" stroke="#f3d5ff" strokeWidth="4" strokeLinejoin="round"/><path d="M30 68h40" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".8"/><circle cx="44" cy="59" r="4" fill="#fff"/><circle cx="59" cy="53" r="3" fill="#fff"/></svg>;
    case "ground":
      return <svg {...common}><path d="m8 73 20-30 15 12 18-35 31 53-5 13H15Z" fill="currentColor" stroke="#f8e0b8" strokeWidth="4" strokeLinejoin="round"/><path d="m28 43 10 10m23-33-5 20m13 17 12 24" stroke="#fff0cf" strokeWidth="4" strokeLinecap="round" opacity=".72"/></svg>;
    case "flying":
      return <svg {...common}><path d="M14 85C29 54 54 25 88 10 78 49 58 77 14 85Z" fill="currentColor" stroke="#eeeaff" strokeWidth="3" strokeLinejoin="round"/><path d="M12 88c28-27 46-45 75-72M39 65l-4-23m20 3 1-18m-2 43 20-2" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".85"/></svg>;
    case "psychic":
      return <svg {...common}><path d="M74 25C59 9 32 17 24 37 13 65 39 85 60 73c16-9 12-31-3-34-10-2-17 7-13 15 2 4 7 5 10 2" fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round"/><circle cx="76" cy="25" r="7" fill="#fff"/></svg>;
    case "bug":
      return <svg {...common}><g fill="currentColor" stroke="#f5ffc7" strokeWidth="3"><ellipse cx="35" cy="43" rx="20" ry="16" transform="rotate(-30 35 43)"/><ellipse cx="65" cy="43" rx="20" ry="16" transform="rotate(30 65 43)"/><ellipse cx="50" cy="57" rx="10" ry="26"/><circle cx="50" cy="25" r="10"/></g><g fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round"><path d="m44 18-9-10m21 10 9-10M40 57 22 72m38-15 18 15M42 69 32 88m26-19 10 19"/></g></svg>;
    case "rock":
      return <svg {...common}><path d="m11 73 9-38 24-20 30 11 16 35-17 27-42 2Z" fill="currentColor" stroke="#eee0c9" strokeWidth="4" strokeLinejoin="round"/><path d="m20 35 24 10 30-19M44 45l-13 45m13-45 30 43" fill="none" stroke="#fff" strokeWidth="3" opacity=".42"/></svg>;
    case "ghost":
      return <svg {...common}><path d="M18 84V43a32 32 0 0 1 64 0v41L68 73 51 86 34 73Z" fill="currentColor" stroke="#e9e1ff" strokeWidth="4" strokeLinejoin="round"/><ellipse cx="39" cy="47" rx="5" ry="8" fill="#fff"/><ellipse cx="62" cy="47" rx="5" ry="8" fill="#fff"/><path d="M43 62q7 7 14 0" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round"/></svg>;
    case "dragon":
      return <svg {...common}><path d="M18 77 36 44l-4-25 22 13 12-22 4 31 18 10-29 4-23 30Z" fill="currentColor" stroke="#e9ddff" strokeWidth="3" strokeLinejoin="round"/><path d="m57 45 17-11m-24 28 21-4" stroke="#fff" strokeWidth="4" strokeLinecap="round"/></svg>;
    case "dark":
      return <svg {...common}><path d="M74 13C44 17 27 43 35 68c6 20 28 29 49 18-8 12-23 19-39 16C18 98 2 73 10 47 18 22 47 6 74 13Z" fill="currentColor" stroke="#e4d9f1" strokeWidth="3"/><path d="M69 25q10 5 14 16" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".75"/></svg>;
    case "steel":
      return <svg {...common}><path d="m50 7 10 9 14-2 3 14 13 8-7 13 4 14-14 5-8 12-15-5-14 5-8-13-13-6 4-15-7-13 13-8 3-14 14 2Z" fill="currentColor" stroke="#f1f7ff" strokeWidth="4" strokeLinejoin="round"/><circle cx="50" cy="50" r="15" fill="#53647d" stroke="#fff" strokeWidth="5"/><circle cx="50" cy="50" r="5" fill="#eaf5ff"/></svg>;
    case "fairy":
      return <svg {...common}><path d="m50 5 11 30 31 3-24 20 8 31-26-17-26 17 8-31L8 38l31-3Z" fill="currentColor" stroke="#ffe8f6" strokeWidth="3" strokeLinejoin="round"/><path d="m50 23 5 18 18 2-14 11 4 18-13-10-13 10 4-18-14-11 18-2Z" fill="#fff" opacity=".62"/></svg>;
    default:
      return <svg {...common}><g fill="currentColor"><ellipse cx="50" cy="65" rx="26" ry="20"/><circle cx="24" cy="35" r="11"/><circle cx="43" cy="25" r="11"/><circle cx="62" cy="25" r="11"/><circle cx="79" cy="36" r="11"/></g></svg>;
  }
}

function ElementalBackground({ types }: { types: string[] }) {
  const uniqueTypes = [...new Set(types)].filter(Boolean).slice(0, 2);
  if (uniqueTypes.length === 0) return null;

  return (
    <div className="elemental-effects" aria-hidden="true">
      {uniqueTypes.map((type, typeIndex) => (
        <div className={`elemental-layer effect-${type}`} key={type}>
          {ELEMENTAL_SYMBOLS.map((symbol, index) => (
            <span
              className="elemental-symbol"
              key={`${type}-${index}`}
              style={{
                "--symbol-left": symbol.left,
                "--symbol-top": symbol.top,
                "--symbol-delay": `${Number.parseFloat(symbol.delay) - typeIndex * 0.9}s`,
                "--symbol-duration": symbol.duration,
                "--symbol-drift": symbol.drift,
                "--symbol-size": symbol.size,
                "--symbol-rotation": symbol.rotation,
              } as CSSProperties}
            >
              <ElementalShape type={type} />
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

// Componente principal: guarda o estado da busca e decide o que aparece na tela.
export default function App() {
  // Recupera a última tela usada para que atualizar o navegador não reabra a introdução.
  const [savedSession] = useState<AppSession>(readAppSession);
  const restoredPokemonName = useRef<string | null>(savedSession.pokemonName);
  const restoredScrollY = useRef(savedSession.scrollY);
  const didRestorePokemon = useRef(false);
  const didRestoreScroll = useRef(false);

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
  // false = mostra a tela inicial; true = mostra a Pokédex.
  const [started, setStarted] = useState(savedSession.started);
  // "home" = busca e lista; "bag" = página da mochila com os favoritos.
  const [view, setView] = useState<"home" | "bag">(savedSession.view);
  const [showInfo, setShowInfo] = useState(false);
  const [showCredits, setShowCredits] = useState(false);
  // Indica que o painel foi aberto a partir dos favoritos, sem trocar de página.
  const [favoritesDetailOpen, setFavoritesDetailOpen] = useState(savedSession.favoritesDetailOpen);
  // Lista de todos os Pokémon, carregada uma vez e usada na lista da página e no autocompletar.
  const { pokemons, loading: listLoading, error: listError } = useAllPokemon();
  const { favorites, toggleFavorite, isFavorite } = useFavorites();

  // Mantém o título da aba e o endereço alinhados com a página principal atual.
  useEffect(() => {
    if (!started) updatePageAddress("inicio", "Início");
    else if (view === "bag" && favoritesDetailOpen && pokemon) {
      const slug = pokemon.name.toLowerCase().replace(/[^a-z0-9-]+/g, "-");
      updatePageAddress(`favoritos-pokemon-${slug}`, `Favoritos • ${pokemon.name.replace(/-/g, " ")}`);
    }
    else if (view === "bag") updatePageAddress("favoritos", "Favoritos");
    else if (pokemon) {
      const slug = pokemon.name.toLowerCase().replace(/[^a-z0-9-]+/g, "-");
      updatePageAddress(`pokemon-${slug}`, pokemon.name.replace(/-/g, " "));
    } else updatePageAddress("pokedex", "Pokédex");
  }, [started, view, pokemon, favoritesDetailOpen]);

  // Atualiza também o título quando a pessoa usa os links de âncora do rodapé.
  useEffect(() => {
    function handleHashChange() {
      const fragment = window.location.hash.slice(1);
      const titles: Record<string, string> = {
        inicio: "Início",
        pokedex: "Pokédex",
        favoritos: "Favoritos",
        "favoritos-busca": "Busca nos favoritos",
        busca: "Buscar Pokémon",
        "lista-pokemon": "Catálogo de Pokémon",
        elementos: "Filtrar por elemento",
        "sobre-footer": "Sobre a Pokédex",
      };
      if (fragment.startsWith("elementos-")) {
        const type = fragment.slice("elementos-".length);
        document.title = `Catálogo • ${type === "todos" ? "Todos os elementos" : getTypeInfo(type).label} | Pokédex`;
      } else if (fragment.startsWith("favoritos-elemento-")) {
        const type = fragment.slice("favoritos-elemento-".length);
        document.title = `Favoritos • ${getTypeInfo(type).label} | Pokédex`;
      } else if (fragment.startsWith("favoritos-pokemon-")) {
        document.title = `Favoritos • ${fragment.slice("favoritos-pokemon-".length).replace(/-/g, " ")} | Pokédex`;
      } else if (fragment.startsWith("pokemon-")) {
        document.title = `${fragment.slice("pokemon-".length).replace(/-/g, " ")} | Pokédex`;
      } else if (titles[fragment]) {
        document.title = `${titles[fragment]} | Pokédex`;
      }
    }
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  // O fundo da segunda página acompanha as cores do tipo do Pokémon exibido.
  // Quando ele tem dois tipos, usamos as duas cores do card.
  // Sem Pokémon selecionado, a Pokédex usa o mesmo azul do céu da tela inicial.
  // Ao selecionar um Pokémon, as cores do tipo dele passam a personalizar a página.
  // Na página de favoritos, o céu permanece sempre com as cores azuis padrão.
  // O tema do Pokémon só colore o fundo quando estamos na tela principal da Pokédex.
  const showPokemonTheme = view === "home" && pokemon !== null;
  const pageAccent = showPokemonTheme
    ? getTypeInfo(pokemon.types[0]?.type.name ?? "").color
    : "#3d8ae8";
  const pageAccentSecondary = showPokemonTheme
    ? getTypeInfo(pokemon.types[1]?.type.name ?? pokemon.types[0]?.type.name ?? "").color
    : "#79b9f3";

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--page-accent", pageAccent);
    root.style.setProperty("--page-accent-secondary", pageAccentSecondary);
  }, [pageAccent, pageAccentSecondary]);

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
      if (requestId === lastRequest.current) {
        restoredPokemonName.current = null;
        setPokemon(data);
        const slug = data.name.toLowerCase().replace(/[^a-z0-9-]+/g, "-");
        if (view === "bag") {
          updatePageAddress(`favoritos-pokemon-${slug}`, `Favoritos • ${data.name.replace(/-/g, " ")}`);
        } else {
          updatePageAddress(`pokemon-${slug}`, data.name.replace(/-/g, " "));
        }
      }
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

  // Ao atualizar a página, recupera o último Pokémon selecionado.
  useEffect(() => {
    if (!started || didRestorePokemon.current || !restoredPokemonName.current) return;

    didRestorePokemon.current = true;
    void search(restoredPokemonName.current);
  }, [started]);

  // Salva tela, Pokémon selecionado e rolagem para continuar de onde o usuário parou.
  useEffect(() => {
    if (!started) return;

    const saveCurrentSession = () => {
      saveAppSession({
        started,
        view,
        pokemonName: pokemon?.name ?? restoredPokemonName.current,
        favoritesDetailOpen,
        scrollY: restoredScrollY.current || window.scrollY,
      });
    };

    const saveCurrentScroll = () => {
      saveAppSession({
        started,
        view,
        pokemonName: pokemon?.name ?? restoredPokemonName.current,
        favoritesDetailOpen,
        scrollY: window.scrollY,
      });
    };

    saveCurrentSession();
    window.addEventListener("scroll", saveCurrentScroll, { passive: true });
    window.addEventListener("pagehide", saveCurrentScroll);

    return () => {
      window.removeEventListener("scroll", saveCurrentScroll);
      window.removeEventListener("pagehide", saveCurrentScroll);
    };
  }, [started, view, pokemon, favoritesDetailOpen]);

  // Restaura a rolagem depois que a lista e o Pokémon salvo já apareceram na tela.
  useEffect(() => {
    if (!started || didRestoreScroll.current || loading || (view === "home" && listLoading)) return;

    const savedY = restoredScrollY.current;
    if (savedY <= 0) {
      didRestoreScroll.current = true;
      return;
    }

    let firstFrame = 0;
    let secondFrame = 0;
    firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => {
        window.scrollTo({ top: savedY, behavior: "auto" });
        restoredScrollY.current = 0;
        didRestoreScroll.current = true;
      });
    });

    return () => {
      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
    };
  }, [started, view, listLoading, loading, pokemon]);

  // Entra diretamente na Pokédex quando a pessoa conclui a abertura.
  function handleStart() {
    restoredScrollY.current = 0;
    didRestoreScroll.current = true;
    setView("home");
    setFavoritesDetailOpen(false);
    setPokemon(null);
    setStarted(true);
    updatePageAddress("pokedex", "Pokédex");
  }

  // Volta à tela de abertura, limpando o resultado e invalidando buscas em andamento.
  function handleHome() {
    lastRequest.current += 1;
    setPokemon(null);
    setFavoritesDetailOpen(false);
    setLoading(false);
    setError("");
    setShowInfo(false);
    setShowCredits(false);
    listReturnTarget.current = null;
    restoredPokemonName.current = null;
    restoredScrollY.current = 0;
    didRestorePokemon.current = true;
    didRestoreScroll.current = true;
    try {
      window.localStorage.removeItem(APP_SESSION_KEY);
    } catch {
      // A volta para o início continua funcionando sem localStorage.
    }
    setStarted(false);
    setView("home");
    updatePageAddress("inicio", "Início");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Desce suavemente até o final completo da página do catálogo.
  function scrollToCatalogBottom() {
    const pageHeight = Math.max(
      document.body.scrollHeight,
      document.documentElement.scrollHeight,
    );
    window.scrollTo({ top: pageHeight, behavior: "smooth" });
  }

  // Abre a mochila (favoritos) ou volta para a Pokédex.
  function openBag() {
    setFavoritesDetailOpen(false);
    setView("bag");
    updatePageAddress("favoritos", "Favoritos");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function closeBag() {
    lastRequest.current += 1;
    setLoading(false);
    setError("");
    setFavoritesDetailOpen(false);
    setPokemon(null);
    setView("home");
    updatePageAddress("pokedex", "Pokédex");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Abre os detalhes no próprio catálogo de favoritos, sem trocar de página nem rolar a tela.
  function handleOpenFromBag(name: string) {
    listReturnTarget.current = null;
    setFavoritesDetailOpen(true);
    setPokemon(null);
    search(name);
  }

  // Ao selecionar um Pokémon na lista, guarda o ponto exato de retorno antes de abrir
  // os detalhes no topo. O elemento da lista continua montado enquanto os detalhes aparecem.
  function handleSelect(name: string, element: HTMLButtonElement) {
    listReturnTarget.current = {
      element,
      viewportTop: element.getBoundingClientRect().top,
    };
    // Vai direto ao painel, sem animação de rolagem.
    window.scrollTo(0, 0);
    const slug = name.toLowerCase().replace(/[^a-z0-9-]+/g, "-");
    updatePageAddress(`pokemon-${slug}`, name.replace(/-/g, " "));
    search(name);
  }

  // Fecha o painel de detalhes, remove o tema do Pokémon e retorna ao ponto da lista
  // de onde os detalhes foram abertos, quando essa origem existe.
  function handleClosePokemon() {
    lastRequest.current += 1;
    setLoading(false);
    setError("");
    setPokemon(null);
    restoredPokemonName.current = null;
    restoredScrollY.current = 0;
    didRestorePokemon.current = true;

    if (view === "bag") {
      setFavoritesDetailOpen(false);
      listReturnTarget.current = null;
      updatePageAddress("favoritos", "Favoritos");
      saveAppSession({
        started: true,
        view: "bag",
        pokemonName: null,
        favoritesDetailOpen: false,
        scrollY: window.scrollY,
      });
      return;
    }

    updatePageAddress("pokedex", "Pokédex");
    const saved = listReturnTarget.current;
    listReturnTarget.current = null;

    if (saved?.element.isConnected) {
      // Espera o React remover o painel antes de recalcular a posição da lista.
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          if (!saved.element.isConnected) return;
          const currentTop = saved.element.getBoundingClientRect().top;
          const targetScrollY = Math.max(0, window.scrollY + currentTop - saved.viewportTop);
          // Retorna instantaneamente ao mesmo ponto da lista, sem deslizar a página.
          window.scrollTo(0, targetScrollY);
          saveAppSession({
            started: true,
            view: "home",
            pokemonName: null,
            favoritesDetailOpen: false,
            scrollY: targetScrollY,
          });
        });
      });
    }
  }

  // Dentro da cadeia evolutiva, não fazemos scroll: o usuário continua no mesmo ponto.
  function handleEvolutionSelect(name: string) {
    const normalizedName = name.trim().toLowerCase().replace(/\s+/g, "-");
    // Evita uma nova requisição quando a evolução clicada já é a ficha aberta.
    if (pokemon?.name === normalizedName) return;

    // Nos favoritos, mantém o painel aberto na mesma posição enquanto os dados
    // da evolução escolhida são atualizados, como acontece no catálogo.
    if (view === "bag") setFavoritesDetailOpen(true);
    void search(name);
  }

  // Enquanto o usuário não clicar em "Começar", mostra só a tela inicial
  // (a lista de Pokémon já é carregada por baixo, então a Pokédex abre pronta).
  if (!started) return <Landing onStart={handleStart} />;

  return (
    <main className={`app${showPokemonTheme ? " has-pokemon-theme" : ""}${view === "bag" ? " is-favorites-view" : ""}`}>
      {showPokemonTheme && pokemon && (
        <ElementalBackground types={pokemon.types.map(({ type }) => type.name)} />
      )}
      <SiteHeader
        variant="app"
        activeView={view}
        favoritesCount={favorites.length}
        onHome={handleHome}
        onFavorites={openBag}
        onPokedex={closeBag}
        onInfo={() => setShowInfo(true)}
      />

      {showInfo && <InfoModal onClose={() => setShowInfo(false)} />}
      {showCredits && <CreditsModal onClose={() => setShowCredits(false)} />}

      {view === "bag" ? (
        <Backpack
          favorites={favorites}
          selectedPokemon={favoritesDetailOpen ? pokemon : null}
          detailsActive={favoritesDetailOpen}
          detailLoading={loading}
          detailError={error}
          onOpen={handleOpenFromBag}
          onClosePokemon={handleClosePokemon}
          onSelectEvolution={handleEvolutionSelect}
          onRemove={toggleFavorite}
          onBack={closeBag}
          onAddressChange={updatePageAddress}
          isFavorite={isFavorite}
          onToggleSelectedFavorite={() => {
            if (pokemon) toggleFavorite({ id: pokemon.id, name: pokemon.name });
          }}
        />
      ) : (
        <>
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
              onClose={handleClosePokemon}
              isFavorite={isFavorite(pokemon.id)}
              onToggleFavorite={() => toggleFavorite({ id: pokemon.id, name: pokemon.name })}
            />
          )}

          <PokemonList
            pokemons={pokemons}
            loading={listLoading}
            error={listError}
            onSelect={handleSelect}
            onTypeChange={(type) => {
              const slug = type ? `elementos-${type}` : "elementos-todos";
              const label = type ? getTypeInfo(type).label : "Todos os elementos";
              updatePageAddress(slug, `Catálogo • ${label}`);
            }}
            onTabChange={(mode) => updatePageAddress(mode === "forms" ? "catalogo-formas" : "catalogo-oficial", mode === "forms" ? "Formas alternativas" : "Catálogo oficial")}
            onToggleFavorite={toggleFavorite}
            isFavorite={isFavorite}
          />


        </>
      )}

      {/* O cenário continua também na página de favoritos, sempre com grama e terra no final. */}
      <div className="catalog-ground" aria-hidden="true">
        <div className="catalog-hill-wrap">
          <span className="catalog-hill catalog-hill-back" />
          <span className="catalog-hill catalog-hill-front" />
        </div>
        {view === "home" && <CatalogWalkers />}
      </div>

      {/* O rodapé fica dentro da camada de terra em todas as páginas. */}
      <div className="catalog-underground">
        <SiteFooter
          variant="app"
          onHome={handleHome}
          onCredits={() => setShowCredits(true)}
          showListLinks={view === "home"}
        />
      </div>

      {view === "home" && (
        <>
          <button
            className="catalog-scroll-top"
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Subir até o topo do catálogo"
            title="Voltar ao topo"
          >
            <span aria-hidden="true">↑</span>
          </button>
          <button
            className="catalog-scroll-bottom"
            type="button"
            onClick={scrollToCatalogBottom}
            aria-label="Descer até o final do catálogo"
            title="Descer até o final"
          >
            <span aria-hidden="true">↓</span>
          </button>
        </>
      )}
    </main>
  );
}
