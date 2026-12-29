-- Cadastro manual: concursos, cargos, datas, matérias e tópicos.
--
-- Toda tabela tem a coluna `dono`. As chaves compostas (…, dono) impedem que um
-- registro aponte para o concurso de outra pessoa, o que a RLS sozinha não evita.

create table public.concursos (
  id uuid primary key default gen_random_uuid(),
  dono uuid not null default auth.uid() references auth.users (id) on delete cascade,
  orgao text not null check (length(trim(orgao)) > 0),
  descricao text,
  banca text,
  numero_edital text,
  link text check (link ~* '^https?://'),
  validade text,
  situacao text not null default 'interesse' check (
    situacao in ('interesse', 'inscrito', 'prova_realizada', 'aguardando_resultado', 'aprovado', 'nao_aprovado', 'descartado')
  ),
  fuso text not null default 'America/Sao_Paulo',
  anotacoes text,
  arquivado_em timestamptz,
  criado_em timestamptz not null default now(),
  unique (id, dono)
);

create table public.cargos (
  id uuid primary key default gen_random_uuid(),
  dono uuid not null default auth.uid(),
  concurso_id uuid not null,
  nome text not null check (length(trim(nome)) > 0),
  codigo text,
  requisitos text,
  vagas_imediatas integer check (vagas_imediatas >= 0),
  cadastro_reserva integer check (cadastro_reserva >= 0),
  remuneracao numeric(12, 2) check (remuneracao >= 0),
  jornada text,
  lotacao text,
  taxa numeric(12, 2) check (taxa >= 0),
  de_interesse boolean not null default true,
  criado_em timestamptz not null default now(),
  foreign key (concurso_id, dono) references public.concursos (id, dono) on delete cascade,
  unique (id, concurso_id, dono)
);

create table public.eventos (
  id uuid primary key default gen_random_uuid(),
  dono uuid not null default auth.uid(),
  concurso_id uuid not null,
  titulo text not null check (length(trim(titulo)) > 0),
  tipo text not null check (
    tipo in ('inscricao', 'isencao', 'pagamento', 'impugnacao', 'local_prova', 'prova', 'gabarito', 'recurso', 'resultado', 'outro')
  ),
  data_inicio date not null,
  -- Nulo quando é um dia só.
  data_fim date check (data_fim > data_inicio),
  -- A abertura vale para o primeiro dia e o encerramento, para o último.
  hora_abertura time,
  hora_encerramento time,
  provavel boolean not null default true,
  publico text,
  -- Explícito para que excluir um cargo não transforme a data dele em data de todos.
  para_todos boolean not null default true,
  criado_em timestamptz not null default now(),
  check (data_fim is not null or hora_encerramento is null or hora_abertura is null or hora_encerramento >= hora_abertura),
  foreign key (concurso_id, dono) references public.concursos (id, dono) on delete cascade,
  unique (id, concurso_id, dono)
);

create table public.evento_cargos (
  evento_id uuid not null,
  cargo_id uuid not null,
  concurso_id uuid not null,
  dono uuid not null default auth.uid(),
  primary key (evento_id, cargo_id),
  foreign key (evento_id, concurso_id, dono) references public.eventos (id, concurso_id, dono) on delete cascade,
  foreign key (cargo_id, concurso_id, dono) references public.cargos (id, concurso_id, dono) on delete cascade
);

create table public.disciplinas (
  id uuid primary key default gen_random_uuid(),
  dono uuid not null default auth.uid(),
  concurso_id uuid not null,
  nome text not null check (length(trim(nome)) > 0),
  grupo text,
  criado_em timestamptz not null default now(),
  foreign key (concurso_id, dono) references public.concursos (id, dono) on delete cascade,
  unique (id, dono)
);

create table public.topicos (
  id uuid primary key default gen_random_uuid(),
  dono uuid not null default auth.uid(),
  disciplina_id uuid not null,
  ordem integer not null,
  texto text not null check (length(trim(texto)) > 0),
  status text not null default 'nao_iniciado' check (status in ('nao_iniciado', 'estudando', 'estudado')),
  anotacoes text,
  foreign key (disciplina_id, dono) references public.disciplinas (id, dono) on delete cascade
);

