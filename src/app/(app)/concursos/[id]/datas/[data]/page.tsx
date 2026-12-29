import type { Metadata } from "next";
import { ConfirmarExclusao } from "@/components/confirmar-exclusao";
import { Cartao, PaginaFormulario } from "@/components/pagina";
import { excluirData } from "@/features/concursos/acoes";
import { buscarData, listarCargos } from "@/features/concursos/consultas";
import { FormularioData } from "@/features/concursos/formularios";
import { periodo } from "@/lib/formato";

export const metadata: Metadata = { title: "Editar data" };
type Props = PageProps<"/concursos/[id]/datas/[data]">;

export default function PaginaEditarData({ params }: Props) {
  return (
    <PaginaFormulario titulo="Editar data">
      <Conteudo params={params} />
    </PaginaFormulario>
  );
}

async function Conteudo({ params }: Pick<Props, "params">) {
  const { id, data } = await params;
  const [evento, cargos] = await Promise.all([buscarData(id, data), listarCargos(id)]);
  return (
    <>
      <Cartao>
        <FormularioData concurso={id} cargos={cargos} evento={evento} />
      </Cartao>
      <ConfirmarExclusao
        acao={excluirData.bind(null, id, evento.id)}
        rotulo="Excluir data"
        pergunta={`Excluir ${evento.titulo}?`}
        consequencia={`A data ${periodo(evento)} será apagada. Não dá para desfazer.`}
      />
    </>
  );
}
