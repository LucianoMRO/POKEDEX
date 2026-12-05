// Barra de busca e filtros: texto, geração, ordenação, favoritos, aleatório e chips de tipo.
import { useState, type CSSProperties, type FormEvent } from "react";
import { corDoTipo, GERACOES, TIPO_PT, TIPOS } from "../constantes";
import { useT } from "../i18n";
import type { Ordem } from "../types";

// Valores atuais dos filtros e as funções que os alteram.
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

// Desenha os campos de filtro; a busca por texto só vale ao clicar em "Buscar" ou apertar Enter.
export default function Filtros(p: Props) {
  const t = useT();
  // texto digitado no campo (só vira busca ao clicar em "Buscar" ou apertar Enter)
  const [texto, setTexto] = useState(p.busca);
  const [buscaAnterior, setBuscaAnterior] = useState(p.busca);

  // mantém o campo sincronizado quando a busca é limpa por fora ("Limpar filtros")
  if (p.busca !== buscaAnterior) {
    setBuscaAnterior(p.busca);
    setTexto(p.busca);
  }

  function buscar(e: FormEvent) {
    e.preventDefault();
    p.onBusca(texto.trim());
  }

  function limparBusca() {
    setTexto("");
    p.onBusca("");
  }

  return (
    <section className="filtros" aria-label={t("Pesquisa e filtros")}>
      <div className="filtros-linha">
        <form className="busca-form" role="search" onSubmit={buscar}>
          <div className="campo-busca">
            <span className="campo-icone" aria-hidden="true">
              ⌕
            </span>
            <input
              type="text"
              inputMode="search"
              autoComplete="off"
              spellCheck={false}
              value={texto}
              placeholder={t("Buscar por nome ou número (ex.: pikachu, 25)")}
              aria-label={t("Pesquisar por nome ou número")}
              onChange={(e) => setTexto(e.target.value)}
            />
            {texto && (
              <button
                type="button"
                className="campo-limpar"
                aria-label={t("Limpar busca")}
                onClick={limparBusca}
              >
                ×
              </button>
            )}
          </div>
          <button type="submit" className="btn btn-primario btn-buscar">
            {t("Buscar")}
          </button>
        </form>

        <label className="seletor">
          <span>{t("Geração")}</span>
          <select
            value={p.geracao}
            onChange={(e) => p.onGeracao(Number(e.target.value))}
          >
            <option value={0}>{t("Todas")}</option>
            {GERACOES.map((g) => (
              <option key={g.numero} value={g.numero}>
                {g.numero} · {t(g.regiao)}
              </option>
            ))}
          </select>
        </label>

        <label className="seletor">
          <span>{t("Ordenar")}</span>
          <select value={p.ordem} onChange={(e) => p.onOrdem(e.target.value as Ordem)}>
            <option value="numero">{t("Número ↑")}</option>
            <option value="numero-desc">{t("Número ↓")}</option>
            <option value="nome">{t("Nome A–Z")}</option>
            <option value="nome-desc">{t("Nome Z–A")}</option>
          </select>
        </label>

        <button
          type="button"
          className={`btn ${p.soFavoritos ? "btn-ativo" : ""}`}
          aria-pressed={p.soFavoritos}
          onClick={() => p.onSoFavoritos(!p.soFavoritos)}
        >
          ♥ {t("Favoritos")} ({p.totalFavoritos})
        </button>

        <button type="button" className="btn btn-primario" onClick={p.onAleatorio}>
          ⚄ {t("Aleatório")}
        </button>
      </div>

      <div className="chips" role="group" aria-label={t("Filtrar por tipo")}>
        <button
          type="button"
          className={`chip ${p.tipo === "" ? "chip-ativo" : ""}`}
          aria-pressed={p.tipo === ""}
          onClick={() => p.onTipo("")}
        >
          {t("Todos")}
        </button>

        {TIPOS.map((tp) => (
          <button
            key={tp}
            type="button"
            className={`chip ${p.tipo === tp ? "chip-ativo" : ""}`}
            style={{ "--cor": corDoTipo(tp) } as CSSProperties}
            aria-pressed={p.tipo === tp}
            disabled={!p.tiposProntos}
            onClick={() => p.onTipo(p.tipo === tp ? "" : tp)}
          >
            <i aria-hidden="true" />
            {t(TIPO_PT[tp])}
          </button>
        ))}
      </div>

      {p.temFiltros && (
        <button type="button" className="link-limpar" onClick={p.onLimpar}>
          {t("Limpar todos os filtros")}
        </button>
      )}
    </section>
  );
}
