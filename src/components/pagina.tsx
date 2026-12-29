import Link from "next/link";
import { Suspense, type ReactNode } from "react";

const Carregando = () => <p className="text-apagado">Carregando…</p>;

export function Titulo({ children }: { children: ReactNode }) {
  return <h1 className="text-[34px] leading-tight font-bold tracking-tight">{children}</h1>;
}

/**
 * Estrutura de uma tela: o título aparece na hora e o conteúdo, que depende
 * da sessão, chega em seguida. Sem `titulo`, o próprio conteúdo traz o dele.
 */
export function Pagina({ titulo, acoes, children }: { titulo?: string; acoes?: ReactNode; children: ReactNode }) {
  return (
    <>
      {titulo && (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Titulo>{titulo}</Titulo>
          {acoes}
        </div>
      )}
      <Suspense fallback={<Carregando />}>{children}</Suspense>
    </>
  );
}

/** Tela com um formulário em coluna. */
export function PaginaFormulario({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div className="flex w-full max-w-3xl flex-col gap-6">
      <Titulo>{titulo}</Titulo>
      <Suspense fallback={<Carregando />}>{children}</Suspense>
    </div>
  );
}

export function Cartao({ titulo, acao, children }: { titulo?: string; acao?: ReactNode; children: ReactNode }) {
  return (
    <section className="cartao flex min-w-0 flex-col gap-4 p-5 sm:p-6">
      {titulo && (
        <div className="flex flex-wrap items-center justify-between gap-x-4">
          <h2 className="text-xl font-bold">{titulo}</h2>
          {acao}
        </div>
      )}
      {children}
    </section>
  );
}

/** Link de texto com área de toque confortável. */
export function LinkAcao({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="inline-flex min-h-11 items-center text-caneta underline hover:text-tinta">
      {children}
    </Link>
  );
}

/** Estado de uma tela que ainda não tem dados. */
export function Vazio({ chamada, texto, children }: { chamada: string; texto: string; children?: ReactNode }) {
  return (
    <Cartao>
      <div>
        <h2 className="text-xl font-bold">{chamada}</h2>
        <p className="mt-1.5 max-w-prose text-apagado">{texto}</p>
      </div>
      {children}
    </Cartao>
  );
}
