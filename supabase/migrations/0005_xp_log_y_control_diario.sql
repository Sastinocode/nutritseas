-- 0005_xp_log_y_control_diario.sql
-- Tabla xp_log y reescritura de fn_sumar_xp con límites diarios (hora Madrid)

-- 1. Eliminar la firma antigua fn_sumar_xp(integer)
--    PostgreSQL distingue sobrecargas por firma; hay que borrarla explícitamente
drop function if exists public.fn_sumar_xp(integer);

-- 2. Tabla xp_log (append-only; solo escribe la función SECURITY DEFINER)
create table public.xp_log (
  id         uuid        default gen_random_uuid() primary key,
  alumno_id  uuid        not null references public.perfiles(id) on delete cascade,
  fuente     text        not null,
  xp         integer     not null,
  created_at timestamptz default now() not null
);

create index xp_log_alumno_dia
  on public.xp_log (
    alumno_id,
    ((created_at at time zone 'Europe/Madrid')::date),
    fuente
  );

-- RLS: el alumno solo lee sus propias filas; nadie inserta directamente
alter table public.xp_log enable row level security;

create policy "alumno_lee_propio_xp_log"
  on public.xp_log
  for select
  to authenticated
  using (alumno_id = auth.uid());

-- Sin política INSERT: solo la función SECURITY DEFINER puede insertar

-- 3. Nueva fn_sumar_xp(integer, text) → jsonb
--    Reglas:
--      · Sesión activa + cuenta activa + rango 1-60 XP
--      · 'jardin','quiz','estaciones','menu_reto': solo la primera vez del día (Madrid)
--      · Tope total de 150 XP por alumno y día (Madrid)
--      · Registra cada suma en xp_log
--      · Devuelve {ok, xp, total_dia} o {ok: false, msg}
--    Usa perfil_estado_actual(), nunca subconsultas a perfiles
create or replace function public.fn_sumar_xp(
  p_xp     integer,
  p_fuente text default 'otro'
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hoy       date;
  v_xp_dia    integer;
  v_ya_fuente integer;
  v_xp_real   integer;
  v_nuevo_xp  integer;
  v_msg       text;
begin
  if auth.uid() is null then
    raise exception 'Sin sesión';
  end if;

  if p_xp is null or p_xp < 1 or p_xp > 60 then
    raise exception 'XP fuera de rango';
  end if;

  if public.perfil_estado_actual() is distinct from 'activo' then
    raise exception 'Cuenta no activa';
  end if;

  v_hoy := (now() at time zone 'Europe/Madrid')::date;

  -- Total XP ganado hoy por este alumno
  select coalesce(sum(xp), 0)
    into v_xp_dia
    from public.xp_log
   where alumno_id = auth.uid()
     and (created_at at time zone 'Europe/Madrid')::date = v_hoy;

  if v_xp_dia >= 150 then
    return jsonb_build_object('ok', false, 'msg', 'Límite diario de 150 XP alcanzado');
  end if;

  -- Para fuentes controladas: solo la primera vez del día
  if p_fuente in ('jardin', 'quiz', 'estaciones', 'menu_reto') then
    select count(*)
      into v_ya_fuente
      from public.xp_log
     where alumno_id = auth.uid()
       and fuente = p_fuente
       and (created_at at time zone 'Europe/Madrid')::date = v_hoy;

    if v_ya_fuente > 0 then
      v_msg := case p_fuente
        when 'jardin'    then 'Ya has regado hoy'
        when 'quiz'      then 'Hoy ya ganaste XP con el quiz'
        else                  'Hoy ya ganaste XP con este reto'
      end;
      return jsonb_build_object('ok', false, 'msg', v_msg);
    end if;
  end if;

  -- Recortar XP para no superar el tope diario
  v_xp_real := least(p_xp, 150 - v_xp_dia);

  -- Registrar en log
  insert into public.xp_log (alumno_id, fuente, xp)
    values (auth.uid(), p_fuente, v_xp_real);

  -- Sumar XP y recalcular nivel
  update public.perfiles
     set xp    = xp + v_xp_real,
         nivel = least(20, greatest(1, ((xp + v_xp_real) / 100) + 1))
   where id = auth.uid()
  returning xp into v_nuevo_xp;

  return jsonb_build_object(
    'ok',       true,
    'xp',       v_xp_real,
    'total_dia', v_xp_dia + v_xp_real
  );
end $$;

revoke execute on function public.fn_sumar_xp(integer, text) from public, anon;
grant  execute on function public.fn_sumar_xp(integer, text) to authenticated;
