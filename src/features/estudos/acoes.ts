"use server";

import { revalidatePath } from "next/cache";
import type { EstadoEnvio } from "@/components/formulario";
import { esquemaAnotacoes, esquemaId, esquemaStatus } from "@/features/concursos/esquemas";
import type { StatusDeEstudo } from "@/features/concursos/opcoes";
import { exigirUsuario } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/servidor";

async function atualizar(id: string, dados: { status: StatusDeEstudo } | { anotacoes: string | null }): Promise<boolean> {
  await exigirUsuario();
  const supabase = await criarClienteServidor();
  const { data, error } = await supabase.from("topicos").update(dados).eq("id", esquemaId.parse(id)).select("id").maybeSingle();
  if (error) console.error("Falha ao atualizar o tópico:", error.code, error.message);
  revalidatePath("/", "layout");
  return !error && data !== null;
}

/** Devolve se o novo estado foi gravado. */
export async function mudarStatus(id: string, status: StatusDeEstudo): Promise<boolean> {
  return atualizar(id, { status: esquemaStatus.parse(status) });
}

export async function anotarTopico(id: string, _: EstadoEnvio, dados: FormData): Promise<EstadoEnvio> {
  const anotacoes = esquemaAnotacoes.safeParse(String(dados.get("anotacoes") ?? ""));
  if (!anotacoes.success) return { erro: anotacoes.error.issues[0].message };
  return (await atualizar(id, { anotacoes: anotacoes.data })) ? { sucesso: "Anotação salva." } : { erro: "Não foi possível salvar. Atualize a página e tente de novo." };
}
