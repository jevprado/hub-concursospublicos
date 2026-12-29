"use client";

import { BriefcaseBusiness, CalendarDays, List } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { SelecaoCompacta } from "@/components/formulario";
import { TIPOS_DE_DATA, opcoes } from "@/features/concursos/opcoes";

type Valores = { concurso: string; tipo: string; periodo: string };

export function Filtros({ concursos, periodos, ...atual }: Valores & { concursos: { id: string; orgao: string }[]; periodos: { valor: string; rotulo: string }[] }) {
  const router = useRouter();
  const [mudando, iniciar] = useTransition();

  const filtrar = (novo: Partial<Valores>) => {
    const endereco = new URLSearchParams();
    for (const [nome, valor] of Object.entries({ ...atual, ...novo })) if (valor) endereco.set(nome, valor);
    iniciar(() => router.replace(endereco.size ? `/prazos?${endereco}` : "/prazos", { scroll: false }));
  };

  return (
    <div role="group" aria-label="Filtros" aria-busy={mudando} className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
      <SelecaoCompacta
        rotulo="Concurso"
        icone={<BriefcaseBusiness />}
        value={atual.concurso}
        onChange={(e) => filtrar({ concurso: e.target.value })}
        opcoes={[{ valor: "", rotulo: "Todos os concursos" }, ...concursos.map((c) => ({ valor: c.id, rotulo: c.orgao }))]}
      />
      <SelecaoCompacta
        rotulo="Tipo de data"
        icone={<List />}
        value={atual.tipo}
        onChange={(e) => filtrar({ tipo: e.target.value })}
        opcoes={[{ valor: "", rotulo: "Todos os tipos" }, ...opcoes(TIPOS_DE_DATA)]}
      />
      <SelecaoCompacta rotulo="Período" icone={<CalendarDays />} className="sm:ml-auto" value={atual.periodo} onChange={(e) => filtrar({ periodo: e.target.value })} opcoes={periodos} />
    </div>
  );
}
