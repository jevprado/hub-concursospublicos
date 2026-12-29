import { buscarPrazo } from "@/features/concursos/consultas";
import { montarLembrete } from "@/features/prazos/lembrete";

export async function GET(_: Request, { params }: RouteContext<"/prazos/[id]/lembrete">) {
  const { concursos, ...prazo } = await buscarPrazo((await params).id);
  return new Response(montarLembrete({ ...prazo, orgao: concursos.orgao }), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="lembrete-${prazo.data_inicio}.ics"`,
      "Cache-Control": "private, no-store",
    },
  });
}
