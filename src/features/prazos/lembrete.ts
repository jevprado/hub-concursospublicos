import { horario } from "@/lib/formato";

type Prazo = {
  id: string;
  titulo: string;
  data_inicio: string;
  data_fim: string | null;
  hora_abertura: string | null;
  hora_encerramento: string | null;
  provavel: boolean;
  dias_uteis: boolean;
  publico: string | null;
  orgao: string;
};

const texto = (t: string) => t.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");
const data = (iso: string) => iso.replaceAll("-", "");
const diaSeguinte = (iso: string) => new Date(Date.parse(iso) + 86_400_000).toISOString().slice(0, 10);

/** O formato limita cada linha a 75 bytes; a continuação começa com um espaço. */
function dobrar(linha: string): string {
  const partes = [""];
  let tamanho = 0;
  for (const letra of linha) {
    const bytes = new TextEncoder().encode(letra).length;
    if (tamanho + bytes > 74) {
      partes.push("");
      tamanho = 0;
    }
    partes[partes.length - 1] += letra;
    tamanho += bytes;
  }
  return partes.join("\r\n ");
}

/**
 * Arquivo de calendário (.ics) de um prazo, como evento de dia inteiro. Avisa às 9h da
 * véspera e, em períodos, também às 9h do último dia.
 */
export function montarLembrete(p: Prazo, agora = new Date()): string {
  const detalhes = [horario(p), p.dias_uteis && "somente em dias úteis", p.publico, p.provavel && "data provável, confira no edital"].filter(Boolean).join(". ");
  const aviso = (gatilho: string) => ["BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${texto(`${p.titulo} (${p.orgao})`)}`, gatilho, "END:VALARM"];
  return (
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Hub de Concursos//PT-BR",
      "BEGIN:VEVENT",
      // O mesmo identificador faz o calendário atualizar o evento, em vez de duplicar.
      `UID:${p.id}@hub-de-concursos`,
      `DTSTAMP:${agora.toISOString().replace(/[-:]|\.\d+/g, "")}`,
      `DTSTART;VALUE=DATE:${data(p.data_inicio)}`,
      `DTEND;VALUE=DATE:${data(diaSeguinte(p.data_fim ?? p.data_inicio))}`,
      `SUMMARY:${texto(`${p.orgao}: ${p.titulo}`)}`,
      ...(detalhes ? [`DESCRIPTION:${texto(detalhes)}`] : []),
      ...aviso("TRIGGER:-PT15H"),
      ...(p.data_fim ? aviso("TRIGGER;RELATED=END:-PT15H") : []),
      "END:VEVENT",
      "END:VCALENDAR",
    ]
      .map(dobrar)
      .join("\r\n") + "\r\n"
  );
}
