"use client";

import { useState, type ReactNode } from "react";
import { Busca } from "@/components/formulario";
import { contem } from "@/lib/busca";

/** Cartões de concursos com busca. Os cartões chegam prontos do servidor. */
export function ListaDeConcursos({ abas, itens }: { abas: ReactNode; itens: { id: string; texto: string; cartao: ReactNode }[] }) {
  const [busca, setBusca] = useState("");
  const visiveis = itens.filter((i) => contem(i.texto, busca));
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {abas}
        {itens.length > 0 && <Busca rotulo="Buscar concurso" value={busca} onChange={(e) => setBusca(e.target.value)} className="w-full sm:w-64" />}
      </div>
      {itens.length > 0 && (
        <p role="status" className={visiveis.length > 0 ? "sr-only" : "text-apagado"}>
          {visiveis.length === 0 ? `Nenhum concurso com “${busca}”.` : busca && `${visiveis.length} encontrados`}
        </p>
      )}
      <ul className="grid gap-6 md:grid-cols-2">
        {visiveis.map((i) => (
          <li key={i.id} className="min-w-0">
            {i.cartao}
          </li>
        ))}
      </ul>
    </>
  );
}
