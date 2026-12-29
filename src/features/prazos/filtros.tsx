"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Selecao } from "@/components/formulario";
import { TIPOS_DE_DATA, opcoes } from "@/features/concursos/opcoes";

export function Filtros({ concursos, concurso, tipo }: { concursos: { id: string; orgao: string }[]; concurso: string; tipo: string }) {
  const router = useRouter();
  const [mudando, iniciar] = useTransition();

  const filtrar = (novo: { concurso?: string; tipo?: string }) => {
    const endereco = new URLSearchParams();
    for (const [nome, valor] of Object.entries({ concurso, tipo, ...novo })) if (valor) endereco.set(nome, valor);
    iniciar(() => router.replace(endereco.size ? `/prazos?${endereco}` : "/prazos", { scroll: false }));
  };

  return (
    <div role="group" aria-label="Filtros" aria-busy={mudando} className="grid gap-4 sm:max-w-xl sm:grid-cols-2">
      <Selecao
        nome="concurso"
        rotulo="Concurso"
        value={concurso}
        onChange={(e) => filtrar({ concurso: e.target.value })}
        opcoes={[{ valor: "", rotulo: "Todos" }, ...concursos.map((c) => ({ valor: c.id, rotulo: c.orgao }))]}
      />
      <Selecao
        nome="tipo"
        rotulo="Tipo de data"
        value={tipo}
        onChange={(e) => filtrar({ tipo: e.target.value })}
        opcoes={[{ valor: "", rotulo: "Todos" }, ...opcoes(TIPOS_DE_DATA)]}
      />
    </div>
  );
}
