import type { Metadata } from "next";
import { PaginaFormulario, Cartao } from "@/components/pagina";
import { FormularioConcurso } from "@/features/concursos/formularios";
import { exigirUsuario } from "@/lib/auth";

export const metadata: Metadata = { title: "Novo concurso" };

export default function PaginaNovoConcurso() {
  return (
    <PaginaFormulario titulo="Novo concurso">
      <Conteudo />
    </PaginaFormulario>
  );
}

async function Conteudo() {
  await exigirUsuario();
  return (
    <Cartao>
      <FormularioConcurso />
    </Cartao>
  );
}
