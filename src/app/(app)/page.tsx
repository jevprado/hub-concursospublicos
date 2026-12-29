import type { Metadata } from "next";
import Link from "next/link";
import { classeBotao, classeBotaoSecundario } from "@/components/formulario";
import { Cartao, LinkAcao, Pagina, Vazio } from "@/components/pagina";
import { listarEstudos, listarPrazos } from "@/features/concursos/consultas";
import { Progresso, contar } from "@/features/estudos/progresso";
import { ListaDePrazos } from "@/features/prazos/lista";
import { proximasProvas, proximoPasso } from "@/features/prazos/regras";
import { distancia, hojeEm, horario, periodo } from "@/lib/formato";

export const metadata: Metadata = { title: "Painel" };

const QUANTOS_PRAZOS = 7;

export default function PaginaPainel() {
  return (
    <Pagina titulo="Painel">
      <Conteudo />
    </Pagina>
  );
}

async function Conteudo() {
  const [prazos, concursos] = await Promise.all([listarPrazos(), listarEstudos()]);
  if (concursos.length === 0) {
    return (
      <Vazio chamada="Nenhum concurso ainda" texto="Crie o primeiro concurso para ver aqui os próximos prazos, os dias até as provas e o seu progresso.">
        <Link href="/concursos/novo" className={`${classeBotao} self-start`}>
          Novo concurso
        </Link>
      </Vazio>
    );
  }

  const hoje = hojeEm();
  const passo = proximoPasso(prazos, hoje);
  const provas = proximasProvas(prazos, hoje);
  const proximos = prazos
    .filter((e) => !distancia(e, hoje).passou)
    .sort((a, b) => distancia(a, hoje).dias - distancia(b, hoje).dias)
    .slice(0, QUANTOS_PRAZOS);
  const comTopicos = concursos.map((c) => ({ ...c, topicos: c.disciplinas.flatMap((d) => d.topicos) })).filter((c) => c.topicos.length > 0);

  return (
    <>
      {passo && (
        <section aria-label="Próximo passo" className="flex flex-wrap items-center gap-x-10 gap-y-4 rounded-md bg-destaque p-6 sm:p-7">
          <p className="numero text-4xl leading-none sm:text-6xl">{periodo(passo)}</p>
          <div className="min-w-0 flex-1 basis-64">
            <h2 className="text-xl font-bold">
              {passo.titulo}, {passo.concursos.orgao}
            </h2>
            <p>{[distancia(passo, hoje).texto.replace(/^em/, "É em"), horario(passo)].filter(Boolean).join(", ")}</p>
          </div>
          <Link href={`/concursos/${passo.concursos.id}`} className={classeBotaoSecundario}>
            Ver concurso
          </Link>
        </section>
      )}

      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Cartao titulo="Próximos prazos" acao={<LinkAcao href="/prazos">Ver todos</LinkAcao>}>
          {proximos.length === 0 ? <p className="text-apagado">Nenhuma data pela frente.</p> : <ListaDePrazos prazos={proximos} hoje={hoje} />}
        </Cartao>

        <div className="flex min-w-0 flex-col gap-7">
          {provas.length > 0 && (
            <Cartao titulo="Até as provas">
              <ul className="grid grid-cols-2 gap-5">
                {provas.map((p) => (
                  <li key={p.id}>
                    <span className="font-bold">{p.concursos.orgao}</span>
                    <span className="numero block text-5xl leading-tight">{Math.max(distancia(p, hoje).dias, 0)}</span>
                    <span className="block text-sm text-apagado">
                      {distancia(p, hoje).dias === 1 ? "dia" : "dias"}, {periodo(p)}
                    </span>
                  </li>
                ))}
              </ul>
            </Cartao>
          )}
          {comTopicos.length > 0 && (
            <Cartao titulo="Tópicos estudados">
              {comTopicos.map((c) => {
                const { estudado, total } = contar(c.topicos);
                return (
                  <div key={c.id} className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-3">
                      <LinkAcao href={`/estudos?concurso=${c.id}`}>{c.orgao}</LinkAcao>
                      <strong>
                        {estudado} de {total}
                      </strong>
                    </div>
                    <Progresso topicos={c.topicos} />
                  </div>
                );
              })}
              <Link href="/estudos" className={classeBotao}>
                Continuar estudando
              </Link>
            </Cartao>
          )}
        </div>
      </div>
    </>
  );
}
