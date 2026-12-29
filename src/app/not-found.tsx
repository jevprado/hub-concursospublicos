import Link from "next/link";

export default function NaoEncontrada() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-3 px-5 py-16">
      <h1 className="text-2xl font-bold">Página não encontrada</h1>
      <p>O endereço está errado ou o item foi excluído.</p>
      <Link href="/" className="inline-flex min-h-11 items-center self-start font-semibold text-caneta underline-offset-4 hover:underline">
        Voltar para o Painel
      </Link>
    </div>
  );
}
