import type { Metadata } from "next";
import { FormularioLogin } from "@/features/acesso/formularios";

export const metadata: Metadata = { title: "Entrar" };

export default function PaginaLogin() {
  return (
    <>
      <h1 className="text-2xl font-bold">Entrar</h1>
      <FormularioLogin />
    </>
  );
}
