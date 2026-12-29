"use client";

import { useActionState, useId, useLayoutEffect, useRef } from "react";
import { classeBotaoSecundario, type AcaoEnvio } from "./formulario";

export function ConfirmarExclusao({ acao, rotulo, pergunta, consequencia }: { acao: AcaoEnvio; rotulo: string; pergunta: string; consequencia: string }) {
  const janela = useRef<HTMLDialogElement>(null);
  const idTitulo = useId();
  const [estado, despachar, enviando] = useActionState(acao, {});

  // Ao trocar de tela, a janela ficaria aberta e reapareceria na volta.
  useLayoutEffect(() => {
    const elemento = janela.current;
    return () => elemento?.close();
  }, []);

  return (
    <>
      <button type="button" onClick={() => janela.current?.showModal()} className={`${classeBotaoSecundario} self-start border-erro text-erro`}>
        {rotulo}
      </button>
      <dialog ref={janela} aria-labelledby={idTitulo} className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-[20px] p-7 text-tinta backdrop:bg-tinta/50">
        <h2 id={idTitulo} className="text-xl font-bold">
          {pergunta}
        </h2>
        <p className="mt-2">{consequencia}</p>
        {estado.erro && (
          <p role="alert" className="mt-3 font-semibold text-erro">
            {estado.erro}
          </p>
        )}
        <form action={despachar} className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={() => janela.current?.close()} className={classeBotaoSecundario}>
            Cancelar
          </button>
          <button type="submit" disabled={enviando} className={`${classeBotaoSecundario} border-erro bg-erro text-white hover:bg-tinta`}>
            {enviando ? "Excluindo…" : "Excluir"}
          </button>
        </form>
      </dialog>
    </>
  );
}
