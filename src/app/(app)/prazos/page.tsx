import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { classeBotao } from "@/components/formulario";
import { Menu, classeItemDeMenu } from "@/components/menu";
import { LinkAcao, Pagina, Vazio } from "@/components/pagina";
import { listarConcursos, listarPrazos } from "@/features/concursos/consultas";
import { IconeDoConcurso } from "@/features/concursos/identidade";
import { TIPOS_DE_DATA } from "@/features/concursos/opcoes";
import { Filtros } from "@/features/prazos/filtros";
import { LinhaDoTempo } from "@/features/prazos/linha-do-tempo";
import { ListaDePrazos, type Prazo } from "@/features/prazos/lista";
import { TODO_O_PERIODO, limiteDoPeriodo, opcoesDePeriodo, periodoValido } from "@/features/prazos/regras";
import { distancia, hojeEm, inicioDoMes, mesPorExtenso } from "@/lib/formato";

export const metadata: Metadata = { title: "Prazos" };
type Props = Pick<PageProps<"/prazos">, "searchParams">;

export default function PaginaPrazos({ searchParams }: Props) {
  return (
    <Pagina titulo="Prazos" acoes={<NovoPrazo />}>
      <Conteudo searchParams={searchParams} />
    </Pagina>
  );
}

/** Todo prazo pertence a um concurso: com mais de um, o botão pergunta qual. */
async function NovoPrazo() {
  const concursos = await listarConcursos(false);
  const conteudo = (
    <>
      <Plus className="size-[18px]" />
      Novo prazo
    </>
  );
  if (concursos.length === 0) return null;
  if (concursos.length === 1) {
    return (
      <Link href={`/concursos/${concursos[0].id}/datas/nova`} className={classeBotao}>
        {conteudo}
      </Link>
    );
  }
  return (
    <Menu rotulo="Novo prazo" botao={conteudo} classeBotao={classeBotao} className="left-0 w-72 sm:right-0 sm:left-auto">
      <p className="px-3 pt-2 pb-1 text-sm text-apagado">Em qual concurso?</p>
      <ul>
        {concursos.map((c) => (
          <li key={c.id}>
            <Link href={`/concursos/${c.id}/datas/nova`} className={classeItemDeMenu}>
              <IconeDoConcurso cor={c.cor} icone={c.icone} className="size-8" />
              {c.orgao}
            </Link>
          </li>
        ))}
      </ul>
    </Menu>
  );
}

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
  const periodo = periodoValido(filtro.periodo);
  const limite = limiteDoPeriodo(periodo, hoje);

  const doConcurso = todos.filter((e) => !concurso || e.concursos.id === concurso);
  const prazos = doConcurso.filter((e) => !tipo || e.tipo === tipo);
  const futuros = prazos.filter((e) => !distancia(e, hoje).passou);
  const visiveis = futuros.filter((e) => !limite || e.data_inicio < limite);
  const depois = futuros.length - visiveis.length;
  const encerrados = prazos.filter((e) => distancia(e, hoje).passou).reverse();

  // O que já está aberto vem antes, para não ficar perdido no mês em que começou.
  const grupos = new Map<string, Prazo[]>();
  for (const e of visiveis) {
    const grupo = e.data_inicio <= hoje ? "Acontecendo agora" : mesPorExtenso(e.data_inicio);
    grupos.set(grupo, [...(grupos.get(grupo) ?? []), e]);
  }
  const verTudo = `/prazos?${new URLSearchParams({ ...(concurso && { concurso }), ...(tipo && { tipo }), periodo: TODO_O_PERIODO })}`;

  return (
    <>
      <LinhaDoTempo eventos={doConcurso} hoje={hoje} />
      <Filtros concursos={concursos} periodos={opcoesDePeriodo(hoje)} concurso={concurso} tipo={tipo} periodo={periodo} />
      <section aria-label="Próximos prazos" className="cartao px-5 pt-5 pb-2 sm:px-6 sm:pt-6">
        {visiveis.length === 0 && <p className="pb-4 text-apagado">Nenhum prazo com esses filtros{limite && ` até ${mesPorExtenso(inicioDoMes(limite, -1)).toLowerCase()}`}.</p>}
        {[...grupos].map(([nome, itens]) => (
          <div key={nome} className="not-first:border-t not-first:border-linha not-first:pt-5">
            <h2 className="mb-5 text-lg font-semibold tracking-tight sm:text-xl">{nome}</h2>
            <ListaDePrazos prazos={itens} hoje={hoje} acao="lembrar" />
          </div>
        ))}
        {limite && depois > 0 && (
          <div className="flex flex-wrap items-center gap-x-3 border-t border-linha py-2">
            <span className="text-apagado">
              {depois === 1 ? "Há mais 1 prazo" : `Há mais ${depois} prazos`} a partir de {mesPorExtenso(limite).toLowerCase()}.
            </span>
            <LinkAcao href={verTudo}>Ver todos</LinkAcao>
          </div>
        )}
      </section>
      {encerrados.length > 0 && (
        <details className="cartao p-5 sm:p-6">
          <summary className="cursor-pointer text-lg font-semibold tracking-tight sm:text-xl">Encerrados ({encerrados.length})</summary>
          <div className="mt-4">
            <ListaDePrazos prazos={encerrados} hoje={hoje} acao="abrir" />
          </div>
        </details>
      )}
    </>
  );
}