create index on public.concursos (dono);
create index on public.cargos (concurso_id, dono);
create index on public.eventos (concurso_id, dono);
create index on public.eventos (dono, data_inicio);
create index on public.evento_cargos (cargo_id);
create index on public.disciplinas (concurso_id, dono);
create index on public.topicos (disciplina_id, dono);

-- Acesso: só quem está logado, e só aos próprios registros.
do $$
declare
  tabela text;
begin
  foreach tabela in array array['concursos', 'cargos', 'eventos', 'evento_cargos', 'disciplinas', 'topicos'] loop
    execute format('alter table public.%I enable row level security', tabela);
    execute format('revoke all on public.%I from anon, authenticated', tabela);
    execute format('grant select, insert, update, delete on public.%I to authenticated', tabela);
    execute format(
      'create policy "só o dono" on public.%I for all to authenticated using (dono = (select auth.uid())) with check (dono = (select auth.uid()))',
      tabela
    );
  end loop;
end;
$$;

-- Grava a data e os cargos dela de uma vez só. Sem cargos, vale para todos.
create function public.salvar_evento(p_concurso uuid, p_dados jsonb, p_cargos uuid[], p_evento uuid default null)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id uuid;
  v_todos boolean := coalesce(cardinality(p_cargos), 0) = 0;
begin
  if p_evento is null then
    insert into public.eventos (concurso_id, titulo, tipo, data_inicio, data_fim, hora_abertura, hora_encerramento, provavel, publico, para_todos)
    select p_concurso, d.titulo, d.tipo, d.data_inicio, d.data_fim, d.hora_abertura, d.hora_encerramento, d.provavel, d.publico, v_todos
    from jsonb_to_record(p_dados) as d (titulo text, tipo text, data_inicio date, data_fim date, hora_abertura time, hora_encerramento time, provavel boolean, publico text)
    returning id into v_id;
  else
    update public.eventos e
    set titulo = d.titulo, tipo = d.tipo, data_inicio = d.data_inicio, data_fim = d.data_fim, hora_abertura = d.hora_abertura,
        hora_encerramento = d.hora_encerramento, provavel = d.provavel, publico = d.publico, para_todos = v_todos
    from jsonb_to_record(p_dados) as d (titulo text, tipo text, data_inicio date, data_fim date, hora_abertura time, hora_encerramento time, provavel boolean, publico text)
    where e.id = p_evento and e.concurso_id = p_concurso
    returning e.id into v_id;

    if v_id is null then
      raise exception 'Data não encontrada' using errcode = 'P0002';
    end if;
    delete from public.evento_cargos where evento_id = v_id;
  end if;

  insert into public.evento_cargos (evento_id, cargo_id, concurso_id)
  select v_id, c, p_concurso from unnest(p_cargos) as c;

  return v_id;
end;
$$;

-- Acrescenta tópicos ao fim da matéria, na ordem recebida.
create function public.adicionar_topicos(p_disciplina uuid, p_textos text[])
returns void
language sql
security invoker
set search_path = ''
as $$
  insert into public.topicos (disciplina_id, ordem, texto)
  select p_disciplina, coalesce((select max(ordem) from public.topicos where disciplina_id = p_disciplina), 0) + n, t
  from unnest(p_textos) with ordinality as lista (t, n);
$$;

create function public.criar_disciplina(p_concurso uuid, p_nome text, p_grupo text, p_textos text[])
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id uuid;
begin
  insert into public.disciplinas (concurso_id, nome, grupo) values (p_concurso, p_nome, p_grupo) returning id into v_id;
  perform public.adicionar_topicos(v_id, p_textos);
  return v_id;
end;
$$;

revoke execute on function public.salvar_evento, public.adicionar_topicos, public.criar_disciplina from public, anon;
grant execute on function public.salvar_evento, public.adicionar_topicos, public.criar_disciplina to authenticated;
