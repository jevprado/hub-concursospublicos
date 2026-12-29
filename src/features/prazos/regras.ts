import { distancia, inicioDoMes, mesEAno } from "@/lib/formato";

/** Prazos a esta distância, ou menos, ganham destaque e entram nos avisos. */
export const DIAS_URGENTES = 7;

export type Evento = {
  id: string;
  titulo: string;
  tipo: string;
  data_inicio: string;
  data_fim: string | null;
  publico: string | null;
  concursos: { id: string; orgao: string; situacao: string; cor: string; icone: string };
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

/** O que ainda não passou, começando pelo que abre ou termina antes. */
export const proximos = <T extends Evento>(eventos: T[], hoje: string) =>
  eventos.filter((e) => !distancia(e, hoje).passou).sort((a, b) => distancia(a, hoje).dias - distancia(b, hoje).dias);

/** A primeira prova que ainda vai acontecer em cada concurso, da mais próxima para a mais distante. */
export function proximasProvas<T extends Evento>(eventos: T[], hoje: string): T[] {
  const primeiras = new Map<string, T>();
  for (const e of [...eventos].sort((a, b) => a.data_inicio.localeCompare(b.data_inicio))) {
    if (e.tipo === "prova" && !distancia(e, hoje).passou && !primeiras.has(e.concursos.id)) primeiras.set(e.concursos.id, e);
  }
  return [...primeiras.values()];
}

export const MARCOS = { isencao: "Isenção", inscricao: "Inscrição", prova: "Prova" } as const;
export type TipoDeMarco = keyof typeof MARCOS;
const DIA = 86_400_000;

/**
 * Posições (em %) dos marcos de cada concurso, do mês atual ao mês do último marco.
 * Marcos que se sobrepõem vão para faixas diferentes.
 */
export function montarLinhaDoTempo(eventos: Evento[], hoje: string) {
  const vistos = new Set<string>();
  const marcos = eventos
    .filter((e) => e.tipo in MARCOS && !distancia(e, hoje).passou)
    .filter((e) => {
      const chave = [e.concursos.id, e.tipo, e.data_inicio, e.data_fim].join();
      return !vistos.has(chave) && vistos.add(chave);
    })
    .sort((a, b) => a.data_inicio.localeCompare(b.data_inicio));
  if (marcos.length === 0) return null;

  const inicio = Date.parse(inicioDoMes(hoje));
  const ultimo = marcos.map((e) => e.data_fim ?? e.data_inicio).sort().at(-1)!;
  // Um mês de folga à direita, para o último marco não encostar na borda.
  const fim = Date.parse(inicioDoMes(ultimo, 2));
  const posicao = (ms: number) => ((ms - inicio) / (fim - inicio)) * 100;

  const meses = [];
  for (let n = 0, iso = inicioDoMes(hoje); Date.parse(iso) < fim; iso = inicioDoMes(hoje, ++n)) {
    const [mes, ano] = mesEAno(iso).split(" ");
    meses.push({ nome: n === 0 || mes === "Jan" ? `${mes} ${ano.slice(2)}` : mes, x: posicao(Date.parse(iso)) });
  }

  type Linha = Evento["concursos"] & { faixas: number; marcos: { id: string; tipo: TipoDeMarco; titulo: string; x: number; largura: number; faixa: number }[] };
  const linhas = new Map<string, Linha & { ocupado: number[] }>();
  for (const e of marcos) {
    let linha = linhas.get(e.concursos.id);
    if (!linha) linhas.set(e.concursos.id, (linha = { ...e.concursos, faixas: 0, marcos: [], ocupado: [] }));
    const x = Math.max(posicao(Date.parse(e.data_inicio)), 0);
    const largura = Math.max(posicao(Date.parse(e.data_fim ?? e.data_inicio) + DIA) - x, 1.1);
    let faixa = linha.ocupado.findIndex((livreEm) => livreEm <= x);
    if (faixa < 0) faixa = linha.ocupado.length;
    linha.ocupado[faixa] = x + largura;
    linha.faixas = linha.ocupado.length;
    linha.marcos.push({ id: e.id, tipo: e.tipo as TipoDeMarco, titulo: e.titulo, x, largura, faixa });
  }
  return { meses, concursos: [...linhas.values()] };
}

/** Opções do filtro de período: quantos meses mostrar, contando o atual. Vazio é o padrão. */
const MESES_POR_PERIODO: Record<string, number> = { "": 2, "3": 3, "6": 6, "12": 12 };
export const TODO_O_PERIODO = "tudo";

/** Primeiro dia que fica de fora, ou nulo para não limitar. */
export const limiteDoPeriodo = (periodo: string, hoje: string) => (periodo === TODO_O_PERIODO ? null : inicioDoMes(hoje, MESES_POR_PERIODO[periodo] ?? MESES_POR_PERIODO[""]));

export const periodoValido = (periodo: unknown) => (typeof periodo === "string" && (periodo === TODO_O_PERIODO || Object.hasOwn(MESES_POR_PERIODO, periodo)) ? periodo : "");

export const opcoesDePeriodo = (hoje: string) => [
  ...Object.entries(MESES_POR_PERIODO)
    .sort(([, a], [, b]) => a - b)
    .map(([valor, meses]) => {
      const [de, ate] = [mesEAno(hoje), mesEAno(inicioDoMes(hoje, meses - 1))];
      return { valor, rotulo: `${de} a ${ate.toLowerCase()}` };
    }),
  { valor: TODO_O_PERIODO, rotulo: "Todo o período" },
];

