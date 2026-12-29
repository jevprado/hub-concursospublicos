import { expect, test, type Page } from "@playwright/test";
import { apagarUsuario, criarUsuario, emailDeTeste, entrarComo } from "./apoio";

test.describe.configure({ mode: "serial" });

let page: Page;
let idUsuario: string | undefined;
let urlConcurso: string;

test.beforeAll(async ({ browser }) => {
  const email = emailDeTeste();
  idUsuario = await criarUsuario(email);
  page = await browser.newPage();
  await entrarComo(page, email);
  await expect(page.getByRole("heading", { name: "Painel", level: 1 })).toBeVisible();
});
test.afterAll(async () => {
  await page?.close();
  await apagarUsuario(idUsuario);
});

const titulo = (nome: string) => page.getByRole("heading", { name: nome, level: 1 });
const clicar = (nome: string) => page.getByRole("button", { name: nome, exact: true }).click();
const abrir = (nome: string) => page.getByRole("link", { name: nome, exact: true }).click();
// As telas anteriores continuam no documento, ocultas.
const campo = (rotulo: string, opcoes?: { exact: boolean }) => page.getByLabel(rotulo, opcoes).filter({ visible: true });
const texto = (conteudo: string | RegExp, opcoes?: { exact: boolean }) => page.getByText(conteudo, opcoes).filter({ visible: true });
const prazos = () => page.locator("main li strong").filter({ visible: true });
const topico = (n: number) => page.locator("summary").filter({ visible: true }).nth(n - 1);
const dias = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);

test("cria um concurso e aponta o erro sem apagar o que foi digitado", async () => {
  await page.goto("/concursos");
  await expect(texto("Nenhum concurso em andamento")).toBeVisible();
  await abrir("Novo concurso");
  await campo("Órgão").fill("SES-DF");
  await campo("Nome do concurso").fill("Especialista em Saúde");
  await campo("Página oficial").fill("ftp://exemplo.test");
  await clicar("Criar concurso");
  await expect(texto("Comece o link com http:// ou https://.")).toBeVisible();
  await expect(campo("Órgão")).toHaveValue("SES-DF");
  await campo("Página oficial").fill("https://exemplo.test/ses");
  await page.getByRole("radio", { name: "Saúde" }).check();
  await page.getByRole("radio", { name: "Roxo" }).check();
  await clicar("Criar concurso");
  await expect(titulo("SES-DF")).toBeVisible();
  await expect(texto("Especialista em Saúde")).toBeVisible();
  urlConcurso = page.url();
});

test("cadastra cargos e corrige um deles", async () => {
  for (const nome of ["Analista de Sistemas", "Administrador"]) {
    // Navega por link, sem recarregar: o formulário precisa abrir limpo na segunda vez.
    await abrir("Adicionar cargo");
    await expect(campo("Cargo", { exact: true })).toHaveValue("");
    await campo("Cargo", { exact: true }).fill(nome);
    await campo("Taxa de inscrição").fill("108,00");
    await campo("Remuneração").fill("4.191,37");
    await clicar("Salvar cargo");
    await expect(page.getByRole("heading", { name: nome })).toBeVisible();
  }
  await expect(texto("R$ 4.191,37")).toHaveCount(2);

  await abrir("Editar Administrador");
  await expect(campo("Remuneração")).toHaveValue("4.191,37");
  await page.getByRole("checkbox", { name: /me interessa/ }).uncheck();
  await clicar("Salvar cargo");
  await expect(page.getByRole("heading", { name: /Administrador, sem interesse/ })).toBeVisible();
});

test("cadastra datas em sequência e confere o período", async () => {
  await abrir("Adicionar data");
  await campo("Tipo").selectOption({ label: "Pedido de isenção" });
  await campo("Dia, ou primeiro dia").fill(dias(20));
  await campo("Último dia").fill(dias(10));
  await clicar("Salvar e adicionar outra");
  await expect(texto("O último dia não pode vir antes do primeiro.")).toBeVisible();
  await expect(campo("Tipo")).toHaveValue("isencao");
  await campo("Último dia").fill(dias(27));
  await campo("Abre às").fill("10:00");
  await campo("Encerra às").fill("18:00");
  await clicar("Salvar e adicionar outra");
  await expect(texto("Data salva. Preencha a próxima.")).toBeVisible();
  await expect(campo("Dia, ou primeiro dia")).toHaveValue("");

  const datas = [
    { nome: "Prova do analista", dia: 90, cargo: "Analista de Sistemas" },
    { nome: "Prova do administrador", dia: 91, cargo: "Administrador" },
    { nome: "Impugnação antiga", dia: -5, cargo: null },
  ];
  for (const d of datas) {
    await page.goto(`${urlConcurso}/datas/nova`);
    await campo("Tipo").selectOption("prova");
    await campo("Nome (opcional)").fill(d.nome);
    await campo("Dia, ou primeiro dia").fill(dias(d.dia));
    if (d.cargo) await page.getByRole("checkbox", { name: d.cargo }).check();
    await clicar("Salvar data");
    await expect(page).toHaveURL(urlConcurso);
    await expect(prazos().filter({ hasText: d.nome })).toBeVisible();
  }
});

