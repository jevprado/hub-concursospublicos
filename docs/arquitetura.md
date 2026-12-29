# Hub de Concursos: arquitetura do MVP

Status: proposta para validação. Requisitos em [requisitos.md](requisitos.md).
Limites e preços consultados em 28/12/2026.

## 1. Visão geral

```mermaid
flowchart LR
  U[Navegador<br/>computador ou celular] -->|páginas e ações| N[Next.js na Vercel]
  U -->|envio direto do PDF| S[(Supabase Storage)]
  N -->|login e dados| D[(Supabase Auth e Postgres)]
  N -->|lê o PDF| S
  N -->|PDF e formato esperado| C[API do Claude]
  G[GitHub Actions<br/>1x por dia] -->|cópia do banco e dos PDFs| B[(Armazenamento externo)]
  D --> G
  S --> G
```

É uma única aplicação, sem API separada nem servidor próprio.

## 2. Tecnologias

| Parte | Escolha | Motivo |
|---|---|---|
| Aplicação | Next.js (App Router) com TypeScript | Interface e servidor no mesmo projeto |
| Interface | Tailwind CSS e ícones Lucide | Componentes próprios, conforme os protótipos aprovados |
| Banco, login e arquivos | Supabase | Definido; reúne os três |
| Hospedagem | Vercel | Publicação direta a partir do GitHub |
| Extração | API do Claude | Lê texto e imagem de cada página, inclusive PDF digitalizado |
| Validação | Zod | O mesmo formato valida os formulários e a resposta da IA |
| Visualização do PDF | react-pdf | Abre na página de origem, também no celular |
| Testes | Vitest e Playwright | Regras de negócio e fluxos principais |

Vercel, API do Claude e as bibliotecas são propostas minhas; só Next.js e Supabase foram definidos.

## 3. Limites que moldaram o desenho

| Limite | Consequência |
|---|---|
| Vercel aceita até 4,5 MB por requisição | O PDF vai do navegador direto ao Supabase, com URL assinada |
| Funções da Vercel no plano Hobby duram até 5 min | A extração é dividida em etapas |
| Supabase gratuito aceita arquivos de até 50 MB | É o limite de upload do MVP (RNF03) |
| Supabase gratuito tem 500 MB de banco e 1 GB de arquivos | Cabem cerca de 200 editais de 5 MB |
| Supabase gratuito pausa projetos inativos e não inclui backup | Backup próprio; pode ser preciso reativar o projeto |
| Claude aceita até 600 páginas e 1 milhão de tokens de contexto por requisição | Editais acima de cerca de 200 páginas podem precisar ser divididos |

## 4. Extração do edital

### Etapas

1. **Envio:** o navegador calcula o hash do arquivo, avisa se ele já existe (RF04) e o envia ao Storage.
2. **Estimativa:** o servidor conta os tokens e mostra o custo estimado. A leitura só começa com a sua confirmação.
3. **Leitura geral:** a IA extrai dados gerais, datas, a lista de cargos e as páginas em que está o conteúdo de cada cargo.
4. **Escolha:** você marca os cargos de interesse.
5. **Leitura do cargo:** a IA recebe só as páginas relevantes e extrai provas, pesos e conteúdo programático. Se as páginas não forem localizadas, você informa o intervalo.
6. **Revisão:** você confere os dados ao lado do PDF e confirma.

A divisão evita o limite de 5 minutos e o gasto com cargos que não interessam.

### Confiabilidade

- A resposta segue um formato fixo, e campos não encontrados voltam vazios.
- Cada dado traz a **página** e um **trecho literal** do edital.
- O servidor procura o trecho no texto da página. Se não achar, marca o dado como "conferir com atenção". Em PDF digitalizado essa checagem não funciona, e todos os dados recebem a marca.
- Datas passam por regras de coerência: fim depois do início, prova depois da inscrição e recurso antes do resultado final. O edital da SES-DF traz um caso assim (seção 11).
- O resultado fica guardado como rascunho. **Só a confirmação grava nas tabelas usadas pelo painel e pela linha do tempo.**

As citações automáticas da API não funcionam junto com o formato fixo de resposta; por isso página e trecho são campos do próprio formato.

### Execução em segundo plano

A extração roda após a resposta ao navegador e registra o andamento no banco. A tela consulta esse estado, então você pode fechar a página. Uma extração parada há mais de 6 minutos é tratada como falha e pode ser repetida. Se os testes mostrarem que 5 minutos não bastam, a alternativa é o Vercel Workflows.

### Modelo e custo

