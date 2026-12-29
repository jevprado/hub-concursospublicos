/** Lê "R$ 4.191,37", "108" ou "4191.37". Devolve NaN se não for um valor. */
export function lerDinheiro(texto: string): number {
  let t = texto.replace(/R\$|\s/g, "");
  if (t.includes(",")) {
    if (!/^(\d{1,3}(\.\d{3})+|\d+),\d{1,2}$/.test(t)) return NaN;
    t = t.replaceAll(".", "").replace(",", ".");
  } else if (/^\d{1,3}(\.\d{3})+$/.test(t)) {
    t = t.replaceAll(".", "");
  }
  return /^\d+(\.\d{1,2})?$/.test(t) ? Number(t) : NaN;
}

const real = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const decimal = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2 });
export const dinheiro = (valor: number) => real.format(valor);
/** Valor para preencher um campo de formulário. */
export const dinheiroCampo = (valor: number | null) => (valor === null ? "" : decimal.format(valor));

type Periodo = {
  data_inicio: string;
  data_fim: string | null;
  hora_abertura: string | null;
  hora_encerramento: string | null;
};

const partes = (data: string) => {
  const [ano, mes, dia] = data.split("-");
  return { ano, mes, dia };
};

/** "18 a 25/01/2027", "17/02 a 09/03/2027", "02/05/2027". */
export function periodo({ data_inicio, data_fim }: Pick<Periodo, "data_inicio" | "data_fim">): string {
  const i = partes(data_inicio);
  if (!data_fim) return `${i.dia}/${i.mes}/${i.ano}`;
  const f = partes(data_fim);
  const fim = `${f.dia}/${f.mes}/${f.ano}`;
  if (i.ano !== f.ano) return `${i.dia}/${i.mes}/${i.ano} a ${fim}`;
  if (i.mes !== f.mes) return `${i.dia}/${i.mes} a ${fim}`;
  return `${i.dia} a ${fim}`;
}

/** "das 10h às 18h30", "a partir das 10h", "até as 18h". */
export function horario({ hora_abertura, hora_encerramento }: Pick<Periodo, "hora_abertura" | "hora_encerramento">): string {
  const curto = (hora: string) => {
    const [h, m] = hora.split(":");
    return `${Number(h)}h${m === "00" ? "" : m}`;
  };
  if (hora_abertura && hora_encerramento) return `das ${curto(hora_abertura)} às ${curto(hora_encerramento)}`;
  if (hora_abertura) return `a partir das ${curto(hora_abertura)}`;
  if (hora_encerramento) return `até as ${curto(hora_encerramento)}`;
  return "";
}

/** Data de hoje (AAAA-MM-DD) em um fuso. */
export const hojeEm = (fuso = "America/Sao_Paulo", agora = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: fuso, year: "numeric", month: "2-digit", day: "2-digit" }).format(agora);

const diasEntre = (de: string, ate: string) => Math.round((Date.parse(ate) - Date.parse(de)) / 86_400_000);
const emDias = (n: number) => (n === 0 ? "hoje" : n === 1 ? "amanhã" : `em ${n} dias`);

/** Quanto falta para a data, visto de `hoje`. */
export function distancia({ data_inicio, data_fim }: Pick<Periodo, "data_inicio" | "data_fim">, hoje: string) {
  const ate = diasEntre(hoje, data_inicio);
  if (!data_fim) return { passou: ate < 0, dias: ate, texto: ate < 0 ? "Encerrado" : emDias(ate) };
  const fim = diasEntre(hoje, data_fim);
  if (fim < 0) return { passou: true, dias: fim, texto: "Encerrado" };
  if (ate > 0) return { passou: false, dias: ate, texto: `Abre ${emDias(ate)}` };
  return { passou: false, dias: fim, texto: `Termina ${emDias(fim)}` };
}
