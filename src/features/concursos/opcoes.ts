export const SITUACOES = {
  interesse: "Interesse",
  inscrito: "Inscrito",
  prova_realizada: "Prova realizada",
  aguardando_resultado: "Aguardando resultado",
  aprovado: "Aprovado",
  nao_aprovado: "Não aprovado",
  descartado: "Descartado",
} as const;

export const TIPOS_DE_DATA = {
  inscricao: "Inscrição",
  isencao: "Pedido de isenção",
  pagamento: "Pagamento da taxa",
  impugnacao: "Impugnação do edital",
  local_prova: "Local de prova",
  prova: "Prova",
  gabarito: "Gabarito",
  recurso: "Recurso",
  resultado: "Resultado",
  outro: "Outro",
} as const;

export const STATUS_DE_ESTUDO = {
  nao_iniciado: "Não iniciado",
  estudando: "Estudando",
  estudado: "Estudado",
} as const;

export const CORES = { azul: "Azul", roxo: "Roxo", verde: "Verde", laranja: "Laranja", rosa: "Rosa" } as const;

export const ICONES = {
  geral: "Geral",
  educacao: "Educação",
  saude: "Saúde",
  justica: "Justiça",
  seguranca: "Segurança",
  financas: "Finanças",
  tecnologia: "Tecnologia",
} as const;

export type Cor = keyof typeof CORES;
export type Icone = keyof typeof ICONES;
export type StatusDeEstudo = keyof typeof STATUS_DE_ESTUDO;
export type Situacao = keyof typeof SITUACOES;
export type TipoDeData = keyof typeof TIPOS_DE_DATA;

export const chaves = <T extends object>(objeto: T) => Object.keys(objeto) as [keyof T & string, ...(keyof T & string)[]];
export const opcoes = (objeto: Record<string, string>) =>
  Object.entries(objeto).map(([valor, rotulo]) => ({ valor, rotulo }));

export const nomeSituacao = (s: string) => SITUACOES[s as Situacao] ?? s;
export const nomeTipo = (t: string) => TIPOS_DE_DATA[t as TipoDeData] ?? t;
