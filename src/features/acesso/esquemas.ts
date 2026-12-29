import { z } from "zod";

// O mínimo também está em supabase/config.jsonc (minimum_password_length).
export const TAMANHO_MINIMO_SENHA = 12;

export const esquemaEmail = z.email("Informe um e-mail válido.");

export const esquemaLogin = z.object({
  email: esquemaEmail,
  senha: z.string().min(1, "Informe a senha."),
});

export const esquemaNovaSenha = z
  .object({
    senha: z
      .string()
      .min(TAMANHO_MINIMO_SENHA, `Use pelo menos ${TAMANHO_MINIMO_SENHA} caracteres.`)
      // O Supabase usa bcrypt, que aceita até 72 bytes.
      .refine((s) => new TextEncoder().encode(s).length <= 72, "Use uma senha mais curta."),
    confirmacao: z.string(),
  })
  .refine((d) => d.senha === d.confirmacao, "As senhas não são iguais.");
