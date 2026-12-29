import { ArrowRight, Bell, BookOpen, CalendarDays, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { classeBotao } from "@/components/formulario";
import { Cartao, LinkAcao, Pagina, Vazio } from "@/components/pagina";
import { listarEstudos, listarPrazos } from "@/features/concursos/consultas";
import { IconeDoConcurso } from "@/features/concursos/identidade";
import { Barra, contar } from "@/features/estudos/barra";
import { ListaDePrazos, type Prazo } from "@/features/prazos/lista";
import { proximasProvas, proximoPasso, proximos } from "@/features/prazos/regras";
import { exigirUsuario } from "@/lib/auth";
import { diaPorExtenso, distancia, hojeEm, horario, maiuscula, periodo, periodoExtenso } from "@/lib/formato";

export const metadata: Metadata = { title: "Painel" };

const QUANTOS_PRAZOS = 7;

export default function PaginaPainel() {
  return (
    <Pagina titulo="Painel" acoes={<Hoje />}>
      <Conteudo />
    </Pagina>
  );
}

async function Hoje() {
  // Lê a sessão antes do relógio: a data não pode ficar gravada na página pré-montada.
  await exigirUsuario();
  return (
    <p className="flex items-center gap-2.5 text-apagado">
      <CalendarDays className="size-[18px]" />
      {diaPorExtenso(hojeEm())}
    </p>
  );
}

function ProximoPasso({ prazo, hoje }: { prazo: Prazo; hoje: string }) {
  return (
    <section aria-label="Próximo passo" className="rounded-[20px] bg-noite px-6 py-7 text-white sm:px-8.5">
      <p className="flex flex-wrap items-center gap-3 text-[15px] font-medium text-selecao">
        <span className="rounded-lg bg-destaque-forte px-2.5 py-1 text-[13px] font-semibold text-tinta">{maiuscula(distancia(prazo, hoje).texto)}</span>
        {prazo.concursos.orgao}
      </p>
      <h2 className="mt-3 text-2xl leading-tight font-semibold tracking-tight sm:text-[27px]">{prazo.titulo}</h2>
      <p className="mt-2.5 flex items-start gap-2.5 text-selecao">
        <CalendarDays className="mt-0.5 size-[18px] flex-none" />
        {[periodoExtenso(prazo), maiuscula(horario(prazo))].filter(Boolean).join(" • ")}
      </p>
      <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">
        <Link href={`/concursos/${prazo.concursos.id}`} className="inline-flex min-h-11 items-center gap-2.5 rounded-xl bg-selecao px-4.5 text-[15px] font-semibold text-tinta hover:bg-white">
          Ver concurso
          <ArrowRight className="size-4" />
        </Link>
        <a href={`/prazos/${prazo.id}/lembrete`} download className="inline-flex min-h-11 items-center gap-2.5 rounded-xl px-3 text-[15px] font-semibold hover:bg-white/10 focus-visible:outline-white">
          <Bell className="size-[18px]" />
          Criar lembrete
        </a>
      </div>
    </section>
  );
}

async function Conteudo() {
  const [prazos, concursos] = await Promise.all([listarPrazos(), listarEstudos()]);
  if (concursos.length === 0) {
    return (
      <Vazio chamada="Nenhum concurso ainda" texto="Crie o primeiro concurso para ver aqui os próximos prazos, os dias até as provas e o seu progresso.">
        <Link href="/concursos/novo" className={`${classeBotao} self-start`}>
          <Plus className="size-[18px]" />
          Novo concurso
        </Link>
      </Vazio>
    );
  }

  const hoje = hojeEm();
  const passo = proximoPasso(prazos, hoje);
  const provas = proximasProvas(prazos, hoje);
  const lista = proximos(prazos, hoje).slice(0, QUANTOS_PRAZOS);
  const progresso = concursos.map((c) => ({ ...c, ...contar(c.disciplinas.flatMap((d) => d.topicos)) })).filter((c) => c.total > 0);

  return (
    <>
      {passo && <ProximoPasso prazo={passo} hoje={hoje} />}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_372px]">
        <section className="cartao min-w-0 px-5 pt-5 pb-1 sm:px-6">
          <div className="mb-2 flex items-center justify-between gap-4 sm:-mt-1.5">
            <h2 className="text-lg font-semibold tracking-tight sm:text-xl">Próximos prazos</h2>
            <LinkAcao href="/prazos">
              Ver todos
              <ArrowRight className="size-4" />
            </LinkAcao>
          </div>
          {lista.length === 0 ? <p className="pb-5 text-apagado">Nenhuma data pela frente.</p> : <ListaDePrazos prazos={lista} hoje={hoje} acao="abrir" />}
        </section>

        <div className="flex min-w-0 flex-col gap-6">
          {provas.length > 0 && (
            <Cartao titulo="Até as provas">
              <ul>
                {provas.map((p) => (
                  <li key={p.id} className="flex items-center gap-3 border-linha py-4 not-first:border-t first:pt-0 last:pb-0">
                    <IconeDoConcurso cor={p.concursos.cor} icone={p.concursos.icone} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{p.concursos.orgao}</span>
                      <span className="block text-sm text-apagado">{periodo(p)}</span>
                    </span>
                    <span className="text-sm text-apagado">
                      <span className="text-[32px] leading-none font-semibold tracking-tight text-tinta tabular-nums">{Math.max(distancia(p, hoje).dias, 0)}</span>{" "}
                      {distancia(p, hoje).dias === 1 ? "dia" : "dias"}
                    </span>
                  </li>
                ))}
              </ul>
            </Cartao>
          )}
          {progresso.length > 0 && (
            <Cartao titulo="Progresso nos estudos">
              {progresso.map((c) => (
                <Link key={c.id} href={`/estudos?concurso=${c.id}`} className="block rounded-lg py-1.5 hover:opacity-80">
                  <span className="mb-2.5 flex items-center justify-between gap-3">
                    <span className="truncate text-[15px] font-semibold">{c.orgao}</span>
                    <span className="flex-none text-sm text-apagado">
                      {c.estudado} de {c.total} tópicos
                    </span>
                  </span>
                  <Barra estudado={c.estudado} total={c.total} />
                </Link>
              ))}
              <Link href="/estudos" className={classeBotao}>
                <BookOpen className="size-[18px]" />
                Continuar estudando
                <ArrowRight className="size-4" />
              </Link>
            </Cartao>
          )}
        </div>
      </div>
    </>
  );
}
