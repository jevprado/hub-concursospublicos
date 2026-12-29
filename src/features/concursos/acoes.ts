"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { z } from "zod";
import type { EstadoEnvio } from "@/components/formulario";
import { exigirUsuario } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/servidor";
import {
  esquemaAnotacoes,
  esquemaCargo,
  esquemaConcurso,
  esquemaData,
  esquemaId,
  esquemaMateria,
  esquemaSituacao,
  esquemaTopico,
  esquemaTopicos,
} from "./esquemas";

// Os ids chegam por `bind` e podem ser adulterados. A proteção é a RLS: ela só
// alcança registros do dono, e por isso conferimos se algo foi mesmo alterado.

const FALHA: EstadoEnvio = { erro: "Não foi possível salvar. Tente de novo." };
const SUMIU: EstadoEnvio = { erro: "Este item não existe mais. Volte e atualize a página." };

async function preparar(...ids: string[]) {
  await exigirUsuario();
  for (const id of ids) esquemaId.parse(id);
  return criarClienteServidor();
}

function camposInvalidos(erro: z.ZodError): EstadoEnvio {
  const campos: Record<string, string> = {};
  for (const { path, message } of erro.issues) campos[String(path[0])] ??= message;
  return { erro: "Confira os campos marcados.", campos };
}

function falhou(onde: string, erro: { code?: string; message: string }): EstadoEnvio {
  console.error(`Falha ao ${onde}:`, erro.code, erro.message);
  return FALHA;
}

function concluir(destino: string): never {
  revalidatePath("/", "layout");
  redirect(destino);
}

const texto = (dados: FormData, campo: string) => String(dados.get(campo) ?? "");

// ---------- Concurso

export async function salvarConcurso(id: string | null, _: EstadoEnvio, dados: FormData): Promise<EstadoEnvio> {
  const supabase = await preparar(...(id ? [id] : []));
  const entrada = esquemaConcurso.safeParse(Object.fromEntries(dados));
  if (!entrada.success) return camposInvalidos(entrada.error);

  const tabela = supabase.from("concursos");
  const { data, error } = await (id ? tabela.update(entrada.data).eq("id", id) : tabela.insert(entrada.data)).select("id").maybeSingle();
  if (error) return falhou("salvar o concurso", error);
  if (!data) return SUMIU;
  concluir(`/concursos/${data.id}`);
}

export async function mudarSituacao(id: string, _: EstadoEnvio, dados: FormData): Promise<EstadoEnvio> {
  const supabase = await preparar(id);
  const situacao = esquemaSituacao.safeParse(dados.get("situacao"));
  if (!situacao.success) return { erro: "Escolha uma situação da lista." };

  const { data, error } = await supabase.from("concursos").update({ situacao: situacao.data }).eq("id", id).select("id").maybeSingle();
  if (error) return falhou("mudar a situação", error);
  if (!data) return SUMIU;
  revalidatePath("/", "layout");
  return { sucesso: "Situação atualizada." };
}

export async function salvarAnotacoes(id: string, _: EstadoEnvio, dados: FormData): Promise<EstadoEnvio> {
  const supabase = await preparar(id);
  const anotacoes = esquemaAnotacoes.safeParse(texto(dados, "anotacoes"));
  if (!anotacoes.success) return { erro: anotacoes.error.issues[0].message };

  const { data, error } = await supabase.from("concursos").update({ anotacoes: anotacoes.data }).eq("id", id).select("id").maybeSingle();
  if (error) return falhou("salvar as anotações", error);
  if (!data) return SUMIU;
  revalidatePath("/", "layout");
  return { sucesso: "Anotações salvas." };
}

export async function arquivarConcurso(id: string, arquivar: boolean): Promise<void> {
  const supabase = await preparar(id);
  const { error } = await supabase
    .from("concursos")
    .update({ arquivado_em: arquivar ? new Date().toISOString() : null })
    .eq("id", id);
  if (error) throw new Error("Não foi possível arquivar o concurso.");
  revalidatePath("/", "layout");
}

export async function excluirConcurso(id: string): Promise<EstadoEnvio> {
  const supabase = await preparar(id);
  const { error } = await supabase.from("concursos").delete().eq("id", id);
  if (error) return falhou("excluir o concurso", error);
  concluir("/concursos");
}

// ---------- Cargo

export async function salvarCargo(concurso: string, id: string | null, _: EstadoEnvio, dados: FormData): Promise<EstadoEnvio> {
  const supabase = await preparar(concurso, ...(id ? [id] : []));
  const entrada = esquemaCargo.safeParse(Object.fromEntries(dados));
  if (!entrada.success) return camposInvalidos(entrada.error);

  const tabela = supabase.from("cargos");
  const { data, error } = await (
    id ? tabela.update(entrada.data).eq("id", id).eq("concurso_id", concurso) : tabela.insert({ ...entrada.data, concurso_id: concurso })
  )
    .select("id")
    .maybeSingle();
  if (error) return falhou("salvar o cargo", error);
  if (!data) return SUMIU;
  concluir(`/concursos/${concurso}`);
}