O ponto de partida é o Claude Opus 5.6 (US$ 4 por milhão de tokens de entrada e US$ 20 de saída). Cada página consome de 1.500 a 3.000 tokens de texto e até cerca de 1.570 de imagem.

| Edital | Só a leitura geral, entrada |
|---|---|
| 50 páginas | até cerca de US$ 0,90 |
| 100 páginas | até cerca de US$ 1,85 |
| 200 páginas | até cerca de US$ 3,65 |

Pelo volume de texto, estimo cerca de US$ 1,65 para o edital da SEEDF (118 páginas) e US$ 1,10 para o da SES-DF (103 páginas). A contagem de tokens da etapa 2 dará o valor exato.

A resposta e a leitura dos cargos somam a isso. O Claude Sonnet 5.6 custa metade; vale comparar a precisão dos dois com editais reais antes de decidir. O Opus 5.6 exige retenção dos dados por 30 dias na Anthropic, o que pesa pouco aqui, pois editais são públicos.

## 5. Modelo de dados

```mermaid
erDiagram
  concursos ||--o{ documentos : possui
  concursos ||--o{ cargos : oferece
  concursos ||--o{ eventos : tem
  eventos ||--o{ evento_cargos : vale_para
  cargos ||--o{ evento_cargos : recebe
  concursos ||--o{ disciplinas : cobra
  documentos ||--o{ extracoes : gera
  cargos ||--o{ provas : exige
  provas ||--o{ areas : divide
  areas ||--o{ area_disciplinas : contem
  disciplinas ||--o{ area_disciplinas : compoe
  disciplinas ||--o{ topicos : detalha
```

| Tabela | Campos principais |
|---|---|
| `concursos` | órgão, banca, número, link, validade, situação, fuso, anotações, arquivado em |
| `documentos` | concurso, tipo (edital, retificação, anexo), caminho, hash, páginas |
| `extracoes` | documento, etapa, estado, rascunho (JSON), modelo, tokens, custo, erro |
| `cargos` | nome, requisitos, vagas, salário, jornada, lotação, taxa, de interesse |
| `eventos` | título, tipo, data de início e fim, datas avulsas, horários de abertura e encerramento, provável, público |
| `evento_cargos` | evento, cargo |
| `provas` | cargo, tipo, etapa, turno, duração, caráter, nota mínima total, pontos por acerto e por erro |
| `areas` | prova, nome, número de itens, peso, nota mínima |
| `disciplinas` | concurso, nome |
| `area_disciplinas` | área, disciplina, número de itens (se informado) |
| `topicos` | disciplina, tópico pai, ordem, texto, status de estudo, anotações |

**Já criadas:** `concursos`, `cargos`, `eventos`, `evento_cargos`, `disciplinas` e `topicos`. As demais tabelas, os dias avulsos dos eventos, o tópico pai e a origem no edital (documento, página e trecho) entram com o envio e a leitura do PDF. Até lá, as matérias valem para o concurso inteiro, sem separação por cargo.

Decisões:

- **`eventos.para_todos` é gravado**, em vez de deduzido da falta de cargos. Assim, excluir um cargo não faz a data dele valer para todos.
- **Disciplina pertence ao concurso, não ao cargo.** Português comum a dois cargos existe uma vez só, e o progresso não se duplica. Se dois cargos cobram conteúdos diferentes sob o mesmo nome, são disciplinas separadas.
- **Área e disciplina são níveis diferentes.** Nos dois editais, itens e nota mínima são definidos por área (básicos, específicos), não por disciplina.
- **Um evento pode valer para vários cargos** e ter um público, como quem pediu isenção ou concorre às vagas PcD. Isso permite esconder prazos que não se aplicam a você.
- **Período pode ter dias avulsos**, como "20, 21, 24, 25 e 26/05".
- **Cor e ícone ficam no concurso**, para identificá-lo da mesma forma em todas as telas.
- **Lembrete é um arquivo de calendário (.ics)** gerado na hora, com aviso na véspera e no último dia. Se a data mudar no hub, é preciso baixar de novo; o calendário atualiza o mesmo evento.
- **Data e horário são separados**, pois muitos prazos do edital não informam hora.
- **Dados extraídos guardam documento, página e trecho.** Itens manuais deixam esses campos vazios.
- **Progresso e "vencido" são calculados**, não gravados.
- Todas as tabelas têm o dono do registro, usado na regra de acesso e nas chaves entre tabelas. Um registro não consegue apontar para dados de outra conta.

## 6. Telas

