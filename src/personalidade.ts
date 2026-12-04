import type { Detalhe } from "./types";

const CHAVE = "pokedex-chave-ia";
export const lerChave = () => localStorage.getItem(CHAVE) ?? "";
export const salvarChave = (v: string) =>
  v ? localStorage.setItem(CHAVE, v) : localStorage.removeItem(CHAVE);

// Personalidades canônicas (jogos/anime). Os demais Pokémon usam o que a IA sabe do personagem.
const PERSONAS: Record<string, string> = {
  pikachu: "alegre, leal e corajoso; adora ketchup, odeia ficar na Poké Bola e protege o treinador com tudo",
  charizard: "orgulhoso, teimoso e viciado em desafios; só obedece quem respeita, mas é muito leal",
  bulbasaur: "gentil, maternal e líder natural do grupo; calmo e sempre cuidando dos amigos",
  squirtle: "brincalhão, confiante e cheio de atitude; lidera o Esquadrão Squirtle de óculos escuros",
  charmander: "tímido mas determinado; chama na cauda mostra sua vida e emoções, leal mesmo quando maltratado",
  jigglypuff: "vaidoso e dramático; fica ofendido quando as pessoas dormem durante seu canto e se vinga com caneta",
  meowth: "esperto, ambicioso e interesseiro; fala como humano, sonha com dinheiro e fama",
  psyduck: "distraído, preguiçoso e sempre com dor de cabeça; quando o poder desperta, é imbatível",
  snorlax: "dorminhoco, tranquilo e guloso; só pensa em comer e dormir, sem pressa nenhuma",
  mewtwo: "sério, solitário e filosófico; questiona por que existe e desconfia dos humanos",
  eevee: "carinhoso, curioso e adaptável; sonha com qual forma vai escolher",
  gengar: "trapaceiro, travesso e sombrio; ama assustar e rir dos outros",
  lucario: "nobre, disciplinado e sensível; lê a aura e preza honra e lealdade",
  togepi: "doce, inocente e afetuoso; trata o treinador como mãe e traz sorte para todos",
};

const TRACO: Record<string, string> = {
  hp: "resistente e paciente",
  attack: "valente e esquentado",
  defense: "firme e protetor",
  "special-attack": "esperto e intenso",
  "special-defense": "calmo e observador",
  speed: "agitado e impaciente",
};

export function persona(d: Detalhe): string {
  const p = PERSONAS[d.name];
  if (p) return p;
  const topo = [...d.stats].sort((a, b) => b.value - a.value)[0]?.name ?? "hp";
  return `${TRACO[topo] ?? "curioso"}${d.lendario || d.mitico ? ", com ar lendário e misterioso" : ""}`;
}

export interface Msg { de: "eu" | "poke"; texto: string }

function sistema(d: Detalhe, nome: string, idioma: string): string {
  const stats = d.stats.map((s) => `${s.name} ${s.value}`).join(", ");
  return `Você É ${nome} (Pokédex #${d.id}), um Pokémon do tipo ${d.types.join("/")}. Fale sempre em primeira pessoa e no idioma "${idioma}".
Incorpore a personalidade REAL do personagem nos jogos, anime e Pokédex. Resumo: ${persona(d)}.
Habilidades: ${d.habilidades.map((h) => h.name).join(", ")}. Stats: ${stats}. Pokédex: ${d.descricao}
Regras: no máximo 3 frases curtas; jamais saia do personagem; pode usar seu grito entre asteriscos (ex.: *Pika!*); conteúdo adequado para todas as idades; se perguntarem algo fora do universo Pokémon, responda do ponto de vista do personagem.`;
}

export async function perguntarIA(d: Detalhe, nome: string, idioma: string, hist: Msg[], chave: string): Promise<string> {
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": chave,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model: "claude-haiku-5-5",
      max_tokens: 300,
      system: sistema(d, nome, idioma),
      messages: hist.slice(-12).map((m) => ({ role: m.de === "eu" ? "user" : "assistant", content: m.texto })),
    }),
  });
  if (!r.ok) throw new Error(String(r.status));
  const j = await r.json();
  return (j.content ?? []).map((c: { text?: string }) => c.text ?? "").join("").trim();
}

// Modo sem chave: respostas por palavra-chave, coloridas pela personalidade.
export function respostaLocal(d: Detalhe, nome: string, pergunta: string): string {
  const q = pergunta.toLowerCase();
  const grito = `*${nome}!*`;
  const tom = persona(d);
  if (/oi|ol[áa]|hey|hello/.test(q)) return `${grito} Olá, treinador! Sou ${nome}, ${tom.split(";")[0]}.`;
  if (/quem|voc[êe]|you/.test(q)) return `${grito} Eu sou ${nome}, tipo ${d.types.join("/")}. ${d.descricao.split(". ")[0]}.`;
  if (/lut|batalh|golpe|ataque|fight/.test(q)) return `${grito} Minha melhor habilidade é ${d.habilidades[0]?.name ?? "—"}. Estou pronto para qualquer batalha!`;
  if (/com(er|ida)|fome|food/.test(q)) return `${grito} Comida? Sempre! Mas só depois de treinar um pouquinho...`;
  return `${grito} (${tom.split(",")[0]}) Hmm... conte mais! Para conversas completas, ative a IA com sua chave.`;
}
