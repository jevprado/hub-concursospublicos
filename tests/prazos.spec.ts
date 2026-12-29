import { expect, test } from "@playwright/test";
import { contem } from "../src/lib/busca";
import { periodoCurto, periodoExtenso } from "../src/lib/formato";
import { quebrarSubitens } from "../src/features/estudos/texto";
import { montarLembrete } from "../src/features/prazos/lembrete";
import { limiteDoPeriodo, montarLinhaDoTempo, opcoesDePeriodo, periodoValido, proximasProvas, proximoPasso, type Evento } from "../src/features/prazos/regras";

const HOJE = "2026-12-29";
let n = 0;
const evento = (tipo: string, data_inicio: string, data_fim: string | null = null, extra: { orgao?: string; situacao?: string; publico?: string } = {}): Evento => ({
  id: String(++n),
  titulo: tipo,
  tipo,
  data_inicio,
  data_fim,
  publico: extra.publico ?? null,
  concursos: { id: extra.orgao ?? "SEEDF", orgao: extra.orgao ?? "SEEDF", situacao: extra.situacao ?? "interesse", cor: "azul", icone: "geral" },
});

test("o próximo passo é a ação mais próxima, e não uma divulgação", () => {
  const eventos = [evento("resultado", "2027-01-02"), evento("impugnacao", "2026-12-23", "2026-12-30"), evento("isencao", "2027-01-07", "2027-01-08"), evento("inscricao", "2027-01-26", "2027-03-08")];
  expect(proximoPasso(eventos, HOJE)?.tipo).toBe("isencao");
  expect(proximoPasso(eventos, "2027-01-09")?.tipo).toBe("inscricao");
  expect(proximoPasso(eventos, "2027-03-09")).toBeUndefined();
});

test("um período aberto conta pelo encerramento", () => {
  const eventos = [evento("inscricao", "2026-12-01", "2027-03-08"), evento("isencao", "2027-01-07", "2027-01-08")];
  expect(proximoPasso(eventos, HOJE)?.tipo).toBe("isencao");
});

test("quem já se inscreveu não vê mais isenção e inscrição como próximo passo", () => {
  const eventos = [evento("inscricao", "2027-01-26", "2027-03-08", { situacao: "inscrito" }), evento("prova", "2027-06-06", null, { situacao: "inscrito" })];
  expect(proximoPasso(eventos, HOJE)?.tipo).toBe("prova");
});

test("no empate, vem primeiro a data que vale para todos", () => {
  const eventos = [evento("inscricao", "2027-01-26", "2027-03-08", { publico: "Vagas reservadas" }), evento("inscricao", "2027-01-26", "2027-03-08")];
  expect(proximoPasso(eventos, HOJE)?.publico).toBeNull();
});

test("conta só a próxima prova de cada concurso", () => {
  const eventos = [evento("prova", "2027-08-22"), evento("prova", "2027-06-06"), evento("prova", "2027-05-02", null, { orgao: "SES-DF" }), evento("prova", "2026-01-01")];
  expect(proximasProvas(eventos, HOJE).map((e) => e.data_inicio)).toEqual(["2027-05-02", "2027-06-06"]);
});

