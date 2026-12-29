import { expect, test, type Page } from "@playwright/test";
import { apagarUsuario, clienteDe, criarUsuario, emailDeTeste, entrarComo } from "./apoio";

test.describe.configure({ mode: "serial" });

let page: Page;
let idUsuario: string | undefined;

const dias = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
const visivel = (conteudo: string | RegExp) => page.getByText(conteudo).filter({ visible: true });
const prazos = () => page.locator("main li strong").filter({ visible: true });

test.beforeAll(async ({ browser }) => {
  const email = emailDeTeste();
  idUsuario = await criarUsuario(email);
  const banco = await clienteDe(email);
  const semear = async (orgao: string, prova: number, materias: [string, string[]][]) => {
    const { data } = await banco.from("concursos").insert({ orgao }).select("id").single().throwOnError();
    const evento = (tipo: string, titulo: string, inicio: number, fim: number | null) =>
      banco.rpc("salvar_evento", { p_concurso: data.id, p_dados: { tipo, titulo, data_inicio: dias(inicio), data_fim: fim && dias(fim), provavel: true }, p_cargos: [] }).throwOnError();
    await evento("isencao", `Isenção ${orgao}`, prova - 50, prova - 48);
    await evento("prova", `Prova ${orgao}`, prova, null);
    for (const [nome, topicos] of materias) {
      await banco.rpc("criar_disciplina", { p_concurso: data.id, p_nome: nome, p_grupo: "Gerais", p_textos: topicos }).throwOnError();
    }
  };
  await semear("LONGE", 200, [["Direito", ["Atos"]]]);
  await semear("PERTO", 90, [["Português", ["Crase", "Regência"]], ["Redes", ["TCP/IP"]]]);
  page = await browser.newPage();
  await entrarComo(page, email);
});
test.afterAll(async () => {
  await page?.close();
  await apagarUsuario(idUsuario);
});

test("o painel mostra o próximo passo, as provas e o progresso", async () => {
  const passo = page.getByRole("region", { name: "Próximo passo" });
  await expect(passo.getByRole("heading")).toHaveText("Isenção PERTO, PERTO");
  await expect(prazos().first()).toHaveText("Isenção PERTO");
  await expect(visivel("0 de 3")).toBeVisible();
  await expect(visivel("0 de 1")).toBeVisible();
});

test("os filtros de Prazos ficam no endereço", async () => {
  await page.getByRole("link", { name: "Prazos", exact: true }).click();
  await expect(prazos()).toHaveCount(4);
  await page.getByLabel("Tipo de data").selectOption({ label: "Prova" });
  await expect(prazos()).toHaveText(["Prova PERTO", "Prova LONGE"]);
  await page.getByLabel("Concurso", { exact: true }).selectOption({ label: "LONGE" });
  await expect(prazos()).toHaveText(["Prova LONGE"]);
  await expect(page).toHaveURL(/concurso=.+&tipo=prova/);
  await page.reload();
  await expect(prazos()).toHaveText(["Prova LONGE"]);
  await page.goto("/prazos?tipo=constructor&concurso=x");
  await expect(prazos()).toHaveCount(4);
});

test("Estudos abre o concurso da prova mais próxima e grava o progresso", async () => {
  await page.getByRole("link", { name: "Estudos", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Português" })).toBeVisible();
  const crase = page.getByRole("button", { name: /Crase/ });
  await crase.click();
  await expect(crase).toContainText("Estudando");
  await crase.click();
  await expect(crase).toContainText("Estudado");
  await expect(visivel(/1 de 3 tópicos estudados/)).toBeVisible();
  await expect(page.getByRole("link", { name: /Português 1\/2/ })).toBeVisible();

  await page.getByText("Anotar").first().click();
  await page.getByLabel("Anotação do tópico 1").fill("Rever casos proibidos");
  await page.getByRole("button", { name: "Salvar anotação" }).filter({ visible: true }).click();
  await expect(visivel("Anotação salva.")).toBeVisible();

  await page.reload();
  await expect(crase).toContainText("Estudado");
  await page.getByText("Ver anotação").click();
  await expect(page.getByLabel("Anotação do tópico 1")).toHaveValue("Rever casos proibidos");

  await page.getByRole("link", { name: "Próxima matéria" }).click();
  await expect(page.getByRole("heading", { name: "Redes" })).toBeVisible();
  await page.getByRole("link", { name: "Painel", exact: true }).click();
  await expect(visivel("1 de 3")).toBeVisible();
});

test("cliques rápidos não perdem o estado final", async () => {
  await page.goto("/estudos");
  const regencia = page.getByRole("button", { name: /Regência/ });
  await regencia.click();
  await regencia.click();
  await expect(visivel(/2 de 3 tópicos estudados/)).toBeVisible();
  await page.waitForLoadState("networkidle");
  await page.goto("/estudos?concurso=x");
  // Português terminou; a primeira matéria por terminar é a próxima.
  await expect(page.getByRole("heading", { name: "Redes" })).toBeVisible();
});

test("no celular, Estudos mostra a lista ou a matéria, uma por vez", async () => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/estudos");
  await expect(page.getByRole("button", { name: /TCP\/IP/ })).toBeHidden();
  await page.getByRole("link", { name: /^Redes/ }).click();
  await expect(page.getByRole("button", { name: /TCP\/IP/ })).toBeVisible();
  await page.getByRole("link", { name: "Todas as matérias" }).click();
  await expect(page.getByRole("link", { name: /^Português/ })).toBeVisible();
});
