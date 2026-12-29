import { ExternalLink, Pencil, Plus } from "lucide-react";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AreaTexto, Formulario, Selecao, classeBotaoSecundario } from "@/components/formulario";
import { ConfirmarExclusao } from "@/components/confirmar-exclusao";
import { Cartao, LinkAcao, Pagina, Titulo } from "@/components/pagina";
import { arquivarConcurso, excluirConcurso, mudarSituacao, salvarAnotacoes } from "@/features/concursos/acoes";
import { buscarConcursoCompleto } from "@/features/concursos/consultas";
import { IconeDoConcurso } from "@/features/concursos/identidade";
import { SITUACOES, opcoes } from "@/features/concursos/opcoes";
import { detalhesDoPrazo } from "@/features/prazos/lista";
import { dinheiro, periodoCurto } from "@/lib/formato";

export const metadata: Metadata = { title: "Concurso" };

export default function PaginaConcurso({ params }: PageProps<"/concursos/[id]">) {
  return (
    <Pagina>
      <Conteudo params={params} />
    </Pagina>
  );
}

async function Conteudo({ params }: Pick<PageProps<"/concursos/[id]">, "params">) {
  const { id } = await params;
  const c = await buscarConcursoCompleto(id);
  const base = `/concursos/${id}`;
  const dados = [c.numero_edital && `Edital ${c.numero_edital}`, c.banca && `Banca ${c.banca}`, c.validade && `Validade: ${c.validade}`].filter(Boolean);
  const nomeCargo = new Map(c.cargos.map((cargo) => [cargo.id, cargo.nome]));

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 flex-1 basis-80 items-start gap-4">
          <IconeDoConcurso cor={c.cor} icone={c.icone} className="size-13" />
          <div className="min-w-0">
          <Titulo>{c.orgao}</Titulo>
          {c.descricao && <p className="mt-1 text-lg font-semibold">{c.descricao}</p>}
          {dados.length > 0 && <p className="mt-1 text-apagado">{dados.join(" • ")}</p>}
          {c.arquivado_em && <p className="mt-2 inline-block rounded bg-destaque px-3 py-1 font-semibold text-destaque-texto">Arquivado: fora da lista de prazos</p>}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-5">
          {c.link && (
            <a href={c.link} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 font-semibold text-caneta underline-offset-4 hover:underline">
              Página oficial
              <ExternalLink className="size-4" />
            </a>
          )}
          <LinkAcao href={`${base}/editar`}>
            Editar
            <Pencil className="size-4" />
          </LinkAcao>
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-6">
          <Cartao titulo="Cargos" acao={<LinkAcao href={`${base}/cargos/novo`}><Plus className="size-4" />Adicionar cargo</LinkAcao>}>
            {c.cargos.length === 0 && <Nada>Inclua os cargos que interessam a você.</Nada>}
            {c.cargos.map((cargo) => (
              <div key={cargo.id} className="border-t border-linha pt-4">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <h3 className="font-bold">
                    {cargo.nome}
                    {cargo.codigo && ` (${cargo.codigo})`}
                    {!cargo.de_interesse && <span className="font-normal text-apagado">, sem interesse</span>}
                  </h3>
                  <LinkAcao href={`${base}/cargos/${cargo.id}`}>
                    Editar<span className="sr-only"> {cargo.nome}</span>
                  </LinkAcao>
                </div>
                <dl className="mt-1 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
                  <Dado nome="Taxa" valor={cargo.taxa !== null && dinheiro(cargo.taxa)} />
                  <Dado nome="Remuneração" valor={cargo.remuneracao !== null && dinheiro(cargo.remuneracao)} />
                  <Dado nome="Jornada" valor={cargo.jornada} />
                  <Dado nome="Vagas imediatas" valor={cargo.vagas_imediatas} />
                  <Dado nome="Cadastro de reserva" valor={cargo.cadastro_reserva} />
                  <Dado nome="Lotação" valor={cargo.lotacao} />
                </dl>
                {cargo.requisitos && (
                  <p className="mt-3 whitespace-pre-line">
                    <span className="text-apagado">Requisitos:</span> {cargo.requisitos}
                  </p>
                )}
              </div>
            ))}
          </Cartao>

          <Cartao titulo="Datas" acao={<LinkAcao href={`${base}/datas/nova`}><Plus className="size-4" />Adicionar data</LinkAcao>}>
            {c.eventos.length === 0 && <Nada>Comece pelo pedido de isenção, pela inscrição, pelo pagamento e pela prova.</Nada>}
            <ul>
              {c.eventos.map((e) => {
                const cargos = e.evento_cargos.map((v) => nomeCargo.get(v.cargo_id)).join(", ");
                const detalhes = [detalhesDoPrazo(e), !e.para_todos && (cargos || "Sem cargo: não aparece em Prazos")].filter(Boolean);
                const quando = periodoCurto(e);
                return (
                  <li key={e.id} className="flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-linha py-3">
                    <span className="w-32 text-[15px] font-semibold">
                      {quando.dias}
                      <span className="ml-1.5 text-[13px] font-normal text-apagado sm:ml-0 sm:block">{quando.ano}</span>
                    </span>
                    <span className="min-w-0 flex-1 basis-52">
                      <strong className="font-semibold">{e.titulo}</strong>
                      {detalhes.length > 0 && <span className="block text-sm text-apagado">{detalhes.join(" • ")}</span>}
                    </span>
                    <LinkAcao href={`${base}/datas/${e.id}`}>
                      Editar<span className="sr-only"> {e.titulo}</span>
                    </LinkAcao>
                  </li>
                );
              })}
            </ul>
          </Cartao>

          <Cartao titulo="Matérias" acao={<LinkAcao href={`${base}/materias/nova`}><Plus className="size-4" />Adicionar matéria</LinkAcao>}>
            {c.disciplinas.length === 0 && <Nada>Você pode colar o conteúdo programático direto do edital.</Nada>}
            <ul>
              {c.disciplinas.map((d) => {
                const total = d.topicos[0]?.count ?? 0;
                return (
                  <li key={d.id} className="flex flex-wrap items-center justify-between gap-x-5 border-t border-linha py-1.5">
                    <LinkAcao href={`${base}/materias/${d.id}`}>{d.nome}</LinkAcao>
                    <span className="text-sm text-apagado">
                      {d.grupo && `${d.grupo} • `}
                      {total === 1 ? "1 tópico" : `${total} tópicos`}
                    </span>
                  </li>
                );
              })}
            </ul>
          </Cartao>
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <Cartao>
            <Formulario acao={mudarSituacao.bind(null, id)} enviar="Atualizar situação">
              <Selecao nome="situacao" rotulo="Situação" opcoes={opcoes(SITUACOES)} defaultValue={c.situacao} />
            </Formulario>
          </Cartao>
          <Cartao>
            <Formulario acao={salvarAnotacoes.bind(null, id)} enviar="Salvar anotações">
              <AreaTexto nome="anotacoes" rotulo="Anotações" rows={6} maxLength={20000} defaultValue={c.anotacoes ?? ""} />
            </Formulario>
          </Cartao>
          <div className="flex flex-wrap gap-3">
            <form action={arquivarConcurso.bind(null, id, !c.arquivado_em)}>
              <button className={classeBotaoSecundario}>{c.arquivado_em ? "Desarquivar" : "Arquivar"}</button>
            </form>
            <ConfirmarExclusao
              acao={excluirConcurso.bind(null, id)}
              rotulo="Excluir concurso"
              pergunta={`Excluir ${c.orgao}?`}
              consequencia="Os cargos, as datas, as matérias e as anotações deste concurso serão apagados. Não dá para desfazer."
            />
          </div>
        </div>
      </div>
    </>
  );
}

function Nada({ children }: { children: ReactNode }) {
  return <p className="text-apagado">{children}</p>;
}

function Dado({ nome, valor }: { nome: string; valor: string | number | null | false }) {
  if (valor === null || valor === false || valor === "") return null;
  return (
    <div>
      <dt className="text-sm text-apagado">{nome}</dt>
      <dd className="font-semibold">{valor}</dd>
    </div>
  );
}
