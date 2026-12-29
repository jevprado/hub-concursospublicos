import type { Metadata } from "next";
import { Cartao, LinkAcao, Pagina, Vazio } from "@/components/pagina";
import { listarPrazos } from "@/features/concursos/consultas";
import { TIPOS_DE_DATA } from "@/features/concursos/opcoes";
import { Filtros } from "@/features/prazos/filtros";
import { LinhaDoTempo } from "@/features/prazos/linha-do-tempo";
import { ListaDePrazos, type Prazo } from "@/features/prazos/lista";
import { distancia, hojeEm } from "@/lib/formato";

export const metadata: Metadata = { title: "Prazos" };
type Props = Pick<PageProps<"/prazos">, "searchParams">;

export default function PaginaPrazos({ searchParams }: Props) {
  return (
    <Pagina titulo="Prazos">
      <Conteudo searchParams={searchParams} />
    </Pagina>
  );
}

const nomeDoMes = (mes: string) => {
  const nome = new Date(`${mes}-01T00:00:00Z`).toLocaleDateString("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" });
  return nome[0].toUpperCase() + nome.slice(1);
};

async function Conteudo({ searchParams }: Props) {
  const [filtro, todos] = await Promise.all([searchParams, listarPrazos()]);
  if (todos.length === 0) {
    return (
      <Vazio chamada="Nenhum prazo ainda" texto="Inclua as datas dentro de cada concurso e elas aparecem aqui, em ordem.">
        <LinkAcao href="/concursos">Ir para Concursos</LinkAcao>
      </Vazio>
    );
  }

  const hoje = hojeEm();
  const concursos = [...new Map(todos.map((e) => [e.concursos.id, e.concursos])).values()];
  // Um filtro desconhecido no endereço é ignorado.
  const concurso = concursos.find((c) => c.id === filtro.concurso)?.id ?? "";
  const tipo = typeof filtro.tipo === "string" && Object.hasOwn(TIPOS_DE_DATA, filtro.tipo) ? filtro.tipo : "";

  const doConcurso = todos.filter((e) => !concurso || e.concursos.id === concurso);
  const prazos = doConcurso.filter((e) => !tipo || e.tipo === tipo);
  const proximos = prazos.filter((e) => !distancia(e, hoje).passou);
  const encerrados = prazos.filter((e) => distancia(e, hoje).passou).reverse();

  // O que já está aberto vem antes, para não ficar perdido no mês em que começou.
  const grupos = new Map<string, Prazo[]>();
  for (const e of proximos) {
    const grupo = e.data_inicio <= hoje ? "Acontecendo agora" : nomeDoMes(e.data_inicio.slice(0, 7));
    grupos.set(grupo, [...(grupos.get(grupo) ?? []), e]);
  }

  return (
    <>
      <LinhaDoTempo eventos={doConcurso} hoje={hoje} />
      <Filtros concursos={concursos} concurso={concurso} tipo={tipo} />
      {proximos.length === 0 && (
        <Cartao>
          <p className="text-apagado">Nenhuma data pela frente{concurso || tipo ? " com esses filtros" : ""}.</p>
        </Cartao>
      )}
      {[...grupos].map(([nome, itens]) => (
        <Cartao key={nome} titulo={nome}>
          <ListaDePrazos prazos={itens} hoje={hoje} />
        </Cartao>
      ))}
      {encerrados.length > 0 && (
        <details className="cartao p-5 sm:p-6">
          <summary className="cursor-pointer text-xl font-bold">Encerrados ({encerrados.length})</summary>
          <div className="mt-4">
            <ListaDePrazos prazos={encerrados} hoje={hoje} />
          </div>
        </details>
      )}
    </>
  );
}
