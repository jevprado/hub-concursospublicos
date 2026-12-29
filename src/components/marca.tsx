import { Layers } from "lucide-react";

export function Marca() {
  return (
    <span className="inline-flex items-center gap-3 text-lg font-bold tracking-tight whitespace-nowrap sm:text-xl">
      <span className="flex size-10 flex-none items-center justify-center rounded-xl bg-caneta text-white">
        <Layers className="size-6" />
      </span>
      Hub de Concursos
    </span>
  );
}
