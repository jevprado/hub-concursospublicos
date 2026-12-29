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
    await evento("isencao", `Isenção ${orgao}`, prova - 5, prova - 3);
    await evento("prova", `Prova ${orgao}`, prova, null);
    if (orgao === "PERTO") await evento("recurso", "Recurso URGENTE", 3, null);
    for (const [nome, topicos] of materias) {
      await banco.rpc("criar_disciplina", { p_concurso: data.id, p_nome: nome, p_grupo: "Gerais", p_textos: topicos }).throwOnError();
    }
  };
  await semear("LONGE", 200, [["Direito", [`Atos ${"administrativos e seus elementos ".repeat(12)}`]]]);
  await semear("PERTO", 100, [["Português", ["Crase", "Regência"]], ["Redes", ["TCP/IP"]]]);
  page = await browser.newPage();
  await entrarComo(page, email);
});
test.afterAll(async () => {
  await page?.close();
  await apagarUsuario(idUsuario);
});

test("o painel mostra o próximo passo, as provas e o progresso", async () => {
  const passo = page.getByRole("region", { name: "Próximo passo" });
  await expect(passo.getByRole("heading")).toHaveText("Isenção PERTO");
  await expect(passo).toContainText(/Abre em 95 diasPERTO/);
  await expect(prazos().first()).toHaveText("Recurso URGENTE");
  await expect(visivel("0 de 3 tópicos")).toBeVisible();
  await expect(visivel("0 de 1 tópicos")).toBeVisible();
});

test("o sino do topo mostra só o que está perto e fecha com Esc", async () => {
  const sino = page.getByRole("button", { name: "Avisos: 1 nos próximos 7 dias" });
  await sino.click();
  await expect(visivel("Próximos 7 dias")).toBeVisible();
  await expect(page.getByRole("link", { name: /Recurso URGENTE/ }).last()).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(visivel("Próximos 7 dias")).toHaveCount(0);
  await expect(sino).toBeFocused();
});

test("os filtros de Prazos ficam no endereço", async () => {
  await page.getByRole("link", { name: "Prazos", exact: true }).click();
  await expect(prazos()).toHaveText(["Recurso URGENTE"]);
  await expect(visivel(/Há mais 4 prazos a partir de/)).toBeVisible();
  await page.locator("main").getByRole("link", { name: "Ver todos" }).filter({ visible: true }).click();
  await expect(prazos()).toHaveCount(5);
  await page.getByLabel("Tipo de data").selectOption({ label: "Prova" });
  await expect(prazos()).toHaveText(["Prova PERTO", "Prova LONGE"]);
  await page.getByLabel("Concurso", { exact: true }).selectOption({ label: "LONGE" });
  await expect(prazos()).toHaveText(["Prova LONGE"]);
  await expect(page).toHaveURL(/concurso=.+&tipo=prova&periodo=tudo/);
  await page.reload();
  await expect(prazos()).toHaveText(["Prova LONGE"]);
  await page.goto("/prazos?tipo=constructor&concurso=x&periodo=y");
  await expect(prazos()).toHaveCount(1);
});

test("o lembrete baixa um arquivo de calendário", async () => {
  const [arquivo] = await Promise.all([page.waitForEvent("download"), page.getByRole("link", { name: /Criar lembrete no calendário: Recurso URGENTE/ }).click()]);
  expect(arquivo.suggestedFilename()).toBe(`lembrete-${dias(3)}.ics`);
  const inexistente = await page.request.get("/prazos/00000000-0000-4000-8000-000000000000/lembrete");
  expect(inexistente.status()).toBe(404);
});

test("Novo prazo pergunta em qual concurso", async () => {
  await page.getByRole("button", { name: "Novo prazo" }).click();
  await page.locator("main").getByRole("link", { name: "PERTO", exact: true }).first().click();
  await expect(page.getByRole("heading", { name: "Nova data" })).toBeVisible();
});

test("Concursos tem busca e arquiva pelo menu", async () => {
  await page.goto("/concursos");
  const cartoes = page.getByRole("article").filter({ visible: true });
  await expect(cartoes).toHaveCount(2);
  await page.getByLabel("Buscar concurso").fill("longe");
  await expect(cartoes).toHaveCount(1);
  await page.getByLabel("Buscar concurso").fill("nada disso");
  await expect(visivel("Nenhum concurso com “nada disso”.")).toBeVisible();
  await page.getByLabel("Buscar concurso").fill("");
  await page.getByRole("button", { name: "Mais ações de LONGE" }).click();
  await page.getByRole("button", { name: "Arquivar", exact: true }).click();
  await expect(page.getByRole("link", { name: "Ativos (1)" })).toBeVisible();
  await page.getByRole("link", { name: "Arquivados (1)" }).click();
  await page.getByRole("button", { name: "Mais ações de LONGE" }).click();
  await page.getByRole("button", { name: "Desarquivar" }).click();
  await expect(visivel("Nenhum concurso arquivado")).toBeVisible();
});

