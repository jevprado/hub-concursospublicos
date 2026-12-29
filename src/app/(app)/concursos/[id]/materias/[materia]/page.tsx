import type { Metadata } from "next";
import { ConfirmarExclusao } from "@/components/confirmar-exclusao";
import { AreaTexto, Campo, Formulario, classeBotaoSecundario } from "@/components/formulario";
import { Cartao, LinkAcao, Pagina, Titulo } from "@/components/pagina";
import { adicionarTopicos, excluirMateria, excluirTopico, salvarMateria, salvarTopico } from "@/features/concursos/acoes";
import { buscarMateria } from "@/features/concursos/consultas";

export const metadata: Metadata = { title: "Matéria" };
type Props = PageProps<"/concursos/[id]/materias/[materia]">;

export default function PaginaMateria({ params }: Props) {
  return (
    <Pagina>
      <Conteudo params={params} />
    </Pagina>
  );
}

async function Conteudo({ params }: Pick<Props, "params">) {
  const { id, materia: idMateria } = await params;
  const materia = await buscarMateria(id, idMateria);
  return (
    <div className="flex w-full max-w-3xl flex-col gap-6">
      <div>
        <Titulo>{materia.nome}</Titulo>
        <LinkAcao href={`/concursos/${id}`}>Voltar para o concurso</LinkAcao>
      </div>

      <Cartao titulo={materia.topicos.length === 1 ? "1 tópico" : `${materia.topicos.length} tópicos`}>
        <ol>
          {materia.topicos.map((t, i) => (
            <li key={t.id} className="border-t border-linha">
              <details>
                <summary className="flex min-h-12 cursor-pointer gap-3 py-3">
                  <span className="w-7 flex-none font-semibold tabular-nums">{i + 1}</span>
                  <span className="min-w-0 flex-1 break-words">{t.texto}</span>
                  <span className="flex-none font-semibold text-caneta">Editar</span>
                </summary>
                <div className="flex flex-col gap-3 pb-5 pl-10">
                  <Formulario acao={salvarTopico.bind(null, t.id)} enviar="Salvar tópico">
                    <AreaTexto nome="texto" rotulo={`Texto do tópico ${i + 1}`} required defaultValue={t.texto} />
                  </Formulario>
                  <form action={excluirTopico.bind(null, t.id)}>
                    <button className={`${classeBotaoSecundario} border-erro text-erro`}>Excluir tópico {i + 1}</button>
                  </form>
                </div>
              </details>
            </li>
          ))}
        </ol>
        {/* A chave muda quando entram tópicos, para o campo voltar vazio. */}
        <Formulario key={materia.topicos.length} acao={adicionarTopicos.bind(null, id, idMateria)} enviar="Adicionar tópicos">
          <AreaTexto nome="topicos" rotulo="Novos tópicos" ajuda="Cole o trecho numerado do edital ou escreva um tópico por linha." />
        </Formulario>
      </Cartao>

      <Cartao titulo="Dados da matéria">
        <Formulario acao={salvarMateria.bind(null, id, idMateria)} enviar="Salvar matéria">
          <div className="grid gap-5 sm:grid-cols-[1fr_14rem]">
            <Campo nome="nome" rotulo="Matéria" required maxLength={300} defaultValue={materia.nome} />
            <Campo nome="grupo" rotulo="Grupo (opcional)" maxLength={200} defaultValue={materia.grupo ?? ""} />
          </div>
        </Formulario>
      </Cartao>
      <ConfirmarExclusao
        acao={excluirMateria.bind(null, id, idMateria)}
        rotulo="Excluir matéria"
        pergunta={`Excluir ${materia.nome}?`}
        consequencia="Todos os tópicos desta matéria serão apagados. Não dá para desfazer."
      />
    </div>
  );
}
