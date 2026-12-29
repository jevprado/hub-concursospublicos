// Cria o .env.local com os endereços e chaves do Supabase local.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const ARQUIVO = ".env.local";
const saida = execFileSync("npx", ["supabase", "status", "-o", "env"], { encoding: "utf8" });
const status = Object.fromEntries(
  [...saida.matchAll(/^(\w+)="?([^"\n]*)"?$/gm)].map(([, nome, valor]) => [nome, valor]),
);

const valores = {
  NEXT_PUBLIC_SUPABASE_URL: status.API_URL,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: status.PUBLISHABLE_KEY,
  SUPABASE_SECRET_KEY: status.SECRET_KEY,
};
for (const [nome, valor] of Object.entries(valores)) {
  if (!valor) throw new Error(`O Supabase local não informou ${nome}. Rode \`npm run banco:ligar\`.`);
}

// Preserva outras variáveis que já estejam no arquivo.
const outras = (existsSync(ARQUIVO) ? readFileSync(ARQUIVO, "utf8") : "")
  .split("\n")
  .filter((linha) => linha.trim() && !Object.keys(valores).some((nome) => linha.startsWith(`${nome}=`)));

const linhas = [...outras, ...Object.entries(valores).map(([nome, valor]) => `${nome}=${valor}`)];
writeFileSync(ARQUIVO, `${linhas.join("\n")}\n`, { mode: 0o600 });
console.log(`${ARQUIVO} atualizado.`);
