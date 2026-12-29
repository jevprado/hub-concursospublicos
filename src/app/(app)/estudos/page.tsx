import type { Metadata } from "next";
import Link from "next/link";
import { Cartao, LinkAcao, Pagina, Vazio } from "@/components/pagina";
import { listarEstudos, listarPrazos, listarTopicos } from "@/features/concursos/consultas";
import { STATUS_DE_ESTUDO, chaves } from "@/features/concursos/opcoes";
import { Bolinha, contar } from "@/features/estudos/progresso";
import { Topico } from "@/features/estudos/topico";
import { proximasProvas } from "@/features/prazos/regras";
import { hojeEm } from "@/lib/formato";

export const metadata: Metadata = { title: "Estudos" };
type Props = Pick<PageProps<"/estudos">, "searchParams">;

export default function PaginaEstudos({ searchParams }: Props) {
  return (
    <Pagina titulo="Estudos">
      <Conteudo searchParams={searchParams} />
    </Pagina>
  );
}

async function Conteudo({ searchParams }: Props) {
  const [endereco, todos, prazos] = await Promise.all([searchParams, listarEstudos(), listarPrazos()]);
  const concursos = todos.filter((c) => c.disciplinas.length > 0);
  if (concursos.length === 0) {
    return (
      <Vazio chamada="Nenhuma matéria ainda" texto="Inclua as matérias do edital dentro de cada concurso para acompanhar os estudos aqui.">
        <LinkAcao href="/concursos">Ir para Concursos</LinkAcao>
      </Vazio>
    );
  }

  // Sem escolha no endereço, abre o concurso com a prova mais próxima e a primeira matéria por terminar.
  const maisProximo = proximasProvas(prazos, hojeEm()).find((p) => concursos.some((c) => c.id === p.concursos.id))?.concursos.id;
  const concurso =
    concursos.find((c) => c.disciplinas.some((d) => d.id === endereco.materia)) ??
    concursos.find((c) => c.id === endereco.concurso) ??
    concursos.find((c) => c.id === maisProximo) ??
    concursos[0];
  const escolhida = concurso.disciplinas.findIndex((d) => d.id === endereco.materia);
  const porTerminar = concurso.disciplinas.findIndex((d) => d.topicos.some((t) => t.status !== "estudado"));
  const indice = escolhida >= 0 ? escolhida : Math.max(porTerminar, 0);
  const materia = concurso.disciplinas[indice];
  const topicos = await listarTopicos(materia.id);

  const total = contar(concurso.disciplinas.flatMap((d) => d.topicos));
  const grupos = Map.groupBy(concurso.disciplinas, (d) => d.grupo ?? "");
  const cargos = concurso.cargos.filter((c) => c.de_interesse).map((c) => c.nome);
  const abrir = (id: string) => `/estudos?materia=${id}`;
  // No celular aparece uma coisa por vez: a lista de matérias ou os tópicos da escolhida.
  const soNoComputador = (oculto: boolean) => (oculto ? "hidden lg:flex" : "flex");

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          {concursos.length > 1 && (
            <nav aria-label="Concursos" className="flex flex-wrap gap-2.5">
              {concursos.map((c) => (
                <Link
                  key={c.id}
                  href={`/estudos?concurso=${c.id}`}
                  aria-current={c.id === concurso.id ? "true" : undefined}
                  className={`inline-flex min-h-11 items-center rounded-md border border-tinta px-4 font-semibold ${c.id === concurso.id ? "bg-tinta text-white" : "bg-white hover:bg-fundo"}`}
                >
                  {c.orgao}
                </Link>
              ))}
            </nav>
          )}
          {cargos.length > 0 && <p className="mt-2 text-apagado">{cargos.join(", ")}</p>}
        </div>
        <p className="text-lg">
          <span className="numero text-[44px] leading-none">{total.estudado}</span> de {total.total} tópicos estudados
        </p>
      </div>

      <div className="grid items-start gap-7 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <nav aria-label="Matérias" className={`cartao flex-col gap-4 p-3 ${soNoComputador(escolhida >= 0)}`}>
          {[...grupos].map(([grupo, disciplinas]) => (
            <div key={grupo}>
              {grupo && <h2 className="px-3 pt-1 pb-1 text-sm font-bold">{grupo}</h2>}
              <ul>
                {disciplinas.map((d) => {
                  const c = contar(d.topicos);
                  const ativa = d.id === materia.id;
                  return (
                    <li key={d.id}>
                      <Link
                        href={abrir(d.id)}
                        aria-current={ativa ? "true" : undefined}
                        className={`flex min-h-11 items-center justify-between gap-3 rounded px-3 py-2 leading-snug hover:bg-fundo ${ativa ? "lg:bg-caneta/15 lg:font-bold" : ""}`}
                      >
                        <span className="min-w-0 break-words">{d.nome}</span>
                        <span className="flex-none text-sm text-apagado tabular-nums">
                          {c.estudado}/{c.total}
                          <span className="sr-only"> estudados</span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className={`min-w-0 flex-col gap-4 ${soNoComputador(escolhida < 0)}`}>
          <Link href={`/estudos?concurso=${concurso.id}`} className="inline-flex min-h-11 items-center self-start text-caneta underline lg:hidden">
            Todas as matérias
          </Link>
          <Cartao titulo={materia.nome} acao={<LinkAcao href={`/concursos/${concurso.id}/materias/${materia.id}`}>Editar matéria</LinkAcao>}>
            <p className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-apagado">
              {chaves(STATUS_DE_ESTUDO).map((s) => (
                <span key={s} className="inline-flex items-center gap-2">
                  <Bolinha status={s} />
                  {STATUS_DE_ESTUDO[s]}
                </span>
              ))}
            </p>
            {topicos.length === 0 ? (
              <p className="text-apagado">Esta matéria ainda não tem tópicos.</p>
            ) : (
              <ol>
                {topicos.map((t, i) => (
                  <Topico key={t.id} topico={t} numero={i + 1} />
                ))}
              </ol>
            )}
          </Cartao>
          <div className="flex flex-wrap justify-between gap-x-5">
            {concurso.disciplinas[indice - 1] && <LinkAcao href={abrir(concurso.disciplinas[indice - 1].id)}>Matéria anterior</LinkAcao>}
            {concurso.disciplinas[indice + 1] && (
              <span className="ml-auto">
                <LinkAcao href={abrir(concurso.disciplinas[indice + 1].id)}>Próxima matéria</LinkAcao>
              </span>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
