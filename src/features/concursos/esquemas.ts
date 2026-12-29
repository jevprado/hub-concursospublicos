import { z } from "zod";
import { lerDinheiro } from "@/lib/formato";
import { CORES, ICONES, SITUACOES, STATUS_DE_ESTUDO, TIPOS_DE_DATA, chaves } from "./opcoes";
import { separarTopicos } from "./topicos";

const obrigatorio = (mensagem: string, max = 200) =>
  z.string().trim().min(1, mensagem).max(max, `Use até ${max} caracteres.`);
const opcional = (max = 200) =>
  z.string().trim().max(max, `Use até ${max} caracteres.`).transform((v) => v || null);
const inteiro = z
  .string()
  .trim()
  .regex(/^(\d{1,3}(\.\d{3})+|\d{0,7})$/, "Use só números.")
  .transform((v) => (v ? Number(v.replaceAll(".", "")) : null));
const valor = z
  .string()
  .trim()
  .transform((v) => (v ? lerDinheiro(v) : null))
  .refine((v) => v === null || (!Number.isNaN(v) && v < 1e10), "Use um valor como 4.191,37.");
const dataOpcional = z.union([z.literal("").transform(() => null), z.iso.date("Data inválida.")]);
const horaOpcional = z
  .string()
  .regex(/^(([01]\d|2[0-3]):[0-5]\d(:\d\d)?)?$/, "Horário inválido.")
  .transform((v) => v.slice(0, 5) || null);
const marcado = z.string().optional().transform((v) => v === "on");

export const esquemaId = z.uuid();

export const esquemaConcurso = z.object({
  orgao: obrigatorio("Informe o órgão."),
  descricao: opcional(),
  banca: opcional(),
  numero_edital: opcional(),
  link: opcional(2000).refine((v) => v === null || /^https?:\/\/\S+$/i.test(v), "Comece o link com http:// ou https://."),
  validade: opcional(),
  cor: z.enum(chaves(CORES), "Escolha uma cor."),
  icone: z.enum(chaves(ICONES), "Escolha um ícone."),
});

export const esquemaSituacao = z.enum(chaves(SITUACOES));
export const esquemaStatus = z.enum(chaves(STATUS_DE_ESTUDO));
export const esquemaAnotacoes = opcional(20_000);

export const esquemaCargo = z.object({
  nome: obrigatorio("Informe o nome do cargo."),
  codigo: opcional(50),
  requisitos: opcional(5000),
  vagas_imediatas: inteiro,
  cadastro_reserva: inteiro,
  remuneracao: valor,
  jornada: opcional(),
  lotacao: opcional(),
  taxa: valor,
  de_interesse: marcado,
});

export const esquemaData = z
  .object({
    tipo: z.enum(chaves(TIPOS_DE_DATA), "Escolha o tipo."),
    titulo: opcional(300),
    data_inicio: z.string().min(1, "Informe a data.").pipe(z.iso.date("Data inválida.")),
    data_fim: dataOpcional,
    hora_abertura: horaOpcional,
    hora_encerramento: horaOpcional,
    provavel: marcado,
    dias_uteis: marcado,
    publico: opcional(),
  })
  .superRefine((d, ctx) => {
    if (d.data_fim && d.data_fim < d.data_inicio) {
      ctx.addIssue({ code: "custom", path: ["data_fim"], message: "O último dia não pode vir antes do primeiro." });
    }
    const umDia = !d.data_fim || d.data_fim === d.data_inicio;
    if (umDia && d.hora_abertura && d.hora_encerramento && d.hora_encerramento < d.hora_abertura) {
      ctx.addIssue({ code: "custom", path: ["hora_encerramento"], message: "O encerramento não pode vir antes da abertura." });
    }
  })
  .transform((d) => ({
    ...d,
    titulo: d.titulo ?? TIPOS_DE_DATA[d.tipo],
    data_fim: d.data_fim === d.data_inicio ? null : d.data_fim,
  }));

export const esquemaMateria = z.object({ nome: obrigatorio("Informe o nome da matéria.", 300), grupo: opcional() });

export const esquemaTopicos = z
  .string()
  .max(100_000, "O texto é longo demais. Divida em partes.")
  .transform(separarTopicos)
  .refine((t) => t.length <= 500, "São tópicos demais para uma matéria.");

export const esquemaTopico = obrigatorio("O tópico não pode ficar vazio.", 10_000);
