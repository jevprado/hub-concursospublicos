import { Activity, BriefcaseBusiness, GraduationCap, Landmark, Monitor, Scale, Shield, type LucideIcon } from "lucide-react";
import type { Cor, Icone } from "./opcoes";

const DESENHOS: Record<Icone, LucideIcon> = {
  geral: BriefcaseBusiness,
  educacao: GraduationCap,
  saude: Activity,
  justica: Scale,
  seguranca: Shield,
  financas: Landmark,
  tecnologia: Monitor,
};

/** As classes ficam por extenso porque o Tailwind só gera as que encontra escritas. */
const CLASSES: Record<Cor, { texto: string; etiqueta: string; caixa: string }> = {
  azul: { texto: "text-azul", etiqueta: "bg-azul-claro text-azul", caixa: "bg-azul-fundo" },
  roxo: { texto: "text-roxo", etiqueta: "bg-roxo-claro text-roxo", caixa: "bg-roxo-fundo" },
  verde: { texto: "text-verde", etiqueta: "bg-verde-claro text-verde", caixa: "bg-verde-fundo" },
  laranja: { texto: "text-laranja", etiqueta: "bg-laranja-claro text-laranja", caixa: "bg-laranja-fundo" },
  rosa: { texto: "text-rosa", etiqueta: "bg-rosa-claro text-rosa", caixa: "bg-rosa-fundo" },
};

export const classesDaCor = (cor: string) => CLASSES[cor as Cor] ?? CLASSES.azul;

export function DesenhoDoIcone({ icone, className }: { icone: string; className?: string }) {
  const Desenho = DESENHOS[icone as Icone] ?? DESENHOS.geral;
  return <Desenho className={className} />;
}

export function IconeDoConcurso({ cor, icone, className = "size-12" }: { cor: string; icone: string; className?: string }) {
  return (
    <span className={`flex flex-none items-center justify-center rounded-xl ${classesDaCor(cor).etiqueta} ${className}`}>
      <DesenhoDoIcone icone={icone} className="size-1/2" />
    </span>
  );
}

export function Etiqueta({ cor, children }: { cor: string; children: React.ReactNode }) {
  return <span className={`inline-block rounded-lg px-2.5 py-1 text-[13px] font-semibold ${classesDaCor(cor).etiqueta}`}>{children}</span>;
}
