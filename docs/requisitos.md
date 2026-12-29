# Hub de Concursos: ideias, MVP e requisitos

Status: rascunho para validação

## 1. Problema e objetivo

Um edital é um PDF longo, em que prazos, regras e conteúdo programático ficam espalhados e podem mudar por retificação. Quem acompanha vários concursos precisa reler tudo e controlar as datas à mão.

**Objetivo:** anexar o edital uma vez e, a partir dele, saber o que fazer, até quando e o que estudar.

**O MVP dá certo se** for possível anexar um edital, conferir os dados extraídos e, sem reabrir o PDF, responder:

1. Qual é o próximo prazo?
2. O que cai na prova do meu cargo?
3. Quanto do conteúdo já estudei?

## 2. Premissas

Definido:

- Uso pessoal, com um único usuário.
- Aplicação web hospedada, acessada com login pelo computador e pelo celular.
- Next.js e Supabase como base tecnológica, conforme a [arquitetura](arquitetura.md).

A confirmar:

- Extração feita por IA, sempre com revisão humana antes de valer.
- Os editais são anexados manualmente; o sistema não busca concursos na internet.

## 3. Ideias e priorização

| Ideia | Fase |
|---|---|
| Anexar edital em PDF e extrair os dados automaticamente | MVP |
| Revisar e corrigir os dados, vendo a página de origem | MVP |
| Linha do tempo com os prazos de todos os concursos | MVP |
| Conteúdo programático como checklist por disciplina | MVP |
| Situação de cada concurso (interesse, inscrito, prova feita...) | MVP |
| Exportar datas para o calendário (.ics) | MVP |
| Anexar retificação e ver o que mudou | Fase 2 |
| Lembretes por e-mail ou notificação | Fase 2 |
| Matérias em comum entre concursos | Fase 2 |
| Cronograma de estudos até a prova, considerando os pesos | Fase 2 |
| Revisão espaçada e registro de horas de estudo | Fase 2 |
| Perguntas ao edital ("posso levar água?"), com citação da página | Fase 2 |
| Checklist de documentos para inscrição, prova e posse | Fase 2 |
| Caderno de questões, erros e simulados | Futuro |
| Calculadora de nota conforme pesos e mínimos do edital | Futuro |
| Controle de gastos com taxas e viagens | Futuro |
| Busca automática de novos concursos | Futuro |
| Múltiplos usuários e compartilhamento | Futuro |

## 4. Fluxo principal do MVP

1. Anexo o PDF do edital.
2. O sistema extrai os dados e aponta de que página veio cada um.
3. Confiro, corrijo e confirmo.
4. Escolho o cargo que me interessa.
5. As datas entram na linha do tempo e o conteúdo vira checklist.
6. No dia a dia, abro o painel, vejo os próximos prazos e marco o que estudei.

## 5. Requisitos funcionais do MVP

### Editais

- **RF01** Anexar um edital em PDF, criando um concurso.
- **RF02** Guardar o PDF original e permitir abri-lo a qualquer momento.
- **RF03** Cadastrar e editar um concurso manualmente, sem depender da extração.
- **RF04** Avisar quando o mesmo arquivo já tiver sido anexado.

### Extração e revisão

- **RF05** Extrair do edital:
  - **Gerais:** órgão, banca, número do edital, link oficial e validade.
  - **Cargos:** nome, escolaridade e requisitos, vagas (inclusive cotas e cadastro reserva), salário, jornada, lotação e taxa de inscrição.
  - **Datas:** as descritas no RF09.
  - **Provas:** tipo (objetiva, discursiva, prática, títulos, física...), turno, duração, áreas e disciplinas, número de itens, pesos, notas mínimas e desconto por erro.
  - **Conteúdo programático:** disciplinas e tópicos por cargo, separando o que é comum do que é específico.
- **RF06** Mostrar a página de origem de cada dado extraído.
- **RF07** Exigir revisão antes de confirmar; dados não encontrados ficam em branco e sinalizados, nunca inventados.
- **RF08** Informar o andamento e as falhas da extração, permitindo tentar de novo ou preencher à mão.

### Prazos

