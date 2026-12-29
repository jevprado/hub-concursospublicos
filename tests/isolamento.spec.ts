import { expect, test } from "@playwright/test";
import { apagarUsuario, clientePublico, criarUsuario, emailDeTeste, SENHA } from "./apoio";

const ids: string[] = [];
test.afterAll(async () => {
  for (const id of ids) await apagarUsuario(id);
});

async function novoCliente() {
  const email = emailDeTeste();
  ids.push(await criarUsuario(email));
  const cliente = clientePublico();
  const { error } = await cliente.auth.signInWithPassword({ email, password: SENHA });
  if (error) throw error;
  return cliente;
}

test("uma conta não lê, altera nem usa os dados de outra", async () => {
  const [ana, bia] = [await novoCliente(), await novoCliente()];
  const deAna = (await ana.from("concursos").insert({ orgao: "De Ana" }).select().single()).data!;
  const deBia = (await bia.from("concursos").insert({ orgao: "De Bia" }).select().single()).data!;
  const materia = (await ana.from("disciplinas").insert({ concurso_id: deAna.id, nome: "Português" }).select().single()).data!;
  const cargo = (await ana.from("cargos").insert({ concurso_id: deAna.id, nome: "Analista" }).select().single()).data!;

  expect((await bia.from("concursos").select("orgao")).data).toEqual([{ orgao: "De Bia" }]);
  expect((await bia.from("concursos").update({ orgao: "x" }).eq("id", deAna.id).select()).data).toEqual([]);
  expect((await bia.from("concursos").delete().eq("id", deAna.id).select()).data).toEqual([]);

  // Não dá para pendurar registros no concurso alheio, nem criar em nome de outra pessoa.
  expect((await bia.from("cargos").insert({ concurso_id: deAna.id, nome: "x" })).error).not.toBeNull();
  expect((await bia.from("concursos").insert({ orgao: "x", dono: deAna.dono })).error).not.toBeNull();
  expect((await bia.rpc("adicionar_topicos", { p_disciplina: materia.id, p_textos: ["x"] })).error).not.toBeNull();
  const dados = { titulo: "x", tipo: "prova", data_inicio: "2027-01-01", provavel: true };
  expect((await bia.rpc("salvar_evento", { p_concurso: deBia.id, p_dados: dados, p_cargos: [cargo.id] })).error).not.toBeNull();
  // A falha no cargo desfaz também a data.
  expect((await bia.from("eventos").select()).data).toEqual([]);

  const anonimo = clientePublico();
  expect((await anonimo.from("concursos").select()).error).not.toBeNull();
  expect((await ana.from("concursos").select("orgao")).data).toEqual([{ orgao: "De Ana" }]);
});
