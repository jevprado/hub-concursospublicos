import type { Metadata } from "next";
import { PaginaFormulario, Cartao } from "@/components/pagina";
import { contarConcursos } from "@/features/concursos/consultas";
import { FormularioConcurso } from "@/features/concursos/formularios";

export const metadata: Metadata = { title: "Novo concurso" };

export default function PaginaNovoConcurso() {
  return (
    <PaginaFormulario titulo="Novo concurso">
      <Conteudo />
    </PaginaFormulario>
  );
}

async function Conteudo() {
  const quantos = await contarConcursos();
  return (
    <Cartao>
      <FormularioConcurso sugestao={quantos} />
    </Cartao>
  );
}
