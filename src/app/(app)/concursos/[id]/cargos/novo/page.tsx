import type { Metadata } from "next";
import { Cartao, PaginaFormulario } from "@/components/pagina";
import { buscarConcurso } from "@/features/concursos/consultas";
import { FormularioCargo } from "@/features/concursos/formularios";

export const metadata: Metadata = { title: "Novo cargo" };
type Props = PageProps<"/concursos/[id]/cargos/novo">;

export default function PaginaNovoCargo({ params }: Props) {
  return (
    <PaginaFormulario titulo="Novo cargo">
      <Conteudo params={params} />
    </PaginaFormulario>
  );
}

async function Conteudo({ params }: Pick<Props, "params">) {
  const concurso = await buscarConcurso((await params).id);
  return (
    <Cartao>
      <p className="text-apagado">{concurso.orgao}</p>
      <FormularioCargo concurso={concurso.id} />
    </Cartao>
  );
}
