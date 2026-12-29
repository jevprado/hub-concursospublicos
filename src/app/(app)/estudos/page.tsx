import { ArrowLeft, ArrowRight, Check, ChevronDown, Pencil, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { classeBotao } from "@/components/formulario";
import { Menu, classeItemDeMenu } from "@/components/menu";
import { Cabecalho, Cartao, LinkAcao, Pagina, Vazio } from "@/components/pagina";
import { listarEstudos, listarPrazos, listarTopicos } from "@/features/concursos/consultas";
import { IconeDoConcurso } from "@/features/concursos/identidade";
import { Barra, contar } from "@/features/estudos/barra";
import { ListaDeMaterias } from "@/features/estudos/materias";
import { ListaDeTopicos } from "@/features/estudos/topico";
import { proximasProvas } from "@/features/prazos/regras";
import { hojeEm } from "@/lib/formato";

export const metadata: Metadata = { title: "Estudos" };
type Props = Pick<PageProps<"/estudos">, "searchParams">;

export default function PaginaEstudos({ searchParams }: Props) {
  return (
    <Pagina>
      <Conteudo searchParams={searchParams} />
    </Pagina>
  );
}

async function Conteudo({ searchParams }: Props) {
  const [endereco, todos, prazos] = await Promise.all([searchParams, listarEstudos(), listarPrazos()]);
  const concursos = todos.filter((c) => c.disciplinas.length > 0);
  if (concursos.length === 0) {
    return (
      <>
        <Cabecalho titulo="Estudos" />
        <Vazio chamada="Nenhuma matéria ainda" texto="Inclua as matérias do edital dentro de cada concurso para acompanhar os estudos aqui.">
          <LinkAcao href="/concursos">Ir para Concursos</LinkAcao>
        </Vazio>
      </>
    );
  }

  const concurso = concursos.find((c) => c.disciplinas.some((d) => d.id === endereco.materia));
  if (!concurso) {
    // Sem escolha no endereço, abre o concurso com a prova mais próxima e a primeira matéria por
    // terminar. O redirecionamento fixa a matéria: senão, ao concluir o último tópico, a tela
    // passaria sozinha para a seguinte.
    const maisProximo = proximasProvas(prazos, hojeEm()).find((p) => concursos.some((c) => c.id === p.concursos.id))?.concursos.id;
    const { disciplinas } = concursos.find((c) => c.id === endereco.concurso) ?? concursos.find((c) => c.id === maisProximo) ?? concursos[0];
    const { id } = disciplinas.find((d) => d.topicos.some((t) => t.status !== "estudado")) ?? disciplinas[0];
    redirect(`/estudos?materia=${id}&ver=lista`);
  }
  const materia = concurso.disciplinas.find((d) => d.id === endereco.materia)!;
  // Só faz diferença no celular, onde a lista e os tópicos aparecem um por vez.
  const naLista = endereco.ver === "lista";
  const topicos = await listarTopicos(materia.id);

  const geral = contar(concurso.disciplinas.flatMap((d) => d.topicos));
  const porcentagem = geral.total ? Math.floor((geral.estudado / geral.total) * 100) : 0;
  const cargos = concurso.cargos.filter((c) => c.de_interesse).map((c) => c.nome);
  // Matérias do mesmo grupo ficam juntas, na ordem em que o grupo aparece.
  const materias = [...Map.groupBy(concurso.disciplinas, (d) => d.grupo ?? "").values()].flat();
  const posicao = materias.indexOf(materia);
  const [anterior, seguinte] = [materias[posicao - 1], materias[posicao + 1]];
  const soNoComputador = (oculto: boolean) => (oculto ? "hidden lg:flex" : "flex");

  return (
    <>
      <Cabecalho titulo="Estudos">
        <Link href={`/concursos/${concurso.id}/materias/nova`} className={classeBotao}>
          <Plus className="size-[18px]" />
          Adicionar matéria
        </Link>
      </Cabecalho>

      <section aria-label="Concurso" className="cartao flex flex-wrap items-center gap-x-5 gap-y-5 p-5 sm:p-6">
        <IconeDoConcurso cor={concurso.cor} icone={concurso.icone} />
        <div className="min-w-0 flex-1 basis-40">
          {concursos.length > 1 ? (
            <Menu
              rotulo={`${concurso.orgao}, trocar de concurso`}
              botao={
                <>
                  {concurso.orgao}
                  <ChevronDown className="size-4" />
                </>
              }
              classeBotao="-my-1 inline-flex min-h-9 cursor-pointer items-center gap-3 rounded-lg text-xl font-semibold tracking-tight hover:text-caneta"
              className="left-0 w-64"
            >
              <ul>
                {concursos.map((c) => (
                  <li key={c.id}>
                    <Link href={`/estudos?concurso=${c.id}`} aria-current={c.id === concurso.id ? "true" : undefined} className={classeItemDeMenu}>
                      <IconeDoConcurso cor={c.cor} icone={c.icone} className="size-8" />
                      <span className="min-w-0 flex-1 truncate">{c.orgao}</span>
                      {c.id === concurso.id && <Check className="size-4 text-caneta" />}
                    </Link>
                  </li>
                ))}
              </ul>
            </Menu>
          ) : (
            <h2 className="text-xl font-semibold tracking-tight">{concurso.orgao}</h2>
          )}
          {cargos.length > 0 && <p className="mt-1 text-sm text-apagado">{cargos.join(", ")}</p>}
        </div>
        <div className="w-full md:w-[360px]">
          <p className="mb-2.5 flex justify-between gap-3 text-[15px] font-semibold">
            <span>
              {geral.estudado} de {geral.total} tópicos estudados
            </span>
            <span className="text-caneta">{porcentagem}%</span>
          </p>
          <Barra estudado={geral.estudado} total={geral.total} />
        </div>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-[354px_minmax(0,1fr)]">
        <nav aria-label="Matérias" className={`cartao flex-col gap-4 p-4 ${soNoComputador(!naLista)}`}>
          <h2 className="px-2 pt-2 text-lg font-semibold tracking-tight sm:text-xl">Matérias</h2>
          {/* A chave limpa a busca ao trocar de concurso. */}
          <ListaDeMaterias key={concurso.id} ativa={materia.id} materias={materias.map((d) => ({ id: d.id, nome: d.nome, grupo: d.grupo ?? "", ...contar(d.topicos) }))} />
        </nav>

        <div className={`min-w-0 flex-col gap-3 ${soNoComputador(naLista)}`}>
          <span className="lg:hidden">
            <LinkAcao href={`/estudos?materia=${materia.id}&ver=lista`}>
              <ArrowLeft className="size-4" />
              Todas as matérias
            </LinkAcao>
          </span>
          <Cartao
            titulo={materia.nome}
            acao={
              <LinkAcao href={`/concursos/${concurso.id}/materias/${materia.id}`}>
                Editar matéria
                <Pencil className="size-4" />
              </LinkAcao>
            }
          >
            {topicos.length === 0 ? <p className="text-apagado">Esta matéria ainda não tem tópicos.</p> : <ListaDeTopicos key={materia.id} topicos={topicos} />}
          </Cartao>
          <div className="flex flex-wrap justify-between gap-x-5">
            {anterior && (
              <LinkAcao href={`/estudos?materia=${anterior.id}`}>
                <ArrowLeft className="size-4" />
                Matéria anterior
              </LinkAcao>
            )}
            {seguinte && (
              <span className="ml-auto">
                <LinkAcao href={`/estudos?materia=${seguinte.id}`}>
                  Próxima matéria
                  <ArrowRight className="size-4" />
                </LinkAcao>
              </span>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
