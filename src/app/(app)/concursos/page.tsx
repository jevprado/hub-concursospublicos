import { Archive, ArchiveRestore, ArrowRight, BookOpen, BriefcaseBusiness, CalendarDays, CalendarPlus, Ellipsis, Pencil, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { classeBotao, classeBotaoSecundario } from "@/components/formulario";
import { Menu, classeItemDeMenu } from "@/components/menu";
import { Pagina, Vazio } from "@/components/pagina";
import { arquivarConcurso } from "@/features/concursos/acoes";
import { listarConcursos, listarPrazos } from "@/features/concursos/consultas";
import { IconeDoConcurso, classesDaCor } from "@/features/concursos/identidade";
import { ListaDeConcursos } from "@/features/concursos/lista";
import { nomeSituacao } from "@/features/concursos/opcoes";
import { Barra, contar } from "@/features/estudos/barra";
import type { Prazo } from "@/features/prazos/lista";
import { DIAS_URGENTES, proximasProvas, proximos } from "@/features/prazos/regras";
import { distancia, hojeEm, maiuscula, periodo, periodoCurto } from "@/lib/formato";

export const metadata: Metadata = { title: "Concursos" };

const novo = (
  <Link href="/concursos/novo" className={classeBotao}>
    <Plus className="size-[18px]" />
    Novo concurso
  </Link>
);

export default function PaginaConcursos({ searchParams }: PageProps<"/concursos">) {
  return (
    <Pagina titulo="Meus concursos" acoes={novo}>
      <Conteudo searchParams={searchParams} />
    </Pagina>
  );
}

async function Conteudo({ searchParams }: Pick<PageProps<"/concursos">, "searchParams">) {
  const arquivados = (await searchParams).ver === "arquivados";
  const [ativos, guardados, prazos] = await Promise.all([listarConcursos(false), listarConcursos(true), listarPrazos()]);
  const concursos = arquivados ? guardados : ativos;
  const hoje = hojeEm();
  const provas = new Map(proximasProvas(prazos, hoje).map((p) => [p.concursos.id, p]));
  const aSeguir = proximos(prazos, hoje);

  const aba = (ativa: boolean) =>
    `inline-flex min-h-11 items-center gap-2.5 rounded-xl border px-4.5 text-[15px] font-semibold ${
      ativa ? "border-selecao bg-selecao text-caneta" : "border-linha bg-white text-apagado hover:border-caneta"
    }`;
  const abas = (
    <nav aria-label="Situação dos concursos" className="flex gap-3">
      <Link href="/concursos" aria-current={arquivados ? undefined : "page"} className={aba(!arquivados)}>
        <BriefcaseBusiness className="size-[18px]" />
        Ativos ({ativos.length})
      </Link>
      <Link href="/concursos?ver=arquivados" aria-current={arquivados ? "page" : undefined} className={aba(arquivados)}>
        <Archive className="size-[18px]" />
        Arquivados{guardados.length > 0 && ` (${guardados.length})`}
      </Link>
    </nav>
  );

  return (
    <>
      <ListaDeConcursos
        // Trocar de aba limpa a busca.
        key={String(arquivados)}
        abas={abas}
        itens={concursos.map((c) => ({
          id: c.id,
          texto: [c.orgao, c.descricao, ...c.cargos.map((cargo) => cargo.nome)].join(" "),
          cartao: <CartaoDoConcurso concurso={c} arquivado={arquivados} hoje={hoje} prova={provas.get(c.id)} prazo={aSeguir.find((p) => p.concursos.id === c.id)} />,
        }))}
      />
      {concursos.length === 0 &&
        (arquivados ? (
          <Vazio chamada="Nenhum concurso arquivado" texto="Os concursos que você arquivar ficam guardados aqui." />
        ) : (
          <Vazio chamada="Nenhum concurso em andamento" texto="Crie um concurso e depois inclua os cargos, as datas e as matérias do edital." />
        ))}
    </>
  );
}

type Concurso = Awaited<ReturnType<typeof listarConcursos>>[number];

function CartaoDoConcurso({ concurso: c, arquivado, hoje, prova, prazo }: { concurso: Concurso; arquivado: boolean; hoje: string; prova?: Prazo; prazo?: Prazo }) {
  const cor = classesDaCor(c.cor);
  const cargos = c.cargos.filter((cargo) => cargo.de_interesse).map((cargo) => cargo.nome);
  const { estudado, total } = contar(c.disciplinas.flatMap((d) => d.topicos));
  const base = `/concursos/${c.id}`;
  const distanciaDaProva = prova && distancia(prova, hoje);

  return (
    <article className="cartao flex h-full flex-col p-5 sm:p-7">
      <div className="flex items-center gap-3.5">
        <IconeDoConcurso cor={c.cor} icone={c.icone} className="size-13" />
        <h2 className="min-w-0 flex-1 truncate text-2xl font-semibold tracking-tight">{c.orgao}</h2>
        <Menu
          rotulo={`Mais ações de ${c.orgao}`}
          botao={<Ellipsis className="size-5" />}
          classeBotao="-mr-2.5 inline-flex size-11 cursor-pointer items-center justify-center rounded-xl text-apagado hover:bg-fundo hover:text-tinta"
          className="right-0 w-56"
        >
          <Link href={`${base}/editar`} className={classeItemDeMenu}>
            <Pencil className="size-[18px] text-apagado" />
            Editar
          </Link>
          <Link href={`${base}/datas/nova`} className={classeItemDeMenu}>
            <CalendarPlus className="size-[18px] text-apagado" />
            Novo prazo
          </Link>
          <form action={arquivarConcurso.bind(null, c.id, !arquivado)}>
            <button className={classeItemDeMenu}>
              {arquivado ? <ArchiveRestore className="size-[18px] text-apagado" /> : <Archive className="size-[18px] text-apagado" />}
              {arquivado ? "Desarquivar" : "Arquivar"}
            </button>
          </form>
        </Menu>
      </div>

      <div className="mt-5 min-h-12">
        {c.descricao && <p className="text-[17px] leading-snug font-semibold">{c.descricao}</p>}
        <p className="mt-1.5 text-sm text-apagado">
          {cargos.length > 0 ? cargos.join(", ") : "Nenhum cargo de interesse"}
          {c.situacao !== "interesse" && ` • ${nomeSituacao(c.situacao)}`}
        </p>
      </div>

      {!arquivado && (
        <div className={`mt-5 flex items-center gap-3.5 rounded-xl px-5 py-4 ${cor.caixa}`}>
          <CalendarDays className={`size-[22px] flex-none ${cor.texto}`} />
          <p className="min-w-0 flex-1 text-sm text-apagado">
            Data da prova
            <span className="block text-[17px] font-semibold text-tinta">{prova ? periodo(prova) : "Não informada"}</span>
          </p>
          {distanciaDaProva && (
            <p className={`text-xl font-semibold tracking-tight ${cor.texto}`}>
              {distanciaDaProva.dias <= 0 ? "Hoje" : distanciaDaProva.dias === 1 ? "1 dia" : `${distanciaDaProva.dias} dias`}
            </p>
          )}
        </div>
      )}

      <div className="mt-6">
        <p className="mb-3 flex justify-between gap-3 text-[15px]">
          <span className="font-semibold">Tópicos estudados</span>
          <span className="text-sm text-apagado">{total > 0 ? `${estudado} de ${total}` : "Sem matérias"}</span>
        </p>
        <Barra estudado={estudado} total={total} />
      </div>

      {!arquivado && (
        <div className="mt-6 border-t border-linha pt-5">
          <p className="text-sm text-apagado">Próximo prazo</p>
          <p className="mt-1.5 flex min-h-7 items-center justify-between gap-3 font-semibold">
            <span className="min-w-0 truncate">{prazo ? prazo.titulo : "Nenhum prazo pela frente"}</span>
            {prazo && <SeloDoPrazo prazo={prazo} hoje={hoje} classe={cor.etiqueta} />}
          </p>
        </div>
      )}

      <div className="mt-auto grid gap-3 pt-6 sm:grid-cols-2">
        <Link href={base} className={classeBotao}>
          Ver concurso
          <ArrowRight className="size-4" />
        </Link>
        {!arquivado && (
          <Link href={total > 0 ? `/estudos?concurso=${c.id}` : `${base}/materias/nova`} className={classeBotaoSecundario}>
            <BookOpen className="size-[18px]" />
            {total > 0 ? "Estudar" : "Incluir matéria"}
          </Link>
        )}
      </div>
    </article>
  );
}

/** Perto do prazo, diz quanto falta; longe, mostra a data. */
function SeloDoPrazo({ prazo, hoje, classe }: { prazo: Prazo; hoje: string; classe: string }) {
  const { dias, texto } = distancia(prazo, hoje);
  const curto = periodoCurto(prazo);
  const urgente = dias <= DIAS_URGENTES;
  return (
    <span className={`flex-none rounded-lg px-2.5 py-1 text-[13px] ${urgente ? "bg-destaque text-destaque-texto" : classe}`}>
      {urgente ? maiuscula(texto.replace(/^Termina (hoje|amanhã)$/, "Até $1")) : `${curto.dias} ${curto.ano}`}
    </span>
  );
}
