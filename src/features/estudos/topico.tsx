"use client";

import { startTransition, useOptimistic, useState } from "react";
import { AreaTexto, Formulario } from "@/components/formulario";
import { STATUS_DE_ESTUDO, chaves, type StatusDeEstudo } from "@/features/concursos/opcoes";
import { anotarTopico, mudarStatus } from "./acoes";
import { Bolinha } from "./progresso";
import { quebrarSubitens } from "./texto";

const ORDEM = chaves(STATUS_DE_ESTUDO);
const seguinte = (s: StatusDeEstudo) => ORDEM[(ORDEM.indexOf(s) + 1) % ORDEM.length];

export function Topico({ topico, numero }: { topico: { id: string; texto: string; status: string; anotacoes: string | null }; numero: number }) {
  const [status, mostrar] = useOptimistic(topico.status as StatusDeEstudo);
  const [falhou, setFalhou] = useState(false);

  const mudar = () =>
    startTransition(async () => {
      const novo = seguinte(status);
      mostrar(novo);
      const gravou = await mudarStatus(topico.id, novo).catch(() => false);
      startTransition(() => setFalhou(!gravou));
    });

  return (
    <li className="border-t border-linha py-1">
      <button type="button" onClick={mudar} className="flex min-h-14 w-full cursor-pointer flex-wrap items-start gap-x-4 gap-y-1 rounded py-3 text-left hover:bg-fundo">
        <Bolinha status={status} className="mt-0.5 size-6" />
        <span className="min-w-0 flex-1 basis-0 break-words whitespace-pre-line">
          {numero}. {quebrarSubitens(topico.texto)}
        </span>
        <span className="w-full pl-10 text-sm text-apagado sm:w-24 sm:pl-0 sm:text-right">{STATUS_DE_ESTUDO[status]}</span>
      </button>
      {falhou && (
        <p role="alert" className="pl-10 font-semibold text-erro">
          Não foi possível salvar. Confira a conexão e tente de novo.
        </p>
      )}
      <details className="pl-10">
        <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm text-caneta underline">
          {topico.anotacoes ? "Ver anotação" : "Anotar"}
          <span className="sr-only"> no tópico {numero}</span>
        </summary>
        <div className="pb-4">
          <Formulario acao={anotarTopico.bind(null, topico.id)} enviar="Salvar anotação">
            <AreaTexto nome="anotacoes" rotulo={`Anotação do tópico ${numero}`} maxLength={20000} defaultValue={topico.anotacoes ?? ""} />
          </Formulario>
        </div>
      </details>
    </li>
  );
}
