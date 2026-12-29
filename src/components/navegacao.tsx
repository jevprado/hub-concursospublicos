"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITENS = [
  { rotulo: "Painel", href: "/" },
  { rotulo: "Prazos", href: "/prazos" },
  { rotulo: "Concursos", href: "/concursos" },
  { rotulo: "Estudos", href: "/estudos" },
] as const;

export function Navegacao() {
  const caminho = usePathname();
  return (
    <nav aria-label="Principal" className="order-last flex w-full flex-wrap gap-x-4 sm:order-none sm:w-auto sm:flex-1 sm:gap-x-5">
      {ITENS.map(({ rotulo, href }) => {
        const ativo = href === "/" ? caminho === "/" : caminho.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={ativo ? "page" : undefined}
            className={`inline-flex min-h-14 items-center border-y-3 border-t-transparent px-1 ${
              ativo ? "border-b-caneta font-bold" : "border-b-transparent font-medium text-apagado hover:text-tinta"
            }`}
          >
            {rotulo}
          </Link>
        );
      })}
    </nav>
  );
}
