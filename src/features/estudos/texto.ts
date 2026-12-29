/** Põe cada subitem numerado (1.1, 2.3.1) em uma linha, para o texto do edital ficar legível. */
export const quebrarSubitens = (texto: string) => texto.replace(/ (?=\d{1,2}(?:\.\d{1,2})+\.? ["“(]?\p{Lu})/gu, "\n");