export async function excluirCargo(concurso: string, id: string): Promise<EstadoEnvio> {
  const supabase = await preparar(concurso, id);
  const { error } = await supabase.from("cargos").delete().eq("id", id).eq("concurso_id", concurso);
  if (error) return falhou("excluir o cargo", error);
  concluir(`/concursos/${concurso}`);
}

// ---------- Data

export async function salvarData(concurso: string, id: string | null, _: EstadoEnvio, dados: FormData): Promise<EstadoEnvio> {
  const supabase = await preparar(concurso, ...(id ? [id] : []));
  const entrada = esquemaData.safeParse(Object.fromEntries(dados));
  if (!entrada.success) return camposInvalidos(entrada.error);
  const cargos = esquemaId.array().safeParse(dados.getAll("cargos"));
  if (!cargos.success) return FALHA;

  const { data, error } = await supabase.rpc("salvar_evento", {
    p_concurso: concurso,
    p_dados: entrada.data,
    p_cargos: cargos.data,
    ...(id && { p_evento: id }),
  });
  if (error) return error.code === "P0002" ? SUMIU : falhou("salvar a data", error);
  concluir(dados.get("outro") ? `/concursos/${concurso}/datas/nova?salva=${data}` : `/concursos/${concurso}`);
}

export async function excluirData(concurso: string, id: string): Promise<EstadoEnvio> {
  const supabase = await preparar(concurso, id);
  const { error } = await supabase.from("eventos").delete().eq("id", id).eq("concurso_id", concurso);
  if (error) return falhou("excluir a data", error);
  concluir(`/concursos/${concurso}`);
}

// ---------- Matéria e tópicos

export async function criarMateria(concurso: string, _: EstadoEnvio, dados: FormData): Promise<EstadoEnvio> {
  const supabase = await preparar(concurso);
  const materia = esquemaMateria.safeParse(Object.fromEntries(dados));
  if (!materia.success) return camposInvalidos(materia.error);
  const topicos = esquemaTopicos.safeParse(texto(dados, "topicos"));
  if (!topicos.success) return { campos: { topicos: topicos.error.issues[0].message } };

  const { data, error } = await supabase.rpc("criar_disciplina", {
    p_concurso: concurso,
    p_nome: materia.data.nome,
    // O gerador de tipos não marca parâmetros que aceitam nulo.
    p_grupo: materia.data.grupo as string,
    p_textos: topicos.data,
  });
  if (error) return falhou("criar a matéria", error);
  concluir(`/concursos/${concurso}/materias/${data}`);
}

export async function salvarMateria(concurso: string, id: string, _: EstadoEnvio, dados: FormData): Promise<EstadoEnvio> {
  const supabase = await preparar(concurso, id);
  const materia = esquemaMateria.safeParse(Object.fromEntries(dados));
  if (!materia.success) return camposInvalidos(materia.error);

  const { data, error } = await supabase.from("disciplinas").update(materia.data).eq("id", id).eq("concurso_id", concurso).select("id").maybeSingle();
  if (error) return falhou("salvar a matéria", error);
  if (!data) return SUMIU;
  revalidatePath("/", "layout");
  return { sucesso: "Matéria salva." };
}

export async function excluirMateria(concurso: string, id: string): Promise<EstadoEnvio> {
  const supabase = await preparar(concurso, id);
  const { error } = await supabase.from("disciplinas").delete().eq("id", id).eq("concurso_id", concurso);
  if (error) return falhou("excluir a matéria", error);
  concluir(`/concursos/${concurso}`);
}

export async function adicionarTopicos(concurso: string, materia: string, _: EstadoEnvio, dados: FormData): Promise<EstadoEnvio> {
  const supabase = await preparar(concurso, materia);
  const topicos = esquemaTopicos.safeParse(texto(dados, "topicos"));
  if (!topicos.success) return { campos: { topicos: topicos.error.issues[0].message } };
  if (topicos.data.length === 0) return { campos: { topicos: "Escreva pelo menos um tópico." } };

  const { error } = await supabase.rpc("adicionar_topicos", { p_disciplina: materia, p_textos: topicos.data });
  if (error) return falhou("adicionar tópicos", error);
  concluir(`/concursos/${concurso}/materias/${materia}`);
}

export async function salvarTopico(id: string, _: EstadoEnvio, dados: FormData): Promise<EstadoEnvio> {
  const supabase = await preparar(id);
  const conteudo = esquemaTopico.safeParse(texto(dados, "texto"));
  if (!conteudo.success) return { erro: conteudo.error.issues[0].message };

  const { data, error } = await supabase.from("topicos").update({ texto: conteudo.data }).eq("id", id).select("id").maybeSingle();
  if (error) return falhou("salvar o tópico", error);
  if (!data) return SUMIU;
  revalidatePath("/", "layout");
  return { sucesso: "Tópico salvo." };
}

export async function excluirTopico(id: string): Promise<void> {
  const supabase = await preparar(id);
  const { error } = await supabase.from("topicos").delete().eq("id", id);
  if (error) throw new Error("Não foi possível excluir o tópico.");
  revalidatePath("/", "layout");
}
