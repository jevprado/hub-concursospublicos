import { Bell, ChevronRight } from "lucide-react";
import Link from "next/link";
import type { listarPrazos } from "@/features/concursos/consultas";
import { Etiqueta } from "@/features/concursos/identidade";
import { distancia, horario, maiuscula, periodoCurto } from "@/lib/formato";
import { DIAS_URGENTES } from "./regras";

export type Prazo = Awaited<ReturnType<typeof listarPrazos>>[number];

/** Detalhes de um prazo em uma linha: "Das 10h às 18h • Quem pede isenção • Data provável". */
export const detalhesDoPrazo = (e: Pick<Prazo, "hora_abertura" | "hora_encerramento" | "dias_uteis" | "publico" | "provavel">) =>
  [horario(e), e.dias_uteis && "somente em dias úteis", e.publico, e.provavel && "data provável"]
    .filter((d) => typeof d === "string" && d !== "")
    .map((d) => maiuscula(d as string))
    .join(" • ");

export function Distancia({ prazo, hoje }: { prazo: Pick<Prazo, "data_inicio" | "data_fim">; hoje: string }) {
  const { passou, dias, texto } = distancia(prazo, hoje);
  const urgente = !passou && dias <= DIAS_URGENTES;
  return <span className={urgente ? "rounded-lg bg-destaque px-2.5 py-1 text-[13px] font-semibold text-destaque-texto" : "text-sm text-apagado"}>{maiuscula(texto)}</span>;
}

/** `acao` define o fim da linha: abrir o concurso ou baixar o lembrete. */
export function ListaDePrazos({ prazos, hoje, acao }: { prazos: Prazo[]; hoje: string; acao: "abrir" | "lembrar" }) {
  return (
    <ul>
      {prazos.map((e) => {
        const { dias, ano } = periodoCurto(e);
        const concurso = `/concursos/${e.concursos.id}`;
        return (
          <li
            key={e.id}
            className={`relative grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 border-t border-linha py-4 sm:gap-y-0 ${
              acao === "abrir" ? "rounded-sm hover:bg-fundo sm:grid-cols-[6rem_minmax(0,1fr)_4.75rem_8rem_1rem]" : "sm:grid-cols-[8.5rem_minmax(0,1fr)_7rem_9.5rem_2.75rem]"
            }`}
          >
            <span className="order-1 text-[15px] font-semibold sm:order-none">
              {dias}
              <span className="ml-1.5 text-[13px] font-normal text-apagado sm:mt-0.5 sm:ml-0 sm:block">{ano}</span>
            </span>
            <span className="order-3 col-span-2 min-w-0 sm:order-none sm:col-span-1">
              <strong className="text-[15px] font-semibold">
                {acao === "abrir" ? (
                  <Link href={concurso} className="after:absolute after:inset-0">
                    {e.titulo}
                  </Link>
                ) : (
                  e.titulo
                )}
              </strong>
              <span className="mt-0.5 block text-[13px] text-apagado">
                {/* No resumo, "data provável" só aparece quando não há nada mais específico a dizer. */}
                {(acao === "abrir" && detalhesDoPrazo({ ...e, provavel: false })) || detalhesDoPrazo(e)}
              </span>
            </span>
            <span className="order-2 justify-self-end sm:order-none sm:justify-self-start">
              {acao === "abrir" ? (
                <Etiqueta cor={e.concursos.cor}>{e.concursos.orgao}</Etiqueta>
              ) : (
                <Link href={concurso} className="inline-block py-1.5 hover:opacity-80">
                  <Etiqueta cor={e.concursos.cor}>{e.concursos.orgao}</Etiqueta>
                </Link>
              )}
            </span>
            <span className="order-4 sm:order-none sm:justify-self-end sm:text-right">
              <Distancia prazo={e} hoje={hoje} />
            </span>
            {acao === "abrir" ? (
              <ChevronRight className="hidden size-4 text-apagado sm:block" />
            ) : (
              <a
                href={`/prazos/${e.id}/lembrete`}
                download
                title="Adicionar ao calendário"
                aria-label={`Criar lembrete no calendário: ${e.titulo}, ${e.concursos.orgao}`}
                className="order-5 -mr-3 inline-flex size-11 items-center justify-center justify-self-end rounded-xl text-apagado hover:bg-selecao hover:text-caneta sm:order-none"
              >
                <Bell className="size-[18px]" />
              </a>
            )}
          </li>
        );
      })}
    </ul>
  );
}
