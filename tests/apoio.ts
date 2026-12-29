import type { Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "../src/lib/supabase/tipos";

const URL_SUPABASE = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const semSessao = { auth: { persistSession: false, autoRefreshToken: false } };

if (!["127.0.0.1", "localhost"].includes(new URL(URL_SUPABASE).hostname)) {
  throw new Error("Os testes criam e apagam usuários: use só o Supabase local.");
}

export const SENHA = "senha-de-teste-123";
export const emailDeTeste = () => `teste-${crypto.randomUUID()}@exemplo.test`;

const admin = createClient(URL_SUPABASE, process.env.SUPABASE_SECRET_KEY!, semSessao);
export const clientePublico = () =>
  createClient<Database>(URL_SUPABASE, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, semSessao);

export async function criarUsuario(email: string) {
  const { data, error } = await admin.auth.admin.createUser({ email, password: SENHA, email_confirm: true });
  if (error) throw error;
  return data.user.id;
}

/** Apaga o usuário e, em cascata, tudo o que ele cadastrou. */
export async function apagarUsuario(id: string | undefined) {
  if (id) await admin.auth.admin.deleteUser(id);
}

/** Cliente do banco com a sessão da conta de teste, para preparar dados sem passar pelas telas. */
export async function clienteDe(email: string) {
  const cliente = clientePublico();
  const { error } = await cliente.auth.signInWithPassword({ email, password: SENHA });
  if (error) throw error;
  return cliente;
}

export async function entrarComo(page: Page, email: string, senha = SENHA) {
  await page.goto("/login");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha").fill(senha);
  await page.getByRole("button", { name: "Entrar" }).click();
}
