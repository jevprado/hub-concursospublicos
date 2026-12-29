import { expect, test, type Page } from "@playwright/test";
import { apagarUsuario, clientePublico, criarUsuario, emailDeTeste, entrarComo, SENHA } from "./apoio";

const CAIXA_DE_EMAIL = "http://127.0.0.1:25324";
const EMAIL = emailDeTeste();
const SENHA_NOVA = "outra-senha-de-teste-456";
let idUsuario: string | undefined;

test.describe.configure({ mode: "serial" });

test.beforeAll(async () => {
  idUsuario = await criarUsuario(EMAIL);
});

test.afterAll(() => apagarUsuario(idUsuario));

const entrar = (page: Page, senha: string) => entrarComo(page, EMAIL, senha);
const painel = (page: Page) => page.getByRole("heading", { name: "Painel", level: 1 });

test("sem login, toda página leva para o login", async ({ page }) => {
  for (const caminho of ["/", "/prazos", "/concursos", "/estudos", "/qualquer-coisa"]) {
    await page.goto(caminho);
    await expect(page).toHaveURL("/login");
  }
});

test("um cookie de sessão falso não dá acesso", async ({ page, context, baseURL }) => {
  const sessao = { access_token: "a.b.c", refresh_token: "falso", token_type: "bearer", expires_in: 3600, expires_at: 9999999999, user: { id: "x" } };
  await context.addCookies([{ name: "sb-127-auth-token", value: `base64-${Buffer.from(JSON.stringify(sessao)).toString("base64url")}`, url: baseURL! }]);
  await page.goto("/");
  await expect(page).toHaveURL("/login");
});

test("senha errada mostra erro e mantém o e-mail", async ({ page }) => {
  await entrar(page, "senha-errada-000");
  await expect(page.getByText("E-mail ou senha incorretos.")).toBeVisible();
  await expect(page.getByLabel("E-mail")).toHaveValue(EMAIL);
});

test("entra, navega, continua logado e sai", async ({ page, context }) => {
  await entrar(page, SENHA);
  await expect(painel(page)).toBeVisible();

  const cookies = (await context.cookies()).filter((c) => c.name.startsWith("sb-"));
  expect(cookies.length).toBeGreaterThan(0);
  // A sessão precisa sobreviver ao fechamento do navegador (RF21).
  const trintaDias = Date.now() / 1000 + 30 * 24 * 3600;
  for (const cookie of cookies) expect(cookie.expires).toBeGreaterThan(trintaDias);

  for (const nome of ["Prazos", "Concursos", "Estudos"]) {
    await page.getByRole("link", { name: nome, exact: true }).click();
    await expect(page.getByRole("heading", { name: nome, level: 1 })).toBeVisible();
  }
  await page.goto("/login");
  await expect(painel(page)).toBeVisible();

  await page.getByRole("button", { name: "Sair" }).click();
  await expect(page).toHaveURL("/login");
  await page.goto("/prazos");
  await expect(page).toHaveURL("/login");
});

test("o cadastro público está fechado", async () => {
  const { data, error } = await clientePublico().auth.signUp({ email: `intruso-${Date.now()}@exemplo.test`, password: SENHA });
  expect(data.user).toBeNull();
  expect(error?.code).toBe("signup_disabled");
});

test("recupera a senha pelo e-mail, e o link só vale uma vez", async ({ page, context, request }) => {
  await page.goto("/recuperar-senha");
  await page.getByLabel("E-mail").fill(EMAIL);
  await page.getByRole("button", { name: "Enviar link" }).click();
  await expect(page.getByText("Se houver uma conta com esse e-mail")).toBeVisible();

  let link = "";
  await expect(async () => {
    const busca = await request.get(`${CAIXA_DE_EMAIL}/api/v1/search`, { params: { query: `to:${EMAIL}` } });
    const { messages } = await busca.json();
    const mensagem = await (await request.get(`${CAIXA_DE_EMAIL}/api/v1/message/${messages[0].ID}`)).json();
    expect(mensagem.Subject).toBe("Redefinir a senha do Hub de Concursos");
    link = /href="([^"]*redefinir-senha[^"]*)"/.exec(mensagem.HTML)![1].replaceAll("&amp;", "&");
  }).toPass({ timeout: 10_000 });

  const destino = new URL(link);
  expect(destino.origin).toBe("http://localhost:3000");
  const caminho = destino.pathname + destino.search;

  // Abrir o link não pode consumi-lo: alguns programas de e-mail fazem isso sozinhos.
  await request.get(caminho);

  await page.goto(caminho);
  await page.getByLabel("Nova senha", { exact: true }).fill(SENHA_NOVA);
  await page.getByLabel("Repita a nova senha").fill("diferente-diferente");
  await page.getByRole("button", { name: "Salvar nova senha" }).click();
  await expect(page.getByText("As senhas não são iguais.")).toBeVisible();

  await page.getByLabel("Nova senha", { exact: true }).fill(SENHA_NOVA);
  await page.getByLabel("Repita a nova senha").fill(SENHA_NOVA);
  await page.getByRole("button", { name: "Salvar nova senha" }).click();
  await expect(painel(page)).toBeVisible();

  await context.clearCookies();
  await page.goto(caminho);
  await page.getByLabel("Nova senha", { exact: true }).fill("terceira-senha-789");
  await page.getByLabel("Repita a nova senha").fill("terceira-senha-789");
  await page.getByRole("button", { name: "Salvar nova senha" }).click();
  await expect(page.getByText("Este link expirou ou já foi usado.")).toBeVisible();

  await entrar(page, SENHA);
  await expect(page.getByText("E-mail ou senha incorretos.")).toBeVisible();
  await entrar(page, SENHA_NOVA);
  await expect(painel(page)).toBeVisible();
});

test("e-mail sem conta recebe a mesma resposta na recuperação", async ({ page }) => {
  await page.goto("/recuperar-senha");
  await page.getByLabel("E-mail").fill("ninguem@exemplo.test");
  await page.getByRole("button", { name: "Enviar link" }).click();
  await expect(page.getByText("Se houver uma conta com esse e-mail")).toBeVisible();
});
