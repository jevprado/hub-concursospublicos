import type { Metadata } from "next";
import { Cartao, PaginaFormulario } from "@/components/pagina";
import { buscarConcurso, listarCargos } from "@/features/concursos/consultas";
import { FormularioData } from "@/features/concursos/formularios";

export const metadata: Metadata = { title: "Nova data" };
type Props = PageProps<"/concursos/[id]/datas/nova">;

export default function PaginaNovaData(props: Props) {
  return (
    <PaginaFormulario titulo="Nova data">
      <Conteudo {...props} />
    </PaginaFormulario>
  );
}

async function Conteudo({ params, searchParams }: Props) {
  const [{ id }, { salva }] = await Promise.all([params, searchParams]);
  const [concurso, cargos] = await Promise.all([buscarConcurso(id), listarCargos(id)]);
  return (
    <Cartao>
      <p className="text-apagado">{concurso.orgao}</p>
      {salva && <p className="rounded-xl bg-destaque px-3.5 py-3 font-semibold text-destaque-texto">Data salva. Preencha a próxima.</p>}
      {/* A chave muda a cada data salva, para o formulário voltar vazio. */}
      <FormularioData key={String(salva)} concurso={id} cargos={cargos} />
    </Cartao>
  );
}
