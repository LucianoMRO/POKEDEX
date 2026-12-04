import type { CSSProperties } from "react";
import { corDoTipo, GERACOES, TIPO_PT, TIPOS } from "../constantes";
import type { Ordem } from "../types";

interface Props {
  busca: string;
  tipo: string;
  geracao: number;
  ordem: Ordem;
  soFavoritos: boolean;
  totalFavoritos: number;
  tiposProntos: boolean;
  temFiltros: boolean;
  onBusca: (valor: string) => void;
  onTipo: (valor: string) => void;
  onGeracao: (valor: number) => void;
  onOrdem: (valor: Ordem) => void;
  onSoFavoritos: (valor: boolean) => void;
  onAleatorio: () => void;
  onLimpar: () => void;
}

export default function Filtros(p: Props) {
  return (
    <section className="filtros" aria-label="Pesquisa e filtros">
      <div className="filtros-linha">
        <div className="campo-busca">
          <span className="campo-icone" aria-hidden="true">
            ⌕
          </span>
          <input
            type="text"
            inputMode="search"
            autoComplete="off"
            spellCheck={false}
            value={p.busca}
            placeholder="Buscar por nome ou número (ex.: pikachu, 25)"
            aria-label="Pesquisar por nome ou número"
            onChange={(e) => p.onBusca(e.target.value)}
          />
          {p.busca && (
            <button
              type="button"
              className="campo-limpar"
              aria-label="Limpar busca"
              onClick={() => p.onBusca("")}
            >
              ×
            </button>
          )}
        </div>

        <label className="seletor">
          <span>Geração</span>
          <select
            value={p.geracao}
            onChange={(e) => p.onGeracao(Number(e.target.value))}
          >
            <option value={0}>Todas</option>
            {GERACOES.map((g) => (
              <option key={g.numero} value={g.numero}>
                {g.numero} · {g.regiao}
              </option>
            ))}
          </select>
        </label>

        <label className="seletor">
          <span>Ordenar</span>
          <select value={p.ordem} onChange={(e) => p.onOrdem(e.target.value as Ordem)}>
            <option value="numero">Número ↑</option>
            <option value="numero-desc">Número ↓</option>
            <option value="nome">Nome A–Z</option>
            <option value="nome-desc">Nome Z–A</option>
          </select>
        </label>

        <button
          type="button"
          className={`btn ${p.soFavoritos ? "btn-ativo" : ""}`}
          aria-pressed={p.soFavoritos}
          onClick={() => p.onSoFavoritos(!p.soFavoritos)}
        >
          ♥ Favoritos ({p.totalFavoritos})
        </button>

        <button type="button" className="btn btn-primario" onClick={p.onAleatorio}>
          ⚄ Aleatório
        </button>
      </div>

      <div className="chips" role="group" aria-label="Filtrar por tipo">
        <button
          type="button"
          className={`chip ${p.tipo === "" ? "chip-ativo" : ""}`}
          aria-pressed={p.tipo === ""}
          onClick={() => p.onTipo("")}
        >
          Todos
        </button>

        {TIPOS.map((t) => (
          <button
            key={t}
            type="button"
            className={`chip ${p.tipo === t ? "chip-ativo" : ""}`}
            style={{ "--cor": corDoTipo(t) } as CSSProperties}
            aria-pressed={p.tipo === t}
            disabled={!p.tiposProntos}
            onClick={() => p.onTipo(p.tipo === t ? "" : t)}
          >
            <i aria-hidden="true" />
            {TIPO_PT[t]}
          </button>
        ))}
      </div>

      {p.temFiltros && (
        <button type="button" className="link-limpar" onClick={p.onLimpar}>
          Limpar todos os filtros
        </button>
      )}
    </section>
  );
}