| Rota | Conteúdo |
|---|---|
| `/login` | Entrada e recuperação de senha |
| `/` | Próximos prazos, dias até cada prova e progresso |
| `/prazos` | Linha do tempo, filtros e exportação .ics |
| `/concursos` | Lista por situação e arquivados |
| `/concursos/novo` | Envio de PDF ou cadastro manual |
| `/concursos/[id]` | Resumo, cargos, prazos, documentos e anotações |
| `/estudos` | Checklist por disciplina, com escolha do concurso |
| `/concursos/[id]/revisao` | Dados extraídos ao lado do PDF; no celular, em abas |

## 7. Segurança

- Cadastro público desativado no Supabase; a conta é criada por um script administrativo (`npm run conta:criar`), que só aceita uma.
- Regras de acesso por linha (RLS) em todas as tabelas: só o dono lê e altera.
- PDFs em área privada, abertos por links assinados de curta duração.
- Login verificado no servidor em cada página e ação, não só no redirecionamento.
- Chaves do Claude e de administração do Supabase ficam apenas no servidor.
- Limite de gasto mensal configurado na conta da API.
- O texto do edital é tratado como dado: a IA não tem ferramentas nem acesso ao banco.

## 8. Ambientes, publicação e backup

- **Desenvolvimento:** Supabase local, que requer Docker, com dados fictícios. Usa as portas 2532x, porque as padrão (5432x) podem estar ocupadas por conexões temporárias do Linux.
- **Produção:** um projeto no Supabase e um na Vercel, de preferência ambos em São Paulo.
- **Banco:** alterações versionadas como migrações no repositório.
- **Publicação:** testes a cada envio ao GitHub; a branch `main` vai para produção.
- **Backup:** rotina diária no GitHub Actions copia banco e PDFs, criptografados, para um armazenamento externo. Guardar 30 dias e testar a restauração antes de confiar no sistema.

## 9. Custos mensais

| Item | Início | Se precisar crescer |
|---|---|---|
| Vercel | Gratuito (Hobby, uso pessoal) | Plano Pro |
| Supabase | Gratuito | Pro, a partir de US$ 25, sem pausa e com backup diário |
| Claude | Por edital processado | Sonnet, para reduzir o custo |

Recomendo começar no gratuito e migrar o Supabase se a pausa ou o backup próprio incomodarem.

## 10. Organização do código

```text
src/
  app/            rotas e telas
  features/       concursos, prazos, estudos, extracao
  components/     componentes compartilhados
  lib/            clientes do Supabase e do Claude, datas, .ics
supabase/
  migrations/     estrutura do banco e regras de acesso
tests/            fluxos completos e editais de teste
```

## 11. O que validar primeiro

### O que os dois primeiros editais mostraram

| | SEEDF (Quadrix) | SES-DF (Cebraspe) |
|---|---|---|
| Páginas, todas com texto | 118 | 103 |
| Cargos numerados | 88 | 25 |
| Cronograma | Um por carreira, páginas 97 a 101 | Único, páginas 90 a 93 |
| Conteúdo programático | A partir da página 69 | A partir da página 49 |
| Taxa | R$ 80, R$ 100 ou R$ 190, conforme o cargo | R$ 108 |
| Prova objetiva | 120 itens certo ou errado, em 3 áreas | 120 itens certo ou errado, em 2 provas |
| Erro desconta ponto | Sim | Sim |

- **O cargo muda as datas:** na SEEDF, a prova objetiva do Magistério é em 16/05/2027 e a de Políticas Públicas, em 06/06/2027, com turnos diferentes por cargo.
- **É possível ter mais de um cargo:** a SEEDF aceita até 4 inscrições, uma por grupo.
- **O próprio edital pode ter erro:** na SES-DF, o recurso contra a inscrição está em 29 e 30/4/2027, mas a relação final sai em 14/4/2027. Parece ser 29 e 30/3. O hub deve mostrar o alerta, não corrigir sozinho.

Essa análise foi feita sobre o texto dos PDFs, sem passar pela API do Claude. A precisão da extração ainda não foi medida.

### Teste da extração

A precisão da extração é a maior incerteza. Antes da etapa 5 da construção, testar esses dois editais e mais 1 a 3 de outras bancas, medindo:

1. Datas corretas, faltantes e inventadas.
2. Conteúdo programático completo para um cargo.
3. Tempo de cada etapa, em relação aos 5 minutos.
4. Custo real com Opus e com Sonnet.

## 12. Fontes

- [Preços do Supabase](https://supabase.com/pricing) e [limite de arquivos](https://supabase.com/docs/guides/storage/uploads/file-limits)
- [Limites das funções da Vercel](https://vercel.com/docs/functions/limitations)
- [Leitura de PDF na API do Claude](https://platform.claude.com/docs/en/build-with-claude/pdf-support)
