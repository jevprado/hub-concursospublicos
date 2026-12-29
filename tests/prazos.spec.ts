import { expect, test } from "@playwright/test";
import { quebrarSubitens } from "../src/features/estudos/texto";
import { montarLinhaDoTempo, proximasProvas, proximoPasso, type Evento } from "../src/features/prazos/regras";

const HOJE = "2026-12-29";
let n = 0;
const evento = (tipo: string, data_inicio: string, data_fim: string | null = null, extra: { orgao?: string; situacao?: string; publico?: string } = {}): Evento => ({
  id: String(++n),
  titulo: tipo,
  tipo,
  data_inicio,
  data_fim,
  publico: extra.publico ?? null,
  concursos: { id: extra.orgao ?? "SEEDF", orgao: extra.orgao ?? "SEEDF", situacao: extra.situacao ?? "interesse" },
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

test("a linha do tempo não sobrepõe rótulos nem repete marcos", () => {
  const linha = montarLinhaDoTempo(
    [
      evento("isencao", "2027-01-07", "2027-01-08"),
      evento("inscricao", "2027-01-10", "2027-03-08"),
      evento("inscricao", "2027-01-10", "2027-03-08", { publico: "Vagas reservadas" }),
      evento("prova", "2027-06-06"),
      evento("recurso", "2027-02-01"),
    ],
    HOJE,
  )!;
  const [seedf] = linha.concursos;
  expect(seedf.marcos.map((m) => m.rotulo)).toEqual(["Isenção", "Inscrição", "Prova"]);
  expect(seedf.marcos.map((m) => m.faixa)).toEqual([0, 1, 0]);
  expect(linha.meses.map((m) => m.nome)).toEqual(["dez", "jan 2027", "fev", "mar", "abr", "mai", "jun", "jul"]);
  for (const m of seedf.marcos) expect(m.x + m.largura).toBeLessThanOrEqual(100);
  expect(montarLinhaDoTempo([evento("prova", "2026-01-01")], HOJE)).toBeNull();
});

test("põe cada subitem do edital em uma linha", () => {
  expect(quebrarSubitens("Governança: 2.1 Conceito. 2.2 Mecanismos. 2.2.1 Liderança; Lei nº 9.394/1996 e ITIL 4.0 básico")).toBe(
    "Governança:\n2.1 Conceito.\n2.2 Mecanismos.\n2.2.1 Liderança; Lei nº 9.394/1996 e ITIL 4.0 básico",
  );
});
