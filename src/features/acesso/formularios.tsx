"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Botao, Campo } from "@/components/formulario";
import { entrar, pedirNovaSenha, redefinirSenha, type EstadoFormulario } from "./acoes";
import { TAMANHO_MINIMO_SENHA } from "./esquemas";

const inicial: EstadoFormulario = {};

/** O Next.js mantém a tela anterior oculta no documento; sem isto, a senha digitada ficaria lá. */
const limparAoSair = (formulario: HTMLFormElement | null) => () => formulario?.reset();

const classeForm = "flex flex-col gap-5";
const classeLink = "inline-flex min-h-11 items-center self-start font-semibold text-caneta underline-offset-4 hover:underline";

function Aviso({ estado }: { estado: EstadoFormulario }) {
  return (
    <div aria-live="polite">
      {estado.erro && <p className="font-semibold text-erro">{estado.erro}</p>}
      {estado.sucesso && <p className="rounded-xl bg-destaque px-3.5 py-3">{estado.sucesso}</p>}
    </div>
  );
}

export function FormularioLogin() {
  const [estado, acao, enviando] = useActionState(entrar, inicial);
  return (
    <form action={acao} ref={limparAoSair} className={classeForm}>
      <Campo nome="email" rotulo="E-mail" type="email" autoComplete="username" required defaultValue={estado.email} />
      <Campo nome="senha" rotulo="Senha" type="password" autoComplete="current-password" required />
      <Aviso estado={estado} />
      <Botao type="submit" disabled={enviando}>
        {enviando ? "Entrando…" : "Entrar"}
      </Botao>
      <Link href="/recuperar-senha" className={classeLink}>
        Esqueci minha senha
      </Link>
    </form>
  );
}

export function FormularioRecuperacao() {
  const [estado, acao, enviando] = useActionState(pedirNovaSenha, inicial);
  return (
    <form action={acao} ref={limparAoSair} className={classeForm}>
      <Campo nome="email" rotulo="E-mail" type="email" autoComplete="username" required defaultValue={estado.email} />
      <Aviso estado={estado} />
      <Botao type="submit" disabled={enviando}>
        {enviando ? "Enviando…" : "Enviar link"}
      </Botao>
      <Link href="/login" className={classeLink}>
        Voltar para o login
      </Link>
    </form>
  );
}

export function FormularioNovaSenha({ tokenHash }: { tokenHash: string }) {
  const [estado, acao, enviando] = useActionState(redefinirSenha, inicial);
  return (
    <form action={acao} ref={limparAoSair} className={classeForm}>
      <input type="hidden" name="token_hash" value={tokenHash} />
      <Campo
        nome="senha"
        rotulo="Nova senha"
        ajuda={`Pelo menos ${TAMANHO_MINIMO_SENHA} caracteres.`}
        type="password"
        autoComplete="new-password"
        minLength={TAMANHO_MINIMO_SENHA}
        required
      />
      <Campo nome="confirmacao" rotulo="Repita a nova senha" type="password" autoComplete="new-password" required />
      <Aviso estado={estado} />
      <Botao type="submit" disabled={enviando}>
        {enviando ? "Salvando…" : "Salvar nova senha"}
      </Botao>
      <Link href="/recuperar-senha" className={classeLink}>
        Pedir outro link
      </Link>
    </form>
  );
}
