import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { criarClienteServidor } from "@/lib/supabase/servidor";

/**
 * Confere a sessão com o servidor de autenticação e devolve quem está logado.
 * Chame em toda página e ação que leia ou altere dados: o proxy só faz uma
 * verificação inicial e não basta como proteção.
 */
export const exigirUsuario = cache(async () => {
  const supabase = await criarClienteServidor();
  const { data } = await supabase.auth.getUser();

  if (!data.user) redirect("/login");

  return { id: data.user.id, email: data.user.email ?? "" };
});
