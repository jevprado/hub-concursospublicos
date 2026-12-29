// Cria a única conta do hub. Uso: npm run conta:criar
import { createClient } from "@supabase/supabase-js";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";

const { NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_SECRET_KEY: chave } = process.env;
if (!url || !chave) {
  console.error("Falta o .env.local. Rode `npm run env:local` antes.");
  process.exit(1);
}

const supabase = createClient(url, chave, { auth: { persistSession: false, autoRefreshToken: false } });
const { data, error: erroLista } = await supabase.auth.admin.listUsers({ perPage: 1 });
if (erroLista) {
  console.error("Não foi possível falar com o Supabase:", erroLista.message);
  process.exit(1);
}
if (data.users.length > 0) {
  console.error("O hub já tem uma conta. Para trocar a senha, use \"Esqueci minha senha\" no login.");
  process.exit(1);
}

let ocultar = false;
const tela = new Writable({
  write(trecho, _codificacao, pronto) {
    if (!ocultar) process.stdout.write(trecho);
    pronto();
  },
});
const terminal = createInterface({ input: process.stdin, output: tela, terminal: process.stdin.isTTY });

const email = (await terminal.question("E-mail: ")).trim();
process.stdout.write("Senha (pelo menos 12 caracteres, não aparece na tela): ");
ocultar = true;
const senha = await terminal.question("");
process.stdout.write("\nRepita a senha: ");
const confirmacao = await terminal.question("");
process.stdout.write("\n");
terminal.close();

if (senha !== confirmacao) {
  console.error("As senhas não são iguais. Nada foi criado.");
  process.exit(1);
}
if (senha.length < 12) {
  console.error("A senha precisa de pelo menos 12 caracteres. Nada foi criado.");
  process.exit(1);
}

const { error } = await supabase.auth.admin.createUser({ email, password: senha, email_confirm: true });
if (error) {
  console.error("Não foi possível criar a conta:", error.message);
  process.exit(1);
}
console.log("Conta criada. Você já pode entrar.");
