import { LARGURA_MINIMA, montarLinhaDoTempo, type Evento } from "./regras";

const FAIXA = 34;
const TOPO = 32;

/** Visão geral de isenção, inscrição e provas. A lista logo abaixo traz as mesmas datas em texto. */
export function LinhaDoTempo({ eventos, hoje }: { eventos: Evento[]; hoje: string }) {
  const linha = montarLinhaDoTempo(eventos, hoje);
  if (!linha) return null;
  const alturas = linha.concursos.map((c) => 26 + c.faixas * FAIXA + 10);
  const inicioDe = (i: number) => TOPO + alturas.slice(0, i).reduce((a, b) => a + b, 0);

  return (
    <section aria-label="Linha do tempo" className="cartao overflow-x-auto p-5 sm:p-6" tabIndex={0}>
      <div
        role="img"
        aria-label={`Isenção, inscrição e provas de ${linha.concursos.map((c) => c.orgao).join(" e ")} ao longo dos meses. As datas estão na lista abaixo.`}
        className="relative"
        style={{ minWidth: LARGURA_MINIMA, height: inicioDe(alturas.length) }}
      >
        {linha.meses.map((m) => (
          <span key={m.x} className="absolute inset-y-0 border-l border-linha pl-1.5 text-sm whitespace-nowrap text-apagado" style={{ left: `${m.x}%` }}>
            {m.nome}
          </span>
        ))}
        <span className="absolute bottom-0 border-l-3 border-caneta" style={{ left: `${linha.hoje}%`, top: TOPO - 6 }} />
        {linha.concursos.map((c, i) => (
          <div key={c.id} className="absolute inset-x-0" style={{ top: inicioDe(i), height: alturas[i] }}>
            <span className="absolute bg-white px-1 text-sm font-bold" style={{ left: `calc(${linha.hoje}% + 6px)` }}>
              {c.orgao}
            </span>
            {c.marcos.map((m) => (
              <span key={m.id}>
                <span className="absolute h-5.5 rounded bg-caneta" style={{ left: `${m.x}%`, width: `${m.largura}%`, top: 26 + m.faixa * FAIXA }} />
                <span className="absolute bg-white px-1 text-sm whitespace-nowrap" style={{ left: `calc(${m.x + m.largura}% + 3px)`, top: 27 + m.faixa * FAIXA }}>
                  {m.rotulo}
                </span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
