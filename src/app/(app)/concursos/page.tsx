import type { Metadata } from "next";
import Link from "next/link";
import { classeBotao } from "@/components/formulario";
import { Cartao, LinkAcao, Pagina, Vazio } from "@/components/pagina";
import { listarConcursos } from "@/features/concursos/consultas";
import { nomeSituacao } from "@/features/concursos/opcoes";

export const metadata: Metadata = { title: "Concursos" };

const novo = (
  <Link href="/concursos/novo" className={classeBotao}>
    Novo concurso
  </Link>
);

export default function PaginaConcursos({ searchParams }: PageProps<"/concursos">) {
  return (
    <Pagina titulo="Concursos" acoes={novo}>
      <Lista searchParams={searchParams} />
    </Pagina>
  );
}

async function Lista({ searchParams }: Pick<PageProps<"/concursos">, "searchParams">) {
  const arquivados = (await searchParams).ver === "arquivados";
  const concursos = await listarConcursos(arquivados);
  return (
    <>
      {concursos.length === 0 ? (
        arquivados ? (
          <Vazio chamada="Nenhum concurso arquivado" texto="Os concursos que você arquivar ficam guardados aqui." />
        ) : (
          <Vazio chamada="Nenhum concurso em andamento" texto="Crie um concurso e depois inclua os cargos, as datas e as matérias do edital." />
        )
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2">
          {concursos.map((c) => (
            <li key={c.id}>
              <Cartao>
                <div>
                  <h2 className="text-xl font-bold">
                    <Link href={`/concursos/${c.id}`} className="inline-flex min-h-11 items-center text-caneta underline hover:text-tinta">
                      {c.orgao}
                    </Link>
                  </h2>
                  {c.descricao && <p>{c.descricao}</p>}
                </div>
                <p className="text-apagado">
                  {nomeSituacao(c.situacao)}
                  {c.cargos.some((cargo) => cargo.de_interesse) &&
                    `. ${c.cargos.filter((cargo) => cargo.de_interesse).map((cargo) => cargo.nome).join(", ")}`}
                </p>
              </Cartao>
            </li>
          ))}
        </ul>
      )}
      <p>{arquivados ? <LinkAcao href="/concursos">Ver em andamento</LinkAcao> : <LinkAcao href="/concursos?ver=arquivados">Ver arquivados</LinkAcao>}</p>
    </>
  );
}
