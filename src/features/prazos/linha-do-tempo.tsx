import { Etiqueta } from "@/features/concursos/identidade";
import { MARCOS, montarLinhaDoTempo, type Evento, type TipoDeMarco } from "./regras";

const CORES: Record<TipoDeMarco, string> = { isencao: "bg-marco-isencao", inscricao: "bg-marco-inscricao", prova: "bg-marco-prova" };
const FAIXA = 24;

/** Visão geral de isenção, inscrição e provas. A lista logo abaixo traz as mesmas datas em texto. */
export function LinhaDoTempo({ eventos, hoje }: { eventos: Evento[]; hoje: string }) {
  const linha = montarLinhaDoTempo(eventos, hoje);
  if (!linha) return null;

  return (
    <section className="cartao p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <h2 className="text-lg font-semibold tracking-tight sm:text-xl">Linha do tempo</h2>
        <ul className="flex flex-wrap gap-x-5 text-[13px] text-apagado">
          {Object.entries(MARCOS).map(([tipo, nome]) => (
            <li key={tipo} className="flex items-center gap-2">
              <span className={`size-2.5 rounded-full ${CORES[tipo as TipoDeMarco]}`} />
              {nome}
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-3 overflow-x-auto" tabIndex={0} role="group" aria-label="Linha do tempo, role para os lados">
        <div
          role="img"
          aria-label={`Isenção, inscrição e provas de ${linha.concursos.map((c) => c.orgao).join(" e ")} ao longo dos meses. As datas estão na lista abaixo.`}
          className="min-w-[760px]"
        >
          <div className="grid h-9 grid-cols-[140px_1fr] items-center text-[13px] font-medium text-apagado">
            <span>Concurso</span>
            <div className="relative h-5">
              {linha.meses.map((m) => (
                <span key={m.x} className="absolute whitespace-nowrap" style={{ left: `${m.x}%` }}>
                  {m.nome}
                </span>
              ))}
            </div>
          </div>
          {linha.concursos.map((c) => (
            <div key={c.id} className="grid grid-cols-[140px_1fr] items-center border-t border-linha py-4">
              <span className="truncate pr-3">
                <Etiqueta cor={c.cor}>{c.orgao}</Etiqueta>
              </span>
              <div className="relative" style={{ height: c.faixas * FAIXA + 18 }}>
                {linha.meses.map((m) => (
                  <span key={m.x} className="absolute inset-y-0 border-l border-linha" style={{ left: `${m.x}%` }} />
                ))}
                {c.marcos.map((m) => (
                  <span
                    key={m.id}
                    title={m.titulo}
                    className={`absolute h-4 rounded-md ${CORES[m.tipo]}`}
                    style={{ left: `${m.x}%`, width: `${m.largura}%`, top: 13 + m.faixa * FAIXA }}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
