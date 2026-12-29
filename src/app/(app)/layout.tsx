import { Suspense } from "react";
import { Navegacao } from "@/components/navegacao";
import { sair } from "@/features/acesso/acoes";

export default function LayoutApp({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="border-b border-linha bg-white">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-8 px-5 py-1.5 sm:px-8">
          <span className="flex-1 text-lg font-extrabold sm:flex-none">Hub de Concursos</span>
          {/* O menu lê o endereço, que nas páginas com id só é conhecido no acesso. */}
          <Suspense fallback={<div className="order-last min-h-14 w-full sm:order-none sm:w-auto sm:flex-1" />}>
            <Navegacao />
          </Suspense>
          <form action={sair}>
            <button
              type="submit"
              className="min-h-11 cursor-pointer rounded-md border border-tinta bg-white px-4 font-semibold hover:bg-fundo"
            >
              Sair
            </button>
          </form>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-[1200px] flex-col gap-7 px-5 pt-9 pb-14 sm:px-8">
        {children}
      </main>
    </>
  );
}
