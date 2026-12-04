import { useSyncExternalStore } from "react";
import { TOTAL_POKEMON } from "./api";

const ouvintes = new Set<() => void>();

function notificar() {
  ouvintes.forEach((ouvinte) => ouvinte());
}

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

function lerId(): number | null {
  const encontrado = /^#\/pokemon\/(\d+)$/.exec(window.location.hash);
  if (!encontrado) return null;

  const id = Number(encontrado[1]);
  return id >= 1 && id <= TOTAL_POKEMON ? id : null;
}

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

export function fecharPokemon() {
  const estado = history.state as { modal?: boolean } | null;

  if (estado?.modal) {
    history.back();
    return;
  }

  history.replaceState(null, "", window.location.pathname + window.location.search);
  notificar();
}

export function usePokemonDaUrl(): number | null {
  return useSyncExternalStore(inscrever, lerId);
}