test("a linha do tempo não sobrepõe nem repete marcos", () => {
  const linha = montarLinhaDoTempo(
    [
      evento("isencao", "2027-01-07", "2027-01-08"),
      evento("inscricao", "2027-01-08", "2027-03-08"),
      evento("inscricao", "2027-01-08", "2027-03-08", { publico: "Vagas reservadas" }),
      evento("prova", "2027-06-06"),
      evento("recurso", "2027-02-01"),
    ],
    HOJE,
  )!;
  const [seedf] = linha.concursos;
  expect(seedf.marcos.map((m) => m.tipo)).toEqual(["isencao", "inscricao", "prova"]);
  expect(seedf.marcos.map((m) => m.faixa)).toEqual([0, 1, 0]);
  expect(linha.meses.map((m) => m.nome)).toEqual(["Dez 26", "Jan 27", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul"]);
  for (const m of seedf.marcos) expect(m.x + m.largura).toBeLessThanOrEqual(100);
  expect(montarLinhaDoTempo([evento("prova", "2026-01-01")], HOJE)).toBeNull();
});

test("põe cada subitem do edital em uma linha", () => {
  expect(quebrarSubitens("Governança: 2.1 Conceito. 2.2 Mecanismos. 2.2.1 Liderança; Lei nº 9.394/1996 e ITIL 4.0 básico")).toBe(
    "Governança:\n2.1 Conceito.\n2.2 Mecanismos.\n2.2.1 Liderança; Lei nº 9.394/1996 e ITIL 4.0 básico",
  );
});

test("o filtro de período conta meses do calendário", () => {
  expect(opcoesDePeriodo(HOJE)[0]).toEqual({ valor: "", rotulo: "Dez 2026 a jan 2027" });
  expect(opcoesDePeriodo(HOJE).map((o) => o.valor)).toEqual(["", "3", "6", "12", "tudo"]);
  expect(limiteDoPeriodo("", HOJE)).toBe("2027-02-01");
  expect(limiteDoPeriodo("12", HOJE)).toBe("2027-12-01");
  expect(limiteDoPeriodo("tudo", HOJE)).toBeNull();
  expect(["constructor", "9", undefined, ["3"]].map(periodoValido)).toEqual(["", "", "", ""]);
});

test("escreve períodos curtos e por extenso", () => {
  const p = (data_inicio: string, data_fim: string | null) => ({ data_inicio, data_fim });
  expect(periodoCurto(p("2026-12-23", "2026-12-30"))).toEqual({ dias: "23 a 30 dez", ano: "2026" });
  expect(periodoCurto(p("2027-01-26", "2027-03-08"))).toEqual({ dias: "26 jan a 08 mar", ano: "2027" });
  expect(periodoCurto(p("2026-12-30", "2027-01-05"))).toEqual({ dias: "30 dez a 05 jan", ano: "2026 a 2027" });
  expect(periodoExtenso(p("2027-01-07", "2027-01-08"))).toBe("07 a 08 de janeiro de 2027");
  expect(periodoExtenso(p("2027-01-26", "2027-03-08"))).toBe("26 de janeiro a 08 de março de 2027");
});

test("a busca ignora acentos, maiúsculas e a ordem das palavras", () => {
  expect(contem("Gestor em Políticas Públicas", "publicas gestor")).toBe(true);
  expect(contem("Gestor em Políticas Públicas", "saúde")).toBe(false);
  expect(contem("Qualquer", "  ")).toBe(true);
});

test("o lembrete é um evento de dia inteiro com avisos na véspera e no último dia", () => {
  const prazo = { id: "abc", orgao: "SEEDF", titulo: "Pedido de isenção, com envio dos documentos; veja o edital", data_inicio: "2027-01-07", data_fim: "2027-01-08", hora_abertura: "10:00", hora_encerramento: "18:00", provavel: true, dias_uteis: false, publico: null };
  const ics = montarLembrete(prazo, new Date("2026-12-29T12:00:00Z"));
  const linhas = ics.replaceAll("\r\n ", "").split("\r\n");
  expect(linhas).toContain("DTSTART;VALUE=DATE:20270107");
  // O fim é exclusivo: o evento cobre até o dia 8.
  expect(linhas).toContain("DTEND;VALUE=DATE:20270109");
  expect(linhas).toContain("DTSTAMP:20261229T120000Z");
  expect(linhas).toContain("SUMMARY:SEEDF: Pedido de isenção\\, com envio dos documentos\\; veja o edital");
  expect(linhas.filter((l) => l.startsWith("TRIGGER"))).toEqual(["TRIGGER:-PT15H", "TRIGGER;RELATED=END:-PT15H"]);
  for (const linha of ics.split("\r\n")) expect(Buffer.byteLength(linha)).toBeLessThanOrEqual(75);
  expect(montarLembrete({ ...prazo, data_fim: null }).match(/BEGIN:VALARM/g)).toHaveLength(1);
});
