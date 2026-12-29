import "server-only";
import { notFound } from "next/navigation";
import { exigirUsuario } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/servidor";
import { esquemaId } from "./esquemas";

/** Confere a sessão e os ids do endereço antes de qualquer leitura. */
async function preparar(...ids: string[]) {
  await exigirUsuario();
  for (const id of ids) if (!esquemaId.safeParse(id).success) notFound();
  return criarClienteServidor();
}

function conferir<R extends { data: unknown; error: { message: string } | null }>({ data, error }: R): NonNullable<R["data"]> {
  if (error) throw new Error(`Falha ao ler os dados: ${error.message}`);
  if (data === null || data === undefined) notFound();
  return data;
}

export async function listarConcursos(arquivados: boolean) {
  const supabase = await preparar();
  const consulta = supabase.from("concursos").select("id, orgao, descricao, situacao, cor, icone, cargos(nome, de_interesse), disciplinas(topicos(status))").order("criado_em", { ascending: false });
  return conferir(await (arquivados ? consulta.not("arquivado_em", "is", null) : consulta.is("arquivado_em", null)));
}

export async function buscarConcurso(id: string) {
  const supabase = await preparar(id);
  return conferir(await supabase.from("concursos").select("*").eq("id", id).maybeSingle());
}

export async function buscarConcursoCompleto(id: string) {
  const supabase = await preparar(id);
  return conferir(
    await supabase
      .from("concursos")
      .select("*, cargos(*), eventos(*, evento_cargos(cargo_id)), disciplinas(id, nome, grupo, topicos(count))")
      .eq("id", id)
      .order("criado_em", { referencedTable: "cargos" })
      .order("data_inicio", { referencedTable: "eventos" })
      .order("criado_em", { referencedTable: "disciplinas" })
      .maybeSingle(),
  );
}

export async function listarCargos(concurso: string) {
  const supabase = await preparar(concurso);
  return conferir(await supabase.from("cargos").select("id, nome").eq("concurso_id", concurso).order("criado_em"));
}

export async function buscarCargo(concurso: string, id: string) {
  const supabase = await preparar(concurso, id);
  return conferir(await supabase.from("cargos").select("*").eq("id", id).eq("concurso_id", concurso).maybeSingle());
}

export async function buscarData(concurso: string, id: string) {
  const supabase = await preparar(concurso, id);
  return conferir(await supabase.from("eventos").select("*, evento_cargos(cargo_id)").eq("id", id).eq("concurso_id", concurso).maybeSingle());
}

export async function buscarMateria(concurso: string, id: string) {
  const supabase = await preparar(concurso, id);
  return conferir(
    await supabase
      .from("disciplinas")
      .select("id, nome, grupo, topicos(id, texto)")
      .eq("id", id)
      .eq("concurso_id", concurso)
      .order("ordem", { referencedTable: "topicos" })
      .maybeSingle(),
  );
}

/** Matérias dos concursos em andamento, com o estado de cada tópico. */
export async function listarEstudos() {
  const supabase = await preparar();
  return conferir(
    await supabase
      .from("concursos")
      .select("id, orgao, cor, icone, cargos(nome, de_interesse), disciplinas(id, nome, grupo, topicos(status))")
      .is("arquivado_em", null)
      .neq("situacao", "descartado")
      .order("criado_em")
      .order("criado_em", { referencedTable: "disciplinas" }),
  );
}

/** Quantos concursos já foram criados. Serve para sugerir uma cor ainda não usada. */
export async function contarConcursos() {
  const supabase = await preparar();
  const { count, error } = await supabase.from("concursos").select("id", { count: "exact", head: true });
  if (error) throw new Error(`Falha ao ler os dados: ${error.message}`);
  return count ?? 0;
}

export async function buscarPrazo(id: string) {
  const supabase = await preparar(id);
  return conferir(await supabase.from("eventos").select("*, concursos(orgao)").eq("id", id).maybeSingle());
}

export async function listarTopicos(materia: string) {
  const supabase = await preparar(materia);
  return conferir(await supabase.from("topicos").select("id, texto, status, anotacoes").eq("disciplina_id", materia).order("ordem"));
}

/**
 * Datas de todos os concursos em andamento que valem para os cargos de interesse.
 * Ficam de fora os concursos arquivados e os descartados.
 */
export async function listarPrazos() {
  const supabase = await preparar();
  const eventos = conferir(
    await supabase
      .from("eventos")
      .select("*, evento_cargos(cargos(de_interesse)), concursos!inner(id, orgao, fuso, situacao, cor, icone)")
      .is("concursos.arquivado_em", null)
      .neq("concursos.situacao", "descartado")
      .order("data_inicio")
      .order("criado_em"),
  );
  return eventos.filter((e) => e.para_todos || e.evento_cargos.some((v) => v.cargos.de_interesse));
}
