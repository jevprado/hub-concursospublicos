import type { StatusDeEstudo } from "@/features/concursos/opcoes";

const PREENCHIMENTO: Record<StatusDeEstudo, string> = {
  nao_iniciado: "bg-white",
  estudando: "bg-[linear-gradient(90deg,var(--color-caneta)_50%,white_50%)]",
  estudado: "bg-caneta",
};

/** Bolinha da folha de respostas: vazia, pela metade ou cheia. */
export function Bolinha({ status, className = "size-3.5" }: { status: StatusDeEstudo; className?: string }) {
  return <span aria-hidden className={`flex-none rounded-full border-2 border-caneta ${PREENCHIMENTO[status]} ${className}`} />;
}

export function contar(topicos: { status: string }[]) {
  const quantos = (s: StatusDeEstudo) => topicos.filter((t) => t.status === s).length;
  return { estudado: quantos("estudado"), estudando: quantos("estudando"), nao_iniciado: quantos("nao_iniciado"), total: topicos.length };
}

/** Acima disto as bolinhas ocupariam a tela toda, e uma barra diz o mesmo. */
const MAXIMO_DE_BOLINHAS = 120;

export function Progresso({ topicos }: { topicos: { status: string }[] }) {
  const c = contar(topicos);
  const descricao = `${c.estudado} estudados, ${c.estudando} em estudo e ${c.nao_iniciado} não iniciados`;
  if (c.total > MAXIMO_DE_BOLINHAS) {
    return (
      <div role="img" aria-label={descricao} className="flex h-4 overflow-hidden rounded-full border-2 border-caneta bg-white">
        <span className="bg-caneta" style={{ width: `${(c.estudado / c.total) * 100}%` }} />
        <span className="bg-caneta/40" style={{ width: `${(c.estudando / c.total) * 100}%` }} />
      </div>
    );
  }
  return (
    <div role="img" aria-label={descricao} className="flex flex-wrap gap-1.5">
      {(["estudado", "estudando", "nao_iniciado"] as const).flatMap((s) => Array.from({ length: c[s] }, (_, i) => <Bolinha key={s + i} status={s} />))}
    </div>
  );
}
