import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { env } from "@/lib/env";
import type { Database } from "./tipos";

/** Cria um cliente por requisição, com a sessão de quem está acessando. */
export async function criarClienteServidor() {
  // A sessão depende da hora atual: nunca pré-renderize nem pré-carregue este trecho.
  await connection();
  const armazenamento = await cookies();

  return createServerClient<Database>(env.url, env.chavePublica, {
    cookies: {
      getAll: () => armazenamento.getAll(),
      setAll: (novos) => {
        try {
          for (const { name, value, options } of novos) {
            armazenamento.set(name, value, options);
          }
        } catch {
          // Componentes de servidor não podem gravar cookies; o proxy renova a sessão.
        }
      },
    },
  });
}
