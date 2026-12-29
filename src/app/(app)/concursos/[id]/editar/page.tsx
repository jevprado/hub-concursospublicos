import type { Metadata } from "next";
import { Cartao, PaginaFormulario } from "@/components/pagina";
import { buscarConcurso } from "@/features/concursos/consultas";
import { FormularioConcurso } from "@/features/concursos/formularios";

export const metadata: Metadata = { title: "Editar concurso" };
type Props = PageProps<"/concursos/[id]/editar">;

export default function PaginaEditarConcurso({ params }: Props) {
  return (
    <PaginaFormulario titulo="Editar concurso">
      <Conteudo params={params} />
    </PaginaFormulario>
  );
}

async function Conteudo({ params }: Pick<Props, "params">) {
  const concurso = await buscarConcurso((await params).id);
  return (
    <Cartao>
      <FormularioConcurso concurso={concurso} />
    </Cartao>
  );
}
