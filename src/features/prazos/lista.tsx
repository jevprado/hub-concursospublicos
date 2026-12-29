import Link from "next/link";
import { distancia, horario, periodo } from "@/lib/formato";
import type { listarPrazos } from "@/features/concursos/consultas";

export type Prazo = Awaited<ReturnType<typeof listarPrazos>>[number];

export function ListaDePrazos({ prazos, hoje }: { prazos: Prazo[]; hoje: string }) {
  return (
    <ul>
      {prazos.map((e) => {
        const quando = distancia(e, hoje);
        const detalhes = [horario(e), e.publico, e.provavel && "data provável"].filter(Boolean);
        const urgente = !quando.passou && quando.dias <= 7;
        return (
          <li key={e.id} className="flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-linha py-3">
            <span className="numero w-44 text-lg">{periodo(e)}</span>
            <span className="min-w-0 flex-1 basis-52">
              <strong className="font-semibold">{e.titulo}</strong>
              {detalhes.length > 0 && <span className="block text-sm text-apagado">{detalhes.join(" · ")}</span>}
            </span>
            <Link href={`/concursos/${e.concursos.id}`} className="inline-flex min-h-11 items-center font-semibold text-caneta underline hover:text-tinta">
              {e.concursos.orgao}
            </Link>
            <span className={`rounded py-1 font-semibold sm:w-40 sm:text-center ${urgente ? "bg-destaque px-2.5" : ""}`}>{quando.texto}</span>
          </li>
        );
      })}
    </ul>
  );
}
