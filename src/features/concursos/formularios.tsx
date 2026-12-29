import { AreaTexto, Campo, Formulario, Marcacao, Selecao } from "@/components/formulario";
import { dinheiroCampo } from "@/lib/formato";
import type { Tables } from "@/lib/supabase/tipos";
import { salvarCargo, salvarConcurso, salvarData } from "./acoes";
import { DesenhoDoIcone, classesDaCor } from "./identidade";
import { CORES, ICONES, TIPOS_DE_DATA, chaves, opcoes } from "./opcoes";

const duasColunas = "grid gap-5 sm:grid-cols-2";

const classeOpcao =
  "relative inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl border border-linha bg-white px-3.5 text-[15px] font-medium hover:border-caneta has-checked:border-caneta has-checked:bg-selecao has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-caneta";

/** `sugestao` é quantos concursos já existem: cada novo começa com uma cor diferente. */
export function FormularioConcurso({ concurso, sugestao = 0 }: { concurso?: Tables<"concursos">; sugestao?: number }) {
  const cor = concurso?.cor ?? chaves(CORES)[sugestao % chaves(CORES).length];
  const c = concurso;
  return (
    <Formulario acao={salvarConcurso.bind(null, c?.id ?? null)} enviar={c ? "Salvar" : "Criar concurso"} cancelar={c ? `/concursos/${c.id}` : "/concursos"}>
      <Campo nome="orgao" rotulo="Órgão" ajuda="Use um nome curto, como SES-DF. Ele aparece nos prazos." required maxLength={200} defaultValue={c?.orgao} />
      <Campo nome="descricao" rotulo="Nome do concurso (opcional)" maxLength={200} defaultValue={c?.descricao ?? ""} />
      <div className={duasColunas}>
        <Campo nome="banca" rotulo="Banca (opcional)" maxLength={200} defaultValue={c?.banca ?? ""} />
        <Campo nome="numero_edital" rotulo="Edital (opcional)" placeholder="Ex.: nº 1, de 15/12/2026" maxLength={200} defaultValue={c?.numero_edital ?? ""} />
      </div>
      <Campo nome="link" rotulo="Página oficial (opcional)" type="url" placeholder="https://" defaultValue={c?.link ?? ""} />
      <Campo nome="validade" rotulo="Validade (opcional)" placeholder="Ex.: 2 anos" maxLength={200} defaultValue={c?.validade ?? ""} />
      <fieldset>
        <legend className="mb-2 font-semibold">Ícone</legend>
        <div className="flex flex-wrap gap-2.5">
          {opcoes(ICONES).map((o) => (
            <label key={o.valor} className={classeOpcao}>
              <input type="radio" name="icone" value={o.valor} defaultChecked={o.valor === (c?.icone ?? "geral")} className="absolute inset-0 cursor-pointer appearance-none outline-none" />
              <DesenhoDoIcone icone={o.valor} className="size-[18px]" />
              {o.rotulo}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 font-semibold">Cor</legend>
        <div className="flex flex-wrap gap-2.5">
          {opcoes(CORES).map((o) => (
            <label key={o.valor} className={classeOpcao}>
              <input type="radio" name="cor" value={o.valor} defaultChecked={o.valor === cor} className="absolute inset-0 cursor-pointer appearance-none outline-none" />
              <span className={`size-4 rounded-full bg-current ${classesDaCor(o.valor).texto}`} />
              {o.rotulo}
            </label>
          ))}
        </div>
      </fieldset>
    </Formulario>
  );
}

export function FormularioCargo({ concurso, cargo }: { concurso: string; cargo?: Tables<"cargos"> }) {
  const c = cargo;
  return (
    <Formulario acao={salvarCargo.bind(null, concurso, c?.id ?? null)} enviar="Salvar cargo" cancelar={`/concursos/${concurso}`}>
      <div className="grid gap-5 sm:grid-cols-[1fr_10rem]">
        <Campo nome="nome" rotulo="Cargo" required maxLength={200} defaultValue={c?.nome} />
        <Campo nome="codigo" rotulo="Código (opcional)" maxLength={50} defaultValue={c?.codigo ?? ""} />
      </div>
      <div className={duasColunas}>
        <Campo nome="taxa" rotulo="Taxa de inscrição (opcional)" inputMode="decimal" placeholder="Ex.: 108,00" defaultValue={dinheiroCampo(c?.taxa ?? null)} />
        <Campo nome="remuneracao" rotulo="Remuneração (opcional)" inputMode="decimal" placeholder="Ex.: 4.191,37" defaultValue={dinheiroCampo(c?.remuneracao ?? null)} />
        <Campo nome="vagas_imediatas" rotulo="Vagas imediatas (opcional)" inputMode="numeric" defaultValue={c?.vagas_imediatas ?? ""} />
        <Campo nome="cadastro_reserva" rotulo="Cadastro de reserva (opcional)" inputMode="numeric" defaultValue={c?.cadastro_reserva ?? ""} />
        <Campo nome="jornada" rotulo="Jornada (opcional)" placeholder="Ex.: 20 horas semanais" maxLength={200} defaultValue={c?.jornada ?? ""} />
        <Campo nome="lotacao" rotulo="Lotação (opcional)" maxLength={200} defaultValue={c?.lotacao ?? ""} />
      </div>
      <AreaTexto nome="requisitos" rotulo="Requisitos (opcional)" maxLength={5000} defaultValue={c?.requisitos ?? ""} />
      <Marcacao name="de_interesse" rotulo="Este cargo me interessa. Mostrar as datas dele em Prazos." defaultChecked={c?.de_interesse ?? true} />
    </Formulario>
  );
}

type Evento = Tables<"eventos"> & { evento_cargos: { cargo_id: string }[] };

export function FormularioData({ concurso, cargos, evento }: { concurso: string; cargos: { id: string; nome: string }[]; evento?: Evento }) {
  const e = evento;
  const marcados = new Set(e?.evento_cargos.map((v) => v.cargo_id));
  return (
    <Formulario
      acao={salvarData.bind(null, concurso, e?.id ?? null)}
      enviar="Salvar data"
      enviarEOutro={e ? undefined : "Salvar e adicionar outra"}
      cancelar={`/concursos/${concurso}`}
    >
      <div className={duasColunas}>
        <Selecao nome="tipo" rotulo="Tipo" opcoes={opcoes(TIPOS_DE_DATA)} defaultValue={e?.tipo ?? "inscricao"} />
        <Campo nome="titulo" rotulo="Nome (opcional)" ajuda="Em branco, usa o tipo." maxLength={300} defaultValue={e?.titulo ?? ""} />
        <Campo nome="data_inicio" rotulo="Dia, ou primeiro dia" type="date" required defaultValue={e?.data_inicio} />
        <Campo nome="data_fim" rotulo="Último dia (se for um período)" type="date" defaultValue={e?.data_fim ?? ""} />
        <Campo nome="hora_abertura" rotulo="Abre às (opcional)" type="time" ajuda="No primeiro dia." defaultValue={e?.hora_abertura?.slice(0, 5) ?? ""} />
        <Campo nome="hora_encerramento" rotulo="Encerra às (opcional)" type="time" ajuda="No último dia." defaultValue={e?.hora_encerramento?.slice(0, 5) ?? ""} />
      </div>
      <Campo nome="publico" rotulo="Para quem (opcional)" placeholder="Ex.: só quem pediu isenção" maxLength={200} defaultValue={e?.publico ?? ""} />
      {cargos.length > 0 && (
        <fieldset>
          <legend className="font-semibold">Cargos</legend>
          <p className="text-sm text-apagado">Marque só se a data valer para alguns cargos. Sem marcar nenhum, ela vale para todos.</p>
          {cargos.map((c) => (
            <Marcacao key={c.id} name="cargos" value={c.id} rotulo={c.nome} defaultChecked={marcados.has(c.id)} />
          ))}
        </fieldset>
      )}
      <Marcacao name="dias_uteis" rotulo="Só em dias úteis" defaultChecked={e?.dias_uteis ?? false} />
      <Marcacao name="provavel" rotulo="Data provável, sujeita a mudança" defaultChecked={e?.provavel ?? true} />
    </Formulario>
  );
}
