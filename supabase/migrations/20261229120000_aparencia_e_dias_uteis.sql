-- Cor e ícone identificam o concurso em todas as telas.
alter table public.concursos
  add column cor text not null default 'azul' check (cor in ('azul', 'roxo', 'verde', 'laranja', 'rosa')),
  add column icone text not null default 'geral' check (
    icone in ('geral', 'educacao', 'saude', 'justica', 'seguranca', 'financas', 'tecnologia')
  );

alter table public.eventos add column dias_uteis boolean not null default false;

create or replace function public.salvar_evento(p_concurso uuid, p_dados jsonb, p_cargos uuid[], p_evento uuid default null)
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
    insert into public.eventos (concurso_id, titulo, tipo, data_inicio, data_fim, hora_abertura, hora_encerramento, provavel, publico, dias_uteis, para_todos)
    select p_concurso, d.titulo, d.tipo, d.data_inicio, d.data_fim, d.hora_abertura, d.hora_encerramento, d.provavel, d.publico, coalesce(d.dias_uteis, false), v_todos
    from jsonb_to_record(p_dados) as d (titulo text, tipo text, data_inicio date, data_fim date, hora_abertura time, hora_encerramento time, provavel boolean, publico text, dias_uteis boolean)
    returning id into v_id;
  else
    update public.eventos e
    set titulo = d.titulo, tipo = d.tipo, data_inicio = d.data_inicio, data_fim = d.data_fim, hora_abertura = d.hora_abertura,
        hora_encerramento = d.hora_encerramento, provavel = d.provavel, publico = d.publico, dias_uteis = coalesce(d.dias_uteis, false), para_todos = v_todos
    from jsonb_to_record(p_dados) as d (titulo text, tipo text, data_inicio date, data_fim date, hora_abertura time, hora_encerramento time, provavel boolean, publico text, dias_uteis boolean)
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
