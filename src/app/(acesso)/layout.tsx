import { Marca } from "@/components/marca";

export default function LayoutAcesso({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-5 py-12">
      <Marca />
      <div className="cartao flex flex-col gap-6 p-7">{children}</div>
    </main>
  );
}
