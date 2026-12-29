"use client";

import { BookOpen, BriefcaseBusiness, CalendarDays, LayoutGrid } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const ITENS = [
  { rotulo: "Painel", href: "/", Icone: LayoutGrid },
  { rotulo: "Prazos", href: "/prazos", Icone: CalendarDays },
  { rotulo: "Concursos", href: "/concursos", Icone: BriefcaseBusiness },
  { rotulo: "Estudos", href: "/estudos", Icone: BookOpen },
] as const;

export function Navegacao() {
  const caminho = usePathname();
  return (
    <nav aria-label="Principal" className="grid grid-cols-4 gap-1 lg:flex lg:gap-1.5">
      {ITENS.map(({ rotulo, href, Icone }) => {
        const ativo = href === "/" ? caminho === "/" : caminho.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={ativo ? "page" : undefined}
            className={`flex min-h-11 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[13px] sm:flex-row sm:gap-2.5 sm:px-4 sm:text-[15px] ${
              ativo ? "bg-selecao font-semibold text-caneta" : "font-medium text-apagado hover:bg-fundo hover:text-tinta"
            }`}
          >
            <Icone className="size-[18px]" />
            {rotulo}
          </Link>
        );
      })}
    </nav>
  );
}
