import type { Metadata } from "next";
import { FormularioRecuperacao } from "@/features/acesso/formularios";

export const metadata: Metadata = { title: "Recuperar senha" };

export default function PaginaRecuperarSenha() {
  return (
    <>
      <div>
        <h1 className="text-2xl font-bold">Recuperar senha</h1>
        <p className="mt-1 text-apagado">Enviaremos um link para você escolher uma nova senha.</p>
      </div>
      <FormularioRecuperacao />
    </>
  );
}
