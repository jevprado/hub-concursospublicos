import { LogOut } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { Marca } from "@/components/marca";
import { Navegacao } from "@/components/navegacao";
import { sair } from "@/features/acesso/acoes";
import { Avisos, SinoVazio } from "@/features/prazos/avisos";

export default function LayoutApp({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="bg-white">
        <div className="mx-auto grid max-w-[1200px] grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 px-5 py-3 lg:min-h-20 lg:grid-cols-[1fr_auto_1fr]">
          <Link href="/" aria-label="Hub de Concursos, ir para o Painel" className="justify-self-start rounded-xl">
            <Marca />
          </Link>
          <div className="order-last col-span-2 lg:order-none lg:col-span-1">
            {/* O menu lê o endereço, que nas páginas com id só é conhecido no acesso. */}
            <Suspense fallback={<div className="min-h-11" />}>
              <Navegacao />
            </Suspense>
          </div>
          <div className="flex items-center justify-self-end">
            <Suspense fallback={<SinoVazio />}>
              <Avisos />
            </Suspense>
            <span className="mx-1 h-5 border-l border-linha" />
            <form action={sair}>
              <button type="submit" className="inline-flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-2 text-[15px] font-medium text-apagado hover:bg-fundo hover:text-tinta">
                <LogOut className="size-[18px]" />
                <span className="sr-only sm:not-sr-only">Sair</span>
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-[1200px] flex-col gap-6 px-5 pt-7 pb-14 sm:pt-9.5">{children}</main>
    </>
  );
}
