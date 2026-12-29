/** Barra de progresso dos tópicos estudados. */
export function Barra({ estudado, total, className = "" }: { estudado: number; total: number; className?: string }) {
  return (
    <div
      role="progressbar"
      aria-label="Tópicos estudados"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={estudado}
      aria-valuetext={`${estudado} de ${total}`}
      className={`h-2 overflow-hidden rounded-full bg-linha ${className}`}
    >
      <div className="h-full rounded-full bg-caneta" style={{ width: `${total ? (estudado / total) * 100 : 0}%` }} />
    </div>
  );
}

export const contar = (topicos: { status: string }[]) => ({ estudado: topicos.filter((t) => t.status === "estudado").length, total: topicos.length });
