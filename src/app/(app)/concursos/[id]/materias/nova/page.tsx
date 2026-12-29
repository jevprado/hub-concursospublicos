import type { Metadata } from "next";
import { AreaTexto, Campo, Formulario } from "@/components/formulario";
import { Cartao, PaginaFormulario } from "@/components/pagina";
import { criarMateria } from "@/features/concursos/acoes";
import { buscarConcurso } from "@/features/concursos/consultas";

export const metadata: Metadata = { title: "Nova matéria" };
type Props = PageProps<"/concursos/[id]/materias/nova">;

export default function PaginaNovaMateria({ params }: Props) {
  return (
    <PaginaFormulario titulo="Nova matéria">
      <Conteudo params={params} />
    </PaginaFormulario>
  );
}

async function Conteudo({ params }: Pick<Props, "params">) {
  const concurso = await buscarConcurso((await params).id);
  return (
    <Cartao>
      <p className="text-apagado">{concurso.orgao}</p>
      <Formulario acao={criarMateria.bind(null, concurso.id)} enviar="Criar matéria" cancelar={`/concursos/${concurso.id}`}>
        <div className="grid gap-5 sm:grid-cols-[1fr_14rem]">
          <Campo nome="nome" rotulo="Matéria" required maxLength={300} />
          <Campo nome="grupo" rotulo="Grupo (opcional)" placeholder="Ex.: Específicos" maxLength={200} />
        </div>
        <AreaTexto
          nome="topicos"
          rotulo="Tópicos (opcional)"
          rows={10}
          ajuda="Cole o trecho do edital: a numeração 1, 2, 3 separa os tópicos. Sem numeração, cada linha vira um tópico."
        />
      </Formulario>
    </Cartao>
  );
}
