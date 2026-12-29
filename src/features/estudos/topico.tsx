"use client";

import { Check, ChevronDown, NotebookPen } from "lucide-react";
import { startTransition, useOptimistic, useState } from "react";
import { AreaTexto, Busca, Formulario, SelecaoCompacta } from "@/components/formulario";
import { STATUS_DE_ESTUDO, opcoes, type StatusDeEstudo } from "@/features/concursos/opcoes";
import { contem } from "@/lib/busca";
import { anotarTopico, mudarStatus } from "./acoes";
import { quebrarSubitens } from "./texto";

type DadosDoTopico = { id: string; texto: string; status: string; anotacoes: string | null };

export function ListaDeTopicos({ topicos }: { topicos: DadosDoTopico[] }) {
  const [busca, setBusca] = useState("");
  const [status, setStatus] = useState("");
  const visiveis = topicos.map((t, i) => ({ ...t, numero: i + 1 })).filter((t) => (!status || t.status === status) && contem(t.texto, busca));
  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Busca rotulo="Buscar tópico" value={busca} onChange={(e) => setBusca(e.target.value)} className="flex-1" />
        <SelecaoCompacta
          rotulo="Mostrar tópicos"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          opcoes={[{ valor: "", rotulo: "Todos os status" }, ...opcoes(STATUS_DE_ESTUDO)]}
          className="sm:w-48"
        />
      </div>
      <p role="status" className={visiveis.length > 0 ? "sr-only" : "text-apagado"}>
        {visiveis.length === 0 && "Nenhum tópico com esses filtros."}
      </p>
      <ol>
        {visiveis.map((t) => (
          <Topico key={t.id} topico={t} numero={t.numero} />
        ))}
      </ol>
    </>
  );
}

const CIRCULO: Record<StatusDeEstudo, string> = {
  nao_iniciado: "border-contorno bg-white",
  estudando: "border-caneta bg-[linear-gradient(90deg,var(--color-caneta)_50%,white_50%)]",
  estudado: "border-caneta bg-caneta text-white",
};
const SELO: Record<StatusDeEstudo, string> = {
  nao_iniciado: "bg-fundo text-apagado",
  estudando: "bg-destaque text-destaque-texto",
  estudado: "bg-selecao text-caneta",
};

function Topico({ topico, numero }: { topico: DadosDoTopico; numero: number }) {
  const [status, mostrar] = useOptimistic(topico.status as StatusDeEstudo);
  const [falhou, setFalhou] = useState(false);

  const mudar = (novo: StatusDeEstudo) =>
    startTransition(async () => {
      mostrar(novo);
      const gravou = await mudarStatus(topico.id, novo).catch(() => false);
      startTransition(() => setFalhou(!gravou));
    });

  return (
    <li className="grid grid-cols-[1.375rem_minmax(0,1fr)] gap-x-3.5 border-t border-linha py-5 sm:grid-cols-[1.375rem_minmax(0,1fr)_auto]">
      <button
        type="button"
        role="checkbox"
        aria-checked={status === "estudado" ? true : status === "estudando" ? "mixed" : false}
        aria-label={`Tópico ${numero} estudado`}
        onClick={() => mudar(status === "estudado" ? "nao_iniciado" : "estudado")}
        // A borda transparente amplia a área de toque sem mudar o desenho.
        className={`relative mt-0.5 flex size-5.5 cursor-pointer items-center justify-center rounded-full border-2 after:absolute after:-inset-3 hover:border-caneta ${CIRCULO[status]}`}
      >
        {status === "estudado" && <Check className="size-3.5" strokeWidth={3} />}
      </button>
      <p className="min-w-0 text-[15px] leading-relaxed font-medium break-words whitespace-pre-line">
        {numero}. {quebrarSubitens(topico.texto)}
      </p>
      <span className="relative col-start-2 mt-3 self-start justify-self-start sm:col-start-3 sm:mt-0">
        <select
          aria-label={`Estado do tópico ${numero}`}
          value={status}
          onChange={(e) => mudar(e.target.value as StatusDeEstudo)}
          className={`min-h-9 cursor-pointer appearance-none rounded-lg pr-8 pl-2.5 text-[13px] font-medium pointer-coarse:min-h-11 ${SELO[status]}`}
        >
          {opcoes(STATUS_DE_ESTUDO).map((o) => (
            <option key={o.valor} value={o.valor} className="bg-white text-tinta">
              {o.rotulo}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-apagado" />
      </span>
      {falhou && (
        <p role="alert" className="col-start-2 mt-2 font-semibold text-erro">
          Não foi possível salvar. Confira a conexão e tente de novo.
        </p>
      )}
      <details className="col-start-2 sm:col-end-4">
        <summary className="mt-1 inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg text-sm font-semibold text-caneta underline-offset-4 hover:underline">
          <NotebookPen className="size-4" />
          {topico.anotacoes ? "Ver anotação" : "Anotar"}
          <span className="sr-only"> no tópico {numero}</span>
        </summary>
        <div className="pt-2">
          <Formulario acao={anotarTopico.bind(null, topico.id)} enviar="Salvar anotação">
            <AreaTexto nome="anotacoes" rotulo={`Anotação do tópico ${numero}`} maxLength={20000} defaultValue={topico.anotacoes ?? ""} />
          </Formulario>
        </div>
      </details>
    </li>
  );
}
