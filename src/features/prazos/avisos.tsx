import { Bell } from "lucide-react";
import Link from "next/link";
import { Menu } from "@/components/menu";
import { listarPrazos } from "@/features/concursos/consultas";
import { distancia, hojeEm, maiuscula } from "@/lib/formato";
import { DIAS_URGENTES } from "./regras";

const classeSino = "relative inline-flex size-11 cursor-pointer items-center justify-center rounded-xl hover:bg-fundo";

export const SinoVazio = () => (
  <span className={classeSino}>
    <Bell className="size-5" />
  </span>
);

/** Sino do topo: o que abre ou termina nos próximos dias. */
export async function Avisos() {
  // Lê os dados antes do relógio: a data não pode ficar gravada na página pré-montada.
  const prazos = await listarPrazos();
  const hoje = hojeEm();
  const urgentes = prazos
    .map((e) => ({ ...e, quando: distancia(e, hoje) }))
    .filter((e) => !e.quando.passou && e.quando.dias <= DIAS_URGENTES)
    .sort((a, b) => a.quando.dias - b.quando.dias);

  return (
    <Menu
      rotulo={urgentes.length === 0 ? "Avisos: nada nos próximos 7 dias" : `Avisos: ${urgentes.length} nos próximos 7 dias`}
      classeBotao={classeSino}
      className="right-0 max-h-[70vh] w-80 max-w-[calc(100vw-2.5rem)] overflow-y-auto"
      botao={
        <>
          <Bell className="size-5" />
          {urgentes.length > 0 && <span className="absolute top-2 right-2 size-2.5 rounded-full border-2 border-white bg-erro" />}
        </>
      }
    >
      <p className="px-3 pt-2 pb-1 font-semibold">Próximos 7 dias</p>
      {urgentes.length === 0 ? (
        <p className="px-3 pb-3 text-apagado">Nenhum prazo abre ou termina nesta semana.</p>
      ) : (
        <ul>
          {urgentes.map((e) => (
            <li key={e.id}>
              <Link href={`/concursos/${e.concursos.id}`} className="block rounded-lg px-3 py-2.5 hover:bg-fundo">
                <span className="block font-medium">{e.titulo}</span>
                <span className="block text-sm text-apagado">
                  {e.concursos.orgao} • {maiuscula(e.quando.texto)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Menu>
  );
}
