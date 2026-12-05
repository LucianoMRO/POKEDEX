// Busca e filtros: campo grande de busca, botões visuais de tipo, chips de geração e ações rápidas.
import { useState, type CSSProperties, type FormEvent } from "react";
import { corDoTipo, GERACOES, TIPO_PT, TIPOS } from "../constantes";
import { useT } from "../i18n";
import type { Ordem } from "../types";
import IconeTipo from "./IconeTipo";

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
  const t = useT();
  // texto digitado (só vira busca ao clicar em "Buscar" ou apertar Enter)
  const [texto, setTexto] = useState(p.busca);
  const [buscaAnterior, setBuscaAnterior] = useState(p.busca);

  // mantém o campo sincronizado quando a busca é limpa por fora
  if (p.busca !== buscaAnterior) {
    setBuscaAnterior(p.busca);
    setTexto(p.busca);
  }

  function buscar(e: FormEvent) {
    e.preventDefault();
    p.onBusca(texto.trim());
  }

  return (
    <section className="filtros" aria-label={t("Pesquisa e filtros")}>
      <form className="busca-form" role="search" onSubmit={buscar}>
        <div className="campo-busca">
          <span className="campo-icone" aria-hidden="true">⌕</span>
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
            <button type="button" className="campo-limpar" aria-label={t("Limpar busca")} onClick={() => { setTexto(""); p.onBusca(""); }}>
              ×
            </button>
          )}
        </div>
        <button type="submit" className="btn btn-primario btn-buscar">{t("Buscar")}</button>
      </form>

      {/* Tipos: botões grandes com ícone; tocar de novo desmarca */}
      <div className="tipos-linha" role="group" aria-label={t("Filtrar por tipo")}>
        <button type="button" className={`tipo-tile ${p.tipo === "" ? "ativo" : ""}`} aria-pressed={p.tipo === ""} onClick={() => p.onTipo("")}>
          <IconeTipo />{t("Todos")}
        </button>
        {TIPOS.map((tp) => (
          <button
            key={tp}
            type="button"
            className={`tipo-tile ${p.tipo === tp ? "ativo" : ""}`}
            style={{ "--cor": corDoTipo(tp) } as CSSProperties}
            aria-pressed={p.tipo === tp}
            disabled={!p.tiposProntos}
            onClick={() => p.onTipo(p.tipo === tp ? "" : tp)}
          >
            <IconeTipo tipo={tp} />{t(TIPO_PT[tp])}
          </button>
        ))}
      </div>

      {/* Gerações: uma região por chip */}
      <div className="geracoes" role="group" aria-label={t("Geração")}>
        <button type="button" className={`chip ${p.geracao === 0 ? "chip-ativo" : ""}`} aria-pressed={p.geracao === 0} onClick={() => p.onGeracao(0)}>
          {t("Todas")}
        </button>
        {GERACOES.map((g) => (
          <button key={g.numero} type="button" className={`chip ${p.geracao === g.numero ? "chip-ativo" : ""}`} aria-pressed={p.geracao === g.numero} onClick={() => p.onGeracao(p.geracao === g.numero ? 0 : g.numero)}>
            {t(g.regiao)}
          </button>
        ))}
      </div>

      <div className="acoes-linha">
        <label className="seletor">
          <span>{t("Ordenar")}</span>
          <select value={p.ordem} onChange={(e) => p.onOrdem(e.target.value as Ordem)}>
            <option value="numero">{t("Número ↑")}</option>
            <option value="numero-desc">{t("Número ↓")}</option>
            <option value="nome">{t("Nome A–Z")}</option>
            <option value="nome-desc">{t("Nome Z–A")}</option>
          </select>
        </label>
        <button type="button" className={`btn ${p.soFavoritos ? "btn-ativo" : ""}`} aria-pressed={p.soFavoritos} onClick={() => p.onSoFavoritos(!p.soFavoritos)}>
          ♥ {t("Favoritos")} ({p.totalFavoritos})
        </button>
        <button type="button" className="btn btn-primario" onClick={p.onAleatorio}>⚄ {t("Aleatório")}</button>
        {p.temFiltros && <button type="button" className="link-limpar" onClick={p.onLimpar}>{t("Limpar todos os filtros")}</button>}
      </div>
    </section>
  );
}
