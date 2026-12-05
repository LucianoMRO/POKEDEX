// Rota simples por hash da URL (#/pokemon/25): decide qual Pokémon está aberto no modal
// e permite compartilhar o link e usar o botão voltar do navegador.
import { useSyncExternalStore } from "react";
import { TOTAL_POKEMON } from "./api";

// Funções que querem ser avisadas quando a URL muda.
// Posição do card clicado na tela; o modal usa para "sair" do card e expandir até o centro.
export const origemCard: { rect: DOMRect | null } = { rect: null };

const ouvintes = new Set<() => void>();

// Avisa todos os ouvintes que a URL mudou.
function notificar() {
  ouvintes.forEach((ouvinte) => ouvinte());
}

// Registra um ouvinte (usado pelo useSyncExternalStore) e devolve a função que remove.
function inscrever(ouvinte: () => void) {
  ouvintes.add(ouvinte);
  window.addEventListener("popstate", ouvinte);
  window.addEventListener("hashchange", ouvinte);

  return () => {
    ouvintes.delete(ouvinte);
    window.removeEventListener("popstate", ouvinte);
    window.removeEventListener("hashchange", ouvinte);
  };
}

// Lê o número do Pokémon na URL; devolve null se não houver ou se for inválido.
function lerId(): number | null {
  const encontrado = /^#\/pokemon\/(\d+)$/.exec(window.location.hash);
  if (!encontrado) return null;

  const id = Number(encontrado[1]);
  return id >= 1 && id <= TOTAL_POKEMON ? id : null;
}

// Abre o modal de um Pokémon (muda a URL). Com "substituir", troca a URL sem criar nova entrada no histórico.
export function abrirPokemon(id: number, substituir = false) {
  const url = `#/pokemon/${id}`;
  if (window.location.hash === url) return;

  if (substituir) {
    history.replaceState(history.state, "", url);
  } else {
    history.pushState({ modal: true }, "", url);
  }

  notificar();
}

// Fecha o modal: volta no histórico se ele foi aberto pelo app, senão apenas limpa o hash.
export function fecharPokemon() {
  const estado = history.state as { modal?: boolean } | null;

  if (estado?.modal) {
    history.back();
    return;
  }

  history.replaceState(null, "", window.location.pathname + window.location.search);
  notificar();
}

// Hook que devolve o número do Pokémon aberto (ou null) e atualiza quando a URL muda.
export function usePokemonDaUrl(): number | null {
  return useSyncExternalStore(inscrever, lerId);
}
