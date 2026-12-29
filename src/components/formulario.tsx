"use client";

import { ChevronDown, Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createContext, startTransition, use, useActionState, useId, type ComponentProps, type ReactNode } from "react";

export type EstadoEnvio = { erro?: string; sucesso?: string; campos?: Record<string, string> };
export type AcaoEnvio = (anterior: EstadoEnvio, dados: FormData) => Promise<EstadoEnvio>;

const ErrosDosCampos = createContext<Record<string, string>>({});

const classeCampo = "w-full rounded-xl border border-contorno bg-white px-3.5 aria-invalid:border-2 aria-invalid:border-erro";
export const classeBotao =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-caneta bg-caneta px-4.5 text-[15px] font-semibold text-white hover:border-noite hover:bg-noite disabled:cursor-wait disabled:opacity-70";
export const classeBotaoSecundario =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-linha bg-white px-4.5 text-[15px] font-semibold text-caneta hover:border-caneta disabled:cursor-wait disabled:opacity-70";

type Comum = { nome: string; rotulo: string; ajuda?: string; className?: string };

/** Rótulo, ajuda e erro de um campo. O id é gerado: telas ocultas continuam no documento e repetiriam ids fixos. */
function Moldura({
  nome,
  rotulo,
  ajuda,
  className = "",
  children,
}: Comum & { children: (atributos: { id: string; name: string; "aria-invalid"?: true; "aria-describedby"?: string }) => ReactNode }) {
  const id = useId();
  const erro = use(ErrosDosCampos)[nome];
  const descricoes = [ajuda && `${id}-ajuda`, erro && `${id}-erro`].filter(Boolean).join(" ");
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="font-semibold">
        {rotulo}
      </label>
      {children({ id, name: nome, "aria-invalid": erro ? true : undefined, "aria-describedby": descricoes || undefined })}
      {ajuda && (
        <p id={`${id}-ajuda`} className="text-sm text-apagado">
          {ajuda}
        </p>
      )}
      {erro && (
        <p id={`${id}-erro`} className="text-sm font-semibold text-erro">
          {erro}
        </p>
      )}
    </div>
  );
}

export function Campo({ nome, rotulo, ajuda, className, ...props }: Comum & ComponentProps<"input">) {
  return (
    <Moldura {...{ nome, rotulo, ajuda, className }}>{(a) => <input className={`${classeCampo} min-h-12`} {...props} {...a} />}</Moldura>
  );
}

export function AreaTexto({ nome, rotulo, ajuda, className, ...props }: Comum & ComponentProps<"textarea">) {
  return (
    <Moldura {...{ nome, rotulo, ajuda, className }}>{(a) => <textarea className={`${classeCampo} py-3`} rows={4} {...props} {...a} />}</Moldura>
  );
}

export function Selecao({
  nome,
  rotulo,
  ajuda,
  className,
  opcoes,
  ...props
}: Comum & ComponentProps<"select"> & { opcoes: { valor: string; rotulo: string }[] }) {
  return (
    <Moldura {...{ nome, rotulo, ajuda, className }}>
      {(a) => (
        <select className={`${classeCampo} min-h-12`} {...props} {...a}>
          {opcoes.map((o) => (
            <option key={o.valor} value={o.valor}>
              {o.rotulo}
            </option>
          ))}
        </select>
      )}
    </Moldura>
  );
}

export function Marcacao({ rotulo, ...props }: { rotulo: string } & ComponentProps<"input">) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3">
      <input type="checkbox" className="size-6 flex-none accent-caneta" {...props} />
      {rotulo}
    </label>
  );
}

export function Botao(props: ComponentProps<"button">) {
  return <button className={classeBotao} {...props} />;
}

/** Lista de opções compacta, para filtros. O rótulo fica só para leitores de tela. */
export function SelecaoCompacta({
  rotulo,
  icone,
  opcoes,
  className = "",
  ...props
}: { rotulo: string; icone?: ReactNode; opcoes: { valor: string; rotulo: string }[] } & ComponentProps<"select">) {
  return (
    <span className={`relative inline-flex min-w-0 items-center ${className}`}>
      {icone && <span className="pointer-events-none absolute left-4 [&>svg]:size-[18px]">{icone}</span>}
      <select
        aria-label={rotulo}
        className={`min-h-11 w-full cursor-pointer appearance-none truncate rounded-xl border border-linha bg-white pr-10 text-[15px] font-semibold hover:border-caneta ${icone ? "pl-11" : "pl-4"}`}
        {...props}
      >
        {opcoes.map((o) => (
          <option key={o.valor} value={o.valor}>
            {o.rotulo}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-4 size-4" />
    </span>
  );
}

export function Busca({ rotulo, className = "", ...props }: { rotulo: string } & ComponentProps<"input">) {
  return (
    <span className={`relative flex min-w-0 items-center ${className}`}>
      <Search className="pointer-events-none absolute left-3.5 size-[18px] text-apagado" />
      <input type="search" aria-label={rotulo} placeholder={rotulo} className="min-h-11 w-full rounded-xl border border-linha bg-white pr-3 pl-10.5 text-[15px] hover:border-caneta" {...props} />
    </span>
  );
}

/** Formulário que mostra os erros junto dos campos e mantém o que foi digitado. */
export function Formulario(props: PropsFormulario) {
  // O Next.js guarda as últimas telas ocultas, com os campos preenchidos. A chave muda
  // a cada nova visita por link, então o formulário abre limpo; "voltar" ainda restaura.
  const { bfcacheId } = useRouter();
  return <FormularioInterno key={bfcacheId} {...props} />;
}

type PropsFormulario = {
  acao: AcaoEnvio;
  enviar: string;
  /** Rótulo do segundo botão, que salva e abre um formulário novo. */
  enviarEOutro?: string;
  cancelar?: string;
  children: ReactNode;
};

function FormularioInterno({ acao, enviar, enviarEOutro, cancelar, children }: PropsFormulario) {
  const [estado, despachar, enviando] = useActionState(acao, {});
  return (
    <ErrosDosCampos value={estado.campos ?? {}}>
      <form
        action={despachar}
        // Enviar por aqui evita que o React limpe os campos quando há erro.
        onSubmit={(evento) => {
          evento.preventDefault();
          const botao = (evento.nativeEvent as SubmitEvent).submitter;
          const dados = new FormData(evento.currentTarget, botao);
          startTransition(() => despachar(dados));
        }}
        className="flex flex-col gap-5"
      >
        {children}
        <div aria-live="polite">
          {estado.erro && <p className="font-semibold text-erro">{estado.erro}</p>}
          {estado.sucesso && !enviando && <p className="font-semibold">{estado.sucesso}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={enviando} className={classeBotao}>
            {enviando ? "Salvando…" : enviar}
          </button>
          {enviarEOutro && (
            <button type="submit" name="outro" value="sim" disabled={enviando} className={`${classeBotaoSecundario}`}>
              {enviarEOutro}
            </button>
          )}
          {cancelar && (
            <Link href={cancelar} className="inline-flex min-h-11 items-center px-2 font-semibold text-caneta underline-offset-4 hover:underline">
              Cancelar
            </Link>
          )}
        </div>
      </form>
    </ErrosDosCampos>
  );
}
