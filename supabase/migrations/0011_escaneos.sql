-- Historial de escaneos de cada usuario (antes en localStorage: nt_historial_escaner_v1).
-- Privado: cada usuario ve, crea, edita y borra solo lo suyo, con la cuenta activa.
-- El profe no ve el historial de nadie (no hay política por rol).

create table if not exists public.escaneos (
  id             uuid        primary key default gen_random_uuid(),
  alumno_id      uuid        not null default auth.uid() references auth.users(id) on delete cascade,
  codigo_barras  text        not null check (codigo_barras ~ '^[0-9]{6,14}$'),
  nombre         text        not null check (char_length(nombre) between 1 and 200),
  marca          text        not null default '' check (char_length(marca) <= 200),
  imagen_url     text        check (imagen_url is null or (imagen_url ~ '^https://' and char_length(imagen_url) <= 500)),
  datos          jsonb       not null default '{}'::jsonb
                             check (jsonb_typeof(datos) = 'object' and pg_column_size(datos) < 32768),
  favorito       boolean     not null default false,
  veces          integer     not null default 1 check (veces >= 1),
  primer_escaneo timestamptz not null default now(),
  ultimo_escaneo timestamptz not null default now(),
  unique (alumno_id, codigo_barras)
);

create index if not exists escaneos_alumno_ultimo_idx
  on public.escaneos (alumno_id, ultimo_escaneo desc);

alter table public.escaneos enable row level security;

revoke all on public.escaneos from anon;
grant select, insert, update, delete on public.escaneos to authenticated;

create policy "escaneos_select_propios" on public.escaneos
  for select to authenticated
  using (alumno_id = (select auth.uid()) and (select public.perfil_estado_actual()) = 'activo');

create policy "escaneos_insert_propios" on public.escaneos
  for insert to authenticated
  with check (alumno_id = (select auth.uid()) and (select public.perfil_estado_actual()) = 'activo');

create policy "escaneos_update_propios" on public.escaneos
  for update to authenticated
  using (alumno_id = (select auth.uid()) and (select public.perfil_estado_actual()) = 'activo')
  with check (alumno_id = (select auth.uid()) and (select public.perfil_estado_actual()) = 'activo');

create policy "escaneos_delete_propios" on public.escaneos
  for delete to authenticated
  using (alumno_id = (select auth.uid()) and (select public.perfil_estado_actual()) = 'activo');

-- Máximo 300 por usuario: al insertar, se borran los más antiguos que no sean favoritos.
-- security invoker: el borrado pasa por las mismas reglas RLS del usuario.
create or replace function public.fn_escaneos_limite()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  delete from public.escaneos
  where id in (
    select e.id
    from public.escaneos e
    where e.alumno_id = new.alumno_id
      and not e.favorito
      and e.id <> new.id
    order by e.ultimo_escaneo asc
    limit greatest(
      (select count(*) from public.escaneos c where c.alumno_id = new.alumno_id) - 300,
      0
    )
  );
  return null;
end;
$$;

drop trigger if exists trg_escaneos_limite on public.escaneos;
create trigger trg_escaneos_limite
  after insert on public.escaneos
  for each row execute function public.fn_escaneos_limite();

-- Registrar un escaneo: inserta o suma "veces" sin duplicar.
-- La API web de Supabase no permite "veces = veces + 1" en un upsert, por eso esta función.
-- security invoker: respeta RLS igual que un insert/update directo del usuario.
-- p_veces y p_cuando permiten subir escaneos hechos sin conexión.
create or replace function public.fn_registrar_escaneo(
  p_codigo  text,
  p_nombre  text,
  p_marca   text,
  p_imagen  text,
  p_datos   jsonb,
  p_veces   integer     default 1,
  p_cuando  timestamptz default now()
)
returns public.escaneos
language sql
security invoker
set search_path = public
as $$
  insert into public.escaneos as e
    (alumno_id, codigo_barras, nombre, marca, imagen_url, datos, veces, primer_escaneo, ultimo_escaneo)
  values (
    auth.uid(),
    p_codigo,
    p_nombre,
    coalesce(p_marca, ''),
    p_imagen,
    coalesce(p_datos, '{}'::jsonb),
    least(greatest(coalesce(p_veces, 1), 1), 50),
    least(coalesce(p_cuando, now()), now()),
    least(coalesce(p_cuando, now()), now())
  )
  on conflict (alumno_id, codigo_barras) do update set
    veces          = e.veces + excluded.veces,
    primer_escaneo = least(e.primer_escaneo, excluded.primer_escaneo),
    ultimo_escaneo = greatest(e.ultimo_escaneo, excluded.ultimo_escaneo),
    nombre         = excluded.nombre,
    marca          = excluded.marca,
    imagen_url     = excluded.imagen_url,
    datos          = excluded.datos
  returning *;
$$;

revoke execute on function public.fn_registrar_escaneo(text, text, text, text, jsonb, integer, timestamptz) from public, anon;
grant execute on function public.fn_registrar_escaneo(text, text, text, text, jsonb, integer, timestamptz) to authenticated;
