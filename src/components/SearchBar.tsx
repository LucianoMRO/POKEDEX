import { useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import { isAlternateForm, spriteUrl } from "../services/pokeapi";
import type { PokemonListItem } from "../types";

// Máximo de sugestões exibidas de uma vez.
const MAX_SUGGESTIONS = 8;

// Propriedades recebidas do App.
interface SearchBarProps {
  // Função chamada com o texto digitado (ou o nome escolhido) quando o usuário busca.
  onSearch: (query: string) => void;
  // Desativa o botão enquanto uma busca está em andamento.
  disabled: boolean;
  // Todos os Pokémon, usados para sugerir nomes enquanto o usuário digita.
  pokemons: PokemonListItem[];
}

// Campo de pesquisa (nome ou número) com autocompletar e botão de busca.
export default function SearchBar({ onSearch, disabled, pokemons }: SearchBarProps) {
  // Texto digitado no campo.
  const [text, setText] = useState("");
  // Se a lista de sugestões está aberta e qual item o teclado selecionou (-1 = nenhum).
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  // Sugestões: nomes que COMEÇAM com o texto digitado (ex.: "p" -> pidgey, pikachu...).
  const term = text.trim().toLowerCase().replace(/\s+/g, "-");
  const suggestions = term ? pokemons.filter((p) => p.name.startsWith(term)).slice(0, MAX_SUGGESTIONS) : [];
  const showSuggestions = open && suggestions.length > 0;

  // Escolhe uma sugestão: preenche o campo, fecha a lista e já faz a busca.
  function choose(name: string) {
    setText(name);
    setOpen(false);
    onSearch(name);
  }

  // Evita recarregar a página e envia o texto ao App (funciona com Enter e com o clique).
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setOpen(false);
    onSearch(text);
  }

  // Teclado: setas navegam pelas sugestões, Enter escolhe a selecionada e Esc fecha a lista.
  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (!showSuggestions) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((active + 1) % suggestions.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive(active <= 0 ? suggestions.length - 1 : active - 1);
    } else if (event.key === "Enter" && active >= 0) {
      event.preventDefault();
      choose(suggestions[active].name);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <form className="search" onSubmit={handleSubmit}>
      <div className="search-field">
        <input
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onKeyDown={handleKeyDown}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          placeholder="Nome ou número do Pokémon"
          aria-label="Nome ou número do Pokémon"
          role="combobox"
          aria-expanded={showSuggestions}
          aria-controls="suggestions"
          aria-autocomplete="list"
          autoComplete="off"
        />

        {/* O preventDefault no mouseDown mantém o foco no campo, para o clique na sugestão funcionar. */}
        {showSuggestions && (
          <ul id="suggestions" className="suggestions" role="listbox" onMouseDown={(event) => event.preventDefault()}>
            {suggestions.map(({ id, name }, index) => (
              <li
                key={id}
                role="option"
                aria-selected={index === active}
                className="suggestion"
                onClick={() => choose(name)}
              >
                <img src={spriteUrl(id)} alt="" />
                <span className="suggestion-number">{isAlternateForm(id) ? "Forma" : `#${String(id).padStart(3, "0")}`}</span>
                <span className="suggestion-name">{name.replace(/-/g, " ")}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <button type="submit" disabled={disabled}>
        Buscar
      </button>
    </form>
  );
}
