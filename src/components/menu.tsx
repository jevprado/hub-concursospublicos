"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";

/** Botão que abre um painel. Fecha com Esc, clique fora ou ao escolher um link ou botão. */
export function Menu({ rotulo, botao, classeBotao, className = "", children }: { rotulo: string; botao: ReactNode; classeBotao: string; className?: string; children: ReactNode }) {
  const [aberto, setAberto] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);
  const gatilho = useRef<HTMLButtonElement>(null);
  const id = useId();

  // O Next.js mantém a tela anterior oculta; sem isto o menu reapareceria aberto na volta.
  useLayoutEffect(() => () => setAberto(false), []);

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: PointerEvent) => {
      if (!raiz.current?.contains(e.target as Node)) setAberto(false);
    };
    const tecla = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setAberto(false);
      gatilho.current?.focus();
    };
    document.addEventListener("pointerdown", fora);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("pointerdown", fora);
      document.removeEventListener("keydown", tecla);
    };
  }, [aberto]);

  return (
    <div ref={raiz} className="relative">
      <button ref={gatilho} type="button" aria-label={rotulo} aria-expanded={aberto} aria-controls={id} onClick={() => setAberto(!aberto)} className={classeBotao}>
        {botao}
      </button>
      <div
        id={id}
        hidden={!aberto}
        onClick={(e) => {
          if ((e.target as Element).closest("a, button")) setAberto(false);
        }}
        className={`absolute z-20 mt-2 rounded-xl border border-linha bg-white p-2 shadow-lg shadow-tinta/10 ${className}`}
      >
        {children}
      </div>
    </div>
  );
}

export const classeItemDeMenu =
  "flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-left font-medium hover:bg-fundo";
