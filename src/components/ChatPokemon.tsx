import { useEffect, useRef, useState } from "react";
import { useT } from "../i18n";
import { lerChave, perguntarIA, persona, respostaLocal, salvarChave, type Msg } from "../personalidade";
import type { Detalhe } from "../types";

interface Props { detalhe: Detalhe; nome: string; idioma: string }

export default function ChatPokemon({ detalhe, nome, idioma }: Props) {
  const t = useT();
  const [msgs, setMsgs] = useState<Msg[]>([
    { de: "poke", texto: `*${nome}!* ${t("Vamos conversar?")}` },
  ]);
  const [texto, setTexto] = useState("");
  const [espera, setEspera] = useState(false);
  const [chave, setChave] = useState(lerChave);
  const [config, setConfig] = useState(false);
  const fim = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fim.current?.scrollIntoView({ block: "nearest" });
  }, [msgs, espera]);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    const q = texto.trim();
    if (!q || espera) return;
    const hist: Msg[] = [...msgs, { de: "eu", texto: q }];
    setMsgs(hist);
    setTexto("");
    setEspera(true);
    let resp: string;
    try {
      resp = chave ? await perguntarIA(detalhe, nome, idioma, hist, chave) : respostaLocal(detalhe, nome, q);
    } catch {
      resp = `*${nome}...* ${t("Não consegui responder. Confira sua chave de IA.")}`;
    }
    setMsgs([...hist, { de: "poke", texto: resp }]);
    setEspera(false);
  }

  return (
    <section className="chat" aria-label={t("Conversar com {0}", nome)}>
      <header className="chat-topo">
        <span className="chat-nome">{nome}</span>
        <span className="chat-modo">{chave ? "IA ON" : "OFFLINE"}</span>
        <button type="button" className="btn chat-cfg" onClick={() => setConfig(!config)} aria-expanded={config}>⚙</button>
      </header>
      <p className="chat-persona">♥ {persona(detalhe)}</p>
      {config && (
        <div className="chat-config">
          <input
            type="password"
            value={chave}
            placeholder="sk-ant-..."
            onChange={(e) => { setChave(e.target.value); salvarChave(e.target.value.trim()); }}
            aria-label={t("Chave da API Anthropic")}
          />
          <small>{t("Fica só no seu navegador. Sem chave, o Pokémon responde no modo simples.")}</small>
        </div>
      )}
      <div className="chat-log" role="log" aria-live="polite">
        {msgs.map((m, i) => (
          <p key={i} className={`bolha ${m.de}`}>{m.texto}</p>
        ))}
        {espera && <p className="bolha poke digitando">...</p>}
        <div ref={fim} />
      </div>
      <form className="chat-form" onSubmit={enviar}>
        <input
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder={t("Diga algo para {0}...", nome)}
          aria-label={t("Mensagem")}
          maxLength={300}
        />
        <button type="submit" className="btn btn-primario" disabled={espera}>▶</button>
      </form>
    </section>
  );
}