test("Estudos abre o concurso da prova mais próxima e grava o progresso", async () => {
  await page.getByRole("link", { name: "Estudos", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Português" })).toBeVisible();
  const estado = page.getByLabel("Estado do tópico 1");
  const circulo = page.getByRole("checkbox", { name: "Tópico 1 estudado" });
  await estado.selectOption("estudando");
  await expect(circulo).toHaveAttribute("aria-checked", "mixed");
  await circulo.click();
  await expect(estado).toHaveValue("estudado");
  await expect(visivel("1 de 3 tópicos estudados")).toBeVisible();
  await expect(visivel("33%")).toBeVisible();
  await expect(page.getByRole("link", { name: /Português 1\/2/ })).toBeVisible();

  await page.getByText("Anotar").first().click();
  await page.getByLabel("Anotação do tópico 1").fill("Rever casos proibidos");
  await page.getByRole("button", { name: "Salvar anotação" }).filter({ visible: true }).click();
  await expect(visivel("Anotação salva.")).toBeVisible();

  await page.reload();
  await expect(estado).toHaveValue("estudado");
  await page.getByText("Ver anotação").click();
  await expect(page.getByLabel("Anotação do tópico 1")).toHaveValue("Rever casos proibidos");
});

test("busca e filtro de Estudos mantêm o número do tópico", async () => {
  await page.getByLabel("Mostrar tópicos").selectOption("nao_iniciado");
  await expect(visivel("2. Regência")).toBeVisible();
  await expect(visivel("1. Crase")).toHaveCount(0);
  await page.getByLabel("Buscar tópico").fill("crase");
  await expect(visivel("Nenhum tópico com esses filtros.")).toBeVisible();
  await page.getByLabel("Buscar matéria").fill("redes");
  await expect(page.getByRole("link", { name: /^Português/ })).toHaveCount(0);
  await page.getByRole("link", { name: "Próxima matéria" }).click();
  await expect(page.getByRole("heading", { name: "Redes" })).toBeVisible();
  await page.getByRole("link", { name: "Painel", exact: true }).click();
  await expect(visivel("1 de 3 tópicos")).toBeVisible();
});

test("cliques rápidos não perdem o estado final, e concluir a matéria não troca a tela", async () => {
  await page.goto("/estudos");
  const circulo = page.getByRole("checkbox", { name: "Tópico 2 estudado" });
  for (let i = 0; i < 3; i++) await circulo.click();
  await expect(circulo).toBeChecked();
  await expect(visivel("2 de 3 tópicos estudados")).toBeVisible();
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("heading", { name: "Português" })).toBeVisible();
  await page.goto("/estudos?concurso=x");
  // Português terminou; a primeira matéria por terminar é a próxima.
  await expect(page.getByRole("heading", { name: "Redes" })).toBeVisible();
});

test("troca de concurso pelo nome", async () => {
  await page.getByRole("button", { name: "PERTO, trocar de concurso" }).click();
  await page.getByRole("link", { name: "LONGE" }).filter({ visible: true }).click();
  await expect(page.getByRole("heading", { name: "Direito" })).toBeVisible();
  // Em tópicos longos, a seta continua dentro da caixa de estado.
  const estado = page.getByLabel("Estado do tópico 1");
  const [caixa, moldura] = [(await estado.boundingBox())!, (await estado.locator("..").boundingBox())!];
  expect(moldura.height).toBeLessThan(caixa.height + 8);
});

test("no celular nada passa da largura, e Estudos mostra uma parte por vez", async () => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const caminho of ["/", "/prazos?periodo=tudo", "/concursos", "/concursos/novo"]) {
    await page.goto(caminho, { waitUntil: "networkidle" });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), caminho).toBeLessThanOrEqual(0);
  }
  await page.goto("/estudos");
  const circulo = page.getByRole("checkbox", { name: "Tópico 1 estudado" });
  await expect(circulo).toBeHidden();
  await page.getByRole("link", { name: /^Redes/ }).click();
  await expect(circulo).toBeVisible();
  await page.getByRole("link", { name: "Todas as matérias" }).click();
  await expect(page.getByRole("link", { name: /^Português/ })).toBeVisible();
});
