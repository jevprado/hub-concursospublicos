import type { Metadata } from "next";
import { ConfirmarExclusao } from "@/components/confirmar-exclusao";
import { Cartao, PaginaFormulario } from "@/components/pagina";
import { excluirCargo } from "@/features/concursos/acoes";
import { buscarCargo } from "@/features/concursos/consultas";
import { FormularioCargo } from "@/features/concursos/formularios";

export const metadata: Metadata = { title: "Editar cargo" };
type Props = PageProps<"/concursos/[id]/cargos/[cargo]">;

export default function PaginaEditarCargo({ params }: Props) {
  return (
    <PaginaFormulario titulo="Editar cargo">
      <Conteudo params={params} />
    </PaginaFormulario>
  );
}

async function Conteudo({ params }: Pick<Props, "params">) {
  const { id, cargo: idCargo } = await params;
  const cargo = await buscarCargo(id, idCargo);
  return (
    <>
      <Cartao>
        <FormularioCargo concurso={id} cargo={cargo} />
      </Cartao>
      <ConfirmarExclusao
        acao={excluirCargo.bind(null, id, cargo.id)}
        rotulo="Excluir cargo"
        pergunta={`Excluir ${cargo.nome}?`}
        consequencia="As datas que valem só para este cargo continuam no concurso, mas saem da lista de prazos."
      />
    </>
  );
}
