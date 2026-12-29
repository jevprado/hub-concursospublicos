"use server";

import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/servidor";
import { esquemaEmail, esquemaLogin, esquemaNovaSenha } from "./esquemas";

export type EstadoFormulario = { erro?: string; sucesso?: string; email?: string };

const texto = (dados: FormData, campo: string) => String(dados.get(campo) ?? "");

export async function entrar(
  _anterior: EstadoFormulario,
  dados: FormData,
): Promise<EstadoFormulario> {
  const email = texto(dados, "email").trim();
  const entrada = esquemaLogin.safeParse({ email, senha: texto(dados, "senha") });
  if (!entrada.success) return { erro: entrada.error.issues[0].message, email };

  const supabase = await criarClienteServidor();
  const { error } = await supabase.auth.signInWithPassword({
    email: entrada.data.email,
    password: entrada.data.senha,
  });

  if (error) {
    if (error.status === 429) {
      return { erro: "Muitas tentativas. Espere alguns minutos e tente de novo.", email };
    }
    if (error.code === "invalid_credentials") {
      return { erro: "E-mail ou senha incorretos.", email };
    }
    console.error("Falha ao entrar:", error.code, error.status);
    return { erro: "Não foi possível entrar agora. Tente de novo em instantes.", email };
  }

  redirect("/");
}

export async function sair() {
  const supabase = await criarClienteServidor();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}

export async function pedirNovaSenha(
  _anterior: EstadoFormulario,
  dados: FormData,
): Promise<EstadoFormulario> {
  const email = texto(dados, "email").trim();
  const entrada = esquemaEmail.safeParse(email);
  if (!entrada.success) return { erro: entrada.error.issues[0].message, email };

  const supabase = await criarClienteServidor();
  const { error } = await supabase.auth.resetPasswordForEmail(entrada.data);
  if (error) console.error("Falha ao enviar recuperação:", error.code, error.status);

  // A resposta é sempre a mesma, para não revelar se o e-mail tem conta.
  return { sucesso: "Se houver uma conta com esse e-mail, o link chega em alguns minutos." };
}

export async function redefinirSenha(
  _anterior: EstadoFormulario,
  dados: FormData,
): Promise<EstadoFormulario> {
  const entrada = esquemaNovaSenha.safeParse({
    senha: texto(dados, "senha"),
    confirmacao: texto(dados, "confirmacao"),
  });
  if (!entrada.success) return { erro: entrada.error.issues[0].message };

  const supabase = await criarClienteServidor();

  // O link só é consumido aqui, no envio do formulário. Assim, programas de
  // e-mail que abrem links sozinhos não o invalidam.
  const { error: erroLink } = await supabase.auth.verifyOtp({
    type: "recovery",
    token_hash: texto(dados, "token_hash"),
  });
  if (erroLink) {
    // Em uma segunda tentativa o link já foi usado, mas a sessão que ele abriu continua valendo.
    const { data } = await supabase.auth.getUser();
    if (!data.user) return { erro: "Este link expirou ou já foi usado. Peça um novo." };
  }

  const { error } = await supabase.auth.updateUser({ password: entrada.data.senha });
  if (error) {
    if (error.code === "same_password") {
      return { erro: "Escolha uma senha diferente da atual." };
    }
    console.error("Falha ao trocar a senha:", error.code, error.status);
    return { erro: "Não foi possível trocar a senha. Tente de novo." };
  }

  await supabase.auth.signOut({ scope: "others" });
  redirect("/");
}
