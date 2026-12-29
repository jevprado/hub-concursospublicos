import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { env } from "@/lib/env";

const ROTAS_PUBLICAS = ["/login", "/recuperar-senha", "/redefinir-senha"];

/** Renova a sessão e manda quem não entrou para o login. */
export async function proxy(request: NextRequest) {
  let resposta = NextResponse.next({ request });

  const supabase = createServerClient(env.url, env.chavePublica, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (novos, cabecalhos) => {
        for (const { name, value } of novos) request.cookies.set(name, value);
        resposta = NextResponse.next({ request });
        for (const { name, value, options } of novos) {
          resposta.cookies.set(name, value, options);
        }
        for (const [nome, valor] of Object.entries(cabecalhos)) {
          resposta.headers.set(nome, valor);
        }
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const logado = Boolean(data?.claims);
  const caminho = request.nextUrl.pathname;

  if (!logado && !ROTAS_PUBLICAS.includes(caminho)) {
    return redirecionar("/login");
  }
  if (logado && caminho === "/login") {
    return redirecionar("/");
  }
  return resposta;

  function redirecionar(destino: string) {
    const redirecionamento = NextResponse.redirect(new URL(destino, request.url));
    // Mantém os cookies renovados ou apagados nesta mesma requisição.
    for (const cookie of resposta.cookies.getAll()) {
      redirecionamento.cookies.set(cookie);
    }
    redirecionamento.headers.set("Cache-Control", "private, no-store");
    return redirecionamento;
  }
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
