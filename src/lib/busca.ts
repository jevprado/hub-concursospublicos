/** Compara ignorando acentos e maiúsculas: "politica" encontra "Políticas". */
const simples = (texto: string) => texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Todas as palavras buscadas precisam aparecer, em qualquer ordem. */
export function contem(texto: string, busca: string): boolean {
  const alvo = simples(texto);
  return simples(busca).split(/\s+/).every((palavra) => alvo.includes(palavra));
}
