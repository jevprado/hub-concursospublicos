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

export const maiuscula = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1);

const emUtc = (iso: string, opcoes: Intl.DateTimeFormatOptions) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("pt-BR", { ...opcoes, timeZone: "UTC" });
const mesCurto = (iso: string) => emUtc(iso, { month: "short" }).replace(".", "");
const mesLongo = (iso: string) => emUtc(iso, { month: "long" });

/** Para listas: `{ dias: "23 a 30 dez", ano: "2026" }`. */
export function periodoCurto({ data_inicio, data_fim }: Pick<Periodo, "data_inicio" | "data_fim">) {
  const i = partes(data_inicio);
  if (!data_fim) return { dias: `${i.dia} ${mesCurto(data_inicio)}`, ano: i.ano };
  const f = partes(data_fim);
  const mesmoMes = i.ano === f.ano && i.mes === f.mes;
  return {
    dias: `${i.dia}${mesmoMes ? "" : ` ${mesCurto(data_inicio)}`} a ${f.dia} ${mesCurto(data_fim)}`,
    ano: i.ano === f.ano ? i.ano : `${i.ano} a ${f.ano}`,
  };
}

/** "07 a 08 de janeiro de 2027", "26 de janeiro a 08 de março de 2027". */
export function periodoExtenso({ data_inicio, data_fim }: Pick<Periodo, "data_inicio" | "data_fim">) {
  const i = partes(data_inicio);
  if (!data_fim) return `${i.dia} de ${mesLongo(data_inicio)} de ${i.ano}`;
  const f = partes(data_fim);
  const fim = `${f.dia} de ${mesLongo(data_fim)} de ${f.ano}`;
  if (i.ano !== f.ano) return `${i.dia} de ${mesLongo(data_inicio)} de ${i.ano} a ${fim}`;
  if (i.mes !== f.mes) return `${i.dia} de ${mesLongo(data_inicio)} a ${fim}`;
  return `${i.dia} a ${fim}`;
}

/** "Terça-feira, 29 de dezembro de 2026". */
export const diaPorExtenso = (iso: string) => maiuscula(emUtc(iso, { weekday: "long", day: "numeric", month: "long", year: "numeric" }));
/** "Janeiro de 2027". */
export const mesPorExtenso = (iso: string) => maiuscula(emUtc(iso, { month: "long", year: "numeric" }));
/** "Dez 2026". */
export const mesEAno = (iso: string) => `${maiuscula(mesCurto(iso))} ${iso.slice(0, 4)}`;

/** Primeiro dia do mês que vem `meses` depois do mês de `iso`. */
export const inicioDoMes = (iso: string, meses = 0) => new Date(Date.UTC(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1 + meses, 1)).toISOString().slice(0, 10);
