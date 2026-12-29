# Hub de Concursos

Aplicação pessoal para guardar editais de concursos públicos, acompanhar prazos e organizar os estudos.

- [Requisitos](docs/requisitos.md)
- [Arquitetura](docs/arquitetura.md)

**Situação:** já é possível cadastrar concursos, cargos, datas e matérias à mão, acompanhar os prazos no painel e na linha do tempo, levar um prazo ao calendário e marcar os estudos. O envio de editais em PDF é a próxima etapa.

## Como rodar

Requer Node.js 22 e Docker.

```bash
npm install
npm run banco:ligar    # Supabase local; a primeira vez baixa as imagens
npm run env:local      # cria o .env.local com as chaves locais
npm run conta:criar    # cria a sua conta (só é possível ter uma)
npm run dev
```

| Endereço | O que é |
|---|---|
| http://localhost:3000 | O hub |
| http://127.0.0.1:25323 | Painel do Supabase local |
| http://127.0.0.1:25324 | Caixa de e-mails local, com os links de recuperação de senha |

Depois de atualizar o código, rode `npm run banco:migrar` para aplicar mudanças nas tabelas sem perder os dados. Ao criar uma migração, rode também `npm run banco:tipos`.

Para desligar o banco sem perder os dados: `npm run banco:desligar`.

## Verificações

```bash
npm run lint
npm run typecheck
npm test               # testes de ponta a ponta; exige o Supabase local ligado
```

Na primeira vez, instale o navegador dos testes com `npx playwright install chromium --only-shell`. Os testes criam e apagam um usuário próprio e se recusam a rodar fora do Supabase local.
