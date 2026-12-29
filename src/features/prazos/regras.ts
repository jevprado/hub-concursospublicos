import { distancia } from "@/lib/formato";

export type Evento = {
  id: string;
  titulo: string;
  tipo: string;
  data_inicio: string;
  data_fim: string | null;
  publico: string | null;
  concursos: { id: string; orgao: string; situacao: string };
};

const EXIGEM_ACAO = ["isencao", "inscricao", "pagamento", "prova"];
const RESOLVIDOS_AO_INSCREVER = ["isencao", "inscricao"];

/**
 * A data mais próxima que pede uma ação sua. Um período já aberto conta pelo
 * encerramento. Quem já se inscreveu não precisa mais ver isenção e inscrição.
 */
export function proximoPasso<T extends Evento>(eventos: T[], hoje: string): T | undefined {
  return eventos
    .filter((e) => EXIGEM_ACAO.includes(e.tipo) && !distancia(e, hoje).passou)
    .filter((e) => e.concursos.situacao === "interesse" || !RESOLVIDOS_AO_INSCREVER.includes(e.tipo))
    .sort((a, b) => distancia(a, hoje).dias - distancia(b, hoje).dias || Number(!!a.publico) - Number(!!b.publico))[0];
}

/** A primeira prova que ainda vai acontecer em cada concurso, da mais próxima para a mais distante. */
export function proximasProvas<T extends Evento>(eventos: T[], hoje: string): T[] {
  const primeiras = new Map<string, T>();
  for (const e of [...eventos].sort((a, b) => a.data_inicio.localeCompare(b.data_inicio))) {
    if (e.tipo === "prova" && !distancia(e, hoje).passou && !primeiras.has(e.concursos.id)) primeiras.set(e.concursos.id, e);
  }
  return [...primeiras.values()];
}

const NA_LINHA: Record<string, string> = { isencao: "Isenção", inscricao: "Inscrição", prova: "Prova" };
const DIA = 86_400_000;
/** Largura mínima do desenho e estimativa da largura de uma letra, para não sobrepor rótulos. */
export const LARGURA_MINIMA = 820;
const LETRA = 8;

/**
 * Posições (em %) dos marcos de cada concurso, do mês atual ao último marco.
 * Marcos que se sobrepõem vão para faixas diferentes.
 */
export function montarLinhaDoTempo(eventos: Evento[], hoje: string) {
  const vistos = new Set<string>();
  const marcos = eventos
    .filter((e) => e.tipo in NA_LINHA && !distancia(e, hoje).passou)
    .filter((e) => {
      const chave = [e.concursos.id, e.tipo, e.data_inicio, e.data_fim].join();
      return !vistos.has(chave) && vistos.add(chave);
    })
    .sort((a, b) => a.data_inicio.localeCompare(b.data_inicio));
  if (marcos.length === 0) return null;

  const primeiroDia = (iso: string, meses = 0) => Date.UTC(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1 + meses, 1);
  const inicio = primeiroDia(hoje);
  const ultimo = marcos.map((e) => e.data_fim ?? e.data_inicio).sort().at(-1)!;
  // Um mês de folga à direita, para caber o rótulo do último marco.
  const fim = primeiroDia(ultimo, 2);
  const posicao = (ms: number) => ((ms - inicio) / (fim - inicio)) * 100;

  const meses = [];
  for (let n = 0, ms = inicio; ms < fim; ms = primeiroDia(hoje, ++n)) {
    const nome = new Date(ms).toLocaleDateString("pt-BR", { month: "short", timeZone: "UTC" }).replace(".", "");
    const janeiro = new Date(ms).getUTCMonth() === 0;
    meses.push({ nome: janeiro ? `${nome} ${new Date(ms).getUTCFullYear()}` : nome, x: posicao(ms) });
  }

  const concursos = new Map<string, { id: string; orgao: string; faixas: number; marcos: { id: string; rotulo: string; x: number; largura: number; faixa: number }[]; ocupado: number[] }>();
  for (const e of marcos) {
    let linha = concursos.get(e.concursos.id);
    if (!linha) concursos.set(e.concursos.id, (linha = { id: e.concursos.id, orgao: e.concursos.orgao, faixas: 0, marcos: [], ocupado: [] }));
    const x = Math.max(posicao(Date.parse(e.data_inicio)), 0);
    const largura = Math.max(posicao(Date.parse(e.data_fim ?? e.data_inicio) + DIA) - x, 1);
    const rotulo = NA_LINHA[e.tipo];
    const ate = x + largura + ((rotulo.length * LETRA + 20) / LARGURA_MINIMA) * 100;
    let faixa = linha.ocupado.findIndex((livreEm) => livreEm <= x);
    if (faixa < 0) faixa = linha.ocupado.length;
    linha.ocupado[faixa] = ate;
    linha.faixas = linha.ocupado.length;
    linha.marcos.push({ id: e.id, rotulo, x, largura, faixa });
  }
  return { hoje: posicao(Date.parse(hoje)), meses, concursos: [...concursos.values()].map(({ id, orgao, faixas, marcos }) => ({ id, orgao, faixas, marcos })) };
}
