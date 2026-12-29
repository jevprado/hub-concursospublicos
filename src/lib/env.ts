import { z } from "zod";

// As variáveis NEXT_PUBLIC_ precisam ser citadas pelo nome para o Next.js incluí-las.
const resultado = z
  .object({
    url: z.url(),
    chavePublica: z.string().min(1),
  })
  .safeParse({
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    chavePublica: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  });

if (!resultado.success) {
  throw new Error(
    "Configuração do Supabase ausente ou inválida. Rode `npm run env:local` com o Supabase local ligado.",
  );
}

export const env = resultado.data;
