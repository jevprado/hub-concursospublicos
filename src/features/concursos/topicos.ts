/**
 * Separa o conteúdo programático colado do edital em tópicos.
 *
 * Editais costumam trazer tudo em um parágrafo: "1 Princípios. 1.1 Conceito. 2 Atos…".
 * Se houver numeração em sequência (1, 2, 3…), cada número principal vira um tópico e
 * os subitens ficam no texto dele. Sem numeração, cada linha é um tópico.
 */
export function separarTopicos(colado: string): string[] {
  const linhas = colado.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const corrido = linhas.join(" ").replace(/\s+/g, " ");

  const inicios: { posicao: number; texto: number }[] = [];
  let busca = 0;
  for (let n = 1; ; n++) {
    // O número precisa abrir o texto ou vir depois de pontuação, e ser seguido de maiúscula.
    // O ponto não pode vir colado em outro número: em "1.2 Evolução", o 2 é um subitem.
    const padrao = new RegExp(`(?:^|[;:)] ?|\\. |(?<!\\d)\\.)(${n}[.)]? (?=["“(]?\\p{Lu}))`, "u");
    const achado = padrao.exec(corrido.slice(busca));
    if (!achado) break;
    const posicao = busca + achado.index + achado[0].length - achado[1].length;
    inicios.push({ posicao, texto: posicao + achado[1].length });
    busca = posicao + achado[1].length;
  }

  // Um único item numerado, que ocupa o texto todo, é um tópico só, mesmo com várias linhas.
  const numerado = inicios.length > 1 || inicios[0]?.posicao === 0;
  if (!numerado) return linhas.map((l) => l.replace(/^[-•*]\s*/, "").trim()).filter(Boolean);
  return inicios.map(({ texto }, i) => corrido.slice(texto, inicios[i + 1]?.posicao).trim());
}