- **RF09** Registrar datas com tipo, início, fim, horário e indicação de "data provável". Tipos: inscrição, pedido de isenção, pagamento da taxa, impugnação do edital, local de prova, prova, gabarito, recurso, resultado e outros.
- **RF24** Vincular cada data aos cargos e ao público a que se aplica (por exemplo, só para quem pediu isenção), mostrando apenas as que valem para mim.
- **RF25** Alertar sobre datas incoerentes, inclusive quando o erro parecer ser do próprio edital, sem corrigi-las automaticamente.
- **RF10** Mostrar uma linha do tempo com as datas de todos os concursos, filtrável por concurso e tipo.
- **RF11** Destacar prazos próximos e vencidos.
- **RF12** Exportar as datas em arquivo .ics.

### Acompanhamento

- **RF13** Escolher um ou mais cargos de interesse; datas e conteúdos exibidos seguem essa escolha.
- **RF14** Definir a situação do concurso: interesse, inscrito, prova realizada, aguardando resultado, aprovado, não aprovado ou descartado.
- **RF15** Marcar cada tópico como não iniciado, estudando ou estudado.
- **RF16** Mostrar o progresso por disciplina e por concurso.
- **RF17** Fazer anotações no concurso e nos tópicos.
- **RF18** Ter um painel inicial com próximos prazos, dias até cada prova e progresso.
- **RF19** Arquivar ou excluir um concurso, com confirmação antes da exclusão.

### Acesso

- **RF20** Entrar com login e sair da conta; sem login, nenhuma tela, dado ou PDF fica acessível.
- **RF21** Manter a sessão ativa no aparelho, para não exigir login a cada uso no celular.
- **RF22** Recuperar o acesso em caso de perda da senha.
- **RF23** Não oferecer cadastro público: a única conta é criada na instalação.

## 6. Requisitos não funcionais

- **RNF01 Confiabilidade:** uma data extraída só aparece como confirmada depois da revisão.
- **RNF02 Processamento:** a extração roda em segundo plano, sem travar a interface.
- **RNF03 Arquivos:** aceitar PDFs longos. Limite inicial proposto: 50 MB.
- **RNF04 Privacidade:** editais e dados de estudo não ficam públicos; os PDFs não têm link aberto.
- **RNF05 Custo:** registrar o custo de IA por edital e não reprocessar sem pedido explícito.
- **RNF06 Datas:** horários no fuso de Brasília por padrão, com possibilidade de alterar por edital.
- **RNF07 Portabilidade:** fazer backup automático diário do banco e dos PDFs, com restauração testada.
- **RNF08 Idioma e telas:** interface em português, adequada a computador e celular.
- **RNF09 Segurança:** acesso somente por HTTPS, senha armazenada com hash, limite de tentativas de login e chaves de API apenas no servidor.
- **RNF10 Hospedagem:** priorizar opções gratuitas ou de baixo custo, com armazenamento persistente para os PDFs.

## 7. Modelo de dados

Detalhado na [arquitetura](arquitetura.md#5-modelo-de-dados).

## 8. Riscos

| Risco | Como lidar |
|---|---|
| IA extrair uma data errada e causar perda de prazo | Revisão obrigatória com página de origem |
| Retificação mudar uma data já confirmada | No MVP, edição manual; na fase 2, comparação automática |
| Edital com muitos cargos gerar excesso de dados | Listar os cargos primeiro e detalhar só os escolhidos |
| PDF digitalizado, sem texto | Usar leitura por imagem; se falhar, preenchimento manual |
| Tabelas complexas serem mal interpretadas | Testar com editais reais de bancas diferentes |

## 9. Ordem de construção sugerida

1. Base do projeto, login e primeira publicação.
2. Cadastro manual de concursos, cargos, datas e tópicos.
3. Painel, linha do tempo e checklist, já adequados ao celular.
4. Upload e armazenamento do PDF.
5. Extração por IA e tela de revisão.
6. Exportação .ics e backup automático.

O sistema já é útil ao fim da etapa 3, e a extração passa a alimentar telas que já funcionam. Em paralelo, vale testar a extração com 3 a 5 editais reais, pois é a parte mais incerta.

## 10. Decisões em aberto

1. Há orçamento para uma API de IA e para a hospedagem?
2. Lembretes podem ficar para a fase 2, usando o .ics até lá?
