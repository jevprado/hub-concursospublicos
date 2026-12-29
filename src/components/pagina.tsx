import Link from "next/link";
import { Suspense, type ReactNode } from "react";

const Carregando = () => <p className="text-apagado">Carregando…</p>;

export function Titulo({ children }: { children: ReactNode }) {
  return <h1 className="text-[28px] leading-tight font-bold tracking-tight sm:text-4xl">{children}</h1>;
}

/** Título da tela com a ação principal à direita. */
export function Cabecalho({ titulo, children }: { titulo: string; children?: ReactNode }) {
  return (
    <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-3">
      <Titulo>{titulo}</Titulo>
      {children}
    </div>
  );
}

/**
 * Estrutura de uma tela: o título aparece na hora e o conteúdo, que depende
 * da sessão, chega em seguida. Sem `titulo`, o próprio conteúdo traz o dele.
 */
export function Pagina({ titulo, acoes, children }: { titulo?: string; acoes?: ReactNode; children: ReactNode }) {
  return (
    <>
      {titulo && (
        <Cabecalho titulo={titulo}>
          <Suspense>{acoes}</Suspense>
        </Cabecalho>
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
        <div className="flex min-h-8 flex-wrap items-center justify-between gap-x-4">
          <h2 className="text-lg font-semibold tracking-tight sm:text-xl">{titulo}</h2>
          {/* A margem negativa evita que a área de toque aumente o cabeçalho. */}
          {acao && <div className="-my-2">{acao}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

/** Link de texto com área de toque confortável. */
export function LinkAcao({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold text-caneta underline-offset-4 hover:underline">
      {children}
    </Link>
  );
}

/** Estado de uma tela que ainda não tem dados. */
export function Vazio({ chamada, texto, children }: { chamada: string; texto: string; children?: ReactNode }) {
  return (
    <Cartao>
      <div>
        <h2 className="text-xl font-semibold">{chamada}</h2>
        <p className="mt-1.5 max-w-prose text-apagado">{texto}</p>
      </div>
      {children}
    </Cartao>
  );
}