test("Prazos mostra em ordem só o que vale para mim", async () => {
  await abrir("Prazos");
  await expect(titulo("Prazos")).toBeVisible();
  await page.goto("/prazos?periodo=tudo");
  await expect(prazos()).toHaveText(["Pedido de isenção", "Prova do analista"]);
  await texto("Encerrados (1)").click();
  await expect(prazos()).toHaveText(["Pedido de isenção", "Prova do analista", "Impugnação antiga"]);
  await expect(texto("das 10h às 18h")).toBeVisible();
  await expect(texto("Encerrado", { exact: true })).toBeVisible();
});

test("excluir um cargo não faz a data dele valer para todos", async () => {
  await page.goto(urlConcurso);
  await abrir("Editar Analista de Sistemas");
  await clicar("Excluir cargo");
  await clicar("Cancelar");
  await clicar("Excluir cargo");
  await clicar("Excluir");
  await expect(page).toHaveURL(urlConcurso);
  await expect(texto(/Sem cargo: não aparece em Prazos/)).toBeVisible();
  await page.goto("/prazos?periodo=tudo");
  await expect(prazos().filter({ hasText: "Pedido de isenção" })).toBeVisible();
  await expect(prazos().filter({ hasText: "Prova do analista" })).toHaveCount(0);
});

test("cola o conteúdo do edital e ajusta os tópicos", async () => {
  await page.goto(urlConcurso);
  await abrir("Adicionar matéria");
  await campo("Matéria", { exact: true }).fill("Gestão de TI");
  await campo("Tópicos").fill("1 Gestão de serviços de TI: ITIL 5\n(noções). 2 Gestão de projetos: PMBOK 8ª edição.");
  await clicar("Criar matéria");
  await expect(page.getByRole("heading", { name: "2 tópicos" })).toBeVisible();
  await expect(texto("Gestão de serviços de TI: ITIL 5 (noções).").first()).toBeVisible();

  await campo("Novos tópicos").fill("COBIT 2019");
  await clicar("Adicionar tópicos");
  await expect(page.getByRole("heading", { name: "3 tópicos" })).toBeVisible();
  await expect(campo("Novos tópicos")).toHaveValue("");

  await topico(3).click();
  await campo("Texto do tópico 3").fill("COBIT 2019 (noções)");
  await clicar("Salvar tópico");
  await expect(topico(3)).toContainText("COBIT 2019 (noções)");
  await topico(1).click();
  await clicar("Excluir tópico 1");
  await expect(page.getByRole("heading", { name: "2 tópicos" })).toBeVisible();
});

test("situação, anotações, arquivamento e exclusão", async () => {
  await page.goto(urlConcurso);
  await campo("Situação").selectOption("inscrito");
  await clicar("Atualizar situação");
  await expect(texto("Situação atualizada.")).toBeVisible();
  await campo("Anotações").fill("Separar o diploma");
  await clicar("Salvar anotações");
  await expect(texto("Anotações salvas.")).toBeVisible();
  await page.reload();
  await expect(campo("Situação")).toHaveValue("inscrito");
  await expect(campo("Anotações")).toHaveValue("Separar o diploma");

  await clicar("Arquivar");
  await expect(page.getByRole("button", { name: "Desarquivar" })).toBeVisible();
  await abrir("Prazos");
  await expect(texto("Nenhum prazo ainda")).toBeVisible();
  await abrir("Concursos");
  await abrir("Arquivados (1)");
  await abrir("Ver concurso");
  await clicar("Desarquivar");
  await expect(page.getByRole("button", { name: "Arquivar", exact: true })).toBeVisible();

  await clicar("Excluir concurso");
  await clicar("Excluir");
  await expect(texto("Nenhum concurso em andamento")).toBeVisible();
  await page.goto(urlConcurso);
  await expect(texto(/could not be found|não encontrada/i)).toBeVisible();
});
