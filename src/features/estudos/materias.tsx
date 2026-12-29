"use client";

import Link from "next/link";
import { useState } from "react";
import { Busca } from "@/components/formulario";
import { contem } from "@/lib/busca";

type Materia = { id: string; nome: string; grupo: string; estudado: number; total: number };

export function ListaDeMaterias({ materias, ativa }: { materias: Materia[]; ativa: string }) {
  const [busca, setBusca] = useState("");
  const visiveis = materias.filter((m) => contem(`${m.nome} ${m.grupo}`, busca));
  const grupos = [...new Set(visiveis.map((m) => m.grupo))];
  return (
    <>
      <Busca rotulo="Buscar matéria" value={busca} onChange={(e) => setBusca(e.target.value)} />
      <p role="status" className={visiveis.length > 0 ? "sr-only" : "px-2.5 text-apagado"}>
        {visiveis.length === 0 && `Nenhuma matéria com “${busca}”.`}
      </p>
      {grupos.map((grupo) => (
        <div key={grupo}>
          {grupo && <h3 className="px-2.5 pt-2 pb-2.5 text-[13px] font-semibold text-apagado uppercase">{grupo}</h3>}
          <ul className="flex flex-col gap-1.5">
            {visiveis
              .filter((m) => m.grupo === grupo)
              .map((m) => (
                <li key={m.id}>
                  <Link
                    href={`/estudos?materia=${m.id}`}
                    aria-current={m.id === ativa ? "true" : undefined}
                    className={`flex min-h-11 items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-[15px] leading-snug font-medium hover:bg-fundo ${
                      m.id === ativa ? "lg:bg-selecao lg:font-semibold lg:text-caneta" : ""
                    }`}
                  >
                    <span className="min-w-0 break-words">{m.nome}</span>
                    <span className="flex-none text-[13px] font-semibold tabular-nums">
                      {m.estudado}/{m.total}
                      <span className="sr-only"> estudados</span>
                    </span>
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      ))}
    </>
  );
}
