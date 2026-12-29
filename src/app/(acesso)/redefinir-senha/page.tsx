import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { FormularioNovaSenha } from "@/features/acesso/formularios";

export const metadata: Metadata = {
  title: "Nova senha",
  // O endereço contém o código de recuperação; não o repasse a outros sites.
  referrer: "no-referrer",
};

export default function PaginaRedefinirSenha({ searchParams }: PageProps<"/redefinir-senha">) {
  return (
    <>
      <h1 className="text-2xl font-bold">Escolha uma nova senha</h1>
      <Suspense fallback={<p className="text-apagado">Carregando…</p>}>
        <Conteudo searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Conteudo({ searchParams }: Pick<PageProps<"/redefinir-senha">, "searchParams">) {
  const { token_hash } = await searchParams;

  if (typeof token_hash !== "string" || !token_hash) {
    return (
      <p>
        Este link está incompleto.{" "}
        <Link href="/recuperar-senha" className="font-semibold text-caneta underline">
          Peça um novo
        </Link>
        .
      </p>
    );
  }
  return <FormularioNovaSenha tokenHash={token_hash} />;
}
