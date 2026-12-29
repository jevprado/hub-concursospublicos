import { expect, test } from "@playwright/test";
import { esquemaCargo, esquemaConcurso, esquemaData } from "../src/features/concursos/esquemas";
import { separarTopicos } from "../src/features/concursos/topicos";
import { distancia, hojeEm, horario, lerDinheiro, periodo } from "../src/lib/formato";

test("lê valores em reais como as pessoas escrevem", () => {
  expect(lerDinheiro("R$ 4.191,37")).toBe(4191.37);
  expect(lerDinheiro("108")).toBe(108);
  expect(lerDinheiro("108,5")).toBe(108.5);
  expect(lerDinheiro("4191.37")).toBe(4191.37);
  expect(lerDinheiro("4.191")).toBe(4191);
  for (const invalido of ["abc", "1,2,3", "10,999", "-5", "4.19,00"]) expect(lerDinheiro(invalido)).toBeNaN();
});

test("escreve períodos e horários", () => {
  const p = (data_inicio: string, data_fim: string | null = null) => periodo({ data_inicio, data_fim });
  expect(p("2027-05-02")).toBe("02/05/2027");
  expect(p("2027-01-18", "2027-01-25")).toBe("18 a 25/01/2027");
  expect(p("2027-02-17", "2027-03-09")).toBe("17/02 a 09/03/2027");
  expect(p("2026-12-30", "2027-01-05")).toBe("30/12/2026 a 05/01/2027");
  expect(horario({ hora_abertura: "10:00:00", hora_encerramento: "18:30:00" })).toBe("das 10h às 18h30");
  expect(horario({ hora_abertura: null, hora_encerramento: "18:00:00" })).toBe("até as 18h");
});

test("conta os dias pelo calendário de Brasília", () => {
  // 1h da manhã em UTC ainda é o dia anterior em Brasília.
  expect(hojeEm("America/Sao_Paulo", new Date("2027-01-08T01:00:00Z"))).toBe("2027-01-07");
  const isencao = { data_inicio: "2027-01-07", data_fim: "2027-01-08" };
  expect(distancia(isencao, "2026-12-28").texto).toBe("Abre em 10 dias");
  expect(distancia(isencao, "2027-01-06").texto).toBe("Abre amanhã");
  expect(distancia(isencao, "2027-01-07").texto).toBe("Termina amanhã");
  expect(distancia(isencao, "2027-01-08")).toMatchObject({ texto: "Termina hoje", passou: false });
  expect(distancia(isencao, "2027-01-09")).toMatchObject({ texto: "Encerrado", passou: true });
  expect(distancia({ data_inicio: "2027-05-02", data_fim: null }, "2026-12-28").texto).toBe("em 125 dias");
});

test("separa o conteúdo colado do edital da SES-DF", () => {
  const topicos = separarTopicos(`1 Processos de desenvolvimento de software: CMMI
V3.0 (versão vigente desde 2023); Scrum e metodologias ágeis (Scrum Guide 2020, XP, Lean); DevOps e
integração/entrega contínua (CI/CD). 2 Orientação a objetos: conceitos fundamentais, análise, modelagem e
padrões de projeto (design patterns). 3 Engenharia de software: requisitos funcionais e não funcionais;
modelagem e documentação (UML 2 ou superior); qualidade de software. 4 Testes de software: estratégias, níveis e tipos de teste;
garantia da qualidade. 5 Linguagens de programação: Java (versão 21 LTS ou superior);
Python (versão 3.12 ou superior); C# (versão 12, .NET 8 LTS ou superior).`);
  expect(topicos).toHaveLength(5);
  expect(topicos[0]).toMatch(/^Processos .* \(CI\/CD\)\.$/);
  expect(topicos[2]).toContain("UML 2 ou superior");
  expect(topicos[4]).toMatch(/^Linguagens .*superior\)\.$/);
});

test("mantém os subitens dentro do tópico, como no edital da SEEDF", () => {
  const topicos = separarTopicos(`1 Modelos de administração pública: 1.1 Modelos patrimonialista, burocrático e
gerencial: características e diferenças. 1.2 Evolução da administração pública brasileira. 2 Governança pública: 2.1 Conceito e distinção entre governança e gestão. 2.2
Mecanismos de governança: liderança, estratégia e controle.`);
  expect(topicos).toHaveLength(2);
  expect(topicos[0]).toContain("1.2 Evolução");
  expect(topicos[1]).toMatch(/^Governança pública: 2\.1/);
});

test("um único item numerado em várias linhas é um tópico só", () => {
  expect(separarTopicos("1 Cuidados iniciais com a vítima; identificação de situações de\nemergência; suporte básico de vida.")).toEqual([
    "Cuidados iniciais com a vítima; identificação de situações de emergência; suporte básico de vida.",
  ]);
});

test("sem numeração, cada linha é um tópico", () => {
  expect(separarTopicos("- Crase\n\n• Regência verbal\n Pontuação ")).toEqual(["Crase", "Regência verbal", "Pontuação"]);
  expect(separarTopicos("  \n ")).toEqual([]);
});

test("valida datas, links e números", () => {
  const data = { tipo: "isencao", titulo: "", data_inicio: "2027-01-18", data_fim: "2027-01-25", hora_abertura: "10:00", hora_encerramento: "18:00", publico: "" };
  expect(esquemaData.parse(data)).toMatchObject({ titulo: "Pedido de isenção", data_fim: "2027-01-25", provavel: false, publico: null });
  expect(esquemaData.parse({ ...data, data_fim: data.data_inicio }).data_fim).toBeNull();
  expect(esquemaData.safeParse({ ...data, data_fim: "2027-01-17" }).success).toBe(false);
  expect(esquemaData.safeParse({ ...data, data_inicio: "2027-02-30", data_fim: "" }).success).toBe(false);
  // Em períodos, encerrar mais cedo que a hora de abertura é válido: são dias diferentes.
  expect(esquemaData.safeParse({ ...data, hora_encerramento: "09:00" }).success).toBe(true);
  expect(esquemaData.safeParse({ ...data, data_fim: "", hora_encerramento: "09:00" }).success).toBe(false);

  const concurso = { orgao: "SES-DF", descricao: "", banca: "", numero_edital: "", link: "", validade: "", cor: "roxo", icone: "saude" };
  expect(esquemaConcurso.parse(concurso).link).toBeNull();
  expect(esquemaConcurso.safeParse({ ...concurso, link: "javascript:alert(1)" }).success).toBe(false);
  expect(esquemaConcurso.safeParse({ ...concurso, orgao: "  " }).success).toBe(false);
  expect(esquemaConcurso.safeParse({ ...concurso, cor: "preto" }).success).toBe(false);

  const cargo = { nome: "Analista", codigo: "", requisitos: "", vagas_imediatas: "1.017", cadastro_reserva: "", remuneracao: "4.191,37", jornada: "", lotacao: "", taxa: "" };
  expect(esquemaCargo.parse(cargo)).toMatchObject({ vagas_imediatas: 1017, cadastro_reserva: null, remuneracao: 4191.37, taxa: null });
  expect(esquemaCargo.safeParse({ ...cargo, vagas_imediatas: "dez" }).success).toBe(false);
});
