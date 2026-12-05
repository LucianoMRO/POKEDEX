// Cálculo de fraquezas, resistências e imunidades de um Pokémon a partir dos tipos dele.
import { TIPOS } from "./constantes";
import type { TipoInfo } from "./types";

// Tipos de ataque agrupados pelo multiplicador de dano que causam (×4, ×2, ×½, ×¼, ×0).
export interface Efetividade {
  x4: string[];
  x2: string[];
  x05: string[];
  x025: string[];
  x0: string[];
}

// Multiplica o efeito de cada tipo atacante contra cada tipo do Pokémon e agrupa o resultado.
export function calcularEfetividade(
  tiposDoPokemon: string[],
  todos: TipoInfo[]
): Efetividade {
  const defensores = todos.filter((t) => tiposDoPokemon.includes(t.name));
  const resultado: Efetividade = { x4: [], x2: [], x05: [], x025: [], x0: [] };

  for (const atacante of TIPOS) {
    let multiplicador = 1;

    for (const defensor of defensores) {
      if (defensor.noFrom.includes(atacante)) multiplicador *= 0;
      else if (defensor.doubleFrom.includes(atacante)) multiplicador *= 2;
      else if (defensor.halfFrom.includes(atacante)) multiplicador *= 0.5;
    }

    if (multiplicador === 0) resultado.x0.push(atacante);
    else if (multiplicador === 4) resultado.x4.push(atacante);
    else if (multiplicador === 2) resultado.x2.push(atacante);
    else if (multiplicador === 0.5) resultado.x05.push(atacante);
    else if (multiplicador === 0.25) resultado.x025.push(atacante);
  }

  return resultado;
}
